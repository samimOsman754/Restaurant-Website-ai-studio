'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Calendar, Users, Clock, Phone, Mail, User, Check, ShieldAlert } from 'lucide-react';

export default function BookingSection() {
  const { currentUser, userProfile, createReservation } = useApp();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [guestsCount, setGuestsCount] = useState(2);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successBookingId, setSuccessBookingId] = useState<string | null>(null);

  // Pre-fill fields if user is signed in
  useEffect(() => {
    if (!currentUser) return;
    const timer = setTimeout(() => {
      setName(n => n || userProfile?.name || currentUser.displayName || '');
      setEmail(e => e || userProfile?.email || currentUser.email || '');
      setPhone(p => p || userProfile?.phone || currentUser.phoneNumber || '');
    }, 0);
    return () => clearTimeout(timer);
  }, [currentUser, userProfile]);

  const slots = [
    'Lunch - 12:00 PM',
    'Lunch - 1:30 PM',
    'Afternoon - 3:00 PM',
    'Dinner - 5:30 PM',
    'Dinner - 6:30 PM',
    'Dinner - 7:30 PM',
    'Dinner - 8:30 PM',
    'Late Night - 10:00 PM',
  ];

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!name.trim() || !phone.trim() || !email.trim() || !date || !timeSlot) {
      setErrorMessage('Please fill out all required booking fields.');
      return;
    }

    // Date check (cannot book past dates)
    const selectedDate = new Date(date);
    const today = new Date();
    today.setHours(0,0,0,0);
    if (selectedDate < today) {
      setErrorMessage('Please select a reservation date in the future.');
      return;
    }

    setIsSubmitting(true);
    try {
      const resId = await createReservation({
        name,
        phone,
        email,
        date,
        timeSlot,
        guestsCount
      });
      setSuccessBookingId(resId);
    } catch (err: any) {
      console.error(err);
      setErrorMessage('Reservation failed. Please check your network connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSuccessBookingId(null);
    setDate('');
    setTimeSlot('');
    setGuestsCount(2);
  };

  return (
    <section id="booking" className="bg-[#0F0F0F] px-4 py-24 sm:px-6 lg:px-8 border-b border-white/10">
      <div className="mx-auto max-w-5xl">
        
        {/* Section Title */}
        <div className="text-center relative pb-2">
          <span className="text-xs font-serif italic tracking-[0.25em] text-[#D4AF37] uppercase">Ambassador Reservations</span>
          <h2 className="mt-2 font-serif text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight">
            Book Your <span className="italic text-[#D4AF37]">Table</span>
          </h2>
          <div className="mx-auto mt-4 w-12 h-1 bg-[#D4AF37]" />
          <p className="mx-auto mt-4 max-w-2xl text-xs sm:text-sm text-neutral-400 leading-relaxed tracking-wide">
            Secure a premium dining space at our main hall or a private veranda. Walk-ins are subject to session availability.
          </p>
        </div>

        {/* Success Card */}
        {successBookingId ? (
          <div className="mt-12 mx-auto max-w-xl text-center rounded-none border border-white/10 bg-[#141414] p-8 shadow-xl relative">
            <div className="absolute inset-2 border border-white/5 pointer-events-none" />
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-none bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/30 mb-6">
              <Check className="h-6 w-6" />
            </div>
            <h3 className="font-serif text-xl text-white tracking-wide">Reservation Confirmed</h3>
            <p className="mt-3 text-xs text-neutral-400 leading-relaxed tracking-wide">
              Thank you, {name}. We have reserved a premium table for {guestsCount} guests on {date} at {timeSlot}.
            </p>
            <div className="mt-6 rounded-none bg-black border border-white/10 p-4 inline-block w-full">
              <span className="text-[9px] font-mono text-neutral-500 uppercase block tracking-widest">Booking ID Reference</span>
              <span className="font-mono text-sm font-semibold text-[#D4AF37]">{successBookingId}</span>
            </div>
            <p className="mt-4 text-[10px] text-neutral-500">
              A reservation confirmation notice has been dispatched to {email}.
            </p>
            <button
              onClick={handleReset}
              className="mt-8 rounded-none bg-[#D4AF37] px-8 py-3 text-xs font-bold text-black hover:bg-[#c4a132] tracking-widest uppercase transition-colors"
            >
              Book Another Table
            </button>
          </div>
        ) : (
          /* Reservation Form */
          <div className="mt-12 overflow-hidden rounded-none border border-white/10 bg-[#141414] p-8 sm:p-10 shadow-lg relative">
            <div className="absolute inset-2 border border-white/5 pointer-events-none" />
            
            <form onSubmit={handleBookingSubmit} className="space-y-6 relative z-10">
              
              <div className="grid gap-6 md:grid-cols-2">
                {/* Full Name */}
                <div className="relative">
                  <label className="text-[9px] font-mono font-bold uppercase tracking-widest text-[#D4AF37] block mb-2">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="absolute top-3.5 left-3.5 h-4 w-4 text-neutral-500" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Jane Doe"
                      className="w-full rounded-none border border-white/10 bg-black/60 py-2.5 pl-11 pr-4 text-xs tracking-wider text-white placeholder-neutral-600 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Contact Phone */}
                <div className="relative">
                  <label className="text-[9px] font-mono font-bold uppercase tracking-widest text-[#D4AF37] block mb-2">
                    Phone number *
                  </label>
                  <div className="relative">
                    <Phone className="absolute top-3.5 left-3.5 h-4 w-4 text-neutral-500" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (555) 012-3456"
                      className="w-full rounded-none border border-white/10 bg-black/60 py-2.5 pl-11 pr-4 text-xs tracking-wider text-white placeholder-neutral-600 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Email Address */}
                <div className="relative">
                  <label className="text-[9px] font-mono font-bold uppercase tracking-widest text-[#D4AF37] block mb-2">
                    Email address *
                  </label>
                  <div className="relative">
                    <Mail className="absolute top-3.5 left-3.5 h-4 w-4 text-neutral-500" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="jane.doe@gmail.com"
                      className="w-full rounded-none border border-white/10 bg-black/60 py-2.5 pl-11 pr-4 text-xs tracking-wider text-white placeholder-neutral-600 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Guest Count */}
                <div className="relative">
                  <label className="text-[9px] font-mono font-bold uppercase tracking-widest text-[#D4AF37] block mb-2">
                    Number of Guests *
                  </label>
                  <div className="relative">
                    <Users className="absolute top-3.5 left-3.5 h-4 w-4 text-neutral-500" />
                    <select
                      value={guestsCount}
                      onChange={(e) => setGuestsCount(parseInt(e.target.value))}
                      className="w-full rounded-none border border-white/10 bg-black/60 py-2.5 pl-11 pr-4 text-xs tracking-wider text-white focus:border-[#D4AF37] focus:outline-none appearance-none"
                    >
                      {Array.from({ length: 12 }).map((_, idx) => (
                        <option key={idx + 1} value={idx + 1} className="bg-neutral-900">
                          {idx + 1} {idx === 0 ? 'Guest' : 'Guests'}
                        </option>
                      ))}
                      <option value="20" className="bg-neutral-900">Grand Suite (13 - 20 Guests)</option>
                      <option value="50" className="bg-neutral-900">Hall Event (21 - 50 Guests)</option>
                    </select>
                  </div>
                </div>

                {/* Reservation Date */}
                <div className="relative">
                  <label className="text-[9px] font-mono font-bold uppercase tracking-widest text-[#D4AF37] block mb-2">
                    Reservation Date *
                  </label>
                  <div className="relative">
                    <Calendar className="absolute top-3.5 left-3.5 h-4 w-4 text-neutral-500" />
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full rounded-none border border-white/10 bg-black/60 py-2.5 pl-11 pr-4 text-xs tracking-wider text-white focus:border-[#D4AF37] focus:outline-none [color-scheme:dark]"
                    />
                  </div>
                </div>

                {/* Time Slot Selector */}
                <div className="relative">
                  <label className="text-[9px] font-mono font-bold uppercase tracking-widest text-[#D4AF37] block mb-2">
                    Preferred Session *
                  </label>
                  <div className="relative">
                    <Clock className="absolute top-3.5 left-3.5 h-4 w-4 text-neutral-500" />
                    <select
                      required
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}
                      className="w-full rounded-none border border-white/10 bg-black/60 py-2.5 pl-11 pr-4 text-xs tracking-wider text-white focus:border-[#D4AF37] focus:outline-none appearance-none"
                    >
                      <option value="" className="bg-neutral-900 text-neutral-500">Choose a session...</option>
                      {slots.map((slot) => (
                        <option key={slot} value={slot} className="bg-neutral-900">
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

              </div>

              {/* Error messages */}
              {errorMessage && (
                <div className="flex items-center space-x-2 text-xs text-red-400 bg-red-500/10 border border-red-500/20 p-3 rounded-none">
                  <ShieldAlert className="h-4.5 w-4.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Submit Button */}
              <div className="pt-4 text-center">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto px-12 py-4 rounded-none bg-[#D4AF37] text-xs font-bold text-black uppercase tracking-widest transition-colors hover:bg-[#c4a132] disabled:bg-neutral-800 disabled:text-neutral-500"
                >
                  {isSubmitting ? 'Confirming booking...' : 'Place Table Booking'}
                </button>
                {!currentUser && (
                  <p className="mt-3 text-[10px] text-neutral-500 italic tracking-wide">
                    Note: You are placing a guest booking. Sign in first to track it under your personal account cabinet.
                  </p>
                )}
              </div>

            </form>
          </div>
        )}

      </div>
    </section>
  );
}
