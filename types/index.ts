export interface UserProfile {
  userId: string;
  name: string;
  email: string;
  phone: string;
  role: 'user' | 'admin';
  createdAt: string;
}

export interface MenuItem {
  itemId: string;
  name: string;
  description: string;
  price: number;
  category: 'appetizers' | 'mains' | 'desserts' | 'beverages';
  image: string;
  dietaryTags: string[];
  ingredients: string[];
  spiceLevel: number; // 0 to 3
  isFeatured: boolean;
  isAvailable: boolean;
  createdAt: string;
}

export interface CartCustomization {
  extraCheese?: boolean;
  size?: 'Regular' | 'Large';
  notes?: string;
}

export interface CartItem {
  itemId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  customization: CartCustomization;
  calculatedPrice: number;
}

export interface Order {
  orderId: string;
  userId: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
  contactNumber: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Reservation {
  reservationId: string;
  userId?: string;
  name: string;
  phone: string;
  email: string;
  date: string;
  timeSlot: string;
  guestsCount: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  createdAt: string;
  updatedAt: string;
}
