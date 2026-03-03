// app/subscription.tsx - Subscription Management Screen
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  StatusBar, Alert, Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOW } from '@/src/utils/theme';
import subscriptionsData from '@/data/subscriptions.json';
import { SafeAreaView } from 'react-native-safe-area-context';

const FREQ_LABELS: Record<string, string> = {
  daily: 'Every day',
  alternate: 'Alternate days',
  weekly: 'Once a week',
};

export default function SubscriptionScreen() {
  const router = useRouter();
  const [subscriptions, setSubscriptions] = useState(subscriptionsData);

  const toggleActive = (id: string) => {
    setSubscriptions(prev =>
      prev.map(s =>
        s.id === id ? { ...s, isActive: !s.isActive } : s
      )
    );
  };

  const deleteSub = (id: string) => {
    Alert.alert(
      'Remove Subscription',
      'Are you sure you want to remove this subscription?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: () => {
          setSubscriptions(prev => prev.filter(s => s.id !== id));
        }},
      ]
    );
  };

  const activeSubs = subscriptions.filter(s => s.isActive);
  const pausedSubs = subscriptions.filter(s => !s.isActive);

  const renderSubscription = ({ item }: { item: any }) => (
    <View style={[styles.subCard, !item.isActive && styles.subCardPaused]}>
      <View style={styles.subHeader}>
        <View style={styles.subProduct}>
          {item.image ? (
            <Image source={{ uri: item.image }} style={styles.subImage} resizeMode="cover" />
          ) : (
            <Text style={styles.subEmoji}>{item.emoji}</Text>
          )}
          <View>
            <Text style={styles.subName}>{item.productName}</Text>
            <Text style={styles.subUnit}>{item.quantity} x {item.unit}</Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => deleteSub(item.id)}>
          <Icon name="delete-outline" size={20} color={COLORS.text.muted} />
        </TouchableOpacity>
      </View>

      <View style={styles.subDetails}>
        <View style={styles.subDetailRow}>
          <Icon name="calendar-sync" size={14} color={COLORS.text.muted} />
          <Text style={styles.subDetailText}>{FREQ_LABELS[item.frequency] || item.frequency}</Text>
        </View>
        <View style={styles.subDetailRow}>
          <Icon name="currency-inr" size={14} color={COLORS.text.muted} />
          <Text style={styles.subDetailText}>{'\u20B9'}{item.price} per delivery</Text>
        </View>
        {item.nextDelivery && (
          <View style={styles.subDetailRow}>
            <Icon name="truck-delivery-outline" size={14} color={COLORS.primary} />
            <Text style={[styles.subDetailText, { color: COLORS.primary, fontWeight: '600' }]}>
              Next: {item.nextDelivery}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.subFooter}>
        <TouchableOpacity
          style={[styles.toggleBtn, item.isActive && styles.toggleBtnActive]}
          onPress={() => toggleActive(item.id)}
        >
          <Icon
            name={item.isActive ? 'pause-circle-outline' : 'play-circle-outline'}
            size={16}
            color={item.isActive ? COLORS.status.warning : COLORS.primary}
          />
          <Text style={[styles.toggleText, item.isActive ? { color: COLORS.status.warning } : { color: COLORS.primary }]}>
            {item.isActive ? 'Pause' : 'Resume'}
          </Text>
        </TouchableOpacity>
        <View style={[styles.statusBadge, item.isActive ? styles.activeBadge : styles.pausedBadge]}>
          <Text style={[styles.statusText, item.isActive ? styles.activeText : styles.pausedText]}>
            {item.isActive ? 'Active' : 'Paused'}
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Subscriptions</Text>
      </View>

      {/* Summary Banner */}
      <LinearGradient colors={COLORS.gradient.primary} style={styles.banner}>
        <View style={styles.bannerContent}>
          <View>
            <Text style={styles.bannerTitle}>{activeSubs.length} Active Subscriptions</Text>
            <Text style={styles.bannerSub}>
              Monthly estimate: {'\u20B9'}{activeSubs.reduce((sum, s) => sum + (s.price * 30), 0)}
            </Text>
          </View>
          <Icon name="calendar-check" size={32} color="rgba(255,255,255,0.6)" />
        </View>
      </LinearGradient>

      {subscriptions.length === 0 ? (
        <View style={styles.empty}>
          <Text style={{ fontSize: 64 }}>{'\ud83d\udcc5'}</Text>
          <Text style={styles.emptyTitle}>No subscriptions yet</Text>
          <Text style={styles.emptySub}>Subscribe to daily essentials for automatic delivery</Text>
          <TouchableOpacity style={styles.browseBtn} onPress={() => router.back()}>
            <Text style={styles.browseBtnText}>Browse Products</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={[...activeSubs, ...pausedSubs]}
          keyExtractor={item => item.id}
          renderItem={renderSubscription}
          contentContainerStyle={styles.list}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF',
    paddingHorizontal: SPACING.base, paddingVertical: SPACING.md,
    paddingTop: 44, ...SHADOW.sm,
  },
  back: { marginRight: SPACING.md },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text.primary },
  banner: { padding: SPACING.base, margin: SPACING.base, borderRadius: RADIUS.lg },
  bannerContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bannerTitle: { fontSize: 16, fontWeight: '700', color: '#FFF' },
  bannerSub: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  list: { paddingHorizontal: SPACING.base, paddingBottom: SPACING.xl },
  subCard: {
    backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    padding: SPACING.base, marginBottom: 12, ...SHADOW.sm,
  },
  subCardPaused: { opacity: 0.7 },
  subHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  subProduct: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  subImage: { width: 48, height: 48, borderRadius: RADIUS.md, backgroundColor: '#F5F5F5' },
  subEmoji: { fontSize: 32 },
  subName: { fontSize: 16, fontWeight: '700', color: COLORS.text.primary },
  subUnit: { fontSize: 12, color: COLORS.text.muted },
  subDetails: { marginTop: 12, gap: 6 },
  subDetailRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  subDetailText: { fontSize: 13, color: COLORS.text.secondary },
  subFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 },
  toggleBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingVertical: 6, paddingHorizontal: 12,
    borderRadius: RADIUS.full, borderWidth: 1, borderColor: COLORS.border,
  },
  toggleBtnActive: { borderColor: COLORS.status.warning + '50' },
  toggleText: { fontSize: 13, fontWeight: '600' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.full },
  activeBadge: { backgroundColor: '#EAF7EB' },
  pausedBadge: { backgroundColor: '#FFF3E0' },
  statusText: { fontSize: 12, fontWeight: '700' },
  activeText: { color: COLORS.primary },
  pausedText: { color: COLORS.status.warning },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text.primary, marginTop: 16 },
  emptySub: { fontSize: 14, color: COLORS.text.muted, textAlign: 'center', marginBottom: 20 },
  browseBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.full,
    paddingHorizontal: 24, paddingVertical: 12,
  },
  browseBtnText: { color: '#FFF', fontWeight: '700', fontSize: 15 },
});
