// app/(tabs)/orders.tsx - Order History Screen (Blinkit-style)
import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  StatusBar, Image,
} from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS, SPACING, RADIUS, SHADOW } from '@/src/utils/theme';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import type { Order } from '@/types';
import { loadOrders } from '@/src/utils/localJsonStorage';
import productsData from '@/data/products.json';
import { useScrollTabBar } from '@/src/hooks/useScrollTabBar';

const PRODUCT_IMAGES: Record<string, string> = {};
for (const p of productsData) {
  PRODUCT_IMAGES[p.id] = p.image;
}

const STATUS_COLORS: Record<string, string> = {
  placed: '#FF6F00',
  confirmed: '#1565C0',
  preparing: '#7B1FA2',
  out_for_delivery: '#00796B',
  delivered: '#2E7D32',
  cancelled: '#D32F2F',
  rejected: '#C62828',
};

const STATUS_LABELS: Record<string, string> = {
  placed: 'PLACED',
  confirmed: 'CONFIRMED',
  preparing: 'PREPARING',
  out_for_delivery: 'ON THE WAY',
  delivered: 'DELIVERED',
  cancelled: 'CANCELLED',
  rejected: 'REJECTED',
};

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function OrdersScreen() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const { handleScroll } = useScrollTabBar();

  useFocusEffect(
    useCallback(() => {
      let mounted = true;

      const fetchOrders = async () => {
        const storedOrders = await loadOrders();
        if (mounted) setOrders(storedOrders);
      };

      fetchOrders();
      return () => { mounted = false; };
    }, [])
  );

  return (
    <SafeAreaView style={styles.safe} edges={[]}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <LinearGradient colors={['#B8E0CF', '#D6EFE3'] as const} style={styles.header}>
        <Text style={styles.headerTitle}>My Orders</Text>
        <Text style={styles.headerSub}>{orders.length} orders</Text>
      </LinearGradient>

      {orders.length === 0 ? (
        <View style={styles.empty}>
          <Text style={{ fontSize: 72 }}>{'\ud83d\udce6'}</Text>
          <Text style={styles.emptyTitle}>No orders yet</Text>
          <Text style={styles.emptySub}>Start shopping to see your orders here</Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} onScroll={handleScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: SPACING.base }}>
          {orders.map(order => {
            const statusColor = STATUS_COLORS[order.status] || COLORS.text.muted;
            const statusLabel = STATUS_LABELS[order.status] || order.status.toUpperCase();
            return (
              <TouchableOpacity
                key={order.id}
                style={styles.orderCard}
                activeOpacity={0.8}
                onPress={() => router.push({ pathname: '/order-detail', params: { id: order.id } })}
              >
                <View style={styles.orderTop}>
                  <View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Text style={styles.orderId}>#{order.id}</Text>
                      {order.orderType === 'pickup' && (
                        <View style={styles.pickupBadge}>
                          <Text style={styles.pickupBadgeText}>PICKUP</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.orderStore}>{order.store}</Text>
                  </View>
                  <View style={[styles.statusPill, { backgroundColor: statusColor + '18' }]}>
                    <Text style={[styles.statusText, { color: statusColor }]}>{statusLabel}</Text>
                  </View>
                </View>
                <View style={styles.orderMid}>
                  <View style={styles.orderItems}>
                    {order.items.slice(0, 3).map(item => {
                      const img = item.image || PRODUCT_IMAGES[item.id];
                      return img ? (
                        <Image key={item.id} source={{ uri: img }} style={styles.itemThumb} />
                      ) : (
                        <Text key={item.id} style={styles.itemEmoji}>{item.emoji}</Text>
                      );
                    })}
                    {order.items.length > 3 && (
                      <View style={styles.moreItems}>
                        <Text style={styles.moreText}>+{order.items.length - 3}</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.orderTotal}>{'\u20B9'}{order.total}</Text>
                </View>
                <View style={styles.orderBottom}>
                  <Text style={styles.orderDate}>{formatDate(order.createdAt)}</Text>
                  <Text style={styles.orderItemCount}>{order.items.length} items</Text>
                </View>
              </TouchableOpacity>
            );
          })}
          <View style={{ height: 40 }} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.base, paddingTop: 44,
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: COLORS.text.primary },
  headerSub: { fontSize: 13, color: COLORS.text.muted },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 22, fontWeight: '800', color: COLORS.text.primary, marginTop: 16, marginBottom: 8 },
  emptySub: { fontSize: 14, color: COLORS.text.muted, textAlign: 'center' },
  orderCard: {
    backgroundColor: '#FFF', borderRadius: RADIUS.xl, padding: SPACING.base,
    marginBottom: 12, ...SHADOW.sm,
  },
  orderTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  pickupBadge: { backgroundColor: '#E3F2FD', borderRadius: 4, paddingHorizontal: 6, paddingVertical: 1 },
  pickupBadgeText: { fontSize: 9, fontWeight: '800', color: '#1565C0' },
  orderId: { fontSize: 15, fontWeight: '700', color: COLORS.text.primary, marginBottom: 2 },
  orderStore: { fontSize: 13, color: COLORS.text.secondary },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.full },
  statusText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  orderMid: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  orderItems: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  itemEmoji: { fontSize: 24 },
  itemThumb: { width: 32, height: 32, borderRadius: 6, backgroundColor: '#F7F7F7' },
  moreItems: {
    width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.background,
    justifyContent: 'center', alignItems: 'center',
  },
  moreText: { fontSize: 10, fontWeight: '700', color: COLORS.text.muted },
  orderTotal: { fontSize: 18, fontWeight: '800', color: COLORS.text.primary },
  orderBottom: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: COLORS.divider, paddingTop: 8 },
  orderDate: { fontSize: 12, color: COLORS.text.muted },
  orderItemCount: { fontSize: 12, color: COLORS.text.muted },
});
