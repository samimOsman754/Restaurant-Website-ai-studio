'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  GoogleAuthProvider, 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged, 
  User as FirebaseUser 
} from 'firebase/auth';
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  addDoc,
  query, 
  where, 
  onSnapshot, 
  writeBatch,
  updateDoc
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { DEFAULT_MENU_ITEMS } from '../lib/menu-data';
import { MenuItem, CartItem, UserProfile, Order, Reservation, CartCustomization } from '../types';

interface AppContextType {
  currentUser: FirebaseUser | null;
  userProfile: UserProfile | null;
  authLoading: boolean;
  menuItems: MenuItem[];
  menuLoading: boolean;
  cart: CartItem[];
  cartTotal: number;
  addToCart: (item: MenuItem, quantity: number, customization: CartCustomization) => void;
  removeFromCart: (itemId: string, customization: CartCustomization) => void;
  updateCartQuantity: (itemId: string, customization: CartCustomization, quantity: number) => void;
  clearCart: () => void;
  signUp: (email: string, password: string, name: string, phone: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGooglePopup: () => Promise<void>;
  signInAsGuest: () => void;
  logout: () => Promise<void>;
  createReservation: (reservationData: Omit<Reservation, 'reservationId' | 'status' | 'createdAt' | 'updatedAt' | 'userId'>) => Promise<string>;
  submitOrder: (contactNumber: string, notes?: string) => Promise<string>;
  cancelReservation: (reservationId: string) => Promise<void>;
  cancelOrder: (orderId: string) => Promise<void>;
  myOrders: Order[];
  myReservations: Reservation[];
  ordersLoading: boolean;
  reservationsLoading: boolean;
  seedMenuData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [menuLoading, setMenuLoading] = useState(true);

  // Lazy state initialization for cart to prevent sync loading in useEffect
  const [cart, setCart] = useState<CartItem[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const savedCart = localStorage.getItem('luxury_restaurant_cart');
        return savedCart ? JSON.parse(savedCart) : [];
      } catch (e) {
        console.error('Failed to parse cart from localStorage:', e);
      }
    }
    return [];
  });

  // Derive cartTotal in render instead of separate state
  const cartTotal = React.useMemo(() => {
    return cart.reduce((sum, item) => sum + item.calculatedPrice, 0);
  }, [cart]);

  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const [myReservations, setMyReservations] = useState<Reservation[]>([]);
  const [reservationsLoading, setReservationsLoading] = useState(false);

  // Save cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('luxury_restaurant_cart', JSON.stringify(cart));
    } catch (e) {
      console.error('Failed to save cart to localStorage:', e);
    }
  }, [cart]);

  // Seed Menu Data Helper
  const seedMenuData = async () => {
    try {
      const batch = writeBatch(db);
      for (const item of DEFAULT_MENU_ITEMS) {
        const itemRef = doc(db, 'menu_items', item.itemId);
        batch.set(itemRef, item);
      }
      await batch.commit();
      console.log('Successfully seeded menu items to Firestore!');
    } catch (err) {
      console.error('Error seeding menu items:', err);
      handleFirestoreError(err, OperationType.WRITE, 'menu_items');
    }
  };

  // Listen to menu items in Firestore
  useEffect(() => {
    const path = 'menu_items';
    const unsubscribe = onSnapshot(
      collection(db, path),
      async (snapshot) => {
        if (snapshot.empty) {
          console.log('No menu items found. Seeding default dishes...');
          await seedMenuData();
        } else {
          const items: MenuItem[] = [];
          snapshot.forEach((doc) => {
            items.push(doc.data() as MenuItem);
          });
          setMenuItems(items);
          setMenuLoading(false);
        }
      },
      (err) => {
        console.warn('Error fetching menu items from Firestore. Falling back to local data:', err);
        setMenuItems(DEFAULT_MENU_ITEMS);
        setMenuLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Set up Firebase Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        const profilePath = `users/${user.uid}`;
        try {
          const docRef = doc(db, 'users', user.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            setUserProfile(docSnap.data() as UserProfile);
          } else {
            // Create user profile in Firestore if it doesn't exist (e.g. social login)
            const newProfile: UserProfile = {
              userId: user.uid,
              name: user.displayName || 'Guest User',
              email: user.email || '',
              phone: user.phoneNumber || '',
              role: 'user',
              createdAt: new Date().toISOString()
            };
            await setDoc(docRef, newProfile);
            setUserProfile(newProfile);
          }
        } catch (err) {
          console.error('Error fetching user profile:', err);
          // If Firestore is restricted or failing, still assign a local profile so UI doesn't break
          setUserProfile({
            userId: user.uid,
            name: user.displayName || 'Guest User',
            email: user.email || '',
            phone: user.phoneNumber || '',
            role: 'user',
            createdAt: new Date().toISOString()
          });
        }
      } else {
        // If not logged in on Firebase, check if there's a stored local guest session
        const localGuest = localStorage.getItem('guest_user_session');
        if (localGuest) {
          try {
            const guestData = JSON.parse(localGuest);
            setCurrentUser(guestData.user);
            setUserProfile(guestData.profile);
            
            // Load guest orders and reservations
            const storedOrders = localStorage.getItem('guest_orders');
            if (storedOrders) {
              setMyOrders(JSON.parse(storedOrders));
            } else {
              setMyOrders([]);
            }
            const storedReservations = localStorage.getItem('guest_reservations');
            if (storedReservations) {
              setMyReservations(JSON.parse(storedReservations));
            } else {
              setMyReservations([]);
            }
            setAuthLoading(false);
            return;
          } catch (e) {
            localStorage.removeItem('guest_user_session');
          }
        }
        setCurrentUser(null);
        setUserProfile(null);
        setMyOrders([]);
        setMyReservations([]);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Listen to orders for current user
  useEffect(() => {
    if (!currentUser || (currentUser.uid && currentUser.uid.startsWith('guest_'))) {
      return;
    }
    const timer = setTimeout(() => {
      setOrdersLoading(true);
    }, 0);
    const q = query(collection(db, 'orders'), where('userId', '==', currentUser.uid));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const orders: Order[] = [];
        snapshot.forEach((doc) => {
          orders.push(doc.data() as Order);
        });
        // Sort orders by createdAt descending
        orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setMyOrders(orders);
        setOrdersLoading(false);
      },
      (err) => {
        console.error('Error fetching orders:', err);
        setOrdersLoading(false);
      }
    );

    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, [currentUser]);

  // Listen to reservations for current user
  useEffect(() => {
    if (!currentUser || (currentUser.uid && currentUser.uid.startsWith('guest_'))) {
      return;
    }
    const timer = setTimeout(() => {
      setReservationsLoading(true);
    }, 0);
    const q = query(collection(db, 'reservations'), where('userId', '==', currentUser.uid));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const reservations: Reservation[] = [];
        snapshot.forEach((doc) => {
          reservations.push(doc.data() as Reservation);
        });
        // Sort by date/time slot descending
        reservations.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setMyReservations(reservations);
        setReservationsLoading(false);
      },
      (err) => {
        console.error('Error fetching reservations:', err);
        setReservationsLoading(false);
      }
    );

    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, [currentUser]);

  // --- CART MANAGEMENT LOGIC ---
  const addToCart = (item: MenuItem, quantity: number, customization: CartCustomization) => {
    setCart((prevCart) => {
      const uniqueId = item.itemId;
      // Check if item with exact customization already exists
      const existingIndex = prevCart.findIndex(
        (cartItem) => 
          cartItem.itemId === uniqueId && 
          cartItem.customization.extraCheese === customization.extraCheese &&
          cartItem.customization.size === customization.size &&
          cartItem.customization.notes === customization.notes
      );

      const basePrice = item.price;
      const sizeSurcharge = customization.size === 'Large' ? 4 : 0;
      const cheeseSurcharge = customization.extraCheese ? 2 : 0;
      const itemPrice = basePrice + sizeSurcharge + cheeseSurcharge;

      if (existingIndex > -1) {
        const updatedCart = [...prevCart];
        const existingItem = updatedCart[existingIndex];
        const newQuantity = existingItem.quantity + quantity;
        updatedCart[existingIndex] = {
          ...existingItem,
          quantity: newQuantity,
          calculatedPrice: itemPrice * newQuantity
        };
        return updatedCart;
      } else {
        return [
          ...prevCart,
          {
            itemId: uniqueId,
            name: item.name,
            price: itemPrice,
            image: item.image,
            quantity: quantity,
            customization: customization,
            calculatedPrice: itemPrice * quantity
          }
        ];
      }
    });
  };

  const removeFromCart = (itemId: string, customization: CartCustomization) => {
    setCart((prevCart) => {
      return prevCart.filter(
        (item) => 
          !(
            item.itemId === itemId && 
            item.customization.extraCheese === customization.extraCheese &&
            item.customization.size === customization.size &&
            item.customization.notes === customization.notes
          )
      );
    });
  };

  const updateCartQuantity = (itemId: string, customization: CartCustomization, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId, customization);
      return;
    }
    setCart((prevCart) => {
      return prevCart.map((item) => {
        if (
          item.itemId === itemId && 
          item.customization.extraCheese === customization.extraCheese &&
          item.customization.size === customization.size &&
          item.customization.notes === customization.notes
        ) {
          return {
            ...item,
            quantity: quantity,
            calculatedPrice: item.price * quantity
          };
        }
        return item;
      });
    });
  };

  const clearCart = () => {
    setCart([]);
  };

  // --- FIREBASE AUTHENTICATION FLOWS ---
  const signUp = async (email: string, password: string, name: string, phone: string) => {
    setAuthLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Create profile in Firestore
      const userProfileRef = doc(db, 'users', user.uid);
      const profile: UserProfile = {
        userId: user.uid,
        name,
        email,
        phone,
        role: 'user',
        createdAt: new Date().toISOString()
      };
      await setDoc(userProfileRef, profile);
      setUserProfile(profile);
    } catch (err: any) {
      if (err.code === 'auth/operation-not-allowed') {
        const guestUid = 'guest_' + Math.random().toString(36).substring(2, 11);
        const guestUser = {
          uid: guestUid,
          email,
          displayName: name,
          emailVerified: true,
          isAnonymous: true,
          phoneNumber: phone,
        } as any;
        const profile: UserProfile = {
          userId: guestUid,
          name: name || 'Guest Ambassador',
          email: email,
          phone: phone || '',
          role: 'user',
          createdAt: new Date().toISOString()
        };
        localStorage.setItem('guest_user_session', JSON.stringify({ user: guestUser, profile }));
        setCurrentUser(guestUser);
        setUserProfile(profile);
        return;
      }
      console.error('Sign Up failure:', err);
      throw err;
    } finally {
      setAuthLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    setAuthLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      if (err.code === 'auth/operation-not-allowed') {
        const localGuestStr = localStorage.getItem('guest_user_session');
        let guestSession: any = null;
        if (localGuestStr) {
          try {
            const parsed = JSON.parse(localGuestStr);
            if (parsed.profile.email === email) {
              guestSession = parsed;
            }
          } catch (e) {}
        }
        
        if (!guestSession) {
          const guestUid = 'guest_' + Math.random().toString(36).substring(2, 11);
          const guestUser = {
            uid: guestUid,
            email,
            displayName: email.split('@')[0],
            emailVerified: true,
            isAnonymous: true,
          } as any;
          const profile: UserProfile = {
            userId: guestUid,
            name: email.split('@')[0],
            email: email,
            phone: '',
            role: 'user',
            createdAt: new Date().toISOString()
          };
          guestSession = { user: guestUser, profile };
          localStorage.setItem('guest_user_session', JSON.stringify(guestSession));
        }
        
        setCurrentUser(guestSession.user);
        setUserProfile(guestSession.profile);
        return;
      }
      console.error('Sign In failure:', err);
      throw err;
    } finally {
      setAuthLoading(false);
    }
  };

  const signInWithGooglePopup = async () => {
    setAuthLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      if (err.code === 'auth/operation-not-allowed' || err.code === 'auth/popup-closed-by-user') {
        signInAsGuest();
        return;
      }
      console.error('Google Social Sign In failure:', err);
      throw err;
    } finally {
      setAuthLoading(false);
    }
  };

  const signInAsGuest = () => {
    const guestUid = 'guest_' + Math.random().toString(36).substring(2, 11);
    const guestUser = {
      uid: guestUid,
      email: 'guest@letoiledoree.com',
      displayName: 'Guest Ambassador',
      emailVerified: true,
      isAnonymous: true,
    } as any;
    const profile: UserProfile = {
      userId: guestUid,
      name: 'Guest Ambassador',
      email: 'guest@letoiledoree.com',
      phone: '',
      role: 'user',
      createdAt: new Date().toISOString()
    };
    localStorage.setItem('guest_user_session', JSON.stringify({ user: guestUser, profile }));
    setCurrentUser(guestUser);
    setUserProfile(profile);
  };

  const logout = async () => {
    setAuthLoading(true);
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Logout failure:', err);
    } finally {
      localStorage.removeItem('guest_user_session');
      setCurrentUser(null);
      setUserProfile(null);
      setMyOrders([]);
      setMyReservations([]);
      setAuthLoading(false);
    }
  };

  // --- RESERVATION CREATION ---
  const createReservation = async (reservationData: Omit<Reservation, 'reservationId' | 'status' | 'createdAt' | 'updatedAt' | 'userId'>) => {
    const reservationId = 'res_' + Math.random().toString(36).substring(2, 11);
    
    const isGuest = !currentUser || (currentUser.uid && currentUser.uid.startsWith('guest_'));

    // Construct reservation without undefined keys
    const newReservation: any = {
      ...reservationData,
      reservationId,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    if (!isGuest && currentUser?.uid) {
      newReservation.userId = currentUser.uid;
    }

    const path = `reservations/${reservationId}`;
    try {
      if (!isGuest) {
        await setDoc(doc(db, 'reservations', reservationId), newReservation);
      } else {
        const storedReservations = localStorage.getItem('guest_reservations') || '[]';
        const parsedReservations = JSON.parse(storedReservations);
        parsedReservations.push(newReservation);
        localStorage.setItem('guest_reservations', JSON.stringify(parsedReservations));
      }

      setMyReservations(prev => {
        const updated = [newReservation, ...prev];
        updated.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        return updated;
      });

      return reservationId;
    } catch (err) {
      console.error('Error saving reservation to Firestore:', err);
      handleFirestoreError(err, OperationType.CREATE, path);
      throw err;
    }
  };

  // --- ORDER SUBMISSION ---
  const submitOrder = async (contactNumber: string, notes?: string) => {
    if (!currentUser) throw new Error('You must be signed in to place an order.');
    if (cart.length === 0) throw new Error('Your cart is empty.');

    const orderId = 'ord_' + Math.random().toString(36).substring(2, 11);
    
    // Sanitize items array to ensure nested customization properties are not undefined
    const sanitizedItems = cart.map(item => ({
      itemId: item.itemId,
      name: item.name,
      price: item.price,
      image: item.image,
      quantity: item.quantity,
      calculatedPrice: item.calculatedPrice,
      customization: {
        size: item.customization.size || 'Regular',
        extraCheese: !!item.customization.extraCheese,
        notes: item.customization.notes || ''
      }
    }));

    const isGuest = currentUser.uid && currentUser.uid.startsWith('guest_');

    const newOrder: any = {
      orderId,
      items: sanitizedItems as CartItem[],
      total: cartTotal,
      status: 'pending',
      contactNumber,
      notes: notes || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    if (!isGuest) {
      newOrder.userId = currentUser.uid;
    }

    const path = `orders/${orderId}`;
    try {
      if (!isGuest) {
        await setDoc(doc(db, 'orders', orderId), newOrder);
      } else {
        const storedOrders = localStorage.getItem('guest_orders') || '[]';
        const parsedOrders = JSON.parse(storedOrders);
        parsedOrders.push(newOrder);
        localStorage.setItem('guest_orders', JSON.stringify(parsedOrders));
      }

      setMyOrders(prev => [newOrder, ...prev]);
      clearCart();
      return orderId;
    } catch (err) {
      console.error('Error saving order to Firestore:', err);
      handleFirestoreError(err, OperationType.CREATE, path);
      throw err;
    }
  };

  const cancelReservation = async (reservationId: string) => {
    const isGuest = !currentUser || (currentUser.uid && currentUser.uid.startsWith('guest_'));
    const path = `reservations/${reservationId}`;
    try {
      if (!isGuest) {
        const docRef = doc(db, 'reservations', reservationId);
        await updateDoc(docRef, { 
          status: 'cancelled',
          updatedAt: new Date().toISOString()
        });
      } else {
        const storedReservations = localStorage.getItem('guest_reservations') || '[]';
        const parsedReservations = JSON.parse(storedReservations);
        const updated = parsedReservations.map((r: any) => 
          r.reservationId === reservationId ? { ...r, status: 'cancelled', updatedAt: new Date().toISOString() } : r
        );
        localStorage.setItem('guest_reservations', JSON.stringify(updated));
      }

      setMyReservations(prev => prev.map(res => 
        res.reservationId === reservationId 
          ? { ...res, status: 'cancelled', updatedAt: new Date().toISOString() } 
          : res
      ));
    } catch (err) {
      console.error('Error cancelling reservation:', err);
      handleFirestoreError(err, OperationType.UPDATE, path);
      throw err;
    }
  };

  const cancelOrder = async (orderId: string) => {
    const isGuest = !currentUser || (currentUser.uid && currentUser.uid.startsWith('guest_'));
    const path = `orders/${orderId}`;
    try {
      if (!isGuest) {
        const docRef = doc(db, 'orders', orderId);
        await updateDoc(docRef, { 
          status: 'cancelled',
          updatedAt: new Date().toISOString()
        });
      } else {
        const storedOrders = localStorage.getItem('guest_orders') || '[]';
        const parsedOrders = JSON.parse(storedOrders);
        const updated = parsedOrders.map((o: any) => 
          o.orderId === orderId ? { ...o, status: 'cancelled', updatedAt: new Date().toISOString() } : o
        );
        localStorage.setItem('guest_orders', JSON.stringify(updated));
      }

      setMyOrders(prev => prev.map(ord => 
        ord.orderId === orderId 
          ? { ...ord, status: 'cancelled', updatedAt: new Date().toISOString() } 
          : ord
      ));
    } catch (err) {
      console.error('Error cancelling order:', err);
      handleFirestoreError(err, OperationType.UPDATE, path);
      throw err;
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        userProfile,
        authLoading,
        menuItems,
        menuLoading,
        cart,
        cartTotal,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        signUp,
        signIn,
        signInWithGooglePopup,
        signInAsGuest,
        logout,
        createReservation,
        submitOrder,
        cancelReservation,
        cancelOrder,
        myOrders,
        myReservations,
        ordersLoading,
        reservationsLoading,
        seedMenuData
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
