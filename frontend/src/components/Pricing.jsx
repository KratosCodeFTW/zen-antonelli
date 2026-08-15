import React from 'react';
import { motion } from 'framer-motion';

const rows = [
  { label: 'Weekday Morning', hours: 'Mon–Fri · 07:00 → 17:00', price: 700, tag: 'BEST VALUE' },
  { label: 'Weekday Night', hours: 'Mon–Fri · 17:00 → 07:00', price: 900, tag: 'POPULAR' },
  { label: 'Weekend Morning', hours: 'Sat–Sun · 07:00 → 17:00', price: 800 },
  { label: 'Weekend Night', hours: 'Sat–Sun · 17:00 → 07:00', price: 1000, tag: 'PRIME TIME' },
];

export default function Pricing() {
  return (
    <section id="pricing" className="relative bg-black py-24 md:py-32">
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
            <div className="text-[10px] uppercase tracking-[0.4em] text-white/40" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              § Rates
            </div>
            <h2
              className="mt-4 font-black leading-[0.95] tracking-tight text-white"
              style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 'clamp(2rem, 5vw, 5rem)' }}
            >
              One flat rate.
              <br />
              <span className="text-[#9EFF00]">Everything in.</span>
            </h2>
          </div>
          <div className="hidden md:block text-right text-xs text-white/40" style={{ fontFamily: 'Orbitron, sans-serif' }}>
            04 / SLOTS
          </div>
        </motion.div>

        {/* Rows */}
        <ul className="mt-4 divide-y divide-white/10 border-b border-white/10">
          {rows.map((r, i) => (
            <motion.li
              key={r.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.7, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="group relative grid grid-cols-[auto_1fr_auto] items-center gap-6 py-8 md:py-12 cursor-pointer"
              onClick={() =>
                document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              <div
                className="text-xs md:text-sm text-white/40 tabular-nums"
                style={{ fontFamily: 'Orbitron, sans-serif' }}
              >
                0{i + 1}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-3 flex-wrap">
                  <span
                    className="font-black text-white leading-none"
                    style={{
                      fontFamily: 'Orbitron, sans-serif',
                      fontSize: 'clamp(1.6rem, 3.5vw, 3.4rem)',
                    }}
                  >
                    {r.label}
                  </span>
                  {r.tag && (
                    <span
                      className="rounded-full border border-[#9EFF00] px-2 py-1 text-[9px] tracking-[0.25em] text-[#9EFF00]"
                      style={{ fontFamily: 'Orbitron, sans-serif' }}
                    >
                      {r.tag}
                    </span>
                  )}
                </div>
                <div className="mt-2 text-xs md:text-sm text-white/50 tracking-wide">{r.hours}</div>
              </div>

              <div className="text-right">
                <div
                  className="font-black leading-none text-white group-hover:text-[#9EFF00] transition-colors"
                  style={{
                    fontFamily: 'Orbitron, sans-serif',
                    fontSize: 'clamp(1.6rem, 3.5vw, 3.4rem)',
                  }}
                >
                  ₹{r.price}
                </div>
                <div className="text-[10px] uppercase tracking-[0.3em] text-white/40 mt-1">per hour</div>
              </div>

              {/* hover accent line */}
              <span className="pointer-events-none absolute left-0 right-0 -bottom-px h-px origin-left scale-x-0 bg-[#9EFF00] transition-transform duration-700 group-hover:scale-x-100" />
            </motion.li>
          ))}
        </ul>

        <div className="mt-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-sm text-white/50">
          <p>
            All slots include the football turf, cricket nets, floodlights, changing rooms, showers, and parking.
          </p>
          <p className="text-[#9EFF00]">
            Pay 30% advance to lock the slot. Remainder due at the venue.
          </p>
        </div>
      </div>
    </section>
  );
}
