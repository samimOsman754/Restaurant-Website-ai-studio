'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Star, Quote, ChevronLeft, ChevronRight } from 'lucide-react';

export default function TestimonialsSection() {
  const testimonials = [
    {
      name: 'Julianne Laurent',
      role: 'Michelin Critic & Gourmet Author',
      review: 'An architectural masterclass in culinary balance. The pan-seared salmon’s lemon-dill reduction possesses a perfect acidity that matches the delicate fat of the fish. Magnificent.',
      stars: 5,
      image: 'https://picsum.photos/seed/critic/150/150'
    },
    {
      name: 'Robert Vance',
      role: 'Connoisseur & Wine Collector',
      review: 'L’Étoile Dorée has set the absolute benchmark for atmosphere. Candlelit, private, and deeply sophisticated. Their Signature Old Fashioned is simply spectacular.',
      stars: 5,
      image: 'https://picsum.photos/seed/collector/150/150'
    },
    {
      name: 'Chef Marcus Sterling',
      role: 'Former Executive Chef',
      review: 'The marbling on their A5 Wagyu is pristine. It is cooked to the exact micro-degree of heat requested, rendering the fats beautifully. A remarkable kitchen crew.',
      stars: 5,
      image: 'https://picsum.photos/seed/marcus/150/150'
    }
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1));
  };

  const activeTestimonial = testimonials[currentIndex];

  return (
    <section id="testimonials" className="bg-[#0F0F0F] px-4 py-24 sm:px-6 lg:px-8 border-b border-white/10">
      <div className="mx-auto max-w-5xl">
        
        {/* Title */}
        <div className="text-center relative pb-2">
          <span className="text-xs font-serif italic tracking-[0.25em] text-[#D4AF37] uppercase">Ambassador Endorsements</span>
          <h2 className="mt-2 font-serif text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight">
            What Our <span className="italic text-[#D4AF37]">Patrons Say</span>
          </h2>
          <div className="mx-auto mt-4 w-12 h-1 bg-[#D4AF37]" />
          <p className="mx-auto mt-4 max-w-2xl text-xs sm:text-sm text-neutral-400 leading-relaxed tracking-wide">
            A reputation carved through dedication to the finest ingredients and flawless service standards. Read reviews from culinary authorities.
          </p>
        </div>

        {/* Carousel Card */}
        <div className="relative mt-16 rounded-none border border-white/10 bg-[#141414] p-8 sm:p-12 md:p-16 backdrop-blur-sm shadow-xl flex flex-col md:flex-row gap-8 items-center">
          
          {/* Geometric border frame */}
          <div className="absolute inset-2 border border-white/5 pointer-events-none" />

          {/* Quote Graphic */}
          <div className="absolute top-6 left-6 text-white/5 opacity-40 pointer-events-none">
            <Quote className="h-20 w-20 fill-current" />
          </div>

          {/* Profile Image - sharp rectangle */}
          <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-none border border-white/10 shadow-lg">
            <Image
              src={activeTestimonial.image}
              alt={activeTestimonial.name}
              fill
              className="object-cover"
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Review Details */}
          <div className="flex-1 text-center md:text-left space-y-4 relative z-10">
            {/* Rating Stars */}
            <div className="flex justify-center md:justify-start space-x-1 text-[#D4AF37]">
              {Array.from({ length: activeTestimonial.stars }).map((_, idx) => (
                <Star key={idx} className="h-3.5 w-3.5 fill-current" />
              ))}
            </div>

            <p className="text-sm sm:text-base italic text-neutral-300 leading-relaxed font-serif">
              &ldquo;{activeTestimonial.review}&rdquo;
            </p>

            <div>
              <h4 className="font-serif text-base text-white tracking-wide">{activeTestimonial.name}</h4>
              <p className="text-[10px] uppercase font-mono tracking-wider text-neutral-500">{activeTestimonial.role}</p>
            </div>
          </div>

          {/* Carousel Buttons */}
          <div className="absolute right-6 bottom-6 flex space-x-2 z-10">
            <button
              onClick={handlePrev}
              className="p-2.5 rounded-none border border-white/10 bg-black/80 text-neutral-400 hover:text-[#D4AF37] transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={handleNext}
              className="p-2.5 rounded-none border border-white/10 bg-black/80 text-neutral-400 hover:text-[#D4AF37] transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

        </div>

        {/* Brand Accolades Grid */}
        <div className="mt-20 grid grid-cols-2 gap-8 md:grid-cols-4 border-t border-white/5 pt-12 text-center">
          <div className="space-y-1">
            <span className="block font-serif text-3xl text-[#D4AF37]">3 Michelin</span>
            <span className="text-[9px] font-mono text-neutral-500 uppercase tracking-widest block">Stars Rating</span>
          </div>
          <div className="space-y-1">
            <span className="block font-serif text-3xl text-[#D4AF37]">100% Organic</span>
            <span className="text-[9px] font-mono text-neutral-500 uppercase tracking-widest block">Artisanal Sourced</span>
          </div>
          <div className="space-y-1">
            <span className="block font-serif text-3xl text-[#D4AF37]">12,000+</span>
            <span className="text-[9px] font-mono text-neutral-500 uppercase tracking-widest block">Diners Serviced</span>
          </div>
          <div className="space-y-1">
            <span className="block font-serif text-3xl text-[#D4AF37]">500+ Bottles</span>
            <span className="text-[9px] font-mono text-neutral-500 uppercase tracking-widest block">Hand-Curated Cellar</span>
          </div>
        </div>

      </div>
    </section>
  );
}
