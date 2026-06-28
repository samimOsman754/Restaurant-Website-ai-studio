'use client';

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ShoppingBag, User, LogOut, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface NavbarProps {
  onOpenCart: () => void;
  onOpenAuth: () => void;
  onScrollTo: (sectionId: string) => void;
  onOpenDashboard: () => void;
}

export default function Navbar({ onOpenCart, onOpenAuth, onScrollTo, onOpenDashboard }: NavbarProps) {
  const { currentUser, logout, cart } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    onScrollTo(sectionId);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#111111]/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Logo */}
        <div 
          onClick={() => handleNavClick('hero')} 
          className="flex cursor-pointer items-center space-x-4 group"
        >
          <div className="w-8 h-8 border-2 border-[#D4AF37] rotate-45 flex items-center justify-center transition-transform group-hover:rotate-90 duration-300">
            <span className="-rotate-45 text-[10px] font-bold text-[#D4AF37]">LD</span>
          </div>
          <span className="font-serif text-xl tracking-[0.15em] text-[#D4AF37] uppercase font-semibold">
            L&apos;Étoile <span className="text-white font-sans font-light text-sm tracking-widest lowercase normal-case">Dorée</span>
          </span>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center space-x-10 text-[11px] uppercase tracking-[0.2em] font-medium text-neutral-400">
          <button 
            onClick={() => handleNavClick('hero')} 
            className="transition-colors hover:text-white pb-1 border-b border-transparent hover:border-[#D4AF37]"
          >
            Home
          </button>
          <button 
            onClick={() => handleNavClick('menu')} 
            className="transition-colors hover:text-white pb-1 border-b border-transparent hover:border-[#D4AF37]"
          >
            Menu
          </button>
          <button 
            onClick={() => handleNavClick('booking')} 
            className="transition-colors hover:text-white pb-1 border-b border-transparent hover:border-[#D4AF37]"
          >
            Reservations
          </button>
          <button 
            onClick={() => handleNavClick('testimonials')} 
            className="transition-colors hover:text-white pb-1 border-b border-transparent hover:border-[#D4AF37]"
          >
            Patrons
          </button>
        </nav>

        {/* Action Buttons */}
        <div className="hidden lg:flex items-center space-x-5">
          <button
            onClick={onOpenCart}
            className="relative p-2.5 text-neutral-400 hover:text-[#D4AF37] transition-colors bg-white/5 border border-white/10 hover:border-[#D4AF37]/50"
          >
            <ShoppingBag className="h-4.5 w-4.5" />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center bg-[#D4AF37] text-[10px] font-bold text-black ring-1 ring-black">
                {cartCount}
              </span>
            )}
          </button>

          {currentUser ? (
            <div className="flex items-center space-x-3">
              <button
                onClick={onOpenDashboard}
                className="flex items-center space-x-2 px-5 py-2.5 text-[11px] font-bold uppercase tracking-widest text-white transition-colors hover:text-[#D4AF37] bg-white/5 border border-white/10"
              >
                <User className="h-3.5 w-3.5 text-[#D4AF37]" />
                <span>Cabinet</span>
              </button>
              <button
                onClick={logout}
                className="p-2.5 text-neutral-400 hover:text-red-400 transition-colors bg-white/5 border border-white/10"
                title="Log Out"
              >
                <LogOut className="h-4.5 w-4.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center space-x-2 bg-[#D4AF37] hover:bg-[#c4a132] px-6 py-2.5 text-[11px] font-bold uppercase tracking-widest text-black transition-colors"
            >
              <User className="h-3.5 w-3.5" />
              <span>Ambassador Club</span>
            </button>
          )}
        </div>

        {/* Mobile Hamburger Trigger */}
        <div className="flex lg:hidden items-center space-x-3">
          <button
            onClick={onOpenCart}
            className="relative p-2 text-neutral-400 hover:text-[#D4AF37] transition-colors"
          >
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4.5 w-4.5 items-center justify-center bg-[#D4AF37] text-[9px] font-bold text-black rounded-full">
                {cartCount}
              </span>
            )}
          </button>
          
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-neutral-400 hover:text-white"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="lg:hidden overflow-hidden border-t border-white/10 bg-[#0F0F0F] px-6 py-6 space-y-4"
          >
            <button 
              onClick={() => handleNavClick('hero')}
              className="block w-full text-left py-2 text-[11px] font-bold uppercase tracking-widest text-neutral-300 hover:text-[#D4AF37]"
            >
              Home
            </button>
            <button 
              onClick={() => handleNavClick('menu')}
              className="block w-full text-left py-2 text-[11px] font-bold uppercase tracking-widest text-neutral-300 hover:text-[#D4AF37]"
            >
              Menu
            </button>
            <button 
              onClick={() => handleNavClick('booking')}
              className="block w-full text-left py-2 text-[11px] font-bold uppercase tracking-widest text-neutral-300 hover:text-[#D4AF37]"
            >
              Reservations
            </button>
            <button 
              onClick={() => handleNavClick('testimonials')}
              className="block w-full text-left py-2 text-[11px] font-bold uppercase tracking-widest text-neutral-300 hover:text-[#D4AF37]"
            >
              Testimonials
            </button>

            <hr className="border-white/5" />

            {currentUser ? (
              <div className="space-y-2">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenDashboard();
                  }}
                  className="flex w-full items-center justify-center space-x-2 border border-white/10 bg-white/5 px-4 py-3 text-[11px] font-bold uppercase tracking-widest text-white hover:text-[#D4AF37]"
                >
                  <User className="h-4 w-4 text-[#D4AF37]" />
                  <span>My Cabinet</span>
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="flex w-full items-center justify-center space-x-2 border border-white/10 bg-white/5 px-4 py-3 text-[11px] font-bold uppercase tracking-widest text-red-400"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth();
                }}
                className="flex w-full items-center justify-center space-x-2 bg-[#D4AF37] px-4 py-3 text-[11px] font-bold uppercase tracking-widest text-black hover:bg-[#c4a132]"
              >
                <User className="h-4 w-4" />
                <span>Ambassador Club Sign-In</span>
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
