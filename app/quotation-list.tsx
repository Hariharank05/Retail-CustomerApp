// app/quotation-list.tsx - Quotation List Screen
import React from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  StatusBar, Image,
} from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOW } from '@/src/utils/theme';
import { useQuotations } from '@/context/QuotationContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Quotation, QuotationStatus } from '@/types';

const STATUS_CONFIG: Record<QuotationStatus, { label: string; color: string; bg: string; icon: string }> = {
  pending: { label: 'Pending', color: '#F59E0B', bg: '#FFF8E1', icon: 'clock-outline' },
  quoted: { label: 'Quoted', color: '#3B82F6', bg: '#EBF5FF', icon: 'tag-check-outline' },
  accepted: { label: 'Accepted', color: COLORS.primary, bg: '#EAF7EB', icon: 'check-circle-outline' },
  rejected: { label: 'Rejected', color: COLORS.status.error, bg: '#FFEBEE', icon: 'close-circle-outline' },
  expired: { label: 'Expired', color: COLORS.text.muted, bg: '#F5F5F5', icon: 'timer-off-outline' },
};

export default function QuotationListScreen() {
  const router = useRouter();
  const { quotations } = useQuotations();

  const renderQuotation = ({ item }: { item: Quotation }) => {
    const config = STATUS_CONFIG[item.status];
    const firstItem = item.items[0];
    const moreCount = item.items.length - 1;

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push({ pathname: '/quotation-detail', params: { quotationId: item.id } })}
        activeOpacity={0.7}
      >
        <View style={styles.cardHeader}>
          <View style={styles.cardIdRow}>
            <Text style={styles.cardId}>{item.id}</Text>
            <View style={[styles.statusBadge, { backgroundColor: config.bg }]}>
              <Icon name={config.icon as any} size={14} color={config.color} />
              <Text style={[styles.statusText, { color: config.color }]}>{config.label}</Text>
            </View>
          </View>
          <Text style={styles.cardDate}>
            {new Date(item.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric', month: 'short', year: 'numeric',
            })}
          </Text>
        </View>

        <View style={styles.cardBody}>
          {firstItem?.image ? (
            <Image source={{ uri: firstItem.image }} style={styles.cardImage} />
          ) : (
            <Text style={styles.cardEmoji}>{firstItem?.emoji}</Text>
          )}
          <View style={{ flex: 1 }}>
            <Text style={styles.cardProduct} numberOfLines={1}>
              {firstItem?.productName}
              {moreCount > 0 ? ` +${moreCount} more` : ''}
            </Text>
            <Text style={styles.cardItems}>{item.items.length} item(s)</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.cardEstimate}>
              {item.status === 'quoted' && item.totalQuoted
                ? `\u20B9${item.totalQuoted}`
                : item.totalEstimated > 0
                  ? `~\u20B9${item.totalEstimated}`
                  : 'Price TBD'}
            </Text>
            <Text style={styles.cardEstLabel}>
              {item.status === 'quoted' ? 'Quoted' : item.totalEstimated > 0 ? 'Estimated' : 'Awaiting quote'}
            </Text>
          </View>
        </View>

        <View style={styles.cardFooter}>
          <Icon name="chevron-right" size={20} color={COLORS.text.muted} />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Quotations</Text>
        <TouchableOpacity onPress={() => router.push('/owner-quotations' as any)} style={styles.ownerBtn}>
          <Icon name="store-edit-outline" size={18} color={COLORS.primary} />
          <Text style={styles.ownerBtnText}>Owner</Text>
        </TouchableOpacity>
      </View>

      {quotations.length === 0 ? (
        <View style={styles.empty}>
          <Icon name="file-document-outline" size={64} color={COLORS.text.muted} />
          <Text style={styles.emptyTitle}>No quotations yet</Text>
          <Text style={styles.emptySub}>
            When you request a price quote from checkout, it will appear here.
          </Text>
          <TouchableOpacity style={styles.shopBtn} onPress={() => router.replace('/(tabs)')}>
            <Text style={styles.shopBtnText}>Continue Shopping</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={quotations}
          keyExtractor={item => item.id}
          renderItem={renderQuotation}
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
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text.primary, flex: 1 },
  ownerBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ownerBtnText: { fontSize: 12, color: COLORS.primary, fontWeight: '700' },
  list: { padding: SPACING.base },

  card: {
    backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    padding: SPACING.base, marginBottom: 12, ...SHADOW.sm,
  },
  cardHeader: { marginBottom: 12 },
  cardIdRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardId: { fontSize: 14, fontWeight: '800', color: COLORS.text.primary },
  statusBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.full,
  },
  statusText: { fontSize: 12, fontWeight: '700' },
  cardDate: { fontSize: 12, color: COLORS.text.muted, marginTop: 2 },

  cardBody: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardImage: { width: 48, height: 48, borderRadius: RADIUS.md, backgroundColor: '#F5F5F5' },
  cardEmoji: { fontSize: 32 },
  cardProduct: { fontSize: 15, fontWeight: '700', color: COLORS.text.primary },
  cardItems: { fontSize: 12, color: COLORS.text.muted, marginTop: 2 },
  cardEstimate: { fontSize: 16, fontWeight: '800', color: COLORS.text.primary },
  cardEstLabel: { fontSize: 11, color: COLORS.text.muted },

  cardFooter: { alignItems: 'flex-end', marginTop: 8 },

  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text.primary, marginTop: 16 },
  emptySub: { fontSize: 14, color: COLORS.text.muted, textAlign: 'center', marginTop: 8, marginBottom: 20 },
  shopBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.full,
    paddingHorizontal: 24, paddingVertical: 12,
  },
  shopBtnText: { color: '#FFF', fontWeight: '700', fontSize: 15 },
});
