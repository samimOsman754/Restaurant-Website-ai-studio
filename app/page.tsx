'use client';

import React, { useState } from 'react';
import { AppProvider } from '../context/AppContext';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import MenuSection from '../components/MenuSection';
import BookingSection from '../components/BookingSection';
import TestimonialsSection from '../components/TestimonialsSection';
import Footer from '../components/Footer';
import CartDrawer from '../components/CartDrawer';
import AuthModal from '../components/AuthModal';
import UserDashboard from '../components/UserDashboard';

export default function Home() {
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [dashboardOpen, setDashboardOpen] = useState(false);

  // Smooth scroll handler
  const handleScrollToSection = (sectionId: string) => {
    const targetElement = document.getElementById(sectionId);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <AppProvider>
      <div className="relative min-h-screen bg-[#0F0F0F] text-neutral-200 selection:bg-[#D4AF37] selection:text-black">
        {/* Navigation bar */}
        <Navbar 
          onOpenCart={() => setCartOpen(true)}
          onOpenAuth={() => setAuthOpen(true)}
          onOpenDashboard={() => setDashboardOpen(true)}
          onScrollTo={handleScrollToSection}
        />

        {/* Central Landing Flow */}
        <main className="relative z-10">
          <Hero onScrollTo={handleScrollToSection} />
          
          {/* Interactive Menu Catalog */}
          <MenuSection />

          {/* Table reservation system */}
          <BookingSection />

          {/* Testimonial slider / Accolades */}
          <TestimonialsSection />
        </main>

        {/* Brand Footer */}
        <Footer />

        {/* Sidebar Order Cart */}
        <CartDrawer 
          isOpen={cartOpen} 
          onClose={() => setCartOpen(false)} 
          onOpenAuth={() => {
            setCartOpen(false);
            setAuthOpen(true);
          }}
        />

        {/* Sign In / Social Login Dialog */}
        <AuthModal 
          isOpen={authOpen} 
          onClose={() => setAuthOpen(false)} 
        />

        {/* Ambassador Cabinet (Orders, Bookings history) */}
        <UserDashboard 
          isOpen={dashboardOpen} 
          onClose={() => setDashboardOpen(false)} 
        />
      </div>
    </AppProvider>
  );
}
