// app/quotation-detail.tsx - Quotation Detail Screen
import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  StatusBar, Image, Alert,
} from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOW } from '@/src/utils/theme';
import { useQuotations } from '@/context/QuotationContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { QuotationStatus } from '@/types';

const STATUS_CONFIG: Record<QuotationStatus, { label: string; color: string; bg: string; icon: string }> = {
  pending: { label: 'Pending', color: '#F59E0B', bg: '#FFF8E1', icon: 'clock-outline' },
  quoted: { label: 'Quoted', color: '#3B82F6', bg: '#EBF5FF', icon: 'tag-check-outline' },
  accepted: { label: 'Accepted', color: COLORS.primary, bg: '#EAF7EB', icon: 'check-circle-outline' },
  rejected: { label: 'Rejected', color: COLORS.status.error, bg: '#FFEBEE', icon: 'close-circle-outline' },
  expired: { label: 'Expired', color: COLORS.text.muted, bg: '#F5F5F5', icon: 'timer-off-outline' },
};

export default function QuotationDetailScreen() {
  const router = useRouter();
  const { quotationId } = useLocalSearchParams<{ quotationId: string }>();
  const { getQuotation, updateQuotationStatus } = useQuotations();

  const quotation = getQuotation(quotationId || '');

  if (!quotation) {
    return (
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.back}>
            <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Quotation</Text>
        </View>
        <View style={styles.empty}>
          <Text style={{ fontSize: 18, color: COLORS.text.muted }}>Quotation not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const config = STATUS_CONFIG[quotation.status];

  const handleAccept = () => {
    Alert.alert(
      'Accept Quote',
      `Accept this quote for \u20B9${quotation.totalQuoted || quotation.totalEstimated}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Accept',
          onPress: () => {
            updateQuotationStatus(quotation.id, 'accepted');
            Alert.alert('Accepted!', 'Your quotation has been accepted. The store will prepare your order.');
          },
        },
      ]
    );
  };

  const handleReject = () => {
    Alert.alert(
      'Reject Quote',
      'Are you sure you want to reject this quote?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: () => {
            updateQuotationStatus(quotation.id, 'rejected');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Quotation Details</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Status Card */}
        <View style={[styles.statusCard, { backgroundColor: config.bg, borderColor: config.color + '30' }]}>
          <Icon name={config.icon as any} size={28} color={config.color} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={[styles.statusLabel, { color: config.color }]}>{config.label}</Text>
            <Text style={styles.statusId}>{quotation.id}</Text>
          </View>
          <Text style={styles.statusDate}>
            {new Date(quotation.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric', month: 'short', year: 'numeric',
            })}
          </Text>
        </View>

        {/* Items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Items ({quotation.items.length})</Text>
          {quotation.items.map((item, idx) => (
            <View key={idx} style={styles.itemRow}>
              {item.image ? (
                <Image source={{ uri: item.image }} style={styles.itemImage} />
              ) : (
                <Text style={styles.itemEmoji}>{item.emoji}</Text>
              )}
              <View style={{ flex: 1 }}>
                <Text style={styles.itemName}>{item.productName}</Text>
                <Text style={styles.itemUnit}>{item.unit} x {item.quantity}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                {item.quotedPrice != null ? (
                  <>
                    <Text style={styles.itemQuoted}>{'\u20B9'}{item.quotedPrice}</Text>
                    <Text style={styles.itemEstCrossed}>
                      {item.estimatedPrice ? `${'\u20B9'}${item.estimatedPrice}` : 'Price TBD'}
                    </Text>
                  </>
                ) : (
                  <>
                    <Text style={styles.itemEst}>
                      {item.estimatedPrice ? `~${'\u20B9'}${item.estimatedPrice}` : 'Price TBD'}
                    </Text>
                    <Text style={styles.itemEstLabel}>Estimated</Text>
                  </>
                )}
              </View>
            </View>
          ))}
        </View>

        {/* Delivery Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Delivery Details</Text>
          <View style={styles.detailCard}>
            <View style={styles.detailRow}>
              <Icon name="map-marker-outline" size={16} color={COLORS.text.muted} />
              <Text style={styles.detailText}>{quotation.deliveryAddress}</Text>
            </View>
            <View style={styles.detailRow}>
              <Icon name="clock-outline" size={16} color={COLORS.text.muted} />
              <Text style={styles.detailText}>Slot: {quotation.deliverySlot}</Text>
            </View>
            {quotation.note && (
              <View style={styles.detailRow}>
                <Icon name="note-text-outline" size={16} color={COLORS.text.muted} />
                <Text style={styles.detailText}>{quotation.note}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Store Response */}
        {quotation.storeResponse && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Store Response</Text>
            <View style={styles.responseCard}>
              <Icon name="store" size={18} color={COLORS.primary} />
              <Text style={styles.responseText}>{quotation.storeResponse}</Text>
            </View>
          </View>
        )}

        {/* Price Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Price Summary</Text>
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Estimated Total</Text>
              <Text style={styles.summaryValue}>
                {quotation.totalEstimated > 0 ? `${'\u20B9'}${quotation.totalEstimated}` : 'Price TBD'}
              </Text>
            </View>
            {quotation.totalQuoted != null && (
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { fontWeight: '700' }]}>Quoted Total</Text>
                <Text style={[styles.summaryValue, { color: COLORS.primary, fontWeight: '800' }]}>
                  {'\u20B9'}{quotation.totalQuoted}
                </Text>
              </View>
            )}
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Action buttons for quoted status */}
      {quotation.status === 'quoted' && (
        <View style={styles.footer}>
          <TouchableOpacity style={styles.rejectBtn} onPress={handleReject}>
            <Icon name="close" size={18} color={COLORS.status.error} />
            <Text style={styles.rejectBtnText}>Reject</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.acceptBtn} onPress={handleAccept}>
            <Icon name="check" size={18} color="#FFF" />
            <Text style={styles.acceptBtnText}>Accept Quote</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Pending info */}
      {quotation.status === 'pending' && (
        <View style={styles.footer}>
          <View style={styles.pendingBar}>
            <Icon name="clock-outline" size={18} color="#F59E0B" />
            <Text style={styles.pendingText}>Waiting for store to respond with pricing...</Text>
          </View>
        </View>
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
  content: { padding: SPACING.base },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  statusCard: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: RADIUS.lg, padding: SPACING.base,
    borderWidth: 1, marginBottom: 20,
  },
  statusLabel: { fontSize: 16, fontWeight: '800' },
  statusId: { fontSize: 12, color: COLORS.text.muted, marginTop: 2 },
  statusDate: { fontSize: 12, color: COLORS.text.muted },

  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text.primary, marginBottom: 12 },

  itemRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFF', borderRadius: RADIUS.md,
    padding: SPACING.sm, marginBottom: 6,
    borderWidth: 1, borderColor: COLORS.border,
  },
  itemImage: { width: 44, height: 44, borderRadius: RADIUS.sm, marginRight: 10, backgroundColor: '#F5F5F5' },
  itemEmoji: { fontSize: 28, marginRight: 10 },
  itemName: { fontSize: 14, fontWeight: '600', color: COLORS.text.primary },
  itemUnit: { fontSize: 12, color: COLORS.text.muted },
  itemQuoted: { fontSize: 15, fontWeight: '800', color: COLORS.primary },
  itemEstCrossed: {
    fontSize: 12, color: COLORS.text.muted,
    textDecorationLine: 'line-through', marginTop: 1,
  },
  itemEst: { fontSize: 14, fontWeight: '600', color: COLORS.text.secondary },
  itemEstLabel: { fontSize: 10, color: COLORS.text.muted },

  detailCard: {
    backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    padding: SPACING.base, gap: 10,
    borderWidth: 1, borderColor: COLORS.border,
  },
  detailRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  detailText: { fontSize: 13, color: COLORS.text.secondary, flex: 1 },

  responseCard: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 10,
    backgroundColor: '#EAF7EB', borderRadius: RADIUS.lg,
    padding: SPACING.base, borderWidth: 1, borderColor: COLORS.primary + '30',
  },
  responseText: { flex: 1, fontSize: 14, color: COLORS.text.primary, lineHeight: 20 },

  summaryCard: {
    backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    padding: SPACING.base,
    borderWidth: 1, borderColor: COLORS.border,
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  summaryLabel: { fontSize: 14, color: COLORS.text.secondary },
  summaryValue: { fontSize: 14, fontWeight: '600', color: COLORS.text.primary },

  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFF', padding: SPACING.base, gap: 12,
    ...SHADOW.md,
  },
  rejectBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, borderRadius: RADIUS.full,
    paddingVertical: 14, paddingHorizontal: 20,
    borderWidth: 1.5, borderColor: COLORS.status.error,
  },
  rejectBtnText: { color: COLORS.status.error, fontWeight: '700', fontSize: 15 },
  acceptBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, backgroundColor: COLORS.primary, borderRadius: RADIUS.full,
    paddingVertical: 14,
  },
  acceptBtnText: { color: '#FFF', fontWeight: '700', fontSize: 16 },
  pendingBar: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, backgroundColor: '#FFF8E1', borderRadius: RADIUS.full,
    paddingVertical: 14,
  },
  pendingText: { fontSize: 14, fontWeight: '600', color: '#F59E0B' },
});
