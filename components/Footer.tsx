'use client';

import React from 'react';
import { Utensils, Instagram, Facebook, Compass } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#111111] text-neutral-400 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid gap-10 md:grid-cols-4">
        
        {/* Brand */}
        <div className="space-y-4">
          <div className="flex items-center space-x-3 group">
            <div className="w-7 h-7 border-2 border-[#D4AF37] rotate-45 flex items-center justify-center transition-transform duration-300">
              <span className="-rotate-45 text-[9px] font-bold text-[#D4AF37]">LD</span>
            </div>
            <span className="font-serif text-lg tracking-wider text-[#D4AF37] uppercase font-semibold">
              L&apos;Étoile <span className="text-white font-sans font-light text-xs tracking-widest lowercase normal-case">Dorée</span>
            </span>
          </div>
          <p className="text-xs leading-relaxed text-neutral-500 tracking-wide">
            A sanctuary of masterfully curated flavors, artisanal ingredients, and fine-dining excellence. Handcrafted to elevate your culinary standards.
          </p>
        </div>

        {/* Operating Hours */}
        <div className="space-y-3">
          <h4 className="text-[10px] font-mono font-bold uppercase tracking-widest text-white">Operating Hours</h4>
          <ul className="space-y-2 text-xs text-neutral-500 font-mono">
            <li>Wed - Thu: 5:00 PM - 10:30 PM</li>
            <li>Fri - Sat: 5:00 PM - 11:30 PM</li>
            <li>Sunday Brunch: 10:30 AM - 3:00 PM</li>
            <li>Mon - Tue: Closed</li>
          </ul>
        </div>

        {/* Contact info */}
        <div className="space-y-3">
          <h4 className="text-[10px] font-mono font-bold uppercase tracking-widest text-white">The Sanctuary</h4>
          <ul className="space-y-2 text-xs text-neutral-500 font-serif italic">
            <li>842 Rue de l&apos;Étoile, Paris, France</li>
            <li>Phone: +33 (1) 42-68-55-00</li>
            <li>Email: concierge@etoiledoree.com</li>
          </ul>
        </div>

        {/* Social presence */}
        <div className="space-y-3">
          <h4 className="text-[10px] font-mono font-bold uppercase tracking-widest text-white">Connect With Us</h4>
          <div className="flex space-x-3">
            <a href="#" className="p-2.5 bg-white/5 border border-white/10 rounded-none text-neutral-400 hover:text-[#D4AF37] hover:border-[#D4AF37]/50 transition-colors">
              <Instagram className="h-4 w-4" />
            </a>
            <a href="#" className="p-2.5 bg-white/5 border border-white/10 rounded-none text-neutral-400 hover:text-[#D4AF37] hover:border-[#D4AF37]/50 transition-colors">
              <Facebook className="h-4 w-4" />
            </a>
            <a href="#" className="p-2.5 bg-white/5 border border-white/10 rounded-none text-neutral-400 hover:text-[#D4AF37] hover:border-[#D4AF37]/50 transition-colors">
              <Compass className="h-4 w-4" />
            </a>
          </div>
          <p className="text-[10px] text-neutral-600 leading-normal">
            Follow us for exclusive tasting menus, chef takeovers, and vintage cellar announcements.
          </p>
        </div>

      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-white/5 text-center text-[10px] text-neutral-600 font-mono tracking-wider">
        <p>&copy; {new Date().getFullYear()} L&apos;Étoile Dorée Restaurant. All rights reserved. Elegant Culinary Concepts Corp.</p>
      </div>
    </footer>
  );
}
