import React from 'react';
import { motion } from 'framer-motion';

/** Slow editorial marquee — the tagline breathes across the page. */
export default function Marquee() {
  const words = ['PLAY', '⚽', 'COMPETE', '★', 'CONQUER', '⚡', 'APEX', '●'];
  const row = [...words, ...words, ...words];

  return (
    <section aria-hidden className="relative overflow-hidden border-y border-white/10 bg-black py-10 md:py-14">
      <motion.div
        className="flex whitespace-nowrap"
        animate={{ x: ['0%', '-33.333%'] }}
        transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
      >
        {row.map((w, i) => (
          <span
            key={i}
            className="mx-8 md:mx-16 inline-flex items-center gap-6 font-black text-white/90"
            style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 'clamp(3rem, 8vw, 8rem)', letterSpacing: '-0.02em' }}
          >
            {w === '★' || w === '⚽' || w === '⚡' || w === '●' ? (
              <span className="text-[#9EFF00]">{w}</span>
            ) : (
              <span
                style={{
                  WebkitTextStroke: '1.5px #ffffff',
                  color: 'transparent',
                }}
              >
                {w}
              </span>
            )}
          </span>
        ))}
      </motion.div>
    </section>
  );
}
