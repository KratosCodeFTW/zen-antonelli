import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, Loader, CheckCircle, Repeat } from 'lucide-react';
import { timeSlots, getSlotPrice } from '../mock';
import { Calendar as CalendarComponent } from './ui/calendar';
import { format } from 'date-fns';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function BookingSystem() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [filterCategory, setFilterCategory] = useState('all');
  const [bookingDetails, setBookingDetails] = useState({ name: '', phone: '', notes: '' });
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [unavailableSlots, setUnavailableSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [confirmedBookingId, setConfirmedBookingId] = useState(null);
  const [recurring, setRecurring] = useState(false);
  const [weeks, setWeeks] = useState(4);
  const [recurringResult, setRecurringResult] = useState(null);

  // Payment proof
  const [utr, setUtr] = useState('');
  const [screenshot, setScreenshot] = useState(null);
  const [screenshotPreview, setScreenshotPreview] = useState(null);
  const [uploading, setUploading] = useState(false);

  const categories = [
    { id: 'all', label: 'All 24 hrs' },
    { id: 'morning', label: 'Morning' },
    { id: 'night', label: 'Night' },
  ];

  const fmtAPI = (d) => format(d, 'yyyy-MM-dd');

  const fetchAvailability = async (date) => {
    setLoading(true);
    setError(null);
    try {
      const r = await axios.get(`${API}/bookings/availability/${fmtAPI(date)}`);
      setUnavailableSlots(r.data.unavailable_slots || []);
    } catch (e) {
      setUnavailableSlots([]);
      setError('Could not check availability — slots may not be accurate.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAvailability(selectedDate);
    setSelectedSlots([]);
  }, [selectedDate]);

  const toggleSlot = (slot) => {
    if (unavailableSlots.includes(slot.id)) return;
    setSelectedSlots((prev) =>
      prev.find((s) => s.id === slot.id) ? prev.filter((s) => s.id !== slot.id) : [...prev, slot]
    );
  };

  const total = selectedSlots.reduce(
    (sum, s) => sum + getSlotPrice(selectedDate, s.slot),
    0
  );
  const advance = Math.round(total * 0.3);
  const dow = selectedDate.getDay();
  const isWeekend = dow === 0 || dow === 6;

  const handleProceed = (e) => {
    e.preventDefault();
    setError(null);
    if (!bookingDetails.name || !bookingDetails.phone) {
      setError('Please fill in your name and phone number.');
      return;
    }
    if (selectedSlots.length === 0) {
      setError('Please select at least one time slot.');
      return;
    }
    setShowPayment(true);
  };

  const handlePaymentComplete = async () => {
    setSubmitting(true);
    setError(null);

    // Validate UTR
    if (!utr || utr.trim().length < 6) {
      setError('Please enter your UPI transaction ID (UTR) — at least 6 characters.');
      setSubmitting(false);
      return;
    }

    try {
      // Upload screenshot first if provided
      let screenshotPath = '';
      if (screenshot) {
        setUploading(true);
        const fd = new FormData();
        fd.append('file', screenshot);
        const upRes = await axios.post(`${API}/upload/payment-proof`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        screenshotPath = upRes.data.path;
        setUploading(false);
      }

      if (recurring && weeks > 1) {
        const payload = {
          customer_name: bookingDetails.name,
          customer_phone: bookingDetails.phone,
          start_date: fmtAPI(selectedDate),
          weeks: Math.min(weeks, 4),
          slot_ids: selectedSlots.map((s) => s.id),
          slots_meta: selectedSlots.map((s) => ({ slot_id: s.id, time: s.time, type: s.slot })),
          utr_number: utr.trim(),
          payment_screenshot_path: screenshotPath,
          special_notes: bookingDetails.notes || '',
        };
        const r = await axios.post(`${API}/bookings/recurring`, payload);
        setRecurringResult(r.data);
        setShowPayment(false);
        setShowConfirmation(true);
      } else {
        const payload = {
          customer_name: bookingDetails.name,
          customer_phone: bookingDetails.phone,
          booking_date: fmtAPI(selectedDate),
          slots: selectedSlots.map((s) => ({
            slot_id: s.id,
            time: s.time,
            type: s.slot,
            price: getSlotPrice(selectedDate, s.slot),
          })),
          total_amount: total,
          advance_paid: advance,
          utr_number: utr.trim(),
          payment_screenshot_path: screenshotPath,
          special_notes: bookingDetails.notes || '',
        };
        const r = await axios.post(`${API}/bookings`, payload);
        setConfirmedBookingId(r.data.booking_id);
        setShowPayment(false);
        setShowConfirmation(true);
      }
      await fetchAvailability(selectedDate);
      setTimeout(() => {
        setShowConfirmation(false);
        setSelectedSlots([]);
        setBookingDetails({ name: '', phone: '', notes: '' });
        setConfirmedBookingId(null);
        setRecurringResult(null);
        setUtr('');
        setScreenshot(null);
        setScreenshotPreview(null);
      }, 10000);
    } catch (err) {
      if (err.response?.status === 409) {
        setError('One or more slots were just booked by someone else. Refreshing...');
      } else {
        setError(err.response?.data?.detail || 'Booking failed. Please try again.');
      }
      await fetchAvailability(selectedDate);
    } finally {
      setSubmitting(false);
      setUploading(false);
    }
  };

  const handleScreenshotChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/jpg'].includes(file.type)) {
      setError('Only JPG/PNG/WEBP images allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Screenshot must be under 5 MB.');
      return;
    }
    setError(null);
    setScreenshot(file);
    setScreenshotPreview(URL.createObjectURL(file));
  };

  const filteredSlots =
    filterCategory === 'all' ? timeSlots : timeSlots.filter((s) => s.category === filterCategory);

  return (
    <section id="booking" className="relative bg-black py-24 md:py-32 border-t border-white/10">
      <div className="mx-auto max-w-[1400px] px-6 md:px-12 lg:px-16">
        {/* Head */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.8 }}
          className="flex items-end justify-between border-b border-white/10 pb-8"
        >
          <div>
            <div
              className="text-[10px] uppercase tracking-[0.4em] text-white/40"
              style={{ fontFamily: 'Orbitron, sans-serif' }}
            >
              § Book in
            </div>
            <h2
              className="mt-4 font-black leading-[0.95] tracking-tight text-white"
              style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 'clamp(2rem, 5vw, 5rem)' }}
            >
              Pick a night.
              <br />
              <span className="text-[#9EFF00]">Own the pitch.</span>
            </h2>
          </div>
          <div className="hidden md:block text-right text-xs text-white/40" style={{ fontFamily: 'Orbitron, sans-serif' }}>
            03 / STEPS
          </div>
        </motion.div>

        {/* Error banner */}
        {error && (
          <div
            data-testid="booking-error"
            className="mt-6 flex items-start justify-between gap-3 border border-red-500/50 bg-red-500/5 p-4"
          >
            <div className="flex items-start gap-3">
              <AlertCircle size={18} className="text-red-400 mt-0.5" />
              <p className="text-sm text-red-300">{error}</p>
            </div>
            <button onClick={() => setError(null)} className="text-red-400 hover:text-red-300 text-sm">
              ✕
            </button>
          </div>
        )}

        <div className="mt-14 grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
          {/* LEFT: steps */}
          <div className="lg:col-span-8 space-y-16">
            {/* Step 1 — Date */}
            <div>
              <StepHeader n="01" title="When?" />
              <div className="grid grid-cols-1 gap-8 md:grid-cols-[auto_1fr]">
                <div className="bg-white/[0.02] border border-white/10 p-3">
                  <CalendarComponent
                    mode="single"
                    selected={selectedDate}
                    onSelect={(d) => d && setSelectedDate(d)}
                    disabled={(d) => d < new Date(new Date().setHours(0, 0, 0, 0))}
                    data-testid="booking-calendar"
                  />
                </div>
                <div className="flex flex-col justify-between">
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.3em] text-white/40" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                      Selected · {format(selectedDate, 'EEEE, dd MMM yyyy')}
                    </div>
                    <div className="mt-6 grid grid-cols-2 gap-6">
                      <PriceCard
                        label={`Morning · ${isWeekend ? 'Weekend' : 'Weekday'}`}
                        hours="07:00 → 17:00"
                        price={isWeekend ? 800 : 700}
                      />
                      <PriceCard
                        label={`Night · ${isWeekend ? 'Weekend' : 'Weekday'}`}
                        hours="17:00 → 07:00"
                        price={isWeekend ? 1000 : 900}
                      />
                    </div>
                  </div>

                  {/* Recurring toggle */}
                  <div className="mt-8 border-t border-white/10 pt-6">
                    <label className="flex items-start gap-3 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={recurring}
                        onChange={(e) => setRecurring(e.target.checked)}
                        data-testid="recurring-toggle"
                        className="mt-1 h-4 w-4 accent-[#9EFF00]"
                      />
                      <div>
                        <div className="flex items-center gap-2 text-white text-sm font-bold" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                          <Repeat size={14} className="text-[#9EFF00]" />
                          Repeat weekly
                        </div>
                        <p className="mt-1 text-xs text-white/50 leading-relaxed max-w-xs">
                          For teams that book every week. Locks the same day/time for up to 4 weeks. Skips clashes automatically.
                        </p>
                      </div>
                    </label>
                    <AnimatePresence>
                      {recurring && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-4 flex items-center gap-2 pl-7"
                        >
                          {[1, 2, 3, 4].map((n) => (
                            <button
                              key={n}
                              onClick={() => setWeeks(n)}
                              data-testid={`weeks-${n}`}
                              className={`h-9 w-9 border text-xs font-bold transition-all ${
                                weeks === n
                                  ? 'bg-[#9EFF00] border-[#9EFF00] text-black'
                                  : 'border-white/20 text-white hover:border-[#9EFF00]'
                              }`}
                              style={{ fontFamily: 'Orbitron, sans-serif' }}
                            >
                              {n}
                            </button>
                          ))}
                          <span className="text-xs text-white/50 ml-2">{weeks} week{weeks > 1 ? 's' : ''}</span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 2 — Slots */}
            <div>
              <StepHeader n="02" title="What time?">
                {loading && <Loader size={16} className="text-[#9EFF00] animate-spin" />}
              </StepHeader>

              {/* Filter */}
              <div className="mb-6 flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.25em]" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setFilterCategory(c.id)}
                    data-testid={`filter-${c.id}`}
                    className={`px-4 py-2 border transition-all ${
                      filterCategory === c.id
                        ? 'border-[#9EFF00] text-[#9EFF00]'
                        : 'border-white/15 text-white/60 hover:border-white/40 hover:text-white'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
                <div className="ml-auto flex items-center gap-4 normal-case tracking-normal text-white/50 text-[11px]">
                  <span className="inline-flex items-center gap-2"><span className="h-2 w-2 bg-white/40" /> free</span>
                  <span className="inline-flex items-center gap-2"><span className="h-2 w-2 bg-[#9EFF00]" /> selected</span>
                  <span className="inline-flex items-center gap-2"><span className="h-2 w-2 bg-red-500/60" /> booked</span>
                </div>
              </div>

              {/* Slots grid */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4" data-testid="slots-grid">
                {filteredSlots.map((slot, i) => {
                  const isSel = !!selectedSlots.find((s) => s.id === slot.id);
                  const isBooked = unavailableSlots.includes(slot.id);
                  const price = getSlotPrice(selectedDate, slot.slot);
                  return (
                    <motion.button
                      key={slot.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: (i % 12) * 0.02 }}
                      onClick={() => toggleSlot(slot)}
                      disabled={isBooked}
                      data-testid={`slot-${slot.id}`}
                      className={`group relative p-3 text-left border transition-all ${
                        isBooked
                          ? 'border-red-500/25 bg-red-500/[0.04] cursor-not-allowed opacity-50'
                          : isSel
                          ? 'border-[#9EFF00] bg-[#9EFF00] text-black'
                          : 'border-white/10 bg-white/[0.02] hover:border-[#9EFF00]/60'
                      }`}
                    >
                      <div className={`text-[10px] tracking-[0.2em] ${isSel ? 'text-black/60' : 'text-white/40'}`} style={{ fontFamily: 'Orbitron, sans-serif' }}>
                        {String(slot.id).padStart(2, '0')}
                      </div>
                      <div className={`mt-1 text-sm font-bold ${isSel ? 'text-black' : 'text-white'}`}>
                        {slot.time.split(' - ')[0]}
                      </div>
                      <div className={`text-xs ${isSel ? 'text-black/70' : isBooked ? 'text-red-400' : 'text-white/40'}`}>
                        {isBooked ? 'Booked' : `₹${price}`}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Step 3 — Details */}
            <div>
              <StepHeader n="03" title="You are…" />
              <form onSubmit={handleProceed} className="space-y-6">
                <FieldInput
                  label="Name"
                  value={bookingDetails.name}
                  onChange={(v) => setBookingDetails({ ...bookingDetails, name: v })}
                  placeholder="Your full name"
                  testId="input-name"
                  required
                />
                <FieldInput
                  label="Phone"
                  value={bookingDetails.phone}
                  onChange={(v) => setBookingDetails({ ...bookingDetails, phone: v })}
                  placeholder="+91 98765 43210"
                  testId="input-phone"
                  required
                />
                <FieldInput
                  label="Notes"
                  value={bookingDetails.notes}
                  onChange={(v) => setBookingDetails({ ...bookingDetails, notes: v })}
                  placeholder="Anything we should know? (optional)"
                  testId="input-notes"
                  textarea
                />
              </form>
            </div>
          </div>

          {/* RIGHT: sticky summary */}
          <aside className="lg:col-span-4">
            <div className="sticky top-28 border border-white/10 bg-white/[0.02] p-8">
              <div className="text-[10px] uppercase tracking-[0.4em] text-white/40 mb-6" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                § Your booking
              </div>

              <div className="space-y-4 mb-6 text-sm">
                <SummaryRow k="Date" v={format(selectedDate, 'EEE, dd MMM yyyy')} />
                <SummaryRow k="Day" v={isWeekend ? 'Weekend' : 'Weekday'} />
                <SummaryRow k="Repeats" v={recurring ? `${weeks} weeks` : 'One-time'} />
              </div>

              <div className="border-t border-white/10 py-6">
                <div className="text-[10px] uppercase tracking-[0.3em] text-white/40 mb-3" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                  Slots ({selectedSlots.length})
                </div>
                {selectedSlots.length === 0 ? (
                  <p className="text-sm text-white/40 italic">None selected yet.</p>
                ) : (
                  <ul className="space-y-1.5 max-h-40 overflow-y-auto text-sm">
                    {selectedSlots.map((s) => (
                      <li key={s.id} className="flex justify-between text-white/70">
                        <span>{s.time}</span>
                        <span className="text-[#9EFF00]">₹{getSlotPrice(selectedDate, s.slot)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="border-t border-white/10 pt-6">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs uppercase tracking-[0.3em] text-white/40" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                    {recurring ? `Per-week total` : 'Total'}
                  </span>
                  <span data-testid="total-amount" className="text-3xl font-black text-white" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                    ₹{total}
                  </span>
                </div>
                <div className="mt-4 border border-[#9EFF00]/40 bg-[#9EFF00]/5 p-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-white/70">Pay now (30%)</span>
                    <span data-testid="advance-amount" className="font-bold text-[#9EFF00]">₹{advance}</span>
                  </div>
                  <div className="mt-1 text-xs text-white/40">
                    Balance ₹{total - advance} at the venue.
                  </div>
                </div>

                <button
                  onClick={handleProceed}
                  disabled={selectedSlots.length === 0 || !bookingDetails.name || !bookingDetails.phone}
                  data-testid="proceed-to-pay-btn"
                  className="mt-6 w-full rounded-full bg-[#9EFF00] px-6 py-4 text-black font-bold uppercase tracking-[0.2em] text-xs hover:scale-[1.02] transition-transform disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
                  style={{ fontFamily: 'Orbitron, sans-serif' }}
                >
                  {selectedSlots.length === 0 ? 'Pick slots to continue' : `Proceed to pay →`}
                </button>
                <p className="mt-4 text-center text-[10px] uppercase tracking-[0.3em] text-white/40" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                  Secured · UPI · WhatsApp receipt
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Payment modal */}
      <AnimatePresence>
        {showPayment && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-md max-h-[92vh] overflow-y-auto border border-[#9EFF00]/40 bg-black p-8"
            >
              <div className="text-[10px] uppercase tracking-[0.4em] text-[#9EFF00] mb-2" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                § Pay to confirm
              </div>
              <h3 className="text-2xl font-black text-white mb-6" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                Scan · Pay · Play
              </h3>

              <div className="bg-white p-4 mb-4">
                <img
                  src="https://customer-assets.emergentagent.com/job_zen-antonelli-5/artifacts/jk0hfah0_WhatsApp%20Image%202026-07-11%20at%2012.10.11%20PM.jpeg"
                  alt="UPI QR"
                  className="w-full h-auto"
                />
              </div>

              <p className="text-center text-xs text-white/50 mb-1">Scan with any UPI app</p>
              <p className="text-center text-[#9EFF00] font-bold text-sm mb-6" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                bharathuvaraj85@okicici
              </p>

              <div className="border border-[#9EFF00]/40 bg-[#9EFF00]/5 p-4 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-white/70">
                    {recurring ? `Advance × ${weeks} weeks` : '30% advance'}
                  </span>
                  <span className="font-bold text-[#9EFF00]">
                    ₹{recurring ? advance * weeks : advance}
                  </span>
                </div>
                <div className="mt-1 text-xs text-white/50">
                  Balance ₹{recurring ? (total - advance) * weeks : total - advance} at venue
                </div>
              </div>

              {/* UTR */}
              <div className="mb-4">
                <label className="block text-[10px] uppercase tracking-[0.3em] text-white/50 mb-2" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                  UPI Transaction ID (UTR) *
                </label>
                <input
                  type="text"
                  value={utr}
                  onChange={(e) => setUtr(e.target.value)}
                  placeholder="e.g. 324567891234"
                  data-testid="utr-input"
                  className="w-full bg-transparent border border-white/20 px-3 py-3 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-[#9EFF00] transition-colors"
                  autoComplete="off"
                />
                <p className="mt-1.5 text-[11px] text-white/40">
                  You'll see this in your UPI app after payment — tap the transaction to find it.
                </p>
              </div>

              {/* Screenshot */}
              <div className="mb-4">
                <label className="block text-[10px] uppercase tracking-[0.3em] text-white/50 mb-2" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                  Payment screenshot (optional but helps us verify faster)
                </label>
                <label
                  htmlFor="screenshot-upload"
                  className="flex items-center justify-between gap-3 border border-dashed border-white/25 px-4 py-3 cursor-pointer hover:border-[#9EFF00] transition-colors"
                >
                  <span className="text-xs text-white/60">
                    {screenshot ? screenshot.name : 'Tap to upload (JPG/PNG · max 5MB)'}
                  </span>
                  <span className="text-[#9EFF00] text-xs font-bold tracking-[0.2em]" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                    {screenshot ? 'CHANGE' : 'UPLOAD'}
                  </span>
                </label>
                <input
                  id="screenshot-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/jpg"
                  onChange={handleScreenshotChange}
                  data-testid="screenshot-upload"
                  className="hidden"
                />
                {screenshotPreview && (
                  <div className="mt-3 relative inline-block">
                    <img src={screenshotPreview} alt="preview" className="max-h-32 border border-white/20" />
                    <button
                      onClick={() => { setScreenshot(null); setScreenshotPreview(null); }}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white text-xs rounded-full flex items-center justify-center hover:bg-red-600"
                      type="button"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>

              {error && (
                <div className="mb-4 border border-red-500/50 bg-red-500/5 p-3 text-sm text-red-400">
                  {error}
                </div>
              )}

              <button
                onClick={handlePaymentComplete}
                disabled={submitting}
                data-testid="confirm-payment-btn"
                className="w-full rounded-full bg-[#9EFF00] px-6 py-4 text-black font-bold uppercase tracking-[0.15em] text-xs hover:scale-[1.02] transition-transform disabled:opacity-50"
                style={{ fontFamily: 'Orbitron, sans-serif' }}
              >
                {submitting ? (
                  <><Loader size={14} className="inline mr-2 animate-spin" />{uploading ? 'Uploading…' : 'Submitting…'}</>
                ) : (
                  "Submit for verification →"
                )}
              </button>
              <button
                onClick={() => setShowPayment(false)}
                disabled={submitting}
                className="mt-3 w-full rounded-full border border-white/20 px-6 py-3 text-white text-xs uppercase tracking-[0.2em] hover:border-white/40 transition-colors disabled:opacity-50"
                style={{ fontFamily: 'Orbitron, sans-serif' }}
              >
                Cancel
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirmation */}
      <AnimatePresence>
        {showConfirmation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/95 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md border border-[#9EFF00]/40 bg-black p-8 text-center max-h-[92vh] overflow-y-auto"
            >
              <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#9EFF00]">
                <CheckCircle size={32} className="text-[#9EFF00]" />
              </div>
              <h3 className="text-2xl font-black text-white mb-2" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                {recurringResult
                  ? `${recurringResult.confirmed} of ${recurringResult.total_weeks} weeks submitted`
                  : 'Payment submitted'}
              </h3>
              <div className="inline-block mt-1 px-3 py-1 border border-yellow-400/50 text-yellow-400 text-[10px] uppercase tracking-[0.3em]" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                Pending verification
              </div>

              {confirmedBookingId && (
                <div className="mt-4 border border-[#9EFF00]/40 bg-[#9EFF00]/5 py-3 px-4">
                  <div className="text-[10px] uppercase tracking-[0.3em] text-white/50">Booking ID</div>
                  <div className="mt-1 font-mono text-sm text-[#9EFF00]" data-testid="confirmed-booking-id">{confirmedBookingId}</div>
                </div>
              )}

              {recurringResult && (
                <ul className="mt-4 text-left text-xs space-y-1 max-h-40 overflow-y-auto">
                  {recurringResult.results.map((r) => (
                    <li key={r.week} className="flex justify-between border-b border-white/5 py-1.5 text-white/70">
                      <span>Week {r.week} · {r.date}</span>
                      <span className={r.status === 'confirmed' ? 'text-[#9EFF00]' : 'text-yellow-400'}>
                        {r.status === 'confirmed' ? '✓ ' + r.booking_id?.slice(-6) : '⚠ skipped'}
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              <p className="mt-6 text-sm text-white/70 leading-relaxed">
                Our team will verify your UPI payment and confirm the booking shortly. You'll get a WhatsApp message on <span className="text-white font-semibold">{bookingDetails.phone}</span> once approved.
              </p>
              <button
                onClick={() => setShowConfirmation(false)}
                data-testid="close-confirmation-btn"
                className="mt-6 rounded-full bg-[#9EFF00] px-8 py-3 text-black font-bold uppercase tracking-[0.15em] text-xs"
                style={{ fontFamily: 'Orbitron, sans-serif' }}
              >
                Done
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

/* ---------- helpers ---------- */

function StepHeader({ n, title, children }) {
  return (
    <div className="mb-8 flex items-center gap-4 border-b border-white/10 pb-4">
      <span className="text-[#9EFF00] text-xs tracking-[0.35em]" style={{ fontFamily: 'Orbitron, sans-serif' }}>
        {n}
      </span>
      <h3
        className="font-black text-white leading-none"
        style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 'clamp(1.4rem, 3vw, 2.5rem)' }}
      >
        {title}
      </h3>
      {children}
    </div>
  );
}

function PriceCard({ label, hours, price }) {
  return (
    <div className="border border-white/10 p-4">
      <div className="text-[10px] uppercase tracking-[0.25em] text-white/40" style={{ fontFamily: 'Orbitron, sans-serif' }}>
        {label}
      </div>
      <div className="mt-2 text-xs text-white/60">{hours}</div>
      <div className="mt-3 text-2xl font-black text-[#9EFF00]" style={{ fontFamily: 'Orbitron, sans-serif' }}>
        ₹{price}
        <span className="text-xs text-white/40 ml-1">/hr</span>
      </div>
    </div>
  );
}

function FieldInput({ label, value, onChange, placeholder, testId, required, textarea }) {
  const cls =
    'w-full bg-transparent border-0 border-b border-white/20 rounded-none px-0 py-4 text-white text-lg placeholder:text-white/30 focus:outline-none focus:border-[#9EFF00] transition-colors';
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.3em] text-white/40 mb-1" style={{ fontFamily: 'Orbitron, sans-serif' }}>
        {label}
      </div>
      {textarea ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          data-testid={testId}
          className={`${cls} resize-none`}
          rows="3"
        />
      ) : (
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          data-testid={testId}
          className={cls}
          required={required}
        />
      )}
    </div>
  );
}

function SummaryRow({ k, v }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-white/50">{k}</span>
      <span className="text-white font-medium">{v}</span>
    </div>
  );
}
