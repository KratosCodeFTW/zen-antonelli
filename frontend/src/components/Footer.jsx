import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative bg-black border-t border-white/10">
      {/* Giant word */}
      <div className="mx-auto max-w-[1400px] px-6 md:px-12 lg:px-16 pt-24 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="border-b border-white/10 pb-16"
        >
          <div
            className="font-black leading-[0.85] tracking-tight text-white/95"
            style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 'clamp(3.5rem, 15vw, 16rem)' }}
          >
            APEX<span className="text-[#9EFF00]">.</span>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 gap-10 py-16 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="text-[10px] uppercase tracking-[0.4em] text-white/40 mb-4" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              §  About
            </div>
            <p className="text-white/70 leading-relaxed max-w-md">
              Chennai's 24-hour multi-sport arena. Football, cricket, one flat rate,
              floodlights on for as long as you want to keep playing.
            </p>
          </div>

          <div className="md:col-span-3">
            <div className="text-[10px] uppercase tracking-[0.4em] text-white/40 mb-4" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              § Navigate
            </div>
            <ul className="space-y-3 text-sm text-white/70">
              {['home', 'features', 'booking', 'pricing', 'gallery', 'contact'].map((id) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="capitalize hover:text-[#9EFF00] transition-colors"
                  >
                    → {id === 'features' ? 'Manifesto' : id === 'gallery' ? 'Frames' : id === 'pricing' ? 'Rates' : id}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <div className="text-[10px] uppercase tracking-[0.4em] text-white/40 mb-4" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              § Facilities
            </div>
            <ul className="space-y-3 text-sm text-white/70">
              <li>⚽  Football turfs — 5v5 & 7v7</li>
              <li>🏏  Cricket practice nets</li>
              <li>💡  1200-lux floodlights</li>
              <li>🚿  Changing rooms & showers</li>
              <li>🚗  Free parking · 24/7 CCTV</li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-t border-white/10 py-8 text-xs text-white/40" style={{ fontFamily: 'Orbitron, sans-serif' }}>
          <div>© {year} Apex Sports Arena. Chennai, IN.</div>
          <div className="flex items-center gap-6 uppercase tracking-[0.3em]">
            <a href="tel:+919361932501" className="hover:text-[#9EFF00] transition-colors">+91 93619 32501</a>
            <a href="https://wa.me/919361932501" target="_blank" rel="noreferrer" className="hover:text-[#9EFF00] transition-colors">WhatsApp</a>
            <Link to="/admin" className="hover:text-[#9EFF00] transition-colors">Staff</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
