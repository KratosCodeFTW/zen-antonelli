import React from 'react';
import { Phone, MessageCircle, MapPin, Instagram, Facebook, Twitter } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const quickLinks = [
    { label: 'Home', href: '#home' },
    { label: 'Features', href: '#features' },
    { label: 'Book Now', href: '#booking' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'Gallery', href: '#gallery' },
    { label: 'Contact', href: '#contact' }
  ];

  const facilities = [
    '5v5 Football Turf',
    '7v7 Football Turf',
    'Single Cricket Net',
    'Double Cricket Net'
  ];

  return (
    <footer className="bg-black border-t border-[#9EFF00]/20 relative">
      {/* Main Footer */}
      <div className="container mx-auto px-4 lg:px-8 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand */}
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-[#9EFF00] to-[#7acc00] rounded-lg flex items-center justify-center transform rotate-45">
                <span className="text-2xl font-black text-black transform -rotate-45">A</span>
              </div>
              <div>
                <h3 className="text-xl font-black tracking-tight text-white" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                  APEX SPORTS
                </h3>
                <p className="text-xs text-[#9EFF00] tracking-widest" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                  ARENA
                </p>
              </div>
            </div>
            <p className="text-gray-400 mb-6 leading-relaxed">
              Chennai's premium multi-sport destination. Play. Compete. Conquer.
            </p>
            <div className="flex space-x-3">
              <a href="#" className="w-10 h-10 rounded-lg bg-[#9EFF00]/10 hover:bg-[#9EFF00] border border-[#9EFF00]/30 hover:border-[#9EFF00] flex items-center justify-center transition-all group">
                <Instagram size={20} className="text-[#9EFF00] group-hover:text-black" />
              </a>
              <a href="#" className="w-10 h-10 rounded-lg bg-[#9EFF00]/10 hover:bg-[#9EFF00] border border-[#9EFF00]/30 hover:border-[#9EFF00] flex items-center justify-center transition-all group">
                <Facebook size={20} className="text-[#9EFF00] group-hover:text-black" />
              </a>
              <a href="#" className="w-10 h-10 rounded-lg bg-[#9EFF00]/10 hover:bg-[#9EFF00] border border-[#9EFF00]/30 hover:border-[#9EFF00] flex items-center justify-center transition-all group">
                <Twitter size={20} className="text-[#9EFF00] group-hover:text-black" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-bold mb-4 text-white" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              Quick Links
            </h4>
            <ul className="space-y-2">
              {quickLinks.map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      document.querySelector(link.href)?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="text-gray-400 hover:text-[#9EFF00] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Facilities */}
          <div>
            <h4 className="text-lg font-bold mb-4 text-white" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              Our Facilities
            </h4>
            <ul className="space-y-2">
              <li className="text-gray-400 flex items-center space-x-2">
                <span className="text-[#9EFF00]">⚽</span>
                <span>Football Turfs</span>
              </li>
              <li className="text-gray-400 flex items-center space-x-2">
                <span className="text-[#9EFF00]">🏏</span>
                <span>Cricket Nets</span>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-lg font-bold mb-4 text-white" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              Contact Us
            </h4>
            <ul className="space-y-3">
              <li>
                <a href="tel:+919361932501" className="flex items-center space-x-3 text-gray-400 hover:text-[#9EFF00] transition-colors group">
                  <Phone size={18} className="text-[#9EFF00] group-hover:text-[#9EFF00]" />
                  <span>+91 93619 32501</span>
                </a>
              </li>
              <li>
                <a href="https://wa.me/919361932501" target="_blank" rel="noopener noreferrer" className="flex items-center space-x-3 text-gray-400 hover:text-[#9EFF00] transition-colors group">
                  <MessageCircle size={18} className="text-[#9EFF00] group-hover:text-[#9EFF00]" />
                  <span>WhatsApp</span>
                </a>
              </li>
              <li>
                <div className="flex items-start space-x-3 text-gray-400">
                  <MapPin size={18} className="text-[#9EFF00] mt-1 flex-shrink-0" />
                  <span>Chennai, Tamil Nadu</span>
                </div>
              </li>
            </ul>
            <div className="mt-6 p-4 bg-[#9EFF00]/10 border border-[#9EFF00]/30 rounded-lg">
              <div className="text-[#9EFF00] font-bold mb-1" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                OPEN 24/7
              </div>
              <div className="text-sm text-gray-400">365 days a year</div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-[#9EFF00]/20">
        <div className="container mx-auto px-4 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
            <p className="text-gray-400 text-sm text-center md:text-left">
              © {currentYear} Apex Sports Arena. All rights reserved.
            </p>
            <div className="flex items-center space-x-6 text-sm">
              <a href="#" className="text-gray-400 hover:text-[#9EFF00] transition-colors">
                Privacy Policy
              </a>
              <a href="#" className="text-gray-400 hover:text-[#9EFF00] transition-colors">
                Terms of Service
              </a>
              <a href="#" className="text-gray-400 hover:text-[#9EFF00] transition-colors">
                Refund Policy
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Decorative Elements */}
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#9EFF00]/5 rounded-full blur-3xl -z-10"></div>
      <div className="absolute top-0 right-0 w-64 h-64 bg-[#9EFF00]/5 rounded-full blur-3xl -z-10"></div>
    </footer>
  );
};

export default Footer;