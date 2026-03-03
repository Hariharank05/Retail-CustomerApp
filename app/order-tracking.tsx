// app/order-tracking.tsx - Live Order Tracking Screen (Blinkit-style)
import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  StatusBar, Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOW } from '@/src/utils/theme';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Order } from '@/types';
import { loadOrders } from '@/src/utils/localJsonStorage';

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

export default function OrderTrackingScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [pulseAnim] = useState(new Animated.Value(1));
  const [order, setOrder] = useState<Order | null>(null);

  const currentStep = order ? (STATUS_TO_STEP[order.status] ?? 0) : 0;
  const timeline = order?.timeline || [];

  useEffect(() => {
    let mounted = true;

    const fetchOrder = async () => {
      const orders = await loadOrders();
      const found = orders.find(o => o.id === id) ?? null;
      if (mounted) setOrder(found);
    };

    fetchOrder();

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

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      {/* Green Gradient Header */}
      <LinearGradient colors={COLORS.gradient.primary} style={styles.gradientHeader}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backWhite}>
            <Icon name="arrow-left" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitleWhite}>Track Order</Text>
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
            <TouchableOpacity style={styles.callBtn}>
              <Icon name="phone" size={20} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Order Items Summary */}
      <View style={styles.summarySection}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>{order.items.length} items</Text>
          <Text style={styles.summaryLabel}>{'\u2022'}</Text>
          <Text style={styles.summaryLabel}>{order.store}</Text>
          <Text style={styles.summaryLabel}>{'\u2022'}</Text>
          <Text style={styles.summaryTotal}>{'\u20B9'}{order.total}</Text>
        </View>
        <TouchableOpacity
          style={styles.detailsBtn}
          onPress={() => router.push({ pathname: '/order-detail', params: { id: order.id } })}
        >
          <Text style={styles.detailsBtnText}>View Details</Text>
          <Icon name="chevron-right" size={16} color={COLORS.primary} />
        </TouchableOpacity>
      </View>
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
  callBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center',
  },

  summarySection: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: '#FFF', padding: SPACING.base,
    borderTopWidth: 1, borderTopColor: COLORS.border,
  },
  summaryRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  summaryLabel: { fontSize: 13, color: COLORS.text.muted },
  summaryTotal: { fontSize: 14, fontWeight: '700', color: COLORS.primary },
  detailsBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 4, paddingVertical: 10, backgroundColor: '#EAF7EB',
    borderRadius: RADIUS.full,
  },
  detailsBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.primary },
});
