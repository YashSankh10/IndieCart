import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { io } from 'socket.io-client';
import api from '../services/api';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState({ items: [], subtotal: 0, discount: 0, shippingFee: 0, tax: 0, total: 0, itemCount: 0, couponCode: '' });
  const [wishlistIds, setWishlistIds] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [toasts, setToasts] = useState([]);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const toast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const refreshCart = useCallback(async () => {
    if (!localStorage.getItem('indiecart_token')) {
      setCart({ items: [], subtotal: 0, discount: 0, shippingFee: 0, tax: 0, total: 0, itemCount: 0, couponCode: '' });
      return;
    }
    try {
      const { data } = await api.get('/customer/cart');
      setCart(data);
    } catch (_) {}
  }, []);

  const refreshWishlists = useCallback(async () => {
    if (!localStorage.getItem('indiecart_token')) {
      setWishlistIds([]);
      return;
    }
    try {
      const { data } = await api.get('/customer/wishlists');
      setWishlistIds(data.productIds || []);
    } catch (_) {}
  }, []);

  const refreshNotifications = useCallback(async () => {
    if (!localStorage.getItem('indiecart_token')) return;
    try {
      const { data } = await api.get('/customer/notifications');
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (_) {}
  }, []);

  const loadSession = useCallback(async () => {
    const token = localStorage.getItem('indiecart_token');
    if (!token) {
      setUser(null);
      setAuthLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      await Promise.all([refreshCart(), refreshWishlists(), refreshNotifications()]);
    } catch (_) {
      localStorage.removeItem('indiecart_token');
      localStorage.removeItem('indiecart_refresh');
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, [refreshCart, refreshWishlists, refreshNotifications]);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  // Real-time Socket.io notifications
  useEffect(() => {
    if (!user?.id) return;
    const apiOrigin = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '') || '/';
    const socket = io(apiOrigin, { transports: ['websocket', 'polling'] });
    socket.on('connect', () => socket.emit('join', user.id));
    socket.on('notification', (payload) => {
      setNotifications((prev) => [payload, ...prev]);
      setUnreadCount((c) => c + 1);
      toast(payload.title || 'New update on IndieCart', 'info');
    });
    return () => socket.disconnect();
  }, [user?.id, toast]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('indiecart_token', data.accessToken);
    localStorage.setItem('indiecart_refresh', data.refreshToken);
    setUser(data.user);
    await Promise.all([refreshCart(), refreshWishlists(), refreshNotifications()]);
    toast(`Welcome back, ${data.user.name.split(' ')[0]}`, 'success');
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('indiecart_token', data.accessToken);
    localStorage.setItem('indiecart_refresh', data.refreshToken);
    setUser(data.user);
    await Promise.all([refreshCart(), refreshWishlists()]);
    toast('Account created. Welcome to IndieCart.', 'success');
    return data.user;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (_) {}
    localStorage.removeItem('indiecart_token');
    localStorage.removeItem('indiecart_refresh');
    setUser(null);
    setWishlistIds([]);
    setNotifications([]);
    setUnreadCount(0);
    setCart({ items: [], subtotal: 0, discount: 0, shippingFee: 0, tax: 0, total: 0, itemCount: 0, couponCode: '' });
    toast('Signed out safely');
  };

  const addToCart = async (productId, { quantity = 1, variantLabel = '', customisationNote = '', openDrawer = true } = {}) => {
    if (!user) {
      toast('Sign in to add finds to your shopping bag', 'error');
      return false;
    }
    try {
      const { data } = await api.post('/customer/cart', { productId, quantity, variantLabel, customisationNote });
      setCart(data);
      toast('Added to your bag', 'success');
      if (openDrawer) setBagOpen(true);
      return true;
    } catch (err) {
      toast(err.message, 'error');
      return false;
    }
  };

  const updateCartItem = async (itemId, quantity) => {
    try {
      const { data } = await api.patch(`/customer/cart/${itemId}`, { quantity });
      setCart(data);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const removeCartItem = async (itemId) => {
    try {
      const { data } = await api.delete(`/customer/cart/${itemId}`);
      setCart(data);
      toast('Removed from bag');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const applyCoupon = async (code) => {
    try {
      const { data } = await api.post('/customer/cart/coupon', { code });
      setCart(data);
      toast(code ? `Coupon ${code.toUpperCase()} applied` : 'Coupon removed', 'success');
      return true;
    } catch (err) {
      toast(err.message, 'error');
      return false;
    }
  };

  const toggleWishlist = async (productId, collectionName = 'Saved Finds') => {
    if (!user) {
      toast('Sign in to save items to your wishlist', 'error');
      return;
    }
    try {
      const { data } = await api.post('/customer/wishlists/toggle', { productId, collectionName });
      setWishlistIds(data.productIds || []);
      toast(data.saved ? 'Saved to wishlist' : 'Removed from wishlist', 'success');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const markNotificationsRead = async () => {
    try {
      await api.post('/customer/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (_) {}
  };

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        authLoading,
        login,
        register,
        logout,
        loadSession,
        cart,
        refreshCart,
        addToCart,
        updateCartItem,
        removeCartItem,
        applyCoupon,
        wishlistIds,
        refreshWishlists,
        toggleWishlist,
        notifications,
        unreadCount,
        refreshNotifications,
        markNotificationsRead,
        toast,
        quickViewProduct,
        setQuickViewProduct,
        bagOpen,
        setBagOpen,
        searchOpen,
        setSearchOpen,
      }}
    >
      {children}
      <div className="toast-stack" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>
            {t.message}
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
