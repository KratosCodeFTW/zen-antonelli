import React, { useState, useEffect } from 'react';
import { Menu, X, Phone } from 'lucide-react';

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'bg-black/90 backdrop-blur-md border-b border-[#9EFF00]/20' : 'bg-transparent'
      }`}
    >
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-br from-[#9EFF00] to-[#7acc00] rounded-lg flex items-center justify-center transform rotate-45">
              <span className="text-2xl font-black text-black transform -rotate-45">A</span>
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight text-white" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                APEX SPORTS
              </h1>
              <p className="text-xs text-[#9EFF00] tracking-widest" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                ARENA
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <button onClick={() => scrollToSection('home')} className="text-white hover:text-[#9EFF00] transition-colors font-medium">
              Home
            </button>
            <button onClick={() => scrollToSection('features')} className="text-white hover:text-[#9EFF00] transition-colors font-medium">
              Features
            </button>
            <button onClick={() => scrollToSection('booking')} className="text-white hover:text-[#9EFF00] transition-colors font-medium">
              Book Now
            </button>
            <button onClick={() => scrollToSection('pricing')} className="text-white hover:text-[#9EFF00] transition-colors font-medium">
              Pricing
            </button>
            <button onClick={() => scrollToSection('gallery')} className="text-white hover:text-[#9EFF00] transition-colors font-medium">
              Gallery
            </button>
            <button onClick={() => scrollToSection('contact')} className="text-white hover:text-[#9EFF00] transition-colors font-medium">
              Contact
            </button>
          </nav>

          {/* CTA Button */}
          <div className="hidden md:flex items-center space-x-4">
            <a href="tel:+919361932501" className="flex items-center space-x-2 text-white hover:text-[#9EFF00] transition-colors">
              <Phone size={18} />
              <span className="font-medium">+91 93619 32501</span>
            </a>
            <button
              onClick={() => scrollToSection('booking')}
              className="neon-button"
            >
              Book Now
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-white hover:text-[#9EFF00] transition-colors"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-[#9EFF00]/20">
            <nav className="flex flex-col space-y-4">
              <button onClick={() => scrollToSection('home')} className="text-white hover:text-[#9EFF00] transition-colors text-left">
                Home
              </button>
              <button onClick={() => scrollToSection('features')} className="text-white hover:text-[#9EFF00] transition-colors text-left">
                Features
              </button>
              <button onClick={() => scrollToSection('booking')} className="text-white hover:text-[#9EFF00] transition-colors text-left">
                Book Now
              </button>
              <button onClick={() => scrollToSection('pricing')} className="text-white hover:text-[#9EFF00] transition-colors text-left">
                Pricing
              </button>
              <button onClick={() => scrollToSection('gallery')} className="text-white hover:text-[#9EFF00] transition-colors text-left">
                Gallery
              </button>
              <button onClick={() => scrollToSection('contact')} className="text-white hover:text-[#9EFF00] transition-colors text-left">
                Contact
              </button>
              <a href="tel:+919361932501" className="flex items-center space-x-2 text-[#9EFF00]">
                <Phone size={18} />
                <span>+91 93619 32501</span>
              </a>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;