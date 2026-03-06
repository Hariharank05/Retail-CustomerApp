// app/order-tracking.tsx - Live Order Tracking Screen (Blinkit-style)
import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  StatusBar, Animated, ScrollView, TextInput, KeyboardAvoidingView, Platform,
  Linking, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { COLORS, SPACING, RADIUS } from '@/src/utils/theme';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { ChatMessage, Order } from '@/types';
import { loadOrders, loadChatMessages, addChatMessage, loadAllChatMessages, saveChatMessages } from '@/src/utils/localJsonStorage';
import chatSeedData from '@/data/chatMessages.json';

const SHOP_NAME = 'KS Palamuthir Nilayam';
const SHOP_PHONE = '+919876543210';

const STEPS = [
  { key: 'placed', label: 'Order Placed', icon: 'clipboard-check-outline' },
  { key: 'confirmed', label: 'Confirmed', icon: 'check-circle-outline' },
  { key: 'preparing', label: 'Preparing', icon: 'food-outline' },
  { key: 'out', label: 'On the Way', icon: 'truck-delivery-outline' },
  { key: 'delivered', label: 'Delivered', icon: 'home-check-outline' },
];

const STATUS_TO_STEP: Record<string, number> = {
  confirmed: 1,
  preparing: 2,
  out_for_delivery: 3,
  delivered: 4,
};

function formatTime(isoStr: string) {
  const d = new Date(isoStr);
  return d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase();
}

export default function OrderTrackingScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [pulseAnim] = useState(new Animated.Value(1));
  const [order, setOrder] = useState<Order | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [showItems, setShowItems] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  const currentStep = order ? (STATUS_TO_STEP[order.status] ?? 0) : 0;
  const timeline = order?.timeline || [];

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

    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.3, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => {
      mounted = false;
      pulse.stop();
    };
  }, [id, pulseAnim]);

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
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.back}>
            <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Order Not Found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const isActive = order.status !== 'delivered' && order.status !== 'cancelled' && order.status !== 'rejected';

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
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
          {/* Green Gradient Header */}
          <LinearGradient colors={COLORS.gradient.primary} style={styles.gradientHeader}>
            <View style={styles.headerRow}>
              <TouchableOpacity onPress={() => router.back()} style={styles.backWhite}>
                <Icon name="arrow-left" size={24} color="#FFF" />
              </TouchableOpacity>
              <Text style={styles.headerTitleWhite}>Order Tracking</Text>
            </View>

            <View style={styles.etaSection}>
              <Animated.View style={[styles.etaPulse, { transform: [{ scale: pulseAnim }] }]}>
                <Icon name="truck-fast" size={32} color="#FFF" />
              </Animated.View>
              <Text style={styles.etaText}>
                Estimated delivery: {order.estimatedDelivery || '25-30 min'}
              </Text>
              <Text style={styles.orderId}>Order #{order.id}</Text>
            </View>
          </LinearGradient>

          {/* Tracking Steps */}
          <View style={styles.stepsContainer}>
            {STEPS.map((step, idx) => {
              const isDone = idx <= currentStep;
              const isCurrent = idx === currentStep;

              return (
                <View key={step.key} style={styles.stepRow}>
                  <View style={styles.stepLeft}>
                    <View style={[
                      styles.stepDot,
                      isDone && styles.stepDotDone,
                      isCurrent && styles.stepDotCurrent,
                    ]}>
                      <Icon
                        name={step.icon as any}
                        size={18}
                        color={isDone ? '#FFF' : COLORS.text.muted}
                      />
                    </View>
                    {idx < STEPS.length - 1 && (
                      <View style={[styles.stepLine, isDone && styles.stepLineDone]} />
                    )}
                  </View>
                  <View style={[styles.stepContent, isCurrent && styles.stepContentCurrent]}>
                    <Text style={[styles.stepLabel, isDone && styles.stepLabelDone, isCurrent && styles.stepLabelCurrent]}>
                      {step.label}
                    </Text>
                    {timeline[idx] && timeline[idx].time !== '' && (
                      <Text style={styles.stepTime}>{timeline[idx].time}</Text>
                    )}
                    {timeline[idx] && (
                      <Text style={styles.stepDesc}>{timeline[idx].description}</Text>
                    )}
                  </View>
                </View>
              );
            })}
          </View>

          {/* Delivery Info */}
          <View style={styles.deliveryInfoCard}>
            <View style={styles.deliveryInfoHeader}>
              <Icon name="map-marker" size={20} color={COLORS.text.primary} />
              <Text style={styles.deliveryInfoTitle}>Delivery Info</Text>
            </View>
            <View style={styles.deliveryInfoRow}>
              <Icon name="home-outline" size={16} color={COLORS.text.muted} />
              <View style={{ marginLeft: 8, flex: 1 }}>
                <Text style={styles.deliveryInfoLabel}>Delivering to</Text>
                <Text style={styles.deliveryInfoValue}>{order.deliveryAddress}</Text>
              </View>
            </View>
            <View style={styles.deliveryInfoRow}>
              <Icon name="clock-outline" size={16} color={COLORS.text.muted} />
              <View style={{ marginLeft: 8, flex: 1 }}>
                <Text style={styles.deliveryInfoLabel}>Estimated</Text>
                <Text style={styles.deliveryInfoValue}>{order.estimatedDelivery || '25-30 min'}</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.mapViewBtn}>
              <Icon name="map-outline" size={24} color={COLORS.text.muted} />
              <Text style={styles.mapViewText}>Map View</Text>
            </TouchableOpacity>
          </View>

          {/* Delivery Partner Card */}
          {order.deliveryPartner && (order.status === 'out_for_delivery' || order.status === 'delivered') && (
            <View style={styles.partnerSection}>
              <Text style={styles.partnerTitle}>Delivery Partner</Text>
              <View style={styles.partnerCard}>
                <View style={styles.partnerAvatar}>
                  <Icon name="account" size={28} color={COLORS.primary} />
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.partnerName}>{order.deliveryPartner.name}</Text>
                  <View style={styles.partnerRow}>
                    <Icon name="star" size={14} color="#FFB300" />
                    <Text style={styles.partnerRating}>{order.deliveryPartner.rating}</Text>
                    <Text style={styles.partnerDot}>{'\u2022'}</Text>
                    <Icon name="motorbike" size={14} color={COLORS.text.muted} />
                    <Text style={styles.partnerVehicle}>{order.deliveryPartner.vehicle}</Text>
                  </View>
                </View>
                <TouchableOpacity style={styles.partnerCallBtn} onPress={handleCallShop}>
                  <Icon name="phone" size={20} color="#FFF" />
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Order Items Summary */}
          <View style={styles.itemsSummaryCard}>
            <TouchableOpacity style={styles.itemsSummaryRow} onPress={() => setShowItems(!showItems)}>
              <Icon name="shopping-outline" size={18} color={COLORS.text.primary} />
              <Text style={styles.itemsSummaryText}>
                {order.items.length} items - {'\u20B9'}{order.total}
              </Text>
              <View style={{ flex: 1 }} />
              <Text style={styles.itemsViewBtn}>View</Text>
              <Icon name={showItems ? 'chevron-up' : 'chevron-down'} size={18} color={COLORS.primary} />
            </TouchableOpacity>
            {showItems && (
              <View style={styles.itemsList}>
                {order.items.map((item, idx) => (
                  <View key={idx} style={styles.itemRow}>
                    <Text style={styles.itemEmoji}>{item.emoji}</Text>
                    <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                    <Text style={styles.itemQty}>x{item.quantity}</Text>
                    <Text style={styles.itemPrice}>{'\u20B9'}{item.price * item.quantity}</Text>
                  </View>
                ))}
              </View>
            )}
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
            <TouchableOpacity style={styles.cancelBtn} onPress={handleCancelOrder}>
              <Text style={styles.cancelText}>Cancel Order</Text>
            </TouchableOpacity>
          )}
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

  gradientHeader: { paddingTop: 44, paddingBottom: SPACING.xl },
  headerRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.base },
  backWhite: { marginRight: SPACING.md },
  headerTitleWhite: { fontSize: 18, fontWeight: '800', color: '#FFF' },
  etaSection: { alignItems: 'center', marginTop: SPACING.lg },
  etaPulse: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center', marginBottom: 12,
  },
  etaText: { fontSize: 16, fontWeight: '700', color: '#FFF' },
  orderId: { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 4 },

  stepsContainer: { padding: SPACING.base, paddingTop: SPACING.lg },
  stepRow: { flexDirection: 'row', minHeight: 70 },
  stepLeft: { width: 40, alignItems: 'center' },
  stepDot: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: COLORS.border, justifyContent: 'center', alignItems: 'center',
  },
  stepDotDone: { backgroundColor: COLORS.primary },
  stepDotCurrent: { backgroundColor: COLORS.primary },
  stepLine: { width: 2, flex: 1, backgroundColor: COLORS.border, marginVertical: 4 },
  stepLineDone: { backgroundColor: COLORS.primary },
  stepContent: {
    flex: 1, marginLeft: 12, paddingBottom: 16,
    borderBottomWidth: 1, borderBottomColor: COLORS.divider,
  },
  stepContentCurrent: { borderBottomColor: 'transparent' },
  stepLabel: { fontSize: 14, fontWeight: '600', color: COLORS.text.muted },
  stepLabelDone: { color: COLORS.text.primary },
  stepLabelCurrent: { color: COLORS.primary, fontWeight: '800' },
  stepTime: { fontSize: 12, color: COLORS.primary, fontWeight: '600', marginTop: 2 },
  stepDesc: { fontSize: 12, color: COLORS.text.muted, marginTop: 2 },

  // Delivery Info
  deliveryInfoCard: {
    backgroundColor: '#FFF', marginHorizontal: SPACING.base, borderRadius: RADIUS.lg,
    padding: SPACING.base, marginBottom: SPACING.base,
    borderWidth: 1, borderColor: COLORS.border,
  },
  deliveryInfoHeader: {
    flexDirection: 'row', alignItems: 'center', marginBottom: 12,
  },
  deliveryInfoTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text.primary, marginLeft: 8 },
  deliveryInfoRow: {
    flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10,
  },
  deliveryInfoLabel: { fontSize: 11, color: COLORS.text.muted },
  deliveryInfoValue: { fontSize: 14, fontWeight: '600', color: COLORS.text.primary, marginTop: 1 },
  mapViewBtn: {
    alignItems: 'center', paddingVertical: 12, marginTop: 6,
    backgroundColor: COLORS.background, borderRadius: RADIUS.md,
  },
  mapViewText: { fontSize: 12, color: COLORS.text.muted, marginTop: 4 },

  // Partner
  partnerSection: { paddingHorizontal: SPACING.base, marginBottom: SPACING.base },
  partnerTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text.primary, marginBottom: 10 },
  partnerCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF',
    borderRadius: RADIUS.lg, padding: SPACING.md,
    borderWidth: 1, borderColor: COLORS.border,
  },
  partnerAvatar: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: '#EAF7EB', justifyContent: 'center', alignItems: 'center',
  },
  partnerName: { fontSize: 15, fontWeight: '700', color: COLORS.text.primary },
  partnerRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  partnerRating: { fontSize: 13, fontWeight: '600', color: COLORS.text.primary },
  partnerDot: { color: COLORS.text.muted },
  partnerVehicle: { fontSize: 13, color: COLORS.text.muted },
  partnerCallBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center',
  },

  // Items Summary
  itemsSummaryCard: {
    backgroundColor: '#FFF', marginHorizontal: SPACING.base, borderRadius: RADIUS.lg,
    padding: SPACING.base, marginBottom: SPACING.base,
    borderWidth: 1, borderColor: COLORS.border,
  },
  itemsSummaryRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
  },
  itemsSummaryText: { fontSize: 14, fontWeight: '700', color: COLORS.text.primary },
  itemsViewBtn: { fontSize: 13, fontWeight: '600', color: COLORS.primary },
  itemsList: { marginTop: 12, borderTopWidth: 1, borderTopColor: COLORS.divider, paddingTop: 10 },
  itemRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 6, gap: 8,
  },
  itemEmoji: { fontSize: 18 },
  itemName: { flex: 1, fontSize: 13, color: COLORS.text.primary },
  itemQty: { fontSize: 12, color: COLORS.text.muted },
  itemPrice: { fontSize: 13, fontWeight: '600', color: COLORS.text.primary },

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

  // Message bubbles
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

  // Voice message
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

  // Chat input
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
  cancelBtn: {
    alignItems: 'center', paddingVertical: 10, marginBottom: SPACING.base,
  },
  cancelText: { fontSize: 14, fontWeight: '600', color: COLORS.status.error },
});
