import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

const chapters = [
  {
    n: '01',
    title: 'A pitch, not a fixture list.',
    body:
      "We built one place with one rule — the turf is always ready. No waiting lists, no locked doors. Roll up at 2am or 6pm. Apex opens the same.",
    img: 'https://images.unsplash.com/photo-1556056504-5c7696c4c28d?w=1600&q=90',
  },
  {
    n: '02',
    title: 'Chennai\u2019s only 24-hour arena.',
    body:
      'FIFA-grade turf under stadium-spec floodlights. Regulation nets for cricket. Locker rooms, showers, and a car park with round-the-clock CCTV.',
    img: 'https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?w=1600&q=90',
  },
  {
    n: '03',
    title: 'Priced like a coffee. Played like a final.',
    body:
      'From \u20b9700 an hour on a weekday morning to \u20b91000 on a weekend night — one flat rate, no add-ons, all facilities included, every time.',
    img: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=1600&q=90',
  },
];

function Chapter({ ch, index }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const imgY = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);
  const imgScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.05, 1, 1.05]);
  const isReversed = index % 2 === 1;

  return (
    <div ref={ref} className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-16 py-16 md:py-28">
      <div className={`md:col-span-6 ${isReversed ? 'md:order-2' : ''}`}>
        <div className="relative aspect-[4/5] w-full overflow-hidden">
          <motion.img
            src={ch.img}
            alt={ch.title}
            style={{ y: imgY, scale: imgScale }}
            className="absolute inset-0 h-full w-full object-cover grayscale contrast-125"
          />
          {/* subtle green tint */}
          <div className="pointer-events-none absolute inset-0 bg-[#9EFF00]/5 mix-blend-color-dodge" />
          {/* corner ticks */}
          <div className="absolute left-3 top-3 h-4 w-4 border-l border-t border-[#9EFF00]" />
          <div className="absolute right-3 top-3 h-4 w-4 border-r border-t border-[#9EFF00]" />
          <div className="absolute left-3 bottom-3 h-4 w-4 border-l border-b border-[#9EFF00]" />
          <div className="absolute right-3 bottom-3 h-4 w-4 border-r border-b border-[#9EFF00]" />
        </div>
      </div>

      <div className={`md:col-span-6 flex items-center ${isReversed ? 'md:order-1' : ''}`}>
        <div className="w-full">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <div
              className="text-[#9EFF00] text-xs tracking-[0.4em] mb-6"
              style={{ fontFamily: 'Orbitron, sans-serif' }}
            >
              CH · {ch.n}
            </div>
            <h3
              className="font-black leading-[0.95] text-white"
              style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 'clamp(2rem, 4vw, 4rem)' }}
            >
              {ch.title}
            </h3>
            <p className="mt-6 max-w-xl text-base md:text-lg text-white/60 leading-relaxed">
              {ch.body}
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default function Manifesto() {
  return (
    <section id="features" className="relative bg-black">
      <div className="mx-auto max-w-[1400px] px-6 md:px-12 lg:px-16">
        {/* Section head */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.8 }}
          className="flex items-end justify-between gap-6 border-b border-white/10 py-8 pt-24"
        >
          <div>
            <div className="text-[10px] uppercase tracking-[0.4em] text-white/40" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              § Manifesto
            </div>
            <h2
              className="mt-4 font-black tracking-tight text-white"
              style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 'clamp(2rem, 5vw, 5rem)' }}
            >
              Three things we
              <br />
              refuse to compromise.
            </h2>
          </div>
          <div className="hidden md:block text-right text-xs text-white/40" style={{ fontFamily: 'Orbitron, sans-serif' }}>
            03 / CHAPTERS
          </div>
        </motion.div>

        {chapters.map((ch, i) => (
          <Chapter key={ch.n} ch={ch} index={i} />
        ))}
      </div>
    </section>
  );
}
