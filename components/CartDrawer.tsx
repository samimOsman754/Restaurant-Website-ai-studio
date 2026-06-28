'use client';

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Trash2, ShoppingBag, Plus, Minus, ArrowRight, ShieldAlert } from 'lucide-react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAuth: () => void;
}

export default function CartDrawer({ isOpen, onClose, onOpenAuth }: CartDrawerProps) {
  const { 
    cart, 
    cartTotal, 
    updateCartQuantity, 
    removeFromCart, 
    currentUser, 
    submitOrder 
  } = useApp();

  const [contactPhone, setContactPhone] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successOrderId, setSuccessOrderId] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!currentUser) {
      onOpenAuth();
      return;
    }

    if (!contactPhone.trim()) {
      setErrorMessage('Please provide a contact phone number for delivery or confirmation.');
      return;
    }

    setIsSubmitting(true);
    try {
      const orderId = await submitOrder(contactPhone, deliveryNotes);
      setSuccessOrderId(orderId);
      setContactPhone('');
      setDeliveryNotes('');
    } catch (err: any) {
      console.error(err);
      setErrorMessage('Checkout failed. Please check your network connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="absolute inset-y-0 right-0 max-w-full flex">
        
        {/* Drawer Panel */}
        <div className="w-screen max-w-md flex flex-col bg-[#0F0F0F] border-l border-white/10 text-white shadow-2xl animate-in slide-in-from-right duration-200 relative">
          
          {/* Decorative frame border */}
          <div className="absolute inset-2 border border-white/5 pointer-events-none" />

          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-white/10 relative z-10">
            <div className="flex items-center space-x-2">
              <ShoppingBag className="h-4.5 w-4.5 text-[#D4AF37]" />
              <h2 className="font-serif text-base uppercase tracking-widest text-[#D4AF37]">Your Order Cabinet</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2.5 text-neutral-400 hover:text-white rounded-none bg-black/80 border border-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Checkout Success Screen */}
          {successOrderId ? (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center relative z-10">
              <div className="flex h-16 w-16 items-center justify-center rounded-none bg-[#D4AF37]/10 border border-[#D4AF37] text-[#D4AF37] mb-6">
                <ShoppingBag className="h-7 w-7 animate-bounce" />
              </div>
              <h3 className="font-serif text-xl tracking-wide">Bon Appétit!</h3>
              <p className="mt-3 text-xs text-neutral-400 leading-relaxed tracking-wide">
                Your luxury order has been registered successfully. Our culinary experts are preparing your specialties.
              </p>
              <div className="mt-6 rounded-none bg-black border border-white/10 p-4 w-full">
                <span className="text-[9px] font-mono text-neutral-500 uppercase block tracking-widest">Tracking Reference</span>
                <span className="font-mono text-xs font-semibold text-[#D4AF37]">{successOrderId}</span>
              </div>
              <button
                onClick={() => {
                  setSuccessOrderId(null);
                  onClose();
                }}
                className="mt-8 w-full rounded-none bg-[#D4AF37] py-3 text-xs font-bold uppercase tracking-widest text-black hover:bg-[#c4a132]"
              >
                Continue Exploring
              </button>
            </div>
          ) : (
            <>
              {/* Cart List */}
              <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 relative z-10">
                {cart.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <ShoppingBag className="h-10 w-10 text-neutral-700 mb-4" />
                    <p className="text-neutral-500 font-serif text-xs tracking-wider">Your order is currently empty.</p>
                    <button
                      onClick={onClose}
                      className="mt-4 text-[9px] font-mono font-bold tracking-widest text-[#D4AF37] uppercase hover:underline"
                    >
                      Browse the Carte
                    </button>
                  </div>
                ) : (
                  cart.map((item, index) => (
                    <div 
                      key={`${item.itemId}-${index}`}
                      className="flex items-start gap-4 p-4 rounded-none bg-black/40 border border-white/5"
                    >
                      {/* Item Details */}
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <h4 className="font-serif text-sm text-white tracking-wide">{item.name}</h4>
                          <button
                            onClick={() => removeFromCart(item.itemId, item.customization)}
                            className="p-1 text-neutral-500 hover:text-red-400 transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {/* Customization Details */}
                        {((item.customization.size) || (item.customization.extraCheese) || (item.customization.notes)) && (
                          <div className="mt-1 flex flex-wrap gap-1 text-[9px] text-neutral-400 font-mono">
                            {item.customization.size && (
                              <span className="rounded-none bg-[#111] px-1.5 py-0.5 border border-white/5">
                                Size: {item.customization.size}
                              </span>
                            )}
                            {item.customization.extraCheese && (
                              <span className="rounded-none bg-[#111] px-1.5 py-0.5 border border-white/5">
                                + Extra Cheese
                              </span>
                            )}
                            {item.customization.notes && (
                              <span className="italic block mt-1 text-neutral-500 w-full font-serif">
                                &ldquo;{item.customization.notes}&rdquo;
                              </span>
                            )}
                          </div>
                        )}

                        <div className="mt-3 flex items-center justify-between">
                          {/* Quantity adjustments */}
                          <div className="flex items-center space-x-2 rounded-none border border-white/10 bg-black/80 px-2 py-0.5">
                            <button
                              onClick={() => updateCartQuantity(item.itemId, item.customization, item.quantity - 1)}
                              className="p-0.5 text-neutral-400 hover:text-[#D4AF37]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="font-mono text-xs font-semibold w-4 text-center">{item.quantity}</span>
                            <button
                              onClick={() => updateCartQuantity(item.itemId, item.customization, item.quantity + 1)}
                              className="p-0.5 text-neutral-400 hover:text-[#D4AF37]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <span className="font-mono text-xs font-bold text-[#D4AF37]">
                            ${item.calculatedPrice.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Checkout Form & Total Section */}
              {cart.length > 0 && (
                <div className="border-t border-white/10 bg-[#141414] p-6 space-y-4 relative z-10">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="text-neutral-400 font-semibold font-mono tracking-widest uppercase text-[10px]">Subtotal:</span>
                    <span className="font-serif text-base font-bold text-[#D4AF37]">${cartTotal.toFixed(2)}</span>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-neutral-500 pb-2 border-b border-white/5 font-mono tracking-wider">
                    <span>Tax & Service Charges:</span>
                    <span>Complimentary</span>
                  </div>

                  <form onSubmit={handleCheckout} className="space-y-3 pt-2">
                    {/* Phone Number */}
                    <div>
                      <label className="text-[9px] font-mono font-bold uppercase tracking-widest text-[#D4AF37] block mb-1">
                        Contact Phone *
                      </label>
                      <input
                        type="tel"
                        required
                        value={contactPhone}
                        onChange={(e) => setContactPhone(e.target.value)}
                        placeholder="E.g., +1 (555) 019-2834"
                        className="w-full rounded-none border border-white/10 bg-black px-3 py-2 text-xs text-white placeholder-neutral-600 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>

                    {/* Delivery Notes */}
                    <div>
                      <label className="text-[9px] font-mono font-bold uppercase tracking-widest text-[#D4AF37] block mb-1">
                        Delivery Address / Table Details
                      </label>
                      <textarea
                        value={deliveryNotes}
                        onChange={(e) => setDeliveryNotes(e.target.value)}
                        placeholder="E.g., Penthouse suite room 402, or Table 12 if ordering from inside..."
                        rows={2}
                        className="w-full rounded-none border border-white/10 bg-black px-3 py-2 text-xs text-white placeholder-neutral-600 focus:border-[#D4AF37] focus:outline-none resize-none"
                      />
                    </div>

                    {/* Error Alerts */}
                    {errorMessage && (
                      <div className="flex items-center space-x-2 text-xs text-red-400 bg-red-500/10 border border-red-500/20 p-2.5 rounded-none">
                        <ShieldAlert className="h-4 w-4" />
                        <span>{errorMessage}</span>
                      </div>
                    )}

                    {/* Submit Order Trigger */}
                    {currentUser ? (
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full flex items-center justify-center space-x-2 rounded-none bg-[#D4AF37] py-3 text-xs font-bold uppercase tracking-widest text-black transition-colors hover:bg-[#c4a132] disabled:bg-neutral-850 disabled:text-neutral-500"
                      >
                        {isSubmitting ? (
                          <>
                            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-black border-t-transparent mr-2" />
                            <span>Processing...</span>
                          </>
                        ) : (
                          <>
                            <span>Place Gourmet Order</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </>
                        )}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onOpenAuth}
                        className="w-full flex items-center justify-center space-x-2 rounded-none border border-[#D4AF37] text-[#D4AF37] bg-transparent py-3 text-xs font-bold uppercase tracking-widest transition-all hover:bg-[#D4AF37]/10"
                      >
                        <span>Sign In to Checkout</span>
                      </button>
                    )}
                  </form>
                </div>
              )}
            </>
          )}

        </div>
      </div>
    </div>
  );
}
