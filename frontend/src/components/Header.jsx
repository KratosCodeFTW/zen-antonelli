import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';

const nav = [
  { label: 'Home', id: 'home' },
  { label: 'Manifesto', id: 'features' },
  { label: 'Book', id: 'booking' },
  { label: 'Rates', id: 'pricing' },
  { label: 'Frames', id: 'gallery' },
  { label: 'Contact', id: 'contact' },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (id) => {
    setOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const onHomePage = location.pathname === '/';

  return (
    <>
      <motion.header
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled || !onHomePage ? 'bg-black/70 backdrop-blur-xl border-b border-white/10' : 'bg-transparent'
        }`}
      >
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-5 md:px-12 lg:px-16">
          {/* Logo lockup */}
          <Link to="/" className="flex items-center gap-3">
            <div className="relative h-7 w-7">
              <div className="absolute inset-0 rotate-45 border-2 border-[#9EFF00]" />
              <div className="absolute inset-[7px] rotate-45 bg-[#9EFF00]" />
            </div>
            <div className="leading-none">
              <div
                className="text-sm font-black tracking-[0.15em] text-white"
                style={{ fontFamily: 'Orbitron, sans-serif' }}
              >
                APEX
              </div>
              <div
                className="text-[9px] tracking-[0.35em] text-[#9EFF00]"
                style={{ fontFamily: 'Orbitron, sans-serif' }}
              >
                SPORTS · ARENA
              </div>
            </div>
          </Link>

          {/* Desktop nav */}
          {onHomePage && (
            <nav
              className="hidden md:flex items-center gap-8 text-[11px] uppercase tracking-[0.3em] text-white/70"
              style={{ fontFamily: 'Orbitron, sans-serif' }}
            >
              {nav.map((n) => (
                <button
                  key={n.id}
                  onClick={() => scrollTo(n.id)}
                  className="relative transition-colors hover:text-white"
                >
                  <span>{n.label}</span>
                  <span className="absolute -bottom-1 left-0 h-px w-0 bg-[#9EFF00] transition-all duration-500 group-hover:w-full" />
                </button>
              ))}
            </nav>
          )}

          {/* Right actions */}
          <div className="flex items-center gap-3">
            {onHomePage ? (
              <button
                onClick={() => scrollTo('booking')}
                data-testid="header-book-btn"
                className="hidden md:inline-flex items-center gap-2 rounded-full bg-[#9EFF00] px-5 py-2.5 text-black text-[11px] font-bold uppercase tracking-[0.2em] hover:scale-[1.03] transition-transform"
                style={{ fontFamily: 'Orbitron, sans-serif' }}
              >
                Book →
              </button>
            ) : (
              <Link
                to="/"
                className="hidden md:inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-white text-[11px] font-bold uppercase tracking-[0.2em] hover:border-[#9EFF00] hover:text-[#9EFF00] transition-colors"
                style={{ fontFamily: 'Orbitron, sans-serif' }}
              >
                ← Home
              </Link>
            )}

            {/* Mobile toggle */}
            <button
              className="md:hidden relative h-8 w-8"
              onClick={() => setOpen((v) => !v)}
              aria-label="menu"
            >
              <span
                className={`absolute left-0 h-px w-8 bg-white transition-all duration-500 ${
                  open ? 'top-[15px] rotate-45' : 'top-2'
                }`}
              />
              <span
                className={`absolute left-0 h-px w-8 bg-white transition-all duration-500 ${
                  open ? 'top-[15px] -rotate-45' : 'top-5'
                }`}
              />
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile menu overlay */}
      <AnimatePresence>
        {open && onHomePage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0 z-40 md:hidden bg-black"
          >
            <div className="flex h-full flex-col justify-center gap-6 px-8">
              {nav.map((n, i) => (
                <motion.button
                  key={n.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 + i * 0.06 }}
                  onClick={() => scrollTo(n.id)}
                  className="text-left text-white font-black leading-none"
                  style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '3rem' }}
                >
                  {n.label}
                </motion.button>
              ))}
              <div className="pt-6 border-t border-white/10 text-[10px] uppercase tracking-[0.3em] text-white/50" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                +91 93619 32501 · CHENNAI
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
