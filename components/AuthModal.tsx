'use client';

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Mail, Lock, User, Phone, ShieldAlert, Check } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const { signIn, signUp, signInWithGooglePopup, signInAsGuest } = useApp();

  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setIsSubmitting(true);

    try {
      if (activeTab === 'signin') {
        await signIn(email, password);
        setSuccessMessage('Successfully authenticated.');
        setTimeout(() => {
          onClose();
        }, 1000);
      } else {
        if (!name.trim()) {
          setErrorMessage('Please provide your full name.');
          setIsSubmitting(false);
          return;
        }
        await signUp(email, password, name, phone);
        setSuccessMessage('Account registered successfully!');
        setTimeout(() => {
          onClose();
        }, 1000);
      }
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
        setErrorMessage('Invalid email or password combination.');
      } else if (err.code === 'auth/email-already-in-use') {
        setErrorMessage('This email address is already in use.');
      } else if (err.code === 'auth/weak-password') {
        setErrorMessage('Password must be at least 6 characters long.');
      } else {
        setErrorMessage(err.message || 'Authentication error. Please retry.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage('');
    setSuccessMessage('');
    setIsSubmitting(true);
    try {
      await signInWithGooglePopup();
      setSuccessMessage('Successfully authenticated with Google.');
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Google Social Login failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGuestAccess = () => {
    setErrorMessage('');
    setSuccessMessage('');
    setIsSubmitting(true);
    try {
      signInAsGuest();
      setSuccessMessage('Successfully accessed as Guest Ambassador.');
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Guest Access failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md overflow-hidden rounded-none border border-white/10 bg-[#0F0F0F] text-white shadow-2xl">
        
        {/* Geometric frame accent */}
        <div className="absolute inset-2 border border-white/5 pointer-events-none" />

        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 rounded-none bg-black/80 border border-white/10 p-2.5 text-neutral-400 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Brand Header */}
        <div className="p-6 text-center border-b border-white/10 bg-black/40 relative z-10">
          <h3 className="font-serif text-xl tracking-widest uppercase text-[#D4AF37]">
            L&apos;Étoile <span className="font-sans font-light text-xs lowercase normal-case tracking-widest text-white">Dorée</span>
          </h3>
          <p className="mt-1 text-[9px] font-mono uppercase tracking-widest text-neutral-500">Exclusive Gourmet Dining Access</p>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-white/10 relative z-10">
          <button
            onClick={() => {
              setActiveTab('signin');
              setErrorMessage('');
            }}
            className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-widest transition-all ${
              activeTab === 'signin'
                ? 'border-b-2 border-[#D4AF37] text-[#D4AF37] bg-white/5'
                : 'text-neutral-500 hover:text-neutral-300'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => {
              setActiveTab('signup');
              setErrorMessage('');
            }}
            className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-widest transition-all ${
              activeTab === 'signup'
                ? 'border-b-2 border-[#D4AF37] text-[#D4AF37] bg-white/5'
                : 'text-neutral-500 hover:text-neutral-300'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Body Form */}
        <div className="p-6 sm:p-8 space-y-6 relative z-10">
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {activeTab === 'signup' && (
              <>
                {/* Full Name */}
                <div>
                  <label className="text-[9px] font-mono font-bold uppercase tracking-widest text-[#D4AF37] block mb-1">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="absolute top-3 left-3.5 h-4 w-4 text-neutral-600" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Jane Doe"
                      className="w-full rounded-none border border-white/10 bg-black/60 px-10 py-2.5 text-xs text-white placeholder-neutral-600 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Phone Number */}
                <div>
                  <label className="text-[9px] font-mono font-bold uppercase tracking-widest text-[#D4AF37] block mb-1">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute top-3 left-3.5 h-4 w-4 text-neutral-600" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (555) 019-2834"
                      className="w-full rounded-none border border-white/10 bg-black/60 px-10 py-2.5 text-xs text-white placeholder-neutral-600 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                </div>
              </>
            )}

            {/* Email */}
            <div>
              <label className="text-[9px] font-mono font-bold uppercase tracking-widest text-[#D4AF37] block mb-1">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="absolute top-3 left-3.5 h-4 w-4 text-neutral-600" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jane.doe@gmail.com"
                  className="w-full rounded-none border border-white/10 bg-black/60 px-10 py-2.5 text-xs text-white placeholder-neutral-600 focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="text-[9px] font-mono font-bold uppercase tracking-widest text-[#D4AF37] block mb-1">
                Password *
              </label>
              <div className="relative">
                <Lock className="absolute top-3 left-3.5 h-4 w-4 text-neutral-600" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-none border border-white/10 bg-black/60 px-10 py-2.5 text-xs text-white placeholder-neutral-600 focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
            </div>

            {/* Notifications */}
            {errorMessage && (
              <div className="flex items-center space-x-2 text-xs text-red-400 bg-red-500/10 border border-red-500/20 p-2.5 rounded-none">
                <ShieldAlert className="h-4 w-4" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="flex items-center space-x-2 text-xs text-green-400 bg-green-500/10 border border-green-500/20 p-2.5 rounded-none">
                <Check className="h-4 w-4" />
                <span>{successMessage}</span>
              </div>
            )}

            {/* Submit Trigger */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-none bg-[#D4AF37] py-3 text-xs font-bold uppercase tracking-widest text-black transition-colors hover:bg-[#c4a132] disabled:bg-neutral-800 disabled:text-neutral-500"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-black border-t-transparent mr-2" />
                  Verifying...
                </span>
              ) : (
                activeTab === 'signin' ? 'Access Dining Vault' : 'Initialize Ambassador Membership'
              )}
            </button>
          </form>

          {/* Social Sign In Divider */}
          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-white/10"></div>
            <span className="flex-shrink mx-4 text-[9px] text-neutral-500 uppercase tracking-widest font-mono">Or access with</span>
            <div className="flex-grow border-t border-white/10"></div>
          </div>

          {/* Google Button */}
          <button
            onClick={handleGoogleSignIn}
            disabled={isSubmitting}
            className="w-full flex items-center justify-center space-x-2.5 rounded-none border border-white/10 bg-black py-2.5 text-[10px] uppercase font-bold tracking-widest text-white hover:bg-white/5 transition-colors"
          >
            {/* Google Vector Icon */}
            <svg className="h-4 w-4" viewBox="0 0 24 24" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
            </svg>
            <span>Continue with Google</span>
          </button>

          {/* Guest Access Button */}
          <button
            onClick={handleGuestAccess}
            disabled={isSubmitting}
            className="w-full flex items-center justify-center space-x-2.5 rounded-none border border-dashed border-[#D4AF37]/40 bg-transparent py-2.5 text-[10px] uppercase font-bold tracking-widest text-[#D4AF37] hover:bg-[#D4AF37]/5 transition-colors mt-2"
          >
            <span>Access as Guest Ambassador</span>
          </button>
        </div>

      </div>
    </div>
  );
}
