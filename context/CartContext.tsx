// context/CartContext.tsx
import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import type { Product, CartItem, OrderType } from '@/types';
import couponsData from '@/data/coupons.json';
import { loadCartState, saveCartState } from '@/src/utils/localJsonStorage';

interface CartContextType {
  cartItems: CartItem[];
  selectedSlot: string | null;
  setSelectedSlot: (slot: string | null) => void;
  orderType: OrderType;
  setOrderType: (type: OrderType) => void;
  couponCode: string;
  discount: number;
  addToCart: (product: Product, qty?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getItemCount: () => number;
  getSubtotal: () => number;
  getTotal: () => number;
  getDeliveryFee: () => number;
  applyCoupon: (code: string) => { success: boolean; message: string };
}

const CartContext = createContext<CartContextType>({
  cartItems: [],
  selectedSlot: null,
  setSelectedSlot: () => {},
  orderType: 'delivery',
  setOrderType: () => {},
  couponCode: '',
  discount: 0,
  addToCart: () => {},
  removeFromCart: () => {},
  updateQuantity: () => {},
  clearCart: () => {},
  getItemCount: () => 0,
  getSubtotal: () => 0,
  getTotal: () => 0,
  getDeliveryFee: () => 0,
  applyCoupon: () => ({ success: false, message: '' }),
});

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [orderType, setOrderType] = useState<OrderType>('delivery');
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const hydratedRef = useRef(false);

  useEffect(() => {
    const hydrateCart = async () => {
      const state = await loadCartState();
      setCartItems(state.cartItems);
      setSelectedSlot(state.selectedSlot);
      setOrderType(state.orderType || 'delivery');
      setCouponCode(state.couponCode);
      setDiscount(state.discount);
      hydratedRef.current = true;
    };

    hydrateCart();
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;

    saveCartState({
      cartItems,
      selectedSlot,
      orderType,
      couponCode,
      discount,
    });
  }, [cartItems, selectedSlot, orderType, couponCode, discount]);

  const addToCart = useCallback((product: Product, qty = 1) => {
    setCartItems(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) {
        return prev.map(i =>
          i.id === product.id ? { ...i, quantity: i.quantity + qty } : i
        );
      }
      return [...prev, { ...product, quantity: qty }];
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCartItems(prev => prev.filter(i => i.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCartItems(prev => prev.filter(i => i.id !== productId));
      return;
    }
    setCartItems(prev =>
      prev.map(i => i.id === productId ? { ...i, quantity } : i)
    );
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
    setSelectedSlot(null);
    setOrderType('delivery');
    setCouponCode('');
    setDiscount(0);
    saveCartState({ cartItems: [], selectedSlot: null, orderType: 'delivery', couponCode: '', discount: 0 });
  }, []);

  const getItemCount = () => cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const getSubtotal = () => cartItems.reduce((sum, i) => sum + ((i.price ?? 0) * i.quantity), 0);
  const getDeliveryFee = () => orderType === 'pickup' ? 0 : (getSubtotal() > 500 ? 0 : 30);
  const getTotal = () => {
    const subtotal = getSubtotal();
    const deliveryFee = orderType === 'pickup' ? 0 : (subtotal > 500 ? 0 : 30);
    return subtotal + deliveryFee - discount;
  };

  const applyCoupon = (code: string) => {
    const coupon = couponsData.find(
      (c: { code: string }) => c.code === code.toUpperCase()
    );
    if (coupon) {
      setCouponCode(coupon.code);
      setDiscount(coupon.discount);
      return { success: true, message: `\u20B9${coupon.discount} discount applied!` };
    }
    return { success: false, message: 'Invalid coupon code' };
  };

  return (
    <CartContext.Provider value={{
      cartItems,
      selectedSlot,
      setSelectedSlot,
      orderType,
      setOrderType,
      couponCode,
      discount,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      getItemCount,
      getSubtotal,
      getTotal,
      getDeliveryFee,
      applyCoupon,
    }}>
      {children}
    </CartContext.Provider>
  );
};
