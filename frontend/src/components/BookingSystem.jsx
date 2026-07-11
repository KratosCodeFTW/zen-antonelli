import React, { useState } from 'react';
import { Calendar, Clock, CreditCard, CheckCircle } from 'lucide-react';
import { timeSlots, getSlotPrice } from '../mock';
import { Calendar as CalendarComponent } from './ui/calendar';
import { format } from 'date-fns';

const BookingSystem = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [filterCategory, setFilterCategory] = useState('all');
  const [bookingDetails, setBookingDetails] = useState({ name: '', phone: '', notes: '' });
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [showPayment, setShowPayment] = useState(false);

  const categories = [
    { id: 'all', label: 'All (24hrs)', icon: '🕐' },
    { id: 'morning', label: 'Morning (7am-5pm)', icon: '☀️' },
    { id: 'night', label: 'Night (5pm-7am)', icon: '🌙' }
  ];

  const toggleSlot = (slot) => {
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
    // Show payment modal first
    setShowPayment(true);
  };

  const handlePaymentComplete = () => {
    // Mock booking - in real app, this would call backend API after payment verification
    console.log('Booking:', {
      date: selectedDate,
      slots: selectedSlots,
      details: bookingDetails,
      total: calculateTotal(),
      advance: calculateAdvance()
    });
    setShowPayment(false);
    setShowConfirmation(true);
    setTimeout(() => {
      setShowConfirmation(false);
      // Reset form
      setSelectedSlots([]);
      setBookingDetails({ name: '', phone: '', notes: '' });
    }, 3000);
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
                    onSelect={setSelectedDate}
                    className="rounded-md"
                    disabled={(date) => date < new Date()}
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
              </div>

              {/* Category Filter */}
              <div className="flex flex-wrap gap-2 mb-6">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setFilterCategory(cat.id)}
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
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-96 overflow-y-auto pr-2">
                {filteredSlots.map((slot) => {
                  const isSelected = selectedSlots.find(s => s.id === slot.id);
                  const isBooked = Math.random() > 0.85; // Mock booked slots
                  const price = getSlotPrice(selectedDate, slot.slot);

                  return (
                    <button
                      key={slot.id}
                      onClick={() => !isBooked && toggleSlot(slot)}
                      disabled={isBooked}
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
                  <span className="text-2xl font-black text-[#9EFF00]" style={{ fontFamily: 'Orbitron, sans-serif' }}>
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
                      <span className="text-[#9EFF00]">₹{calculateAdvance()}</span>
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
          <div className="bg-[#0a0a0a] border-2 border-[#9EFF00] rounded-2xl p-8 max-w-md w-full">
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

            <div className="space-y-3">
              <button
                onClick={handlePaymentComplete}
                className="w-full neon-button py-3"
              >
                I've Completed Payment
              </button>
              <button
                onClick={() => setShowPayment(false)}
                className="w-full py-3 bg-white/5 border border-white/20 text-white rounded-lg hover:bg-white/10 transition-all font-semibold"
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
          <div className="bg-[#0a0a0a] border-2 border-[#9EFF00] rounded-2xl p-8 max-w-md w-full text-center animate-in">
            <CheckCircle size={64} className="text-[#9EFF00] mx-auto mb-4" />
            <h3 className="text-2xl font-black mb-2" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              BOOKING CONFIRMED!
            </h3>
            <p className="text-gray-400 mb-6">
              📲 WhatsApp confirmation sent to {bookingDetails.phone}
            </p>
            <button
              onClick={() => setShowConfirmation(false)}
              className="neon-button"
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