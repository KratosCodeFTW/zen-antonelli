import React from 'react';
import { Check } from 'lucide-react';

const Pricing = () => {
  const pricingPlans = [
    {
      name: 'Weekday Morning',
      time: '7:00 AM - 5:00 PM',
      days: 'Monday - Friday',
      price: 700,
      badge: 'BEST VALUE',
      features: [
        'Full 10-hour access',
        'All facilities available',
        'Professional floodlights',
        'Changing rooms & showers',
        'Free parking',
        'CCTV security'
      ]
    },
    {
      name: 'Weekday Night',
      time: '5:00 PM - 7:00 AM',
      days: 'Monday - Friday',
      price: 900,
      badge: 'POPULAR',
      popular: true,
      features: [
        'Full 14-hour access',
        'All facilities available',
        'Professional floodlights',
        'Changing rooms & showers',
        'Free parking',
        'CCTV security'
      ]
    },
    {
      name: 'Weekend Morning',
      time: '7:00 AM - 5:00 PM',
      days: 'Saturday - Sunday',
      price: 800,
      features: [
        'Full 10-hour access',
        'All facilities available',
        'Professional floodlights',
        'Changing rooms & showers',
        'Free parking',
        'CCTV security'
      ]
    },
    {
      name: 'Weekend Night',
      time: '5:00 PM - 7:00 AM',
      days: 'Saturday - Sunday',
      price: 1000,
      badge: 'PRIME TIME',
      features: [
        'Full 14-hour access',
        'All facilities available',
        'Professional floodlights',
        'Changing rooms & showers',
        'Free parking',
        'CCTV security'
      ]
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
            SIMPLE &
            <span className="block text-[#9EFF00] neon-glow">AFFORDABLE</span>
          </h2>
          <p className="text-gray-400 text-lg">
            No hidden charges. Pay per hour for unlimited access.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 mb-12 max-w-7xl mx-auto">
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
              <div className="text-gray-400 mb-2">{plan.days}</div>
              <div className="text-sm text-gray-500 mb-6">{plan.time}</div>

              {/* Pricing */}
              <div className="mb-6 pb-6 border-b border-[#9EFF00]/20">
                <div className="flex items-baseline justify-center">
                  <span className="text-5xl font-black text-[#9EFF00]" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                    ₹{plan.price}
                  </span>
                  <span className="text-gray-400 ml-2">/hour</span>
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
                className={`w-full py-3 rounded-lg font-bold transition-all relative z-10 ${
                  plan.popular
                    ? 'neon-button'
                    : 'bg-white/5 border border-[#9EFF00]/30 text-white hover:bg-[#9EFF00] hover:text-black'
                }`}
                style={{ fontFamily: 'Orbitron, sans-serif' }}
              >
                Book Now
              </button>
            </div>
          ))}
        </div>

        {/* Pricing Info */}
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-[#9EFF00]/10 border border-[#9EFF00]/30 rounded-2xl p-6">
              <h4 className="text-lg font-bold text-[#9EFF00] mb-3" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                🏟️ All Facilities Included
              </h4>
              <p className="text-gray-300 text-sm leading-relaxed">
                Every booking includes access to our premium football turfs (5v5 & 7v7) and cricket practice nets. 
                No additional charges for facility switching during your booked time.
              </p>
            </div>
            
            <div className="bg-[#9EFF00]/10 border border-[#9EFF00]/30 rounded-2xl p-6">
              <h4 className="text-lg font-bold text-[#9EFF00] mb-3" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                💳 Flexible Payment
              </h4>
              <p className="text-gray-300 text-sm leading-relaxed">
                Pay just 30% advance to secure your slot. Remaining amount due at venue. 
                Instant WhatsApp confirmation upon booking.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Pricing;