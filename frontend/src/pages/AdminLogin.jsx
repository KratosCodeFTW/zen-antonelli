import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

// REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
export default function AdminLogin() {
  const handleLogin = () => {
    const redirectUrl = window.location.origin + '/admin';
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden flex items-center justify-center px-6">
      {/* bg glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(158,255,0,0.15),transparent_60%)]" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            'linear-gradient(#9EFF00 1px, transparent 1px), linear-gradient(90deg, #9EFF00 1px, transparent 1px)',
          backgroundSize: '80px 80px',
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-md text-center"
      >
        <div className="mb-8 inline-block">
          <div className="relative mx-auto h-10 w-10">
            <div className="absolute inset-0 rotate-45 border-2 border-[#9EFF00]" />
            <div className="absolute inset-[10px] rotate-45 bg-[#9EFF00]" />
          </div>
        </div>

        <div className="text-[10px] uppercase tracking-[0.4em] text-white/40 mb-4" style={{ fontFamily: 'Orbitron, sans-serif' }}>
          § Staff only
        </div>
        <h1
          className="font-black leading-[0.95] tracking-tight text-white mb-4"
          style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 'clamp(2rem, 5vw, 3.5rem)' }}
        >
          Apex
          <br />
          <span className="text-[#9EFF00]">Control room.</span>
        </h1>
        <p className="text-white/60 max-w-sm mx-auto mb-10">
          Sign in with a whitelisted Google account to view and manage bookings.
        </p>

        <button
          onClick={handleLogin}
          data-testid="google-login-btn"
          className="inline-flex items-center gap-3 rounded-full bg-white text-black px-6 py-3.5 font-bold hover:bg-[#9EFF00] transition-colors"
          style={{ fontFamily: 'Orbitron, sans-serif' }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.5 12.3c0-.9-.1-1.5-.2-2.2H12v4.2h6.1c-.1 1-.8 2.6-2.3 3.6l3.4 2.6c2-1.9 3.3-4.6 3.3-8.2z"/>
            <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.4-2.6c-.9.6-2.2 1.1-3.9 1.1-3 0-5.5-2-6.4-4.7l-3.5 2.7C3.9 20.5 7.6 23 12 23z"/>
            <path fill="#FBBC05" d="M5.6 13.6c-.2-.6-.4-1.3-.4-2 0-.7.1-1.4.3-2l-3.5-2.7C1.3 8.4 1 10.1 1 12s.3 3.6 1 5.1l3.6-2.7z"/>
            <path fill="#EA4335" d="M12 5.4c2.2 0 3.6 1 4.5 1.8L19.6 4C17.5 2.1 14.9 1 12 1 7.6 1 3.9 3.5 2 7.1L5.6 9.6C6.5 6.9 9 5.4 12 5.4z"/>
          </svg>
          Sign in with Google
        </button>

        <div className="mt-10 text-xs text-white/40">
          <Link to="/" className="hover:text-[#9EFF00] transition-colors">
            ← back to site
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
