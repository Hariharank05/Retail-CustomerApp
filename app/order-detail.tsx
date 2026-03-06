// app/order-detail.tsx - Order Detail Screen (Blinkit-style)
import React, { useEffect, useState, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  StatusBar, Image, TextInput, KeyboardAvoidingView, Platform,
  Linking, Alert,
} from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { COLORS, SPACING, RADIUS } from '@/src/utils/theme';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { ChatMessage, Order } from '@/types';
import { loadOrders, loadChatMessages, addChatMessage, loadAllChatMessages, saveChatMessages } from '@/src/utils/localJsonStorage';
import productsData from '@/data/products.json';
import chatSeedData from '@/data/chatMessages.json';
import { useCart } from '@/context/CartContext';

const SHOP_NAME = 'KS Palamuthir Nilayam';
const SHOP_PHONE = '+919876543210';

const PRODUCT_IMAGES: Record<string, string> = {};
for (const p of productsData) {
  PRODUCT_IMAGES[p.id] = p.image;
}

const STATUS_CONFIG: Record<string, { color: string; bg: string; icon: string }> = {
  delivered: { color: COLORS.primary, bg: '#EAF7EB', icon: 'check-circle' },
  out_for_delivery: { color: COLORS.status.info, bg: '#E3F2FD', icon: 'truck-delivery' },
  preparing: { color: COLORS.status.warning, bg: '#FFF3E0', icon: 'food' },
  confirmed: { color: COLORS.secondary, bg: '#E0F2F1', icon: 'clipboard-check' },
  cancelled: { color: COLORS.status.error, bg: '#FFEBEE', icon: 'close-circle' },
  rejected: { color: '#C62828', bg: '#FFEBEE', icon: 'cancel' },
};

function formatTime(isoStr: string) {
  const d = new Date(isoStr);
  return d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase();
}

export default function OrderDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { addToCart } = useCart();
  const [order, setOrder] = useState<Order | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    let mounted = true;

    const fetchData = async () => {
      const orders = await loadOrders();
      const found = orders.find(o => o.id === id) ?? null;
      if (mounted) setOrder(found);

      // Load chat messages, seed if empty
      if (id) {
        let msgs = await loadChatMessages(id);
        if (msgs.length === 0) {
          const all = await loadAllChatMessages();
          if (all.length === 0) {
            await saveChatMessages(chatSeedData as ChatMessage[]);
            msgs = (chatSeedData as ChatMessage[]).filter(m => m.orderId === id);
          }
        }
        if (mounted) setMessages(msgs);
      }
    };

    fetchData();
    return () => { mounted = false; };
  }, [id]);

  const handleSend = async () => {
    const text = inputText.trim();
    if (!text || !id) return;

    const msg: ChatMessage = {
      id: `msg_${Date.now()}`,
      orderId: id,
      sender: 'customer',
      type: 'text',
      content: text,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, msg]);
    setInputText('');
    await addChatMessage(msg);

    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const handleCallShop = () => {
    Linking.openURL(`tel:${SHOP_PHONE}`);
  };

  const handleCancelOrder = () => {
    Alert.alert(
      'Cancel Order',
      'Are you sure you want to cancel this order?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: () => {
            router.back();
          },
        },
      ]
    );
  };

  if (!order) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.back}>
            <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Order Not Found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const isPickup = order.orderType === 'pickup';
  const statusConf = STATUS_CONFIG[order.status] || STATUS_CONFIG.confirmed;
  const timeline = order.timeline || [];
  const isActive = order.status !== 'delivered' && order.status !== 'cancelled' && order.status !== 'rejected';
  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

      {/* Fixed Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order #{order.id}</Text>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          ref={scrollRef}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 30 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Status Banner */}
          <View style={[styles.statusBanner, { backgroundColor: statusConf.bg }]}>
            <Icon name={statusConf.icon as any} size={28} color={statusConf.color} />
            <View style={{ marginLeft: 12 }}>
              <Text style={[styles.statusTitle, { color: statusConf.color }]}>
                {order.status.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
                <Text style={styles.statusDate}>{formatDate(order.createdAt)}</Text>
                {isPickup && (
                  <View style={{ backgroundColor: '#E3F2FD', borderRadius: 4, paddingHorizontal: 6, paddingVertical: 1 }}>
                    <Text style={{ fontSize: 10, fontWeight: '700', color: '#1565C0' }}>PICKUP</Text>
                  </View>
                )}
              </View>
            </View>
            {(order.status === 'out_for_delivery' || order.status === 'preparing') && (
              <TouchableOpacity
                style={styles.trackBtn}
                onPress={() => router.push({ pathname: '/order-tracking', params: { id: order.id } })}
              >
                <Text style={styles.trackBtnText}>Track</Text>
                <Icon name="chevron-right" size={16} color={COLORS.primary} />
              </TouchableOpacity>
            )}
          </View>

          {/* Rejection Reason */}
          {order.status === 'rejected' && order.rejectionReason && (
            <View style={styles.rejectionCard}>
              <Icon name="information-outline" size={20} color="#C62828" />
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.rejectionTitle}>Reason for Rejection</Text>
                <Text style={styles.rejectionText}>{order.rejectionReason}</Text>
              </View>
            </View>
          )}

          {/* Store Info */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Store</Text>
            <View style={styles.storeCard}>
              <Icon name="store" size={22} color={COLORS.primary} />
              <View style={{ marginLeft: 10 }}>
                <Text style={styles.storeName}>{order.store}</Text>
                <Text style={styles.storeSlot}>{order.deliverySlot} {isPickup ? 'pickup' : 'delivery'}</Text>
              </View>
            </View>
          </View>

          {/* Items */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Items ({order.items.length})</Text>
            {order.items.map((item, idx) => {
              const img = item.image || PRODUCT_IMAGES[item.id];
              return (
              <View key={idx} style={styles.itemRow}>
                {img ? (
                  <Image source={{ uri: img }} style={styles.itemImage} />
                ) : (
                  <Text style={styles.itemEmoji}>{item.emoji}</Text>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  {item.selectedBrand && (
                    <Text style={styles.itemBrand}>{item.selectedBrand}</Text>
                  )}
                  <Text style={styles.itemUnit}>{item.unit} x {item.quantity}</Text>
                </View>
                <Text style={styles.itemPrice}>{'\u20B9'}{item.price * item.quantity}</Text>
              </View>
              );
            })}
          </View>

          {/* Delivery Address / Pickup Store */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{isPickup ? 'Pickup Store' : 'Delivery Address'}</Text>
            <View style={styles.addressCard}>
              <Icon name={isPickup ? 'store' : 'map-marker'} size={18} color={COLORS.primary} />
              <Text style={styles.addressText}>{order.deliveryAddress}</Text>
            </View>
          </View>

          {/* Delivery Partner (hidden for pickup orders) */}
          {!isPickup && order.deliveryPartner && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Delivery Partner</Text>
              <View style={styles.partnerCard}>
                <View style={styles.partnerAvatar}>
                  <Icon name="account" size={24} color={COLORS.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.partnerName}>{order.deliveryPartner.name}</Text>
                  <View style={styles.partnerRow}>
                    <Icon name="star" size={12} color="#FFB300" />
                    <Text style={styles.partnerRating}>{order.deliveryPartner.rating}</Text>
                    <Text style={styles.partnerDot}>{'\u2022'}</Text>
                    <Text style={styles.partnerVehicle}>{order.deliveryPartner.vehicle}</Text>
                  </View>
                </View>
                <TouchableOpacity style={styles.callPartnerBtn}>
                  <Icon name="phone" size={18} color={COLORS.primary} />
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Order Timeline */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Order Timeline</Text>
            {timeline.map((step, idx) => (
              <View key={idx} style={styles.timelineRow}>
                <View style={styles.timelineLeft}>
                  <View style={[styles.timelineDot, step.completed && styles.timelineDotDone]} />
                  {idx < timeline.length - 1 && (
                    <View style={[styles.timelineLine, step.completed && styles.timelineLineDone]} />
                  )}
                </View>
                <View style={styles.timelineContent}>
                  <Text style={[styles.timelineStatus, step.completed && styles.timelineStatusDone]}>
                    {step.status}
                  </Text>
                  <Text style={styles.timelineDesc}>{step.description}</Text>
                  {step.time !== '' && <Text style={styles.timelineTime}>{step.time}</Text>}
                </View>
              </View>
            ))}
          </View>

          {/* Bill Summary */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Bill Summary</Text>
            <View style={styles.billCard}>
              <View style={styles.billRow}>
                <Text style={styles.billLabel}>Subtotal</Text>
                <Text style={styles.billValue}>{'\u20B9'}{order.subtotal}</Text>
              </View>
              <View style={styles.billRow}>
                <Text style={styles.billLabel}>Delivery Fee</Text>
                <Text style={[styles.billValue, order.deliveryFee === 0 && { color: COLORS.primary }]}>
                  {order.deliveryFee === 0 ? 'FREE' : `\u20B9${order.deliveryFee}`}
                </Text>
              </View>
              {order.discount > 0 && (
                <View style={styles.billRow}>
                  <Text style={[styles.billLabel, { color: COLORS.primary }]}>
                    Discount {order.couponCode ? `(${order.couponCode})` : ''}
                  </Text>
                  <Text style={[styles.billValue, { color: COLORS.primary }]}>-{'\u20B9'}{order.discount}</Text>
                </View>
              )}
              <View style={styles.billDivider} />
              <View style={styles.billRow}>
                <Text style={styles.billTotal}>Total Paid</Text>
                <Text style={styles.billTotalValue}>{'\u20B9'}{order.total}</Text>
              </View>
            </View>
          </View>

          {/* Chat with Shop */}
          {isActive && (
            <View style={styles.chatSection}>
              <View style={styles.chatHeader}>
                <Icon name="chat-outline" size={20} color={COLORS.text.primary} />
                <Text style={styles.chatTitle}>Chat with Shop</Text>
                <View style={styles.chatOnlineDot} />
              </View>

              <View style={styles.chatMessages}>
                {messages.length === 0 && (
                  <Text style={styles.chatEmpty}>No messages yet. Say hi to the shop!</Text>
                )}
                {messages.map((msg) => {
                  const isCustomer = msg.sender === 'customer';
                  return (
                    <View key={msg.id} style={[styles.msgRow, isCustomer && styles.msgRowCustomer]}>
                      {!isCustomer && (
                        <View style={styles.msgBubbleShop}>
                          <Text style={styles.msgSenderName}>{msg.senderName || SHOP_NAME}</Text>
                          {msg.type === 'voice' ? (
                            <View style={styles.voiceMsg}>
                              <TouchableOpacity style={styles.voicePlayBtn}>
                                <Icon name="play" size={16} color="#FFF" />
                              </TouchableOpacity>
                              <View style={styles.voiceWaveform}>
                                {[...Array(8)].map((_, i) => (
                                  <View
                                    key={i}
                                    style={[styles.voiceBar, { height: 8 + Math.random() * 14 }]}
                                  />
                                ))}
                              </View>
                              <Text style={styles.voiceDuration}>{msg.content}</Text>
                            </View>
                          ) : (
                            <Text style={styles.msgTextShop}>{msg.content}</Text>
                          )}
                          <Text style={styles.msgTimeShop}>{formatTime(msg.timestamp)}</Text>
                        </View>
                      )}
                      {isCustomer && (
                        <View style={styles.msgBubbleCustomer}>
                          <Text style={styles.msgTextCustomer}>{msg.content}</Text>
                          <Text style={styles.msgTimeCustomer}>{formatTime(msg.timestamp)}</Text>
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>

              {/* Chat Input */}
              <View style={styles.chatInputRow}>
                <TextInput
                  style={styles.chatInput}
                  placeholder="Type a message..."
                  placeholderTextColor={COLORS.text.muted}
                  value={inputText}
                  onChangeText={setInputText}
                  onSubmitEditing={handleSend}
                  returnKeyType="send"
                  onFocus={() => {
                    setTimeout(() => {
                      scrollRef.current?.scrollToEnd({ animated: true });
                    }, 300);
                  }}
                />
                <TouchableOpacity style={styles.chatMicBtn}>
                  <Icon name="microphone-outline" size={22} color={COLORS.text.muted} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.chatSendBtn, inputText.trim() && styles.chatSendBtnActive]}
                  onPress={handleSend}
                  disabled={!inputText.trim()}
                >
                  <Icon name="send" size={20} color={inputText.trim() ? '#FFF' : COLORS.text.muted} />
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Call Shop Button */}
          {isActive && (
            <TouchableOpacity style={styles.callShopBtn} onPress={handleCallShop}>
              <Icon name="phone" size={20} color="#FFF" />
              <Text style={styles.callShopText}>Call Shop</Text>
            </TouchableOpacity>
          )}

          {/* Cancel Order */}
          {isActive && order.status !== 'out_for_delivery' && (
            <TouchableOpacity style={styles.cancelOrderBtn} onPress={handleCancelOrder}>
              <Text style={styles.cancelOrderText}>Cancel Order</Text>
            </TouchableOpacity>
          )}

          {/* Reorder Button */}
          {(order.status === 'delivered' || order.status === 'cancelled' || order.status === 'rejected') && (
            <TouchableOpacity style={styles.reorderBtn} onPress={() => {
              for (const item of order.items) {
                const product = productsData.find(p => p.id === item.id);
                if (product) addToCart(product as any, item.quantity);
              }
              router.push('/(tabs)/cart');
            }}>
              <Icon name="replay" size={18} color="#FFF" />
              <Text style={styles.reorderText}>Reorder</Text>
            </TouchableOpacity>
          )}

          <View style={{ height: 20 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF',
    paddingHorizontal: SPACING.base, paddingVertical: SPACING.md,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  back: { marginRight: SPACING.md },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text.primary },

  statusBanner: {
    flexDirection: 'row', alignItems: 'center',
    padding: SPACING.base, margin: SPACING.base,
    borderRadius: RADIUS.lg,
  },
  statusTitle: { fontSize: 16, fontWeight: '700' },
  statusDate: { fontSize: 12, color: COLORS.text.muted, marginTop: 2 },
  trackBtn: {
    flexDirection: 'row', alignItems: 'center', marginLeft: 'auto',
    backgroundColor: '#FFF', borderRadius: RADIUS.full,
    paddingHorizontal: 12, paddingVertical: 6,
  },
  trackBtnText: { fontSize: 13, fontWeight: '700', color: COLORS.primary },

  section: { paddingHorizontal: SPACING.base, marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text.primary, marginBottom: 10 },

  storeCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF',
    borderRadius: RADIUS.lg, padding: SPACING.md,
    borderWidth: 1, borderColor: COLORS.border,
  },
  storeName: { fontSize: 15, fontWeight: '700', color: COLORS.text.primary },
  storeSlot: { fontSize: 12, color: COLORS.text.muted },

  itemRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF',
    borderRadius: RADIUS.md, padding: SPACING.sm, marginBottom: 6,
    borderWidth: 1, borderColor: COLORS.border,
  },
  itemEmoji: { fontSize: 24, marginRight: 10 },
  itemImage: { width: 36, height: 36, borderRadius: 6, marginRight: 10, backgroundColor: '#F7F7F7' },
  itemName: { fontSize: 14, fontWeight: '600', color: COLORS.text.primary },
  itemBrand: { fontSize: 11, fontWeight: '600', color: COLORS.primary, marginTop: 1 },
  itemUnit: { fontSize: 12, color: COLORS.text.muted },
  itemPrice: { fontSize: 14, fontWeight: '700', color: COLORS.text.primary },

  addressCard: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    padding: SPACING.md, borderWidth: 1, borderColor: COLORS.border,
  },
  addressText: { fontSize: 14, color: COLORS.text.secondary, flex: 1 },

  partnerCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF',
    borderRadius: RADIUS.lg, padding: SPACING.md,
    borderWidth: 1, borderColor: COLORS.border,
  },
  partnerAvatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#EAF7EB', justifyContent: 'center', alignItems: 'center',
  },
  partnerName: { fontSize: 15, fontWeight: '700', color: COLORS.text.primary, marginLeft: 10 },
  partnerRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 10, marginTop: 2 },
  partnerRating: { fontSize: 12, fontWeight: '600', color: COLORS.text.primary },
  partnerDot: { color: COLORS.text.muted },
  partnerVehicle: { fontSize: 12, color: COLORS.text.muted },
  callPartnerBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#EAF7EB', justifyContent: 'center', alignItems: 'center',
  },

  timelineRow: { flexDirection: 'row', minHeight: 60 },
  timelineLeft: { width: 30, alignItems: 'center' },
  timelineDot: {
    width: 12, height: 12, borderRadius: 6,
    backgroundColor: COLORS.border, marginTop: 4,
  },
  timelineDotDone: { backgroundColor: COLORS.primary },
  timelineLine: {
    width: 2, flex: 1, backgroundColor: COLORS.border, marginVertical: 4,
  },
  timelineLineDone: { backgroundColor: COLORS.primary },
  timelineContent: { flex: 1, marginLeft: 10, paddingBottom: 16 },
  timelineStatus: { fontSize: 14, fontWeight: '700', color: COLORS.text.muted },
  timelineStatusDone: { color: COLORS.text.primary },
  timelineDesc: { fontSize: 12, color: COLORS.text.muted, marginTop: 2 },
  timelineTime: { fontSize: 11, color: COLORS.primary, fontWeight: '600', marginTop: 2 },

  billCard: {
    backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    padding: SPACING.base,
    borderWidth: 1, borderColor: COLORS.border,
  },
  billRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  billLabel: { fontSize: 14, color: COLORS.text.secondary },
  billValue: { fontSize: 14, fontWeight: '600', color: COLORS.text.primary },
  billDivider: { height: 1, backgroundColor: COLORS.border, marginVertical: 8 },
  billTotal: { fontSize: 16, fontWeight: '800', color: COLORS.text.primary },
  billTotalValue: { fontSize: 16, fontWeight: '800', color: COLORS.primary },

  // Chat
  chatSection: {
    backgroundColor: '#FFF', marginHorizontal: SPACING.base, borderRadius: RADIUS.lg,
    marginBottom: SPACING.base, borderWidth: 1, borderColor: COLORS.border,
    overflow: 'hidden',
  },
  chatHeader: {
    flexDirection: 'row', alignItems: 'center', padding: SPACING.base,
    borderBottomWidth: 1, borderBottomColor: COLORS.divider,
  },
  chatTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text.primary, marginLeft: 8, flex: 1 },
  chatOnlineDot: {
    width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.primary,
  },
  chatMessages: {
    padding: SPACING.md, minHeight: 80,
  },
  chatEmpty: { fontSize: 13, color: COLORS.text.muted, textAlign: 'center', paddingVertical: 20 },

  msgRow: { marginBottom: 10 },
  msgRowCustomer: { alignItems: 'flex-end' },

  msgBubbleShop: {
    backgroundColor: '#F5F5F5', borderRadius: RADIUS.lg,
    borderTopLeftRadius: 4, padding: 12, maxWidth: '80%',
  },
  msgSenderName: { fontSize: 11, fontWeight: '700', color: COLORS.primary, marginBottom: 4 },
  msgTextShop: { fontSize: 14, color: COLORS.text.primary, lineHeight: 20 },
  msgTimeShop: { fontSize: 10, color: COLORS.text.muted, marginTop: 4, textAlign: 'right' },

  msgBubbleCustomer: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.lg,
    borderTopRightRadius: 4, padding: 12, maxWidth: '80%',
  },
  msgTextCustomer: { fontSize: 14, color: '#FFF', lineHeight: 20 },
  msgTimeCustomer: { fontSize: 10, color: 'rgba(255,255,255,0.7)', marginTop: 4, textAlign: 'right' },

  voiceMsg: {
    flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2,
  },
  voicePlayBtn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center',
  },
  voiceWaveform: {
    flexDirection: 'row', alignItems: 'center', gap: 2, flex: 1,
  },
  voiceBar: {
    width: 3, borderRadius: 2, backgroundColor: COLORS.text.muted,
  },
  voiceDuration: { fontSize: 12, color: COLORS.text.muted },

  chatInputRow: {
    flexDirection: 'row', alignItems: 'center', padding: SPACING.sm,
    borderTopWidth: 1, borderTopColor: COLORS.divider, gap: 8,
  },
  chatInput: {
    flex: 1, backgroundColor: COLORS.background, borderRadius: RADIUS.full,
    paddingHorizontal: 16, paddingVertical: 10, fontSize: 14,
    color: COLORS.text.primary,
  },
  chatMicBtn: {
    width: 40, height: 40, borderRadius: 20,
    justifyContent: 'center', alignItems: 'center',
  },
  chatSendBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: COLORS.border, justifyContent: 'center', alignItems: 'center',
  },
  chatSendBtnActive: {
    backgroundColor: COLORS.primary,
  },

  // Call Shop
  callShopBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    marginHorizontal: SPACING.base, backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full, paddingVertical: 14, marginBottom: 10,
  },
  callShopText: { fontSize: 16, fontWeight: '700', color: '#FFF' },

  // Cancel Order
  cancelOrderBtn: {
    alignItems: 'center', paddingVertical: 10, marginBottom: SPACING.base,
  },
  cancelOrderText: { fontSize: 14, fontWeight: '600', color: COLORS.status.error },

  reorderBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, marginHorizontal: SPACING.base,
    backgroundColor: COLORS.primary, borderRadius: RADIUS.full,
    paddingVertical: 14,
  },
  reorderText: { color: '#FFF', fontWeight: '700', fontSize: 16 },

  rejectionCard: {
    flexDirection: 'row', alignItems: 'flex-start',
    backgroundColor: '#FFEBEE', borderRadius: RADIUS.lg,
    padding: SPACING.base, marginHorizontal: SPACING.base, marginBottom: 4,
    borderWidth: 1, borderColor: '#FFCDD2',
  },
  rejectionTitle: { fontSize: 14, fontWeight: '700', color: '#C62828', marginBottom: 2 },
  rejectionText: { fontSize: 13, color: '#D32F2F', lineHeight: 19 },
});
