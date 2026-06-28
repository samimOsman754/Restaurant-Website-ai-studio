'use client';

import React from 'react';
import Image from 'next/image';
import { ArrowRight, Calendar } from 'lucide-react';

interface HeroProps {
  onScrollTo: (sectionId: string) => void;
}

export default function Hero({ onScrollTo }: HeroProps) {
  return (
    <section id="hero" className="relative flex min-h-[90vh] items-center justify-center overflow-hidden bg-[#0F0F0F] px-4 py-24 sm:px-6 lg:px-8 border-b border-white/10">
      {/* Background Image / Pseudo-video loop */}
      <div className="absolute inset-0 z-0">
        <Image
          src="https://picsum.photos/seed/restaurant/1920/1080"
          alt="Cinematic Fine Dining Atmosphere"
          fill
          priority
          className="object-cover opacity-20 filter brightness-[0.3] contrast-125 scale-100"
          referrerPolicy="no-referrer"
        />
        {/* Soft elegant vignette gradient */}
        <div className="absolute inset-0 bg-[#0F0F0F]/90" />
      </div>

      <div className="relative z-10 mx-auto max-w-5xl w-full flex flex-col md:flex-row gap-12 items-center justify-between">
        
        {/* Left column: Headings and CTAs with vertical gold band */}
        <div className="flex-1 text-left relative pl-6 sm:pl-8">
          <div className="absolute left-0 top-0 w-1 h-24 bg-[#D4AF37]"></div>
          
          <span className="text-xs font-serif italic text-[#D4AF37] uppercase tracking-[0.25em] mb-4 block">
            Michelin Star Quality & Ambience
          </span>
          
          <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl tracking-tight text-white leading-[1.15]">
            Artistry in <br/>
            <span className="italic text-[#D4AF37]">Every Taste.</span>
          </h1>

          <p className="mt-6 max-w-md text-xs sm:text-sm text-neutral-400 leading-relaxed tracking-wide">
            A symphony of Parisian tradition and master culinary precision. Reserve your table in the private theater of our masterfully candlelit dining sanctuary.
          </p>

          {/* Dynamic CTAs - Sharp & Geometric */}
          <div className="mt-10 flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => onScrollTo('booking')}
              className="group flex items-center justify-center space-x-2 bg-[#D4AF37] hover:bg-[#c4a132] px-8 py-4 text-[11px] font-bold uppercase tracking-widest text-black transition-colors"
            >
              <Calendar className="h-4 w-4" />
              <span>Book a Table</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </button>
            
            <button
              onClick={() => onScrollTo('menu')}
              className="flex items-center justify-center space-x-2 border border-white/20 hover:border-white/50 bg-white/5 px-8 py-4 text-[11px] font-bold uppercase tracking-widest text-white transition-colors"
            >
              <span>Explore Menu & Order</span>
            </button>
          </div>

          {/* Operating Hours Banner */}
          <div className="mt-12 flex flex-wrap gap-x-8 gap-y-2 text-[10px] font-semibold tracking-widest text-neutral-500 uppercase font-mono">
            <div>Wed - Sun: 5:00 PM - 11:30 PM</div>
            <div className="hidden sm:block text-[#D4AF37]/40">•</div>
            <div>Weekend Brunch: 10:30 AM - 3:00 PM</div>
          </div>
        </div>

        {/* Right column: Fine Geometric Stats Grid & Accent Elements */}
        <div className="w-full md:w-[40%] flex flex-col justify-center items-stretch space-y-6">
          <div className="p-8 border border-white/10 bg-white/5 relative">
            {/* Geometric Accent Lines */}
            <div className="absolute top-2 left-2 right-2 bottom-2 border border-white/5 pointer-events-none" />
            
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#D4AF37] mb-6">
              Exclusive Accolades
            </h3>

            <div className="space-y-6">
              <div className="flex justify-between items-baseline border-b border-white/5 pb-3">
                <span className="text-[11px] uppercase tracking-wider text-neutral-400">Average Rating</span>
                <span className="font-serif text-2xl text-white">4.9 / 5.0</span>
              </div>
              
              <div className="flex justify-between items-baseline border-b border-white/5 pb-3">
                <span className="text-[11px] uppercase tracking-wider text-neutral-400">Ambassador Guests</span>
                <span className="font-serif text-2xl text-white">1,200+</span>
              </div>

              <div className="flex justify-between items-baseline">
                <span className="text-[11px] uppercase tracking-wider text-neutral-400">Vintage Cellar</span>
                <span className="font-serif text-2xl text-[#D4AF37]">500+ Bottles</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
