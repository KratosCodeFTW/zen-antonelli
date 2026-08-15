import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { X } from 'lucide-react';

const shots = [
  {
    src: 'https://images.unsplash.com/photo-1556056504-5c7696c4c28d?w=1600&q=90',
    label: 'The Pitch',
    caption: 'Match-grade synthetic turf, laid to FIFA specs.',
  },
  {
    src: 'https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?w=1600&q=90',
    label: 'After Dark',
    caption: 'Sodium-white floodlights burn at 1,200 lux.',
  },
  {
    src: 'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=1600&q=90',
    label: 'On the Ball',
    caption: 'Weekend league, Saturday 21:00.',
  },
  {
    src: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=1600&q=90',
    label: 'Drills',
    caption: 'Cricket nets & bowling machine on the far end.',
  },
];

function Frame({ shot, index }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-10%', '10%']);
  const isTall = index % 2 === 0;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      className={`relative overflow-hidden ${isTall ? 'aspect-[3/4]' : 'aspect-[4/3]'}`}
    >
      <motion.img
        src={shot.src}
        alt={shot.label}
        style={{ y, scale: 1.15 }}
        className="absolute inset-0 h-full w-full object-cover"
      />
      {/* darken */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
      {/* label */}
      <div className="absolute left-4 bottom-4 right-4 flex items-end justify-between text-white">
        <div>
          <div className="text-[10px] uppercase tracking-[0.35em] text-[#9EFF00]" style={{ fontFamily: 'Orbitron, sans-serif' }}>
            {String(index + 1).padStart(2, '0')} — {shot.label}
          </div>
          <div className="mt-1 text-sm text-white/80 max-w-[280px]">{shot.caption}</div>
        </div>
        <div className="hidden md:block text-[10px] tracking-widest text-white/50" style={{ fontFamily: 'Orbitron, sans-serif' }}>
          ↗ view
        </div>
      </div>
      {/* corner ticks */}
      <div className="pointer-events-none absolute left-2 top-2 h-3 w-3 border-l border-t border-[#9EFF00]" />
      <div className="pointer-events-none absolute right-2 top-2 h-3 w-3 border-r border-t border-[#9EFF00]" />
    </motion.div>
  );
}

export default function Gallery() {
  const [open, setOpen] = useState(null);

  return (
    <section id="gallery" className="relative bg-black py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-6 md:px-12 lg:px-16">
        {/* Head */}
        <div className="flex items-end justify-between border-b border-white/10 pb-8">
          <div>
            <div className="text-[10px] uppercase tracking-[0.4em] text-white/40" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              § Field notes
            </div>
            <h2
              className="mt-4 font-black leading-[0.95] tracking-tight text-white"
              style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 'clamp(2rem, 5vw, 5rem)' }}
            >
              Shot on
              <br />
              <span className="text-[#9EFF00]">a real Tuesday.</span>
            </h2>
          </div>
          <div className="hidden md:block text-right text-xs text-white/40" style={{ fontFamily: 'Orbitron, sans-serif' }}>
            04 / FRAMES
          </div>
        </div>

        {/* Editorial grid */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-7">
            <div onClick={() => setOpen(shots[0])} className="cursor-pointer">
              <Frame shot={shots[0]} index={0} />
            </div>
          </div>
          <div className="md:col-span-5 md:pt-24">
            <div onClick={() => setOpen(shots[1])} className="cursor-pointer">
              <Frame shot={shots[1]} index={1} />
            </div>
          </div>
          <div className="md:col-span-5">
            <div onClick={() => setOpen(shots[2])} className="cursor-pointer">
              <Frame shot={shots[2]} index={2} />
            </div>
          </div>
          <div className="md:col-span-7 md:pt-24">
            <div onClick={() => setOpen(shots[3])} className="cursor-pointer">
              <Frame shot={shots[3]} index={3} />
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox */}
      {open && (
        <div
          onClick={() => setOpen(null)}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/95 backdrop-blur-md p-6"
        >
          <button
            onClick={() => setOpen(null)}
            className="absolute right-6 top-6 text-white hover:text-[#9EFF00]"
          >
            <X size={32} />
          </button>
          <img src={open.src} alt={open.label} className="max-h-full max-w-full rounded-md" />
        </div>
      )}
    </section>
  );
}
