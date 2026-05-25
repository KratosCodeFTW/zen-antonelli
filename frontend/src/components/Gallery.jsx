import React, { useState } from 'react';
import { X } from 'lucide-react';
import { galleryImages } from '../mock';

const Gallery = () => {
  const [selectedImage, setSelectedImage] = useState(null);

  const categories = [
    { id: 'all', label: 'All' },
    { id: 'pitch', label: 'The Facilities' },
    { id: 'night', label: 'Night Games' },
    { id: 'action', label: 'Action Shots' }
  ];

  const [activeCategory, setActiveCategory] = useState('all');

  return (
    <section id="gallery" className="py-20 md:py-32 bg-[#0a0a0a] relative">
      <div className="container mx-auto px-4 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-block px-4 py-2 rounded-full border border-[#9EFF00]/30 bg-[#9EFF00]/10 mb-4">
            <span className="text-sm font-bold text-[#9EFF00] tracking-widest" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              OUR GALLERY
            </span>
          </div>
          <h2 className="text-4xl md:text-6xl font-black mb-4" style={{ fontFamily: 'Orbitron, sans-serif' }}>
            SEE THE
            <span className="block text-[#9EFF00] neon-glow">EXPERIENCE</span>
          </h2>
          <p className="text-gray-400 text-lg">
            Where champions play and memories are made
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-6 py-2 rounded-full font-semibold transition-all ${
                activeCategory === cat.id
                  ? 'bg-[#9EFF00] text-black'
                  : 'bg-black/50 text-white border border-[#9EFF00]/20 hover:border-[#9EFF00]'
              }`}
              style={{ fontFamily: 'Orbitron, sans-serif' }}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Gallery Grid */}
        <div className="gallery-grid">
          {galleryImages.map((image, index) => (
            <div
              key={index}
              className="gallery-item"
              onClick={() => setSelectedImage(image)}
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <img src={image} alt={`Gallery ${index + 1}`} loading="lazy" />
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/95 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          <button
            className="absolute top-4 right-4 text-white hover:text-[#9EFF00] transition-colors"
            onClick={() => setSelectedImage(null)}
          >
            <X size={32} />
          </button>
          <img
            src={selectedImage}
            alt="Full size"
            className="max-w-full max-h-full object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </section>
  );
};

export default Gallery;