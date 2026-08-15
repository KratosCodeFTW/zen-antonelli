import React, { useState } from 'react';
import { Phone, MessageCircle, MapPin, Clock, Mail, Send, AlertCircle } from 'lucide-react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await axios.post(`${API}/contact`, formData);
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        setFormData({ name: '', phone: '', subject: '', message: '' });
      }, 3000);
    } catch (err) {
      console.error('Contact form error:', err);
      setError(err.response?.data?.detail || 'Failed to send message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleWhatsApp = () => {
    const message = `Hi! I'd like to book a slot at Apex Sports Arena.\n\nName: ${formData.name}\nPhone: ${formData.phone}\nSubject: ${formData.subject}\nMessage: ${formData.message}`;
    window.open(`https://wa.me/919361932501?text=${encodeURIComponent(message)}`, '_blank');
  };

  return (
    <section id="contact" className="py-20 md:py-32 bg-gradient-to-b from-[#0a0a0a] to-black relative">
      <div className="container mx-auto px-4 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-block px-4 py-2 rounded-full border border-[#9EFF00]/30 bg-[#9EFF00]/10 mb-4">
            <span className="text-sm font-bold text-[#9EFF00] tracking-widest" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              GET IN TOUCH
            </span>
          </div>
          <h2 className="text-4xl md:text-6xl font-black mb-4" style={{ fontFamily: 'Orbitron, sans-serif' }}>
            CONTACT
            <span className="block text-[#9EFF00] neon-glow">US</span>
          </h2>
          <p className="text-gray-400 text-lg">
            We're here to help - reach us anytime
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
          {/* Contact Info */}
          <div className="space-y-6">
            <div className="feature-card group cursor-pointer">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-lg bg-[#9EFF00]/10 flex items-center justify-center flex-shrink-0 group-hover:bg-[#9EFF00] transition-colors">
                  <Phone className="text-[#9EFF00] group-hover:text-black transition-colors" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2" style={{ fontFamily: 'Orbitron, sans-serif' }}>Call Us</h3>
                  <a href="tel:+919361932501" className="text-[#9EFF00] hover:underline text-lg">
                    +91 93619 32501
                  </a>
                  <p className="text-gray-400 text-sm mt-1">Available 24/7 for bookings</p>
                </div>
              </div>
            </div>

            <div className="feature-card group cursor-pointer" onClick={() => window.open('https://wa.me/919361932501', '_blank')}>
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-lg bg-[#9EFF00]/10 flex items-center justify-center flex-shrink-0 group-hover:bg-[#9EFF00] transition-colors">
                  <MessageCircle className="text-[#9EFF00] group-hover:text-black transition-colors" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2" style={{ fontFamily: 'Orbitron, sans-serif' }}>WhatsApp</h3>
                  <span className="text-[#9EFF00] hover:underline text-lg cursor-pointer">
                    Chat on WhatsApp
                  </span>
                  <p className="text-gray-400 text-sm mt-1">Instant booking confirmation</p>
                </div>
              </div>
            </div>

            <div className="feature-card group">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-lg bg-[#9EFF00]/10 flex items-center justify-center flex-shrink-0 group-hover:bg-[#9EFF00] transition-colors">
                  <MapPin className="text-[#9EFF00] group-hover:text-black transition-colors" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2" style={{ fontFamily: 'Orbitron, sans-serif' }}>Location</h3>
                  <p className="text-gray-300 text-lg">Apex Sports Arena</p>
                  <p className="text-gray-400 text-sm mt-1">Chennai, Tamil Nadu</p>
                </div>
              </div>
            </div>

            <div className="feature-card group">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-lg bg-[#9EFF00]/10 flex items-center justify-center flex-shrink-0 group-hover:bg-[#9EFF00] transition-colors">
                  <Clock className="text-[#9EFF00] group-hover:text-black transition-colors" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2" style={{ fontFamily: 'Orbitron, sans-serif' }}>Hours</h3>
                  <p className="text-[#9EFF00] text-lg font-semibold">Open 24/7</p>
                  <p className="text-gray-400 text-sm mt-1">365 days a year</p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="feature-card">
            <h3 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              Send us a Message
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-400 mb-2">Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 bg-black/50 border border-[#9EFF00]/20 rounded-lg text-white focus:border-[#9EFF00] focus:outline-none transition-colors"
                  placeholder="Your name"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-400 mb-2">Phone *</label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-3 bg-black/50 border border-[#9EFF00]/20 rounded-lg text-white focus:border-[#9EFF00] focus:outline-none transition-colors"
                  placeholder="+91 98765 43210"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-400 mb-2">Subject</label>
                <input
                  type="text"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full px-4 py-3 bg-black/50 border border-[#9EFF00]/20 rounded-lg text-white focus:border-[#9EFF00] focus:outline-none transition-colors"
                  placeholder="What's this about?"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-400 mb-2">Message *</label>
                <textarea
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  rows="4"
                  className="w-full px-4 py-3 bg-black/50 border border-[#9EFF00]/20 rounded-lg text-white focus:border-[#9EFF00] focus:outline-none transition-colors resize-none"
                  placeholder="Your message..."
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={handleWhatsApp}
                  className="flex-1 px-6 py-3 bg-[#25D366] hover:bg-[#20BA5A] text-white rounded-lg font-bold transition-colors flex items-center justify-center space-x-2"
                  style={{ fontFamily: 'Orbitron, sans-serif' }}
                  data-testid="whatsapp-btn"
                >
                  <MessageCircle size={20} />
                  <span>Send via WhatsApp</span>
                </button>
                <button
                  type="submit"
                  className="flex-1 neon-button flex items-center justify-center space-x-2"
                  disabled={submitting || submitted}
                  data-testid="send-message-btn"
                >
                  <Send size={20} />
                  <span>{submitting ? 'Sending...' : submitted ? 'Sent!' : 'Send Message'}</span>
                </button>
              </div>
            </form>

            {error && (
              <div className="mt-4 p-4 bg-red-500/10 border border-red-500 rounded-lg flex items-start space-x-2">
                <AlertCircle className="text-red-500 flex-shrink-0 mt-0.5" size={18} />
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            {submitted && (
              <div className="mt-4 p-4 bg-[#9EFF00]/10 border border-[#9EFF00] rounded-lg text-center" data-testid="contact-success">
                <p className="text-[#9EFF00] font-semibold">Message sent successfully! We'll get back to you soon.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;