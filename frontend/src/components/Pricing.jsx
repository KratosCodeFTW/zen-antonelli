import React from 'react';
import { Check, Star } from 'lucide-react';

const Pricing = () => {
  const pricingPlans = [
    {
      name: 'Midnight Special',
      time: '12AM - 6AM',
      football5v5: 700,
      football7v7: 900,
      cricketSingle: 500,
      cricketDouble: 800,
      badge: 'LATE NIGHT',
      features: ['Late-night access', 'Full floodlights', 'Changing rooms', 'Free parking']
    },
    {
      name: 'Morning Slot',
      time: '6AM - 12PM',
      football5v5: 800,
      football7v7: 1000,
      cricketSingle: 600,
      cricketDouble: 900,
      features: ['Refreshing morning play', 'Full floodlights', 'Changing rooms', 'Free parking']
    },
    {
      name: 'Afternoon Slot',
      time: '12PM - 4PM',
      football5v5: 1000,
      football7v7: 1200,
      cricketSingle: 800,
      cricketDouble: 1100,
      badge: 'POPULAR',
      popular: true,
      features: ['Peak daytime', 'Full floodlights', 'Changing rooms', 'Café nearby']
    },
    {
      name: 'Evening Slot',
      time: '4PM - 8PM',
      football5v5: 1200,
      football7v7: 1400,
      cricketSingle: 1000,
      cricketDouble: 1300,
      badge: 'PRIME TIME',
      features: ['Most popular time', 'Full floodlights', 'Changing rooms', 'Free parking']
    },
    {
      name: 'Night Slot',
      time: '8PM - 12AM',
      football5v5: 900,
      football7v7: 1100,
      cricketSingle: 700,
      cricketDouble: 1000,
      features: ['Cool night play', 'Full floodlights', 'Changing rooms', 'Free parking']
    }
  ];

  return (
    <section id="pricing" className="py-20 md:py-32 bg-black relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#9EFF00]/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#9EFF00]/10 rounded-full blur-3xl"></div>

      <div className="container mx-auto px-4 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-block px-4 py-2 rounded-full border border-[#9EFF00]/30 bg-[#9EFF00]/10 mb-4">
            <span className="text-sm font-bold text-[#9EFF00] tracking-widest" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              TRANSPARENT PRICING
            </span>
          </div>
          <h2 className="text-4xl md:text-6xl font-black mb-4" style={{ fontFamily: 'Orbitron, sans-serif' }}>
            NO HIDDEN
            <span className="block text-[#9EFF00] neon-glow">CHARGES</span>
          </h2>
          <p className="text-gray-400 text-lg">
            Pay only for what you book. All prices per hour.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 mb-12">
          {pricingPlans.map((plan, index) => (
            <div
              key={index}
              className={`pricing-card ${
                plan.popular ? 'lg:scale-105 border-[#9EFF00]' : ''
              }`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Badge */}
              {plan.badge && (
                <div className="absolute top-4 right-4">
                  <span className="px-3 py-1 bg-[#9EFF00] text-black text-xs font-bold rounded-full" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                    {plan.badge}
                  </span>
                </div>
              )}

              <h3 className="text-2xl font-black mb-2" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                {plan.name}
              </h3>
              <div className="text-gray-400 mb-6">{plan.time}</div>

              {/* Pricing */}
              <div className="space-y-3 mb-6 pb-6 border-b border-[#9EFF00]/20">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-400">5v5 Football Turf</span>
                  <span className="text-xl font-bold text-[#9EFF00]" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                    ₹{plan.football5v5}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-400">7v7 Football Turf</span>
                  <span className="text-xl font-bold text-[#9EFF00]" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                    ₹{plan.football7v7}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-400">Single Cricket Net</span>
                  <span className="text-xl font-bold text-[#9EFF00]" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                    ₹{plan.cricketSingle}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-400">Double Cricket Net</span>
                  <span className="text-xl font-bold text-[#9EFF00]" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                    ₹{plan.cricketDouble}
                  </span>
                </div>
              </div>

              {/* Features */}
              <ul className="space-y-3 mb-6">
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="flex items-center space-x-2 text-sm text-gray-300">
                    <Check size={16} className="text-[#9EFF00] flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA Button */}
              <button
                onClick={() => document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' })}
                className={`w-full py-3 rounded-lg font-bold transition-all ${
                  plan.popular
                    ? 'neon-button'
                    : 'bg-white/5 border border-[#9EFF00]/30 text-white hover:bg-[#9EFF00] hover:text-black'
                }`}
                style={{ fontFamily: 'Orbitron, sans-serif' }}
              >
                Book This Slot
              </button>
            </div>
          ))}
        </div>

        {/* Note */}
        <div className="max-w-3xl mx-auto text-center">
          <div className="bg-[#9EFF00]/10 border border-[#9EFF00]/30 rounded-2xl p-6">
            <p className="text-gray-300">
              💡 <strong>All prices are per hour</strong> and include access to changing rooms, parking, and facilities. 
              Advance payment (30%) secures your slot. Remaining amount due at venue.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Pricing;