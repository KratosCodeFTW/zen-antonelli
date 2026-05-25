import React, { useEffect, useRef } from 'react';
import { ChevronDown, Clock, MapPin, Star } from 'lucide-react';
import { stats } from '../mock';

const Hero = () => {
  const ballRef = useRef(null);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (ballRef.current) {
        const { clientX, clientY } = e;
        const { innerWidth, innerHeight } = window;
        const x = (clientX / innerWidth - 0.5) * 20;
        const y = (clientY / innerHeight - 0.5) * 20;
        ballRef.current.style.transform = `translate(${x}px, ${y}px) rotateX(${y * 2}deg) rotateY(${x * 2}deg)`;
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const scrollToBooking = () => {
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="home" className="hero-section relative grain-overlay">
      {/* Animated background grid */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(#9EFF00 1px, transparent 1px), linear-gradient(90deg, #9EFF00 1px, transparent 1px)',
          backgroundSize: '50px 50px'
        }}></div>
      </div>

      {/* 3D Floating Elements */}
      <div className="absolute top-20 right-10 w-32 h-32 opacity-20">
        <div ref={ballRef} className="w-full h-full rounded-full bg-gradient-to-br from-[#9EFF00] to-transparent blur-2xl floating-ball"></div>
      </div>

      <div className="container mx-auto px-4 lg:px-8 relative z-10">
        <div className="max-w-5xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full border border-[#9EFF00]/30 bg-[#9EFF00]/10 mb-8 animate-pulse">
            <MapPin size={16} className="text-[#9EFF00]" />
            <span className="text-sm font-semibold text-[#9EFF00] tracking-wider" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              CHENNAI'S PREMIUM SPORTS ARENA • OPEN 24/7
            </span>
          </div>

          {/* Main Heading */}
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black mb-6 leading-tight">
            <span className="block text-white" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              BOOK YOUR
            </span>
            <span className="block glitch" style={{ 
              fontFamily: 'Orbitron, sans-serif',
              background: 'linear-gradient(135deg, #9EFF00 0%, #7acc00 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              textShadow: '0 0 80px rgba(158, 255, 0, 0.5)'
            }}>
              GAME AT APEX
            </span>
          </h1>

          {/* Tagline */}
          <p className="text-xl md:text-2xl text-gray-300 mb-4 tracking-wide" style={{ fontFamily: 'Orbitron, sans-serif' }}>
            PLAY. COMPETE. CONQUER.
          </p>

          {/* Description */}
          <p className="text-lg text-gray-400 mb-12 max-w-2xl mx-auto">
            Experience championship-grade turf and cricket nets under professional floodlights. 
            Football 5v5 & 7v7 pitches, cricket practice nets available 24/7.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <button
              onClick={scrollToBooking}
              className="neon-button text-lg px-8 py-4"
            >
              Book Now →
            </button>
            <button
              onClick={() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-8 py-4 bg-white/5 border border-white/20 text-white rounded-lg hover:bg-white/10 transition-all font-semibold text-lg"
              style={{ fontFamily: 'Orbitron, sans-serif' }}
            >
              View Pricing
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="feature-card text-center"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="text-3xl md:text-4xl font-black text-[#9EFF00] mb-2" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                  {stat.number}
                </div>
                <div className="text-sm text-gray-400 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
        <ChevronDown size={32} className="text-[#9EFF00]" />
      </div>
    </section>
  );
};

export default Hero;