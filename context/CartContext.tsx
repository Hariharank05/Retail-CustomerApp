// context/CartContext.tsx
import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import type { Product, CartItem, OrderType, CutType } from '@/types';
import couponsData from '@/data/coupons.json';
import { loadCartState, saveCartState } from '@/src/utils/localJsonStorage';
import { getCutFee } from '@/data/cutTypes';

// --- Generic unit helpers ---
export interface UnitInfo {
  type: 'weight' | 'volume' | 'count' | 'fixed';
  baseValue: number; // in base units: grams, ml, or count
  baseUnit: string;  // 'g', 'ml', 'pcs', ''
}
export interface QuantityOption {
  label: string;
  value: number;
}

export function parseProductUnit(unit: string): UnitInfo {
  let m;
  m = unit.match(/(\d+(?:\.\d+)?)\s*kg/i);
  if (m) return { type: 'weight', baseValue: parseFloat(m[1]) * 1000, baseUnit: 'g' };
  m = unit.match(/(\d+(?:\.\d+)?)\s*g\b/i);
  if (m) return { type: 'weight', baseValue: parseFloat(m[1]), baseUnit: 'g' };
  m = unit.match(/(\d+(?:\.\d+)?)\s*litres?/i);
  if (m) return { type: 'volume', baseValue: parseFloat(m[1]) * 1000, baseUnit: 'ml' };
  m = unit.match(/(\d+(?:\.\d+)?)\s*ml/i);
  if (m) return { type: 'volume', baseValue: parseFloat(m[1]), baseUnit: 'ml' };
  m = unit.match(/(\d+(?:\.\d+)?)\s*dozen/i);
  if (m) return { type: 'count', baseValue: parseFloat(m[1]) * 12, baseUnit: 'pcs' };
  m = unit.match(/(\d+(?:\.\d+)?)\s*pcs?\b/i);
  if (m) return { type: 'count', baseValue: parseFloat(m[1]), baseUnit: 'pcs' };
  return { type: 'fixed', baseValue: 1, baseUnit: '' };
}

export function isDivisibleProduct(unit: string): boolean {
  const info = parseProductUnit(unit);
  if (info.type === 'fixed') return false;
  if (info.type === 'count' && info.baseValue <= 1) return false;
  return true;
}

export function getQuantityOptions(info: UnitInfo): QuantityOption[] {
  const b = info.baseValue;
  if (info.type === 'weight') {
    if (b >= 1000) return [{ label: '250g', value: 250 }, { label: '500g', value: 500 }, { label: '750g', value: 750 }, { label: b === 1000 ? '1 kg' : `${b}g`, value: b }];
    if (b >= 500) return [{ label: '100g', value: 100 }, { label: '250g', value: 250 }, { label: `${b}g`, value: b }];
    if (b >= 200) return [{ label: '50g', value: 50 }, { label: '100g', value: 100 }, { label: `${b}g`, value: b }];
    return [{ label: '25g', value: 25 }, { label: '50g', value: 50 }, { label: `${b}g`, value: b }];
  }
  if (info.type === 'volume') {
    if (b >= 1000) return [{ label: '250ml', value: 250 }, { label: '500ml', value: 500 }, { label: '750ml', value: 750 }, { label: b === 1000 ? '1 L' : `${b}ml`, value: b }];
    if (b >= 750) return [{ label: '250ml', value: 250 }, { label: '500ml', value: 500 }, { label: `${b}ml`, value: b }];
    if (b >= 500) return [{ label: '100ml', value: 100 }, { label: '250ml', value: 250 }, { label: `${b}ml`, value: b }];
    return [{ label: '50ml', value: 50 }, { label: '100ml', value: 100 }, { label: `${b}ml`, value: b }];
  }
  if (info.type === 'count') {
    if (b <= 1) return [];
    if (b <= 4) return Array.from({ length: b }, (_, i) => ({ label: i === 0 ? '1 pc' : `${i + 1} pcs`, value: i + 1 }));
    const q = Math.round(b / 4), h = Math.round(b / 2);
    return [{ label: `${q} ${q === 1 ? 'pc' : 'pcs'}`, value: q }, { label: `${h} pcs`, value: h }, { label: `${b} pcs`, value: b }];
  }
  return [];
}

export function formatQuantityLabel(value: number, info: UnitInfo): string {
  if (info.type === 'weight') return value >= 1000 ? `${value / 1000} kg` : `${value}g`;
  if (info.type === 'volume') return value >= 1000 ? `${value / 1000} L` : `${value}ml`;
  if (info.type === 'count') return value === 1 ? '1 pc' : `${value} pcs`;
  return '';
}

export function calcSubunitPrice(basePrice: number, baseValue: number, selectedValue: number): number {
  return Math.round((basePrice / baseValue) * selectedValue);
}

interface CartContextType {
  cartItems: CartItem[];
  selectedSlot: string | null;
  setSelectedSlot: (slot: string | null) => void;
  orderType: OrderType;
  setOrderType: (type: OrderType) => void;
  couponCode: string;
  discount: number;
  addToCart: (product: Product, qty?: number, weight?: number, brand?: string, cutType?: CutType) => void;
  addCustomItem: (name: string, quantity?: number, unit?: string) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  updateWeight: (productId: string, weightGrams: number) => void;
  updateCutType: (productId: string, cutType: CutType | undefined) => void;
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
  addCustomItem: () => {},
  removeFromCart: () => {},
  updateQuantity: () => {},
  updateWeight: () => {},
  updateCutType: () => {},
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

  const addToCart = useCallback((product: Product, qty = 1, weight?: number, brand?: string, cutType?: CutType) => {
    setCartItems(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) {
        return prev.map(i =>
          i.id === product.id ? { ...i, quantity: i.quantity + qty, cutType: cutType ?? i.cutType } : i
        );
      }
      const divisible = isDivisibleProduct(product.unit);
      const selectedWeight = weight ?? (divisible ? parseProductUnit(product.unit).baseValue : undefined);
      const selectedBrand = brand ?? product.brand;
      return [...prev, { ...product, quantity: qty, selectedWeight, selectedBrand, cutType }];
    });
  }, []);

  const addCustomItem = useCallback((name: string, quantity = 1, unit = '1 pc') => {
    const id = `custom_${Date.now()}`;
    const item: CartItem = {
      id,
      name: name.trim(),
      price: 0,
      unit,
      emoji: '\ud83d\udce6',
      image: '',
      category: 'Custom',
      priceOnRequest: true,
      quantity,
      isCustomItem: true,
    };
    setCartItems(prev => [...prev, item]);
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

  const updateWeight = useCallback((productId: string, weightGrams: number) => {
    setCartItems(prev =>
      prev.map(i => i.id === productId ? { ...i, selectedWeight: weightGrams } : i)
    );
  }, []);

  const updateCutType = useCallback((productId: string, cutType: CutType | undefined) => {
    setCartItems(prev =>
      prev.map(i => i.id === productId ? { ...i, cutType } : i)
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
  const getSubtotal = () => cartItems.reduce((sum, i) => {
    const basePrice = i.price ?? 0;
    let itemTotal: number;
    if (i.selectedWeight && isDivisibleProduct(i.unit)) {
      const baseValue = parseProductUnit(i.unit).baseValue;
      itemTotal = calcSubunitPrice(basePrice, baseValue, i.selectedWeight) * i.quantity;
    } else {
      itemTotal = basePrice * i.quantity;
    }
    itemTotal += getCutFee(i.cutType) * i.quantity;
    return sum + itemTotal;
  }, 0);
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
      addCustomItem,
      removeFromCart,
      updateQuantity,
      updateWeight,
      updateCutType,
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
