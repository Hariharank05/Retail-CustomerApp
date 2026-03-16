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
  priceOnRequest?: boolean;
  brand?: string;           // Brand name (e.g., "Sakthi", "Aachi")
  brandGroup?: string;      // Groups products that share the same base product (e.g., "chicken_masala")
  isBrandVariant?: boolean; // true for secondary brand variants (hidden from listings, shown only in detail brand selector)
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

export type CutType = 'small_pieces' | 'slices' | 'cubes' | 'long_cuts' | 'grated';

export interface CartItem extends Product {
  quantity: number;
  selectedWeight?: number; // Weight in grams for kg-based products (e.g., 250, 500, 750, 1000)
  isCustomItem?: boolean; // Free-text custom item added by customer
  selectedBrand?: string; // Brand chosen by customer (e.g., "Sakthi")
  cutType?: CutType; // Cutting preference for vegetables/fruits
}

export interface OrderTemplate {
  id: string;
  name: string;
  items: OrderTemplateItem[];
  createdAt: string;
  updatedAt: string;
}

export interface OrderTemplateItem {
  productId: string;
  productName: string;
  emoji: string;
  image?: string;
  quantity: number;
  unit: string;
  price: number;
  isCustomItem?: boolean;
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

export type OrderType = 'delivery' | 'pickup';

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
  orderType?: OrderType;
  deliverySlot: string;
  deliveryAddress: string;
  createdAt: string;
  estimatedDelivery?: string;
  deliveryPartner?: DeliveryPartner;
  timeline?: OrderTimeline[];
  rejectionReason?: string;
}

export interface OrderItem {
  id: string;
  name: string;
  emoji: string;
  image?: string;
  price: number;
  quantity: number;
  unit: string;
  selectedBrand?: string;
  cutType?: CutType;
}

export type OrderStatus = 'placed' | 'confirmed' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled' | 'rejected';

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

export interface SubscriptionSetTemplate {
  id: string;
  name: string;
  description: string;
  emoji: string;
  image?: string;
  color: string;
  productIds: string[];
  suggestedFrequency: 'daily' | 'alternate' | 'weekly';
  tag?: string;
}

export interface SubscriptionItem {
  productId: string;
  productName: string;
  emoji: string;
  image?: string;
  quantity: number;
  unit: string;
  price: number;
}

export interface Subscription {
  id: string;
  setId: string;
  setName: string;
  setEmoji: string;
  setImage?: string;
  items: SubscriptionItem[];
  frequency: 'daily' | 'alternate' | 'weekly';
  totalPrice: number;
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

export type QuotationStatus = 'pending' | 'quoted' | 'accepted' | 'rejected' | 'expired';

export interface QuotationItem {
  productId: string;
  productName: string;
  emoji: string;
  image?: string;
  quantity: number;
  unit: string;
  estimatedPrice: number;
  quotedPrice?: number;
}

export interface Quotation {
  id: string;
  items: QuotationItem[];
  status: QuotationStatus;
  totalEstimated: number;
  totalQuoted?: number;
  deliverySlot: string;
  deliveryAddress: string;
  note?: string;
  storeResponse?: string;
  createdAt: string;
  updatedAt: string;
  expiresAt?: string;
}

export type BrandSuggestionStatus = 'pending' | 'accepted' | 'rejected';

export interface BrandSuggestion {
  id: string;
  orderId: string;
  orderItemId: string;      // Product ID in the order
  originalBrand: string;    // Brand customer originally chose
  suggestedBrand: string;   // Brand owner is suggesting
  productName: string;
  reason?: string;           // Owner's message (e.g., "Sakthi is out of stock")
  status: BrandSuggestionStatus;
  createdAt: string;
  respondedAt?: string;
}

export interface ChatMessage {
  id: string;
  orderId: string;
  sender: 'customer' | 'shop';
  type: 'text' | 'voice';
  content: string;           // text content or voice duration label (e.g. "0:12")
  timestamp: string;         // ISO string
  senderName?: string;       // shop display name
}
