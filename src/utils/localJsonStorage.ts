import AsyncStorage from '@react-native-async-storage/async-storage';
import type { BrandSuggestion, BrandSuggestionStatus, CartItem, ChatMessage, Order, OrderStatus, OrderTemplate, OrderTemplateItem, OrderTimeline, OrderType, Product, Quotation, Subscription, User } from '@/types';
import ordersSeedData from '@/data/orders.json';
import deliverySlotsData from '@/data/deliverySlots.json';
import productsSeedData from '@/data/products.json';

const ORDERS_KEY = '@json_orders';
const CART_KEY = '@json_cart';
const USERS_KEY = '@json_users';
const PRODUCTS_KEY = '@json_products';
const SUBSCRIPTIONS_KEY = '@json_subscriptions';
const QUOTATIONS_KEY = '@json_quotations';
const TEMPLATES_KEY = '@json_order_templates';
const BRAND_SUGGESTIONS_KEY = '@json_brand_suggestions';
const CHAT_MESSAGES_KEY = '@json_chat_messages';

export interface CartStorageState {
  cartItems: CartItem[];
  selectedSlot: string | null;
  orderType: OrderType;
  couponCode: string;
  discount: number;
}

const DEFAULT_CART_STATE: CartStorageState = {
  cartItems: [],
  selectedSlot: null,
  orderType: 'delivery',
  couponCode: '',
  discount: 0,
};

async function readJson<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch (error) {
    console.error(`Failed to read JSON for ${key}:`, error);
    return null;
  }
}

async function writeJson<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Failed to write JSON for ${key}:`, error);
  }
}

export async function loadCartState(): Promise<CartStorageState> {
  const stored = await readJson<CartStorageState>(CART_KEY);
  if (!stored) return DEFAULT_CART_STATE;

  return {
    cartItems: Array.isArray(stored.cartItems) ? stored.cartItems : [],
    selectedSlot: stored.selectedSlot ?? null,
    orderType: stored.orderType || 'delivery',
    couponCode: stored.couponCode ?? '',
    discount: typeof stored.discount === 'number' ? stored.discount : 0,
  };
}

export async function saveCartState(state: CartStorageState): Promise<void> {
  await writeJson(CART_KEY, state);
}

export async function loadUsers(): Promise<User[]> {
  const stored = await readJson<User[]>(USERS_KEY);
  if (Array.isArray(stored)) return stored;
  return [];
}

export async function saveUsers(users: User[]): Promise<void> {
  await writeJson(USERS_KEY, users);
}

export async function upsertUser(user: User): Promise<User> {
  const existing = await loadUsers();
  const idx = existing.findIndex(u => u.phone === user.phone);
  if (idx >= 0) {
    const merged = { ...existing[idx], ...user };
    const next = [...existing];
    next[idx] = merged;
    await saveUsers(next);
    return merged;
  }

  const next = [user, ...existing];
  await saveUsers(next);
  return user;
}

export async function findUserByPhone(phone: string): Promise<User | null> {
  const users = await loadUsers();
  return users.find(user => user.phone === phone) ?? null;
}

export async function loadProducts(): Promise<Product[]> {
  const stored = await readJson<Product[]>(PRODUCTS_KEY);
  if (Array.isArray(stored)) return stored;

  const seeded = [...(productsSeedData as Product[])];
  await writeJson(PRODUCTS_KEY, seeded);
  return seeded;
}

export async function saveProducts(products: Product[]): Promise<void> {
  await writeJson(PRODUCTS_KEY, products);
}

export async function loadOrders(): Promise<Order[]> {
  const stored = await readJson<Order[]>(ORDERS_KEY);
  if (Array.isArray(stored) && stored.length >= 0) {
    return stored;
  }

  const seeded = [...(ordersSeedData as Order[])];
  await writeJson(ORDERS_KEY, seeded);
  return seeded;
}

export async function saveOrders(orders: Order[]): Promise<void> {
  await writeJson(ORDERS_KEY, orders);
}

export async function loadSubscriptions(): Promise<Subscription[]> {
  const stored = await readJson<any[]>(SUBSCRIPTIONS_KEY);
  if (!Array.isArray(stored)) return [];

  // Migrate old single-product subscriptions to set format
  return stored.map(s => {
    if (s.items && Array.isArray(s.items)) return s as Subscription;
    // Old format: wrap single product as a set
    return {
      id: s.id,
      setId: 'set_custom_migrated',
      setName: s.productName || 'Custom Subscription',
      setEmoji: s.emoji || '\ud83d\udce6',
      setImage: s.image,
      items: [{
        productId: s.productId,
        productName: s.productName,
        emoji: s.emoji,
        image: s.image,
        quantity: s.quantity || 1,
        unit: s.unit,
        price: s.price,
      }],
      frequency: s.frequency,
      totalPrice: s.price * (s.quantity || 1),
      isActive: s.isActive,
      nextDelivery: s.nextDelivery,
    } as Subscription;
  });
}

export async function saveSubscriptions(subs: Subscription[]): Promise<void> {
  await writeJson(SUBSCRIPTIONS_KEY, subs);
}

export async function loadQuotations(): Promise<Quotation[]> {
  const stored = await readJson<Quotation[]>(QUOTATIONS_KEY);
  if (Array.isArray(stored)) return stored;
  return [];
}

export async function saveQuotations(quotations: Quotation[]): Promise<void> {
  await writeJson(QUOTATIONS_KEY, quotations);
}

function getSlotLabel(slotId: string | null): string {
  if (!slotId) return 'ASAP';
  const slot = deliverySlotsData.find(s => s.id === slotId);
  return slot?.label ?? slotId;
}

function buildTimeline(createdAt: Date, orderType: OrderType = 'delivery'): OrderTimeline[] {
  const placed = createdAt.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });

  if (orderType === 'pickup') {
    return [
      {
        status: 'Order Placed',
        time: placed,
        description: 'Your order has been placed successfully',
        completed: true,
      },
      {
        status: 'Confirmed',
        time: '',
        description: 'Store will confirm your order shortly',
        completed: false,
      },
      {
        status: 'Preparing',
        time: '',
        description: 'Store is preparing your items',
        completed: false,
      },
      {
        status: 'Ready for Pickup',
        time: '',
        description: 'Your order is ready for collection at the store',
        completed: false,
      },
      {
        status: 'Collected',
        time: '',
        description: 'Order collected from store',
        completed: false,
      },
    ];
  }

  return [
    {
      status: 'Order Placed',
      time: placed,
      description: 'Your order has been placed successfully',
      completed: true,
    },
    {
      status: 'Confirmed',
      time: '',
      description: 'Store will confirm your order shortly',
      completed: false,
    },
    {
      status: 'Preparing',
      time: '',
      description: 'Store is preparing your items',
      completed: false,
    },
    {
      status: 'Out for Delivery',
      time: '',
      description: 'Waiting for pickup',
      completed: false,
    },
    {
      status: 'Delivered',
      time: '',
      description: 'Waiting for delivery',
      completed: false,
    },
  ];
}

export async function createAndStoreOrder(input: {
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  couponCode?: string;
  selectedSlot: string | null;
  address?: string;
  orderType?: OrderType;
}): Promise<Order> {
  const existing = await loadOrders();
  const maxNumeric = existing.reduce((max, order) => {
    const match = String(order.id).match(/\d+/);
    if (!match) return max;
    const value = Number(match[0]);
    return Number.isFinite(value) ? Math.max(max, value) : max;
  }, 1000);

  const now = new Date();
  const nextId = `ORD${maxNumeric + 1}`;
  const total = input.subtotal + input.deliveryFee - input.discount;

  const isPickup = input.orderType === 'pickup';

  const order: Order = {
    id: nextId,
    items: input.items.map(item => ({
      id: item.id,
      name: item.name,
      emoji: item.emoji,
      image: item.image,
      price: item.price,
      quantity: item.quantity,
      unit: item.unit,
      selectedBrand: item.selectedBrand,
      cutType: item.cutType,
    })),
    store: 'Fresh & More',
    storeId: '1',
    status: 'placed',
    total,
    subtotal: input.subtotal,
    deliveryFee: input.deliveryFee,
    discount: input.discount,
    couponCode: input.couponCode || undefined,
    orderType: input.orderType || 'delivery',
    deliverySlot: getSlotLabel(input.selectedSlot),
    deliveryAddress: isPickup ? 'Fresh & More, Main Street, Coimbatore' : (input.address || '42, Anna Nagar, Coimbatore'),
    createdAt: now.toISOString(),
    estimatedDelivery: isPickup ? '15-20 min' : '25-30 min',
    timeline: buildTimeline(now, input.orderType),
  };

  await saveOrders([order, ...existing]);
  return order;
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
  rejectionReason?: string
): Promise<Order | null> {
  const orders = await loadOrders();
  const idx = orders.findIndex(o => o.id === orderId);
  if (idx < 0) return null;

  const now = new Date();
  const timeStr = now.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });

  const updated = { ...orders[idx], status };

  if (status === 'rejected') {
    if (rejectionReason) updated.rejectionReason = rejectionReason;
    const timeline = updated.timeline || [];
    const rejectedStep: OrderTimeline = {
      status: 'Rejected',
      time: timeStr,
      description: rejectionReason || 'Order rejected by store',
      completed: true,
    };
    updated.timeline = [...timeline, rejectedStep];
  }

  orders[idx] = updated;
  await saveOrders(orders);
  return updated;
}

export async function loadOrderTemplates(): Promise<OrderTemplate[]> {
  const stored = await readJson<OrderTemplate[]>(TEMPLATES_KEY);
  if (Array.isArray(stored)) return stored;
  return [];
}

export async function saveOrderTemplates(templates: OrderTemplate[]): Promise<void> {
  await writeJson(TEMPLATES_KEY, templates);
}

export async function createOrderTemplate(name: string, items: CartItem[]): Promise<OrderTemplate> {
  const existing = await loadOrderTemplates();
  const now = new Date().toISOString();
  const template: OrderTemplate = {
    id: `tmpl_${Date.now()}`,
    name,
    items: items.map(item => ({
      productId: item.id,
      productName: item.name,
      emoji: item.emoji,
      image: item.image,
      quantity: item.quantity,
      unit: item.unit,
      price: item.price ?? 0,
      isCustomItem: item.isCustomItem,
    })),
    createdAt: now,
    updatedAt: now,
  };
  await saveOrderTemplates([template, ...existing]);
  return template;
}

export async function deleteOrderTemplate(templateId: string): Promise<void> {
  const existing = await loadOrderTemplates();
  await saveOrderTemplates(existing.filter(t => t.id !== templateId));
}

// --- Brand Suggestions ---

export async function loadBrandSuggestions(): Promise<BrandSuggestion[]> {
  const stored = await readJson<BrandSuggestion[]>(BRAND_SUGGESTIONS_KEY);
  if (Array.isArray(stored)) return stored;
  return [];
}

export async function saveBrandSuggestions(suggestions: BrandSuggestion[]): Promise<void> {
  await writeJson(BRAND_SUGGESTIONS_KEY, suggestions);
}

export async function respondToBrandSuggestion(
  suggestionId: string,
  status: BrandSuggestionStatus
): Promise<BrandSuggestion | null> {
  const suggestions = await loadBrandSuggestions();
  const idx = suggestions.findIndex(s => s.id === suggestionId);
  if (idx < 0) return null;

  const updated: BrandSuggestion = {
    ...suggestions[idx],
    status,
    respondedAt: new Date().toISOString(),
  };
  suggestions[idx] = updated;
  await saveBrandSuggestions(suggestions);
  return updated;
}

// --- Chat Messages ---

export async function loadChatMessages(orderId: string): Promise<ChatMessage[]> {
  const stored = await readJson<ChatMessage[]>(CHAT_MESSAGES_KEY);
  if (!Array.isArray(stored)) return [];
  return stored.filter(m => m.orderId === orderId);
}

export async function loadAllChatMessages(): Promise<ChatMessage[]> {
  const stored = await readJson<ChatMessage[]>(CHAT_MESSAGES_KEY);
  if (Array.isArray(stored)) return stored;
  return [];
}

export async function saveChatMessages(messages: ChatMessage[]): Promise<void> {
  await writeJson(CHAT_MESSAGES_KEY, messages);
}

export async function addChatMessage(message: ChatMessage): Promise<ChatMessage> {
  const all = await loadAllChatMessages();
  await saveChatMessages([...all, message]);
  return message;
}
