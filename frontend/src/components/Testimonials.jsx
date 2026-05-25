import React from 'react';
import { Star } from 'lucide-react';
import { testimonials } from '../mock';

const Testimonials = () => {
  return (
    <section className="py-20 md:py-32 bg-black relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: 'radial-gradient(circle, #9EFF00 1px, transparent 1px)',
        backgroundSize: '40px 40px'
      }}></div>

      <div className="container mx-auto px-4 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-block px-4 py-2 rounded-full border border-[#9EFF00]/30 bg-[#9EFF00]/10 mb-4">
            <span className="text-sm font-bold text-[#9EFF00] tracking-widest" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              TESTIMONIALS
            </span>
          </div>
          <h2 className="text-4xl md:text-6xl font-black mb-4" style={{ fontFamily: 'Orbitron, sans-serif' }}>
            WHAT PLAYERS
            <span className="block text-[#9EFF00] neon-glow">SAY</span>
          </h2>
          <p className="text-gray-400 text-lg">
            Join hundreds of satisfied teams and players
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid md:grid-cols-3 gap-6 lg:gap-8 max-w-6xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <div
              key={testimonial.id}
              className="feature-card"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Rating */}
              <div className="flex space-x-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} size={20} className="text-[#9EFF00] fill-[#9EFF00]" />
                ))}
              </div>

              {/* Comment */}
              <p className="text-gray-300 mb-6 leading-relaxed">
                "{testimonial.comment}"
              </p>

              {/* Author */}
              <div className="flex items-center space-x-3 pt-4 border-t border-[#9EFF00]/20">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#9EFF00] to-[#7acc00] flex items-center justify-center">
                  <span className="text-black font-bold text-lg">{testimonial.avatar}</span>
                </div>
                <div>
                  <div className="font-bold text-white">{testimonial.name}</div>
                  <div className="text-sm text-gray-400">{testimonial.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Trust Badges */}
        <div className="mt-16 text-center">
          <div className="inline-flex flex-wrap items-center justify-center gap-8 text-gray-400">
            <div className="flex items-center space-x-2">
              <div className="text-4xl font-black text-[#9EFF00]" style={{ fontFamily: 'Orbitron, sans-serif' }}>4.9</div>
              <div className="text-left">
                <div className="flex space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={14} className="text-[#9EFF00] fill-[#9EFF00]" />
                  ))}
                </div>
                <div className="text-xs">Average Rating</div>
              </div>
            </div>
            <div className="h-8 w-px bg-[#9EFF00]/20"></div>
            <div>
              <div className="text-2xl font-black text-[#9EFF00]" style={{ fontFamily: 'Orbitron, sans-serif' }}>500+</div>
              <div className="text-xs">Happy Teams</div>
            </div>
            <div className="h-8 w-px bg-[#9EFF00]/20"></div>
            <div>
              <div className="text-2xl font-black text-[#9EFF00]" style={{ fontFamily: 'Orbitron, sans-serif' }}>24/7</div>
              <div className="text-xs">Always Open</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;