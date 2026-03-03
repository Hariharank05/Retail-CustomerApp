// types/index.ts

export interface User {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  avatar?: string;
  role: 'customer';
}

export interface Category {
  id: string;
  name: string;
  image: string;
  color: string;
  productCount?: number;
  icon?: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  unit: string;
  emoji: string;
  image: string;
  discount?: string;
  category: string;
  description?: string;
  inStock?: boolean;
  rating?: number;
  reviewCount?: number;
}

export interface Store {
  id: string;
  name: string;
  location: string;
  rating: number;
  emoji: string;
  image: string;
  deliveryTime: string;
  isOpen?: boolean;
  minOrder?: number;
  deliveryFee?: number;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface DeliverySlot {
  id: string;
  label: string;
  sub: string;
  icon: string;
}

export interface Coupon {
  code: string;
  discount: number;
  type: 'flat' | 'percent';
  minOrder?: number;
  description?: string;
}

export interface Order {
  id: string;
  items: OrderItem[];
  store: string;
  storeId: string;
  status: OrderStatus;
  total: number;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  couponCode?: string;
  deliverySlot: string;
  deliveryAddress: string;
  createdAt: string;
  estimatedDelivery?: string;
  deliveryPartner?: DeliveryPartner;
  timeline?: OrderTimeline[];
}

export interface OrderItem {
  id: string;
  name: string;
  emoji: string;
  image?: string;
  price: number;
  quantity: number;
  unit: string;
}

export type OrderStatus = 'placed' | 'confirmed' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled';

export interface DeliveryPartner {
  name: string;
  phone: string;
  rating: number;
  vehicle: string;
}

export interface OrderTimeline {
  status: string;
  time: string;
  description: string;
  completed: boolean;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'order' | 'promo' | 'system' | 'delivery';
  read: boolean;
  createdAt: string;
  icon?: string;
}

export interface Subscription {
  id: string;
  productId: string;
  productName: string;
  emoji: string;
  quantity: number;
  unit: string;
  frequency: 'daily' | 'alternate' | 'weekly';
  price: number;
  isActive: boolean;
  nextDelivery?: string;
}

export interface WalletTransaction {
  id: string;
  type: 'credit' | 'debit';
  amount: number;
  description: string;
  date: string;
  orderId?: string;
}

export interface SuggestionProduct {
  name: string;
  emoji: string;
  price: number;
}
