import React, { useState, useEffect } from 'react';
import { Calendar, Clock, CreditCard, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import { timeSlots, getSlotPrice } from '../mock';
import { Calendar as CalendarComponent } from './ui/calendar';
import { format } from 'date-fns';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const BookingSystem = () => {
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

  const categories = [
    { id: 'all', label: 'All (24hrs)', icon: '🕐' },
    { id: 'morning', label: 'Morning (7am-5pm)', icon: '☀️' },
    { id: 'night', label: 'Night (5pm-7am)', icon: '🌙' }
  ];

  // Format date to YYYY-MM-DD for API
  const formatDateForAPI = (date) => {
    return format(date, 'yyyy-MM-dd');
  };

  // Fetch availability when date changes
  const fetchAvailability = async (date) => {
    setLoading(true);
    setError(null);
    try {
      const dateStr = formatDateForAPI(date);
      const response = await axios.get(`${API}/bookings/availability/${dateStr}`);
      setUnavailableSlots(response.data.unavailable_slots || []);
    } catch (err) {
      console.error('Error fetching availability:', err);
      setUnavailableSlots([]);
      setError('Could not check slot availability. Slots shown may not be accurate — please verify before booking.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch availability on date change
  useEffect(() => {
    fetchAvailability(selectedDate);
    // Clear selected slots when date changes
    setSelectedSlots([]);
  }, [selectedDate]);

  const toggleSlot = (slot) => {
    // Don't allow selecting booked slots
    if (unavailableSlots.includes(slot.id)) return;

    if (selectedSlots.find(s => s.id === slot.id)) {
      setSelectedSlots(selectedSlots.filter(s => s.id !== slot.id));
    } else {
      setSelectedSlots([...selectedSlots, slot]);
    }
  };

  const calculateTotal = () => {
    return selectedSlots.reduce((sum, slot) => {
      const price = getSlotPrice(selectedDate, slot.slot);
      return sum + price;
    }, 0);
  };

  const calculateAdvance = () => {
    return Math.round(calculateTotal() * 0.3);
  };

  const handleBooking = (e) => {
    e.preventDefault();
    setError(null);
    // Validate form
    if (!bookingDetails.name || !bookingDetails.phone) {
      setError('Please fill in your name and phone number');
      return;
    }
    if (selectedSlots.length === 0) {
      setError('Please select at least one time slot');
      return;
    }
    // Show payment modal
    setShowPayment(true);
  };

  const handlePaymentComplete = async () => {
    setSubmitting(true);
    setError(null);

    try {
      // Prepare booking data
      const bookingData = {
        customer_name: bookingDetails.name,
        customer_phone: bookingDetails.phone,
        booking_date: formatDateForAPI(selectedDate),
        slots: selectedSlots.map(slot => ({
          slot_id: slot.id,
          time: slot.time,
          type: slot.slot,
          price: getSlotPrice(selectedDate, slot.slot)
        })),
        total_amount: calculateTotal(),
        advance_paid: calculateAdvance(),
        special_notes: bookingDetails.notes || ''
      };

      // Call backend API
      const response = await axios.post(`${API}/bookings`, bookingData);

      // Store confirmed booking ID
      setConfirmedBookingId(response.data.booking_id);

      // Show confirmation
      setShowPayment(false);
      setShowConfirmation(true);

      // Refresh availability
      await fetchAvailability(selectedDate);

      // Reset form after delay
      setTimeout(() => {
        setShowConfirmation(false);
        setSelectedSlots([]);
        setBookingDetails({ name: '', phone: '', notes: '' });
        setConfirmedBookingId(null);
      }, 5000);
    } catch (err) {
      console.error('Booking error:', err);
      if (err.response?.status === 409) {
        setError('One or more slots have been booked by another user. Please refresh and try again.');
      } else {
        setError(err.response?.data?.detail || 'Failed to create booking. Please try again.');
      }
      // Refresh availability to show updated slots
      await fetchAvailability(selectedDate);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredSlots = filterCategory === 'all' 
    ? timeSlots 
    : timeSlots.filter(slot => slot.category === filterCategory);

  const dayOfWeek = selectedDate.getDay();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

  return (
    <section id="booking" className="py-20 md:py-32 bg-gradient-to-b from-black to-[#0a0a0a] relative">
      <div className="container mx-auto px-4 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-block px-4 py-2 rounded-full border border-[#9EFF00]/30 bg-[#9EFF00]/10 mb-4">
            <span className="text-sm font-bold text-[#9EFF00] tracking-widest" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              INSTANT BOOKING
            </span>
          </div>
          <h2 className="text-4xl md:text-6xl font-black mb-4" style={{ fontFamily: 'Orbitron, sans-serif' }}>
            BOOK YOUR
            <span className="block text-[#9EFF00] neon-glow">SLOT NOW</span>
          </h2>
          <p className="text-gray-400 text-lg">
            Select date & time slots - pay online instantly
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="max-w-4xl mx-auto mb-6 p-4 bg-red-500/10 border border-red-500 rounded-lg flex items-start space-x-3" data-testid="booking-error">
            <AlertCircle className="text-red-500 flex-shrink-0 mt-0.5" size={20} />
            <div>
              <p className="text-red-400 font-semibold">Error</p>
              <p className="text-red-300 text-sm">{error}</p>
            </div>
            <button
              onClick={() => setError(null)}
              className="ml-auto text-red-400 hover:text-red-300"
            >
              ✕
            </button>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {/* Left Column - Selection */}
          <div className="lg:col-span-2 space-y-6">
            {/* Step 1: Date Selection */}
            <div className="feature-card">
              <div className="flex items-center space-x-2 mb-6">
                <div className="w-8 h-8 rounded-full bg-[#9EFF00] flex items-center justify-center text-black font-bold">
                  1
                </div>
                <h3 className="text-xl font-bold" style={{ fontFamily: 'Orbitron, sans-serif' }}>Select Date</h3>
              </div>

              <div className="max-w-md">
                <div className="bg-black/50 p-4 rounded-lg border border-[#9EFF00]/20">
                  <CalendarComponent
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => date && setSelectedDate(date)}
                    className="rounded-md"
                    disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                    data-testid="booking-calendar"
                  />
                </div>
                <div className="mt-4 p-4 bg-[#9EFF00]/10 border border-[#9EFF00]/30 rounded-lg">
                  <div className="text-sm font-semibold text-white mb-2">Pricing for {format(selectedDate, 'EEEE, MMM dd')}:</div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <div className="text-gray-400">Morning (7am-5pm)</div>
                      <div className="text-[#9EFF00] text-xl font-bold">₹{isWeekend ? '800' : '700'}/hr</div>
                    </div>
                    <div>
                      <div className="text-gray-400">Night (5pm-7am)</div>
                      <div className="text-[#9EFF00] text-xl font-bold">₹{isWeekend ? '1000' : '900'}/hr</div>
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-gray-500">
                    {isWeekend ? '📅 Weekend pricing' : '📅 Weekday pricing'}
                  </div>
                </div>
              </div>
            </div>

            {/* Step 2: Time Slots */}
            <div className="feature-card">
              <div className="flex items-center space-x-2 mb-6">
                <div className="w-8 h-8 rounded-full bg-[#9EFF00] flex items-center justify-center text-black font-bold">
                  2
                </div>
                <h3 className="text-xl font-bold" style={{ fontFamily: 'Orbitron, sans-serif' }}>Select Time Slots</h3>
                {loading && (
                  <Loader className="animate-spin text-[#9EFF00] ml-2" size={20} />
                )}
              </div>

              {/* Legend */}
              <div className="flex flex-wrap gap-4 mb-4 text-xs">
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 rounded border border-[#9EFF00]/30 bg-black/50"></div>
                  <span className="text-gray-400">Available</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 rounded bg-[#9EFF00]"></div>
                  <span className="text-gray-400">Selected</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 rounded bg-red-500/20 border border-red-500/30"></div>
                  <span className="text-gray-400">Booked</span>
                </div>
              </div>

              {/* Category Filter */}
              <div className="flex flex-wrap gap-2 mb-6">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setFilterCategory(cat.id)}
                    data-testid={`filter-${cat.id}`}
                    className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                      filterCategory === cat.id
                        ? 'bg-[#9EFF00] text-black'
                        : 'bg-black/50 text-white border border-[#9EFF00]/20 hover:border-[#9EFF00]'
                    }`}
                  >
                    {cat.icon} {cat.label}
                  </button>
                ))}
              </div>

              {/* Time Slots Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-96 overflow-y-auto pr-2" data-testid="slots-grid">
                {filteredSlots.map((slot) => {
                  const isSelected = selectedSlots.find(s => s.id === slot.id);
                  const isBooked = unavailableSlots.includes(slot.id);
                  const price = getSlotPrice(selectedDate, slot.slot);

                  return (
                    <button
                      key={slot.id}
                      onClick={() => !isBooked && toggleSlot(slot)}
                      disabled={isBooked}
                      data-testid={`slot-${slot.id}`}
                      className={`p-3 rounded-lg border-2 transition-all text-left ${
                        isBooked
                          ? 'slot-button booked'
                          : isSelected
                          ? 'slot-button selected'
                          : 'slot-button'
                      }`}
                    >
                      <div className="text-sm font-bold">{slot.time}</div>
                      <div className="text-xs mt-1">
                        {isBooked ? 'Booked' : `₹${price}`}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Your Details */}
            <div className="feature-card">
              <div className="flex items-center space-x-2 mb-6">
                <div className="w-8 h-8 rounded-full bg-[#9EFF00] flex items-center justify-center text-black font-bold">
                  3
                </div>
                <h3 className="text-xl font-bold" style={{ fontFamily: 'Orbitron, sans-serif' }}>Your Details</h3>
              </div>

              <form onSubmit={handleBooking} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-400 mb-2">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={bookingDetails.name}
                    onChange={(e) => setBookingDetails({ ...bookingDetails, name: e.target.value })}
                    className="w-full px-4 py-3 bg-black/50 border border-[#9EFF00]/20 rounded-lg text-white focus:border-[#9EFF00] focus:outline-none"
                    placeholder="Enter your full name"
                    data-testid="input-name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-400 mb-2">Phone *</label>
                  <input
                    type="tel"
                    required
                    value={bookingDetails.phone}
                    onChange={(e) => setBookingDetails({ ...bookingDetails, phone: e.target.value })}
                    className="w-full px-4 py-3 bg-black/50 border border-[#9EFF00]/20 rounded-lg text-white focus:border-[#9EFF00] focus:outline-none"
                    placeholder="+91 98765 43210"
                    data-testid="input-phone"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-400 mb-2">Special Notes (optional)</label>
                  <textarea
                    value={bookingDetails.notes}
                    onChange={(e) => setBookingDetails({ ...bookingDetails, notes: e.target.value })}
                    className="w-full px-4 py-3 bg-black/50 border border-[#9EFF00]/20 rounded-lg text-white focus:border-[#9EFF00] focus:outline-none"
                    rows="3"
                    placeholder="Any special requirements?"
                    data-testid="input-notes"
                  />
                </div>
              </form>
            </div>
          </div>

          {/* Right Column - Summary */}
          <div>
            <div className="feature-card sticky top-24">
              <h3 className="text-xl font-bold mb-6" style={{ fontFamily: 'Orbitron, sans-serif' }}>Booking Summary</h3>

              <div className="space-y-4 mb-6">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Date</span>
                  <span className="font-semibold">{format(selectedDate, 'EEE, dd MMM, yyyy')}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Day Type</span>
                  <span className="font-semibold text-[#9EFF00]">{isWeekend ? 'Weekend' : 'Weekday'}</span>
                </div>
              </div>

              <div className="border-t border-[#9EFF00]/20 pt-4 mb-6">
                <div className="text-sm text-gray-400 mb-2">Selected Slots:</div>
                {selectedSlots.length === 0 ? (
                  <p className="text-sm text-gray-500 italic">No slots selected yet</p>
                ) : (
                  <div className="space-y-2">
                    {selectedSlots.map((slot) => {
                      const price = getSlotPrice(selectedDate, slot.slot);
                      return (
                        <div key={slot.id} className="flex justify-between text-sm">
                          <span>{slot.time}</span>
                          <span className="text-[#9EFF00]">₹{price}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="border-t border-[#9EFF00]/20 pt-4 mb-6 space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-400">Total</span>
                  <span className="text-2xl font-black text-[#9EFF00]" style={{ fontFamily: 'Orbitron, sans-serif' }} data-testid="total-amount">
                    ₹{calculateTotal()}
                  </span>
                </div>
                <div className="bg-[#9EFF00]/10 p-3 rounded-lg">
                  <label className="flex items-center space-x-2 text-sm">
                    <input type="checkbox" defaultChecked className="rounded" />
                    <span>Pay advance only (30%)</span>
                  </label>
                  <div className="mt-2 text-sm">
                    <div className="flex justify-between font-semibold">
                      <span>Amount to pay</span>
                      <span className="text-[#9EFF00]" data-testid="advance-amount">₹{calculateAdvance()}</span>
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      Remaining ₹{calculateTotal() - calculateAdvance()} due at venue
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={handleBooking}
                disabled={selectedSlots.length === 0 || !bookingDetails.name || !bookingDetails.phone}
                className="w-full neon-button py-4 disabled:opacity-50 disabled:cursor-not-allowed"
                data-testid="proceed-to-pay-btn"
              >
                <CreditCard size={20} className="inline mr-2" />
                {selectedSlots.length === 0 ? 'Select Slots' : 'Proceed to Pay'}
              </button>

              <p className="text-xs text-center text-gray-400 mt-4">
                🔒 Secured payment • Instant WhatsApp confirmation
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPayment && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#0a0a0a] border-2 border-[#9EFF00] rounded-2xl p-8 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-2xl font-black mb-4 text-center" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              COMPLETE PAYMENT
            </h3>
            
            <div className="bg-white p-4 rounded-lg mb-4">
              <img 
                src="https://customer-assets.emergentagent.com/job_zen-antonelli-5/artifacts/jk0hfah0_WhatsApp%20Image%202026-07-11%20at%2012.10.11%20PM.jpeg"
                alt="Payment QR Code"
                className="w-full h-auto"
              />
            </div>

            <div className="text-center mb-4">
              <p className="text-gray-400 text-sm mb-2">Scan QR code with any UPI app</p>
              <p className="text-[#9EFF00] font-bold text-lg">UPI ID: bharathuvaraj85@okicici</p>
            </div>

            <div className="bg-[#9EFF00]/10 border border-[#9EFF00]/30 rounded-lg p-4 mb-4">
              <div className="flex justify-between mb-2">
                <span className="text-gray-400">Amount to Pay (30% advance)</span>
                <span className="text-[#9EFF00] text-xl font-bold">₹{calculateAdvance()}</span>
              </div>
              <div className="text-xs text-gray-500">
                Remaining ₹{calculateTotal() - calculateAdvance()} due at venue
              </div>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500 rounded-lg">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            <div className="space-y-3">
              <button
                onClick={handlePaymentComplete}
                disabled={submitting}
                className="w-full neon-button py-3 disabled:opacity-50"
                data-testid="confirm-payment-btn"
              >
                {submitting ? (
                  <><Loader className="animate-spin inline mr-2" size={16} /> Processing...</>
                ) : (
                  "I've Completed Payment"
                )}
              </button>
              <button
                onClick={() => setShowPayment(false)}
                disabled={submitting}
                className="w-full py-3 bg-white/5 border border-white/20 text-white rounded-lg hover:bg-white/10 transition-all font-semibold disabled:opacity-50"
              >
                Cancel
              </button>
            </div>

            <p className="text-xs text-center text-gray-500 mt-4">
              After payment, click "I've Completed Payment" to confirm your booking
            </p>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmation && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#0a0a0a] border-2 border-[#9EFF00] rounded-2xl p-8 max-w-md w-full text-center">
            <CheckCircle size={64} className="text-[#9EFF00] mx-auto mb-4" />
            <h3 className="text-2xl font-black mb-2" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              BOOKING CONFIRMED!
            </h3>
            {confirmedBookingId && (
              <div className="bg-[#9EFF00]/10 border border-[#9EFF00]/30 rounded-lg p-3 mb-4">
                <p className="text-xs text-gray-400 mb-1">Booking ID</p>
                <p className="text-[#9EFF00] font-mono font-bold">{confirmedBookingId}</p>
              </div>
            )}
            <p className="text-gray-400 mb-6">
              📲 WhatsApp confirmation sent to {bookingDetails.phone}
            </p>
            <button
              onClick={() => setShowConfirmation(false)}
              className="neon-button"
              data-testid="close-confirmation-btn"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

export default BookingSystem;