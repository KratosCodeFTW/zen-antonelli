import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Contact() {
  const [form, setForm] = useState({ name: '', phone: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await axios.post(`${API}/contact`, form);
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        setForm({ name: '', phone: '', subject: '', message: '' });
      }, 3000);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to send. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleWhatsApp = () => {
    const msg = `Hi, I'd like to book a slot at Apex.\n\nName: ${form.name}\nPhone: ${form.phone}\nSubject: ${form.subject}\nMessage: ${form.message}`;
    window.open(`https://wa.me/919361932501?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const input =
    'w-full bg-transparent border-0 border-b border-white/20 rounded-none px-0 py-4 text-white text-lg placeholder:text-white/30 focus:outline-none focus:border-[#9EFF00] transition-colors';

  return (
    <section id="contact" className="relative bg-black py-24 md:py-32 border-t border-white/10">
      <div className="mx-auto max-w-[1400px] px-6 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-16">
          {/* Left: BIG statement + info */}
          <div className="md:col-span-6 flex flex-col justify-between">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8 }}
            >
              <div className="text-[10px] uppercase tracking-[0.4em] text-white/40" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                § Reach out
              </div>
              <h2
                className="mt-4 font-black leading-[0.9] tracking-tight text-white"
                style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 'clamp(2.5rem, 6vw, 6rem)' }}
              >
                Ready to
                <br />
                <span className="text-[#9EFF00]">book in?</span>
              </h2>
              <p className="mt-6 max-w-md text-white/60 text-base leading-relaxed">
                Prefer to talk? Call us — someone's always around. Or drop us a message and we'll come back within the hour.
              </p>
            </motion.div>

            <div className="mt-12 space-y-6 border-t border-white/10 pt-8">
              <a
                href="tel:+919361932501"
                className="group grid grid-cols-[80px_1fr] items-center gap-6 py-4 border-b border-white/10"
              >
                <div className="text-[10px] uppercase tracking-[0.35em] text-white/40" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                  Call
                </div>
                <div className="text-white text-xl md:text-2xl font-bold group-hover:text-[#9EFF00] transition-colors" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                  +91 93619 32501
                </div>
              </a>
              <a
                href="https://wa.me/919361932501"
                target="_blank"
                rel="noreferrer"
                className="group grid grid-cols-[80px_1fr] items-center gap-6 py-4 border-b border-white/10"
              >
                <div className="text-[10px] uppercase tracking-[0.35em] text-white/40" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                  Msg
                </div>
                <div className="text-white text-xl md:text-2xl font-bold group-hover:text-[#9EFF00] transition-colors" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                  Chat on WhatsApp →
                </div>
              </a>
              <div className="grid grid-cols-[80px_1fr] items-center gap-6 py-4">
                <div className="text-[10px] uppercase tracking-[0.35em] text-white/40" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                  Here
                </div>
                <div className="text-white text-xl md:text-2xl font-bold" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                  Chennai, Tamil Nadu · 24/7
                </div>
              </div>
            </div>
          </div>

          {/* Right: form */}
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.8, delay: 0.15 }}
            onSubmit={handleSubmit}
            className="md:col-span-6 md:pl-10 md:border-l md:border-white/10"
          >
            <div className="text-[10px] uppercase tracking-[0.4em] text-white/40 mb-8" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              — Or send a note
            </div>

            <input
              className={input}
              placeholder="Your name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              data-testid="contact-name"
            />
            <input
              className={`${input} mt-4`}
              placeholder="Phone (+91...)"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              data-testid="contact-phone"
            />
            <input
              className={`${input} mt-4`}
              placeholder="Subject (optional)"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
            />
            <textarea
              className={`${input} mt-4 resize-none`}
              rows="4"
              placeholder="What's up?"
              required
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              data-testid="contact-message"
            />

            {error && (
              <div className="mt-4 flex items-start gap-2 text-sm text-red-400">
                <AlertCircle size={16} className="mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <button
                type="submit"
                disabled={submitting || submitted}
                data-testid="send-message-btn"
                className="flex-1 rounded-full bg-[#9EFF00] px-8 py-4 text-black font-bold uppercase tracking-[0.15em] text-sm hover:scale-[1.02] transition-transform disabled:opacity-50"
                style={{ fontFamily: 'Orbitron, sans-serif' }}
              >
                {submitting ? 'Sending…' : submitted ? '✓ Sent' : 'Send Message'}
              </button>
              <button
                type="button"
                onClick={handleWhatsApp}
                data-testid="whatsapp-btn"
                className="flex-1 rounded-full border border-white/25 px-8 py-4 text-white font-bold uppercase tracking-[0.15em] text-sm hover:border-[#9EFF00] hover:text-[#9EFF00] transition-colors"
                style={{ fontFamily: 'Orbitron, sans-serif' }}
              >
                WhatsApp Instead
              </button>
            </div>

            {submitted && (
              <div
                data-testid="contact-success"
                className="mt-4 rounded-md border border-[#9EFF00]/40 bg-[#9EFF00]/10 px-4 py-3 text-sm text-[#9EFF00]"
              >
                Message sent — we'll be back within the hour.
              </div>
            )}
          </motion.form>
        </div>
      </div>
    </section>
  );
}
