import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cartCount, setCartCount] = useState(0);
  const [cartItems, setCartItems] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);
  const [loading, setLoading]     = useState(false);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) { setCartCount(0); setCartItems([]); return; }
    setLoading(true);
    try {
      const res = await api.get('/merch/cart/items');
      setCartItems(res.data.items);
      setCartTotal(res.data.total);
      setCartCount(res.data.count);
    } catch {
      // silently fail — cart sync is non-critical
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const addToCart = async (merchId, qty = 1) => {
    await api.post('/merch/cart', { merch_id: merchId, quantity: qty });
    await fetchCart();
  };

  const updateQty = async (cartId, quantity) => {
    await api.put(`/merch/cart/${cartId}`, { quantity });
    await fetchCart();
  };

  const removeItem = async (cartId) => {
    await api.delete(`/merch/cart/${cartId}`);
    await fetchCart();
  };

  const clearCart = async () => {
    await api.delete('/merch/cart');
    setCartItems([]); setCartTotal(0); setCartCount(0);
  };

  return (
    <CartContext.Provider value={{ cartCount, cartItems, cartTotal, loading, fetchCart, addToCart, updateQty, removeItem, clearCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
};
