import React from 'react';
import { motion } from 'framer-motion';

const quotes = [
  {
    q: '"Best turf in Chennai. Booked at 2am, the lights were on, the pitch was ready. That never happens anywhere else."',
    who: 'Karthik R.',
    role: 'Regular · Sundays 6pm',
  },
  {
    q: '"Booking is one screen. No calls, no back-and-forth. We book Friday nights three weeks out and never worry about it."',
    who: 'Arun M.',
    role: 'Team captain · APX FC',
  },
  {
    q: '"7v7 is proper size. Cricket nets are actually usable. And the shower works — that\u2019s the real bar."',
    who: 'Priya S.',
    role: 'Weekend league organiser',
  },
];

export default function Testimonials() {
  return (
    <section className="relative bg-black py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-6 md:px-12 lg:px-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.8 }}
          className="flex items-end justify-between border-b border-white/10 pb-8"
        >
          <div>
            <div className="text-[10px] uppercase tracking-[0.4em] text-white/40" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              § On record
            </div>
            <h2
              className="mt-4 font-black leading-[0.95] tracking-tight text-white"
              style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 'clamp(2rem, 5vw, 5rem)' }}
            >
              What the
              <br />
              <span className="text-[#9EFF00]">regulars say.</span>
            </h2>
          </div>
          <div className="hidden md:block text-right text-xs text-white/40" style={{ fontFamily: 'Orbitron, sans-serif' }}>
            03 / VOICES
          </div>
        </motion.div>

        <div className="mt-16 grid grid-cols-1 gap-16 md:grid-cols-3 md:gap-10">
          {quotes.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, delay: i * 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="relative"
            >
              <div
                className="absolute -top-8 -left-2 text-[#9EFF00]/30 font-black leading-none"
                style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '6rem' }}
              >
                "
              </div>
              <p
                className="relative text-white/85 leading-relaxed text-lg md:text-xl"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                {t.q}
              </p>
              <div className="mt-6 border-t border-white/10 pt-4">
                <div
                  className="text-white text-sm font-bold tracking-wide"
                  style={{ fontFamily: 'Orbitron, sans-serif' }}
                >
                  {t.who}
                </div>
                <div className="text-[10px] uppercase tracking-[0.3em] text-white/40 mt-1">{t.role}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
