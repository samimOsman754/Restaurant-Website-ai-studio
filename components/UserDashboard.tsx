'use client';

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, User, Calendar, ShoppingBag, Clock, ShieldCheck, ClipboardList, RefreshCw, Eye } from 'lucide-react';

interface UserDashboardProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function UserDashboard({ isOpen, onClose }: UserDashboardProps) {
  const { 
    currentUser, 
    userProfile, 
    myOrders, 
    myReservations, 
    ordersLoading, 
    reservationsLoading,
    cancelReservation,
    cancelOrder
  } = useApp();

  const [activeTab, setActiveTab] = useState<'profile' | 'orders' | 'reservations'>('orders');

  if (!isOpen || !currentUser) return null;

  const handleCancelReservation = async (reservationId: string) => {
    if (!window.confirm('Are you sure you want to cancel this table booking?')) return;
    try {
      await cancelReservation(reservationId);
      alert('Your table reservation has been successfully cancelled.');
    } catch (e) {
      console.error(e);
      alert('Failed to cancel the reservation. Please try again.');
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      await cancelOrder(orderId);
      alert('Your order has been cancelled.');
    } catch (e) {
      console.error(e);
      alert('Failed to cancel the order. It might already be cooking.');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
      case 'ready':
      case 'delivered':
      case 'completed':
        return 'bg-green-500/10 text-green-400 border-green-500/20';
      case 'pending':
      case 'preparing':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'cancelled':
        return 'bg-red-500/10 text-red-400 border-red-500/20';
      default:
        return 'bg-neutral-800 text-neutral-400 border-neutral-700';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl h-[85vh] overflow-hidden rounded-none border border-white/10 bg-[#0F0F0F] text-white shadow-2xl flex flex-col">
        
        {/* Geometric Accent Frame */}
        <div className="absolute inset-2 border border-white/5 pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10 bg-black/40 relative z-10">
          <div className="flex items-center space-x-2">
            <ClipboardList className="h-4.5 w-4.5 text-[#D4AF37]" />
            <h2 className="font-serif text-base uppercase tracking-widest text-[#D4AF37]">Your Dining Ambassador Cabinet</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2.5 text-neutral-400 hover:text-white rounded-none bg-black/80 border border-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden relative z-10">
          {/* Sidebar Nav */}
          <div className="w-56 border-r border-white/10 p-4 space-y-2 hidden sm:block bg-black/40">
            <button
              onClick={() => setActiveTab('orders')}
              className={`w-full flex items-center space-x-3 rounded-none px-4 py-3.5 text-[10px] font-bold tracking-widest uppercase transition-all ${
                activeTab === 'orders'
                  ? 'bg-[#D4AF37] text-black'
                  : 'text-neutral-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Gourmet Orders</span>
            </button>
            <button
              onClick={() => setActiveTab('reservations')}
              className={`w-full flex items-center space-x-3 rounded-none px-4 py-3.5 text-[10px] font-bold tracking-widest uppercase transition-all ${
                activeTab === 'reservations'
                  ? 'bg-[#D4AF37] text-black'
                  : 'text-neutral-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Calendar className="h-4 w-4" />
              <span>Table Bookings</span>
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className={`w-full flex items-center space-x-3 rounded-none px-4 py-3.5 text-[10px] font-bold tracking-widest uppercase transition-all ${
                activeTab === 'profile'
                  ? 'bg-[#D4AF37] text-black'
                  : 'text-neutral-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <User className="h-4 w-4" />
              <span>Personal Profile</span>
            </button>
          </div>

          {/* Main Dashboard Panel */}
          <div className="flex-1 flex flex-col overflow-y-auto p-6 sm:p-8">
            
            {/* Mobile Tabs */}
            <div className="flex sm:hidden gap-1 bg-black p-1 rounded-none border border-white/10 mb-6">
              <button
                onClick={() => setActiveTab('orders')}
                className={`flex-1 py-2 text-[9px] font-bold tracking-widest uppercase rounded-none transition-all ${
                  activeTab === 'orders' ? 'bg-[#D4AF37] text-black' : 'text-neutral-400'
                }`}
              >
                Orders
              </button>
              <button
                onClick={() => setActiveTab('reservations')}
                className={`flex-1 py-2 text-[9px] font-bold tracking-widest uppercase rounded-none transition-all ${
                  activeTab === 'reservations' ? 'bg-[#D4AF37] text-black' : 'text-neutral-400'
                }`}
              >
                Bookings
              </button>
              <button
                onClick={() => setActiveTab('profile')}
                className={`flex-1 py-2 text-[9px] font-bold tracking-widest uppercase rounded-none transition-all ${
                  activeTab === 'profile' ? 'bg-[#D4AF37] text-black' : 'text-neutral-400'
                }`}
              >
                Profile
              </button>
            </div>

            {/* --- ORDERS TAB --- */}
            {activeTab === 'orders' && (
              <div className="space-y-6 flex-1 flex flex-col">
                <div className="flex justify-between items-center pb-4 border-b border-white/10">
                  <h3 className="font-serif text-base text-white uppercase tracking-wider">Placed Gourmet Orders</h3>
                  <span className="text-[9px] font-mono text-neutral-500 uppercase tracking-widest">{myOrders.length} Registered</span>
                </div>

                {ordersLoading ? (
                  <div className="flex-1 flex flex-col items-center justify-center py-10">
                    <span className="h-6 w-6 animate-spin rounded-full border-2 border-[#D4AF37] border-t-transparent" />
                    <p className="mt-3 text-[10px] font-mono uppercase tracking-widest text-neutral-500">Syncing active orders...</p>
                  </div>
                ) : myOrders.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center py-12">
                    <ShoppingBag className="h-10 w-10 text-neutral-800 mb-3" />
                    <p className="text-neutral-400 font-serif text-xs tracking-wider">You haven&apos;t placed any gourmet orders yet.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {myOrders.map((order) => (
                      <div 
                        key={order.orderId}
                        className="rounded-none border border-white/10 bg-black/40 p-5 space-y-4"
                      >
                        {/* Order Header */}
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-3">
                          <div className="space-y-1">
                            <span className="text-[9px] font-mono font-bold text-neutral-500 block uppercase tracking-widest">Order ID</span>
                            <span className="font-mono text-xs font-semibold text-[#D4AF37]">{order.orderId}</span>
                          </div>
                          
                          <div className="flex items-center space-x-3">
                            <span className={`rounded-none border px-2.5 py-0.5 text-[9px] font-mono font-bold uppercase tracking-widest ${getStatusColor(order.status)}`}>
                              {order.status}
                            </span>
                            <span className="font-mono text-xs text-neutral-400">
                              {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>

                        {/* Order Items */}
                        <div className="space-y-2">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-xs text-neutral-300">
                              <span className="tracking-wide">
                                {item.quantity}x {item.name} 
                                {item.customization.size && <span className="text-[10px] text-neutral-500 ml-1">({item.customization.size})</span>}
                              </span>
                              <span className="font-mono text-neutral-400">${item.calculatedPrice.toFixed(2)}</span>
                            </div>
                          ))}
                        </div>

                        {/* Order Footer */}
                        <div className="flex items-center justify-between pt-3 border-t border-white/5 text-sm">
                          <div className="text-xs text-neutral-500">
                            {order.notes && <p className="italic font-serif text-neutral-400">&ldquo;{order.notes}&rdquo;</p>}
                          </div>
                          <div className="flex items-center space-x-4">
                            <div className="text-right">
                              <span className="text-[9px] font-mono text-neutral-500 uppercase block tracking-widest">Total</span>
                              <span className="font-serif text-base font-bold text-[#D4AF37]">${order.total.toFixed(2)}</span>
                            </div>

                            {order.status === 'pending' && (
                              <button
                                onClick={() => handleCancelOrder(order.orderId)}
                                className="rounded-none px-3 py-1.5 bg-red-500/10 text-red-400 border border-red-500/20 text-[9px] font-mono uppercase tracking-widest font-bold hover:bg-red-500/20 transition-colors"
                              >
                                Cancel Order
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* --- RESERVATIONS TAB --- */}
            {activeTab === 'reservations' && (
              <div className="space-y-6 flex-1 flex flex-col">
                <div className="flex justify-between items-center pb-4 border-b border-white/10">
                  <h3 className="font-serif text-base text-white uppercase tracking-wider">Your Table Reservations</h3>
                  <span className="text-[9px] font-mono text-neutral-500 uppercase tracking-widest">{myReservations.length} Booked</span>
                </div>

                {reservationsLoading ? (
                  <div className="flex-1 flex flex-col items-center justify-center py-10">
                    <span className="h-6 w-6 animate-spin rounded-full border-2 border-[#D4AF37] border-t-transparent" />
                    <p className="mt-3 text-[10px] font-mono uppercase tracking-widest text-neutral-500">Syncing active bookings...</p>
                  </div>
                ) : myReservations.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center py-12">
                    <Calendar className="h-10 w-10 text-neutral-800 mb-3" />
                    <p className="text-neutral-400 font-serif text-xs tracking-wider">You haven&apos;t booked any tables yet.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Desktop Tabular View */}
                    <div className="hidden md:block overflow-x-auto border border-white/10 bg-black/40">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-white/10 bg-white/[0.02]">
                            <th className="px-5 py-4 text-[10px] font-mono font-bold uppercase tracking-widest text-[#D4AF37]">Reference ID</th>
                            <th className="px-5 py-4 text-[10px] font-mono font-bold uppercase tracking-widest text-[#D4AF37]">Guest Name</th>
                            <th className="px-5 py-4 text-[10px] font-mono font-bold uppercase tracking-widest text-[#D4AF37]">Date</th>
                            <th className="px-5 py-4 text-[10px] font-mono font-bold uppercase tracking-widest text-[#D4AF37]">Preferred Session</th>
                            <th className="px-5 py-4 text-[10px] font-mono font-bold uppercase tracking-widest text-[#D4AF37] text-center">Guests</th>
                            <th className="px-5 py-4 text-[10px] font-mono font-bold uppercase tracking-widest text-[#D4AF37]">Status</th>
                            <th className="px-5 py-4 text-[10px] font-mono font-bold uppercase tracking-widest text-[#D4AF37] text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {myReservations.map((res) => (
                            <tr key={res.reservationId} className="hover:bg-white/[0.01] transition-colors">
                              <td className="px-5 py-4 font-mono text-xs font-semibold text-[#D4AF37]">{res.reservationId}</td>
                              <td className="px-5 py-4 font-serif text-xs font-bold text-white">{res.name}</td>
                              <td className="px-5 py-4 font-mono text-xs text-neutral-300">{res.date}</td>
                              <td className="px-5 py-4 font-mono text-xs text-neutral-300">{res.timeSlot}</td>
                              <td className="px-5 py-4 font-mono text-xs text-neutral-300 text-center">{res.guestsCount}</td>
                              <td className="px-5 py-4">
                                <span className={`inline-block rounded-none border px-2 py-0.5 text-[9px] font-mono font-bold uppercase tracking-widest ${getStatusColor(res.status)}`}>
                                  {res.status}
                                </span>
                              </td>
                              <td className="px-5 py-4 text-right">
                                {res.status === 'pending' && (
                                  <button
                                    onClick={() => handleCancelReservation(res.reservationId)}
                                    className="rounded-none px-3 py-1.5 bg-red-500/10 text-red-400 border border-red-500/20 text-[9px] font-mono uppercase tracking-widest font-bold hover:bg-red-500/20 transition-colors"
                                  >
                                    Cancel
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile Card View */}
                    <div className="space-y-4 md:hidden">
                      {myReservations.map((res) => (
                        <div 
                          key={res.reservationId}
                          className="rounded-none border border-white/10 bg-black/40 p-5 flex flex-col gap-4"
                        >
                          <div className="flex items-center justify-between border-b border-white/5 pb-3">
                            <div className="space-y-0.5">
                              <span className="text-[9px] font-mono font-bold text-neutral-500 uppercase tracking-widest block">Reference ID</span>
                              <span className="font-mono text-xs font-semibold text-[#D4AF37]">{res.reservationId}</span>
                            </div>
                            <span className={`rounded-none border px-2 py-0.5 text-[9px] font-mono font-bold uppercase tracking-widest ${getStatusColor(res.status)}`}>
                              {res.status}
                            </span>
                          </div>

                          <div className="space-y-1.5">
                            <div className="flex justify-between text-xs">
                              <span className="text-neutral-500 font-mono uppercase tracking-wider">Guest Name:</span>
                              <span className="text-white font-serif font-bold">{res.name}</span>
                            </div>
                            <div className="flex justify-between text-xs">
                              <span className="text-neutral-500 font-mono uppercase tracking-wider">Date:</span>
                              <span className="text-neutral-300 font-mono">{res.date}</span>
                            </div>
                            <div className="flex justify-between text-xs">
                              <span className="text-neutral-500 font-mono uppercase tracking-wider">Session:</span>
                              <span className="text-neutral-300 font-mono">{res.timeSlot}</span>
                            </div>
                            <div className="flex justify-between text-xs">
                              <span className="text-neutral-500 font-mono uppercase tracking-wider">Guests Count:</span>
                              <span className="text-[#D4AF37] font-mono font-semibold">{res.guestsCount}</span>
                            </div>
                          </div>

                          {res.status === 'pending' && (
                            <button
                              onClick={() => handleCancelReservation(res.reservationId)}
                              className="w-full text-center rounded-none py-2 bg-red-500/10 text-red-400 border border-red-500/20 text-[9px] font-mono uppercase tracking-widest font-bold hover:bg-red-500/20 transition-colors mt-2"
                            >
                              Cancel Booking
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* --- PROFILE TAB --- */}
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <div className="pb-4 border-b border-white/10">
                  <h3 className="font-serif text-base text-white uppercase tracking-wide">Gourmet Ambassador Profile</h3>
                  <p className="text-xs text-neutral-500 mt-1">Manage your exclusive restaurant membership credentials.</p>
                </div>

                <div className="rounded-none border border-white/10 bg-black/40 p-6 space-y-6">
                  <div className="flex items-center space-x-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-none bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20">
                      <User className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="font-serif text-lg text-white tracking-wide">{userProfile?.name || currentUser.displayName || 'Guest User'}</h4>
                      <span className="text-[9px] font-mono text-[#D4AF37] font-bold uppercase tracking-widest flex items-center mt-0.5">
                        <ShieldCheck className="h-3.5 w-3.5 mr-1" />
                        Ambassador Member
                      </span>
                    </div>
                  </div>

                  <hr className="border-white/5" />

                  <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                      <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-[#D4AF37] block mb-1">Email Address</span>
                      <span className="text-xs font-semibold text-neutral-200 tracking-wide">{userProfile?.email || currentUser.email}</span>
                    </div>

                    <div>
                      <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-[#D4AF37] block mb-1">Registered Phone</span>
                      <span className="text-xs font-semibold text-neutral-200 tracking-wide">{userProfile?.phone || 'Not provided'}</span>
                    </div>

                    <div>
                      <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-[#D4AF37] block mb-1">Membership Since</span>
                      <span className="text-xs font-semibold text-neutral-200 font-serif italic">
                        {userProfile?.createdAt ? new Date(userProfile.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'June 2026'}
                      </span>
                    </div>

                    <div>
                      <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-[#D4AF37] block mb-1">Role Classification</span>
                      <span className="text-xs font-mono font-semibold text-neutral-200 uppercase tracking-wider">{userProfile?.role || 'user'}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}
