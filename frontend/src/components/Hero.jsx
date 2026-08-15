import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useMotionValue, useSpring } from 'framer-motion';

/**
 * Kinetic hero:
 *  - masked line-by-line reveal on load
 *  - real product photography (spotlight-clipped, parallax layer)
 *  - subtle 3D tilt on the accent word driven by mouse
 *  - long stat ticker at the bottom
 */
export default function Hero() {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const heroImgY = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const heroImgScale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);
  const heroTextY = useTransform(scrollYProgress, [0, 1], ['0%', '-25%']);
  const heroFade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  // Mouse-driven tilt for the accent word
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [10, -10]), { stiffness: 120, damping: 15 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), { stiffness: 120, damping: 15 });

  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  // Reveal variants
  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.09, delayChildren: 0.15 } },
  };
  const lineWrap = {
    hidden: { opacity: 1 },
    show: { opacity: 1 },
  };
  const line = {
    hidden: { y: '110%', opacity: 0 },
    show: { y: '0%', opacity: 1, transition: { duration: 1.0, ease: [0.16, 1, 0.3, 1] } },
  };

  const scrollToBooking = () => {
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      ref={sectionRef}
      id="home"
      onMouseMove={onMove}
      className="relative min-h-[100svh] w-full overflow-hidden bg-black text-white"
    >
      {/* Background: real product photograph, spotlight-clipped */}
      <motion.div
        style={{ y: heroImgY, scale: heroImgScale, opacity: heroFade }}
        className="absolute inset-0 z-0"
      >
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1556056504-5c7696c4c28d?w=2400&q=90')",
            filter: 'saturate(0.85) contrast(1.1)',
          }}
        />
        {/* spotlight vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 90% 70% at 50% 50%, transparent 0%, rgba(0,0,0,0.55) 50%, rgba(0,0,0,0.95) 90%)',
          }}
        />
        {/* neon wash */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_75%,rgba(158,255,0,0.18),transparent_55%)]" />
      </motion.div>

      {/* Fine grid overlay */}
      <div
        className="pointer-events-none absolute inset-0 z-[1] opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(#9EFF00 1px, transparent 1px), linear-gradient(90deg, #9EFF00 1px, transparent 1px)',
          backgroundSize: '80px 80px',
        }}
      />

      {/* Grain */}
      <div
        className="pointer-events-none absolute inset-0 z-[2] opacity-[0.06] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      {/* Content */}
      <motion.div
        style={{ y: heroTextY, opacity: heroFade }}
        className="relative z-10 flex min-h-[100svh] flex-col justify-between px-6 pb-10 pt-32 md:px-12 lg:px-16"
      >
        {/* Top eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.6 }}
          className="flex items-center justify-between text-[10px] uppercase tracking-[0.35em] text-white/60"
          style={{ fontFamily: 'Orbitron, sans-serif' }}
        >
          <span>Chennai · IN</span>
          <span className="hidden md:inline">Est. 2025 — Open 24/7</span>
          <span className="text-[#9EFF00]">● LIVE</span>
        </motion.div>

        {/* Center masthead */}
        <motion.div variants={container} initial="hidden" animate="show" className="mx-auto max-w-[1400px] w-full">
          {/* Line 1 */}
          <div className="overflow-hidden">
            <motion.h1
              variants={line}
              className="font-black leading-[0.85] tracking-tight text-white"
              style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 'clamp(3.2rem, 11vw, 12rem)' }}
            >
              PLAY.
            </motion.h1>
          </div>

          {/* Line 2 with 3D tilt accent */}
          <div className="overflow-hidden">
            <motion.h1
              variants={line}
              className="font-black leading-[0.85] tracking-tight"
              style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 'clamp(3.2rem, 11vw, 12rem)' }}
            >
              <motion.span
                style={{ rotateX: rx, rotateY: ry, transformPerspective: 900, display: 'inline-block' }}
                className="text-[#9EFF00]"
              >
                COMPETE
              </motion.span>
              <span className="text-white">.</span>
            </motion.h1>
          </div>

          {/* Line 3 */}
          <div className="overflow-hidden">
            <motion.h1
              variants={line}
              className="font-black leading-[0.85] tracking-tight text-white"
              style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 'clamp(3.2rem, 11vw, 12rem)' }}
            >
              CONQUER.
            </motion.h1>
          </div>

          {/* Sub row */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-[1fr_auto] items-end gap-6">
            <div className="overflow-hidden max-w-xl">
              <motion.p
                variants={line}
                className="text-sm md:text-base text-white/70 leading-relaxed"
              >
                Apex Sports Arena — Chennai's floodlit, all-hours football turf & cricket net.
                Book by the hour. Play like the rest of the city is watching.
              </motion.p>
            </div>

            <div className="overflow-hidden">
              <motion.div variants={line} className="flex flex-wrap items-center gap-3">
                <button
                  onClick={scrollToBooking}
                  data-testid="hero-book-btn"
                  className="group relative inline-flex items-center gap-3 rounded-full bg-[#9EFF00] px-7 py-3 text-black font-bold uppercase tracking-[0.15em] text-sm transition-transform hover:scale-[1.03]"
                  style={{ fontFamily: 'Orbitron, sans-serif' }}
                >
                  Book a Slot
                  <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">→</span>
                </button>
                <a
                  href="#pricing"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="rounded-full border border-white/25 px-7 py-3 text-white text-sm font-semibold uppercase tracking-[0.15em] transition-colors hover:border-[#9EFF00] hover:text-[#9EFF00]"
                  style={{ fontFamily: 'Orbitron, sans-serif' }}
                >
                  See Rates
                </a>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Bottom stat row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.4, duration: 0.7 }}
          className="mx-auto mt-16 grid w-full max-w-[1400px] grid-cols-2 gap-y-6 border-t border-white/10 pt-6 md:grid-cols-4"
        >
          {[
            { k: '500+', v: 'Teams played' },
            { k: '24 / 7', v: 'Always open' },
            { k: '4.9 ★', v: 'Google rating' },
            { k: '2', v: 'Sports covered' },
          ].map((s, i) => (
            <div key={i} className="flex flex-col">
              <div className="text-3xl md:text-4xl font-black text-white" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                {s.k}
              </div>
              <div className="text-[10px] uppercase tracking-[0.3em] text-white/50 mt-1">{s.v}</div>
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* Scroll cue */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8 }}
        className="pointer-events-none absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-[10px] uppercase tracking-[0.4em] text-white/50"
        style={{ fontFamily: 'Orbitron, sans-serif' }}
      >
        Scroll ↓
      </motion.div>
    </section>
  );
}
