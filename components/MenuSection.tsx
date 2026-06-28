'use client';

import React, { useState, useMemo } from 'react';
import Image from 'next/image';
import { useApp } from '../context/AppContext';
import { MenuItem, CartCustomization } from '../types';
import { Search, Flame, Filter, Plus, Minus, ShoppingCart, Check, X, ShieldAlert } from 'lucide-react';

export default function MenuSection() {
  const { menuItems, menuLoading, addToCart } = useApp();

  const [activeCategory, setActiveCategory] = useState<'all' | 'appetizers' | 'mains' | 'desserts' | 'beverages'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Dietary filters
  const [dietaryFilters, setDietaryFilters] = useState({
    vegan: false,
    glutenFree: false,
    vegetarian: false,
  });

  // Selected item for modal
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  
  // Customization state for modal
  const [quantity, setQuantity] = useState(1);
  const [extraCheese, setExtraCheese] = useState(false);
  const [size, setSize] = useState<'Regular' | 'Large'>('Regular');
  const [notes, setNotes] = useState('');
  const [addedToCartToast, setAddedToCartToast] = useState(false);

  // Categories config
  const categories = [
    { id: 'all', label: 'Full Menu' },
    { id: 'appetizers', label: 'Appetizers' },
    { id: 'mains', label: 'Entrées & Mains' },
    { id: 'desserts', label: 'Desserts' },
    { id: 'beverages', label: 'Elixirs & Wines' },
  ];

  const handleDietaryToggle = (key: 'vegan' | 'glutenFree' | 'vegetarian') => {
    setDietaryFilters(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  // Filter and search menu items
  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      // Category filter
      if (activeCategory !== 'all' && item.category !== activeCategory) {
        return false;
      }

      // Search filter
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        const matchesName = item.name.toLowerCase().includes(query);
        const matchesDesc = item.description.toLowerCase().includes(query);
        if (!matchesName && !matchesDesc) {
          return false;
        }
      }

      // Dietary filters
      if (dietaryFilters.vegan && !item.dietaryTags.includes('Vegan')) {
        return false;
      }
      if (dietaryFilters.glutenFree && !item.dietaryTags.includes('Gluten-Free')) {
        return false;
      }
      if (dietaryFilters.vegetarian && !item.dietaryTags.includes('Vegetarian')) {
        return false;
      }

      return true;
    });
  }, [menuItems, activeCategory, searchQuery, dietaryFilters]);

  // Open item modal & reset custom state
  const handleOpenItem = (item: MenuItem) => {
    setSelectedItem(item);
    setQuantity(1);
    setExtraCheese(false);
    setSize('Regular');
    setNotes('');
  };

  const handleAddToCartSubmit = () => {
    if (!selectedItem) return;
    
    const customization: CartCustomization = {
      extraCheese: selectedItem.category === 'mains' || selectedItem.category === 'appetizers' ? extraCheese : undefined,
      size: selectedItem.category !== 'beverages' ? size : undefined,
      notes: notes.trim() ? notes : undefined
    };

    addToCart(selectedItem, quantity, customization);
    
    // Show quick feedback
    setAddedToCartToast(true);
    setTimeout(() => {
      setAddedToCartToast(false);
      setSelectedItem(null);
    }, 1500);
  };

  const currentModalPrice = useMemo(() => {
    if (!selectedItem) return 0;
    let base = selectedItem.price;
    if (size === 'Large' && selectedItem.category !== 'beverages') {
      base += 4.00;
    }
    if (extraCheese && (selectedItem.category === 'mains' || selectedItem.category === 'appetizers')) {
      base += 2.00;
    }
    return base * quantity;
  }, [selectedItem, quantity, size, extraCheese]);

  return (
    <section id="menu" className="bg-[#0F0F0F] px-4 py-24 sm:px-6 lg:px-8 border-b border-white/10">
      <div className="mx-auto max-w-7xl">
        
        {/* Title */}
        <div className="text-center relative pb-2">
          <span className="text-xs font-serif italic tracking-[0.25em] text-[#D4AF37] uppercase">Interactive Carte</span>
          <h2 className="mt-2 font-serif text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight">
            A Gastronomic <span className="italic text-[#D4AF37]">Journey</span>
          </h2>
          <div className="mx-auto mt-4 w-12 h-1 bg-[#D4AF37]" />
          <p className="mx-auto mt-4 max-w-2xl text-xs sm:text-sm text-neutral-400 leading-relaxed tracking-wide">
            Every dish is handcrafted by our master culinary artisans, pairing historic Parisian tradition with avant-garde execution.
          </p>
        </div>

        {/* Filter Controls (Search, Categories, Dietary Tags) */}
        <div className="mt-12 rounded-none border border-white/10 bg-white/5 p-6 backdrop-blur-sm relative">
          <div className="absolute inset-1 border border-white/5 pointer-events-none" />
          
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between relative z-10">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute top-3 left-3.5 h-4.5 w-4.5 text-neutral-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search gourmet delicacies..."
                className="w-full rounded-none border border-white/10 bg-black/60 py-2.5 pl-11 pr-4 text-xs tracking-wider text-white placeholder-neutral-600 focus:border-[#D4AF37] focus:outline-none"
              />
            </div>

            {/* Dietary Checkboxes */}
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs uppercase tracking-widest font-mono text-neutral-300">
              <label className="flex items-center space-x-2 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={dietaryFilters.vegan}
                  onChange={() => handleDietaryToggle('vegan')}
                  className="rounded-none border-white/15 bg-black text-[#D4AF37] focus:ring-0 focus:ring-offset-0"
                />
                <span className="group-hover:text-[#D4AF37] transition-colors">Vegan</span>
              </label>

              <label className="flex items-center space-x-2 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={dietaryFilters.glutenFree}
                  onChange={() => handleDietaryToggle('glutenFree')}
                  className="rounded-none border-white/15 bg-black text-[#D4AF37] focus:ring-0 focus:ring-offset-0"
                />
                <span className="group-hover:text-[#D4AF37] transition-colors">Gluten-Free</span>
              </label>

              <label className="flex items-center space-x-2 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={dietaryFilters.vegetarian}
                  onChange={() => handleDietaryToggle('vegetarian')}
                  className="rounded-none border-white/15 bg-black text-[#D4AF37] focus:ring-0 focus:ring-offset-0"
                />
                <span className="group-hover:text-[#D4AF37] transition-colors">Vegetarian</span>
              </label>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="mt-8 flex flex-wrap gap-2 border-t border-white/5 pt-6 relative z-10">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id as any)}
                className={`rounded-none px-6 py-2.5 text-[10px] font-bold tracking-widest uppercase transition-all border ${
                  activeCategory === cat.id
                    ? 'bg-[#D4AF37] text-black border-[#D4AF37]'
                    : 'bg-white/5 text-neutral-400 border-white/10 hover:border-white/25 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Menu Items Grid */}
        {menuLoading ? (
          <div className="mt-12 flex flex-col items-center justify-center py-20">
            <span className="h-8 w-8 animate-spin rounded-none border-2 border-[#D4AF37] border-t-transparent" />
            <p className="mt-4 text-xs uppercase tracking-widest font-mono text-neutral-500">Retrieving artisanal specialties...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="mt-12 rounded-none border border-dashed border-white/10 py-16 text-center">
            <p className="text-neutral-400 font-serif italic text-base">No items match your gourmet selection.</p>
            <button
              onClick={() => {
                setActiveCategory('all');
                setSearchQuery('');
                setDietaryFilters({ vegan: false, glutenFree: false, vegetarian: false });
              }}
              className="mt-4 text-xs font-bold tracking-widest text-[#D4AF37] uppercase hover:underline"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <div
                key={item.itemId}
                onClick={() => handleOpenItem(item)}
                className="group flex flex-col overflow-hidden rounded-none border border-white/10 bg-[#141414] transition-all hover:border-[#D4AF37]/50 cursor-pointer relative"
              >
                <div className="absolute inset-1.5 border border-white/5 pointer-events-none z-10" />
                
                {/* Food Image */}
                <div className="relative aspect-[3/2] overflow-hidden border-b border-white/10">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-102"
                    referrerPolicy="no-referrer"
                  />
                  {/* Category Badge */}
                  <span className="absolute top-4 left-4 rounded-none bg-black/85 px-3 py-1 text-[9px] font-bold uppercase tracking-widest text-[#D4AF37] border border-white/10 backdrop-blur-sm z-20">
                    {item.category}
                  </span>
                  
                  {/* Featured Indicator */}
                  {item.isFeatured && (
                    <span className="absolute top-4 right-4 rounded-none bg-[#D4AF37] px-2.5 py-1 text-[9px] font-bold uppercase text-black z-20">
                      Chef Choice
                    </span>
                  )}
                </div>

                {/* Card Content */}
                <div className="flex flex-1 flex-col p-6 relative z-10">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-serif text-lg text-white group-hover:text-[#D4AF37] transition-colors leading-snug">
                      {item.name}
                    </h3>
                    <span className="font-serif text-base font-bold text-[#D4AF37]">
                      ${item.price.toFixed(2)}
                    </span>
                  </div>

                  <p className="mt-3 text-xs text-neutral-400 line-clamp-2 leading-relaxed tracking-wide">
                    {item.description}
                  </p>

                  {/* Dietary & Spice tags */}
                  <div className="mt-auto pt-5 flex flex-wrap gap-1.5 items-center justify-between">
                    <div className="flex flex-wrap gap-1">
                      {item.dietaryTags.map(tag => (
                        <span 
                          key={tag}
                          className="rounded-none bg-white/5 px-2 py-0.5 text-[9px] font-mono tracking-wider text-neutral-400 border border-white/5"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {item.spiceLevel > 0 && (
                      <div className="flex items-center space-x-0.5 text-red-500">
                        {Array.from({ length: item.spiceLevel }).map((_, idx) => (
                          <Flame key={idx} className="h-3.5 w-3.5 fill-current" />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Detailed Item Modal */}
        {selectedItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
            <div className="relative w-full max-w-2xl overflow-hidden rounded-none border border-white/10 bg-[#0F0F0F] text-white shadow-2xl">
              
              {/* Close Button */}
              <button
                onClick={() => setSelectedItem(null)}
                className="absolute top-4 right-4 z-10 rounded-none bg-black/80 p-2.5 text-neutral-400 hover:text-white border border-white/10"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="grid md:grid-cols-2">
                {/* Left: Image & Tags */}
                <div className="relative min-h-[220px] md:min-h-full">
                  <Image
                    src={selectedItem.image}
                    alt={selectedItem.name}
                    fill
                    className="object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F0F0F] via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-[#0F0F0F]/80" />
                </div>

                {/* Right: Customization & Actions */}
                <div className="p-6 md:p-8 flex flex-col justify-between max-h-[90vh] overflow-y-auto relative">
                  <div className="absolute inset-2 border border-white/5 pointer-events-none" />
                  
                  <div className="relative z-10">
                    {/* Header */}
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {selectedItem.dietaryTags.map(tag => (
                        <span key={tag} className="rounded-none bg-[#D4AF37]/10 text-[#D4AF37] px-2.5 py-0.5 text-[9px] font-bold tracking-widest uppercase border border-[#D4AF37]/20">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <h3 className="font-serif text-2xl tracking-wide text-white">{selectedItem.name}</h3>
                    <p className="mt-3 text-xs text-neutral-400 leading-relaxed tracking-wide">{selectedItem.description}</p>

                    {/* Ingredients List */}
                    <div className="mt-4">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#D4AF37]">Key Ingredients:</span>
                      <p className="mt-1 text-xs text-neutral-300 tracking-wide">{selectedItem.ingredients.join(', ')}</p>
                    </div>

                    {/* Customization Options */}
                    <div className="mt-6 space-y-4 border-t border-white/5 pt-4">
                      {/* Portion Size Customizer (Available for all except beverages) */}
                      {selectedItem.category !== 'beverages' && (
                        <div>
                          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#D4AF37] block mb-2">Select Portion Size:</span>
                          <div className="flex space-x-2">
                            {(['Regular', 'Large'] as const).map((sz) => (
                              <button
                                key={sz}
                                type="button"
                                onClick={() => setSize(sz)}
                                className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-widest rounded-none border transition-all ${
                                  size === sz
                                    ? 'bg-[#D4AF37]/10 border-[#D4AF37] text-[#D4AF37]'
                                    : 'bg-black border-white/10 text-neutral-400 hover:border-white/20'
                                }`}
                              >
                                {sz === 'Large' ? 'Large (+$4.00)' : 'Regular'}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Extra Cheese option (available on Mains or Appetizers) */}
                      {(selectedItem.category === 'mains' || selectedItem.category === 'appetizers') && (
                        <label className="flex items-center justify-between p-3 rounded-none bg-black/40 border border-white/5 cursor-pointer hover:border-white/10 transition-colors">
                          <div className="flex flex-col">
                            <span className="text-xs font-semibold text-neutral-200 uppercase tracking-wider">Enrich with Extra Cheese</span>
                            <span className="text-[10px] text-neutral-500 font-mono">Premium melted Gruyère (+$2.00)</span>
                          </div>
                          <input
                            type="checkbox"
                            checked={extraCheese}
                            onChange={(e) => setExtraCheese(e.target.checked)}
                            className="rounded-none border-white/15 bg-black text-[#D4AF37] focus:ring-0 focus:ring-offset-0"
                          />
                        </label>
                      )}

                      {/* Special Chef Notes */}
                      <div>
                        <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#D4AF37] block mb-2">Special Prep Notes:</span>
                        <input
                          type="text"
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="E.g., No onions, dressings on the side..."
                          className="w-full rounded-none border border-white/10 bg-black/60 px-3 py-2 text-xs text-white placeholder-neutral-600 focus:border-[#D4AF37] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Pricing and Action Button */}
                  <div className="mt-8 border-t border-white/5 pt-4 relative z-10">
                    <div className="flex items-center justify-between mb-4">
                      {/* Quantity Selector */}
                      <div className="flex items-center space-x-3 rounded-none border border-white/10 bg-black/60 px-3 py-1">
                        <button
                          type="button"
                          onClick={() => setQuantity(q => Math.max(1, q - 1))}
                          className="p-1 text-neutral-400 hover:text-[#D4AF37] transition-colors"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="font-mono text-xs font-semibold w-6 text-center">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => setQuantity(q => q + 1)}
                          className="p-1 text-neutral-400 hover:text-[#D4AF37] transition-colors"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Current Total Price */}
                      <div className="text-right">
                        <span className="text-[9px] font-semibold text-neutral-500 block tracking-widest">SUBTOTAL</span>
                        <span className="font-serif text-xl font-bold text-[#D4AF37]">${currentModalPrice.toFixed(2)}</span>
                      </div>
                    </div>

                    {/* Add to Cart button */}
                    <button
                      onClick={handleAddToCartSubmit}
                      disabled={addedToCartToast}
                      className="w-full flex items-center justify-center space-x-2 rounded-none bg-[#D4AF37] py-3 text-xs font-bold uppercase tracking-widest text-black transition-colors hover:bg-[#c4a132] disabled:bg-neutral-800 disabled:text-neutral-500"
                    >
                      {addedToCartToast ? (
                        <>
                          <Check className="h-4 w-4" />
                          <span>Added to Order</span>
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="h-4 w-4" />
                          <span>Add to Order</span>
                        </>
                      )}
                    </button>
                  </div>

                </div>
              </div>

            </div>
          </div>
        )}

      </div>
    </section>
  );
}
