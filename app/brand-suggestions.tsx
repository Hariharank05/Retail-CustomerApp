// app/brand-suggestions.tsx - Brand Suggestion Response Screen
import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  StatusBar, Alert,
} from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS, SPACING, RADIUS, SHADOW } from '@/src/utils/theme';
import { SafeAreaView } from 'react-native-safe-area-context';
import { loadBrandSuggestions, respondToBrandSuggestion } from '@/src/utils/localJsonStorage';
import brandSuggestionsSeed from '@/data/brandSuggestions.json';
import type { BrandSuggestion } from '@/types';

export default function BrandSuggestionsScreen() {
  const router = useRouter();
  const [suggestions, setSuggestions] = useState<BrandSuggestion[]>([]);

  useFocusEffect(
    useCallback(() => {
      let mounted = true;
      const fetch = async () => {
        let data = await loadBrandSuggestions();
        if (data.length === 0) {
          // Seed with sample data on first load
          const { saveBrandSuggestions } = await import('@/src/utils/localJsonStorage');
          await saveBrandSuggestions(brandSuggestionsSeed as BrandSuggestion[]);
          data = brandSuggestionsSeed as BrandSuggestion[];
        }
        if (mounted) setSuggestions(data);
      };
      fetch();
      return () => { mounted = false; };
    }, [])
  );

  const pendingSuggestions = suggestions.filter(s => s.status === 'pending');
  const pastSuggestions = suggestions.filter(s => s.status !== 'pending');

  const handleRespond = async (suggestion: BrandSuggestion, accept: boolean) => {
    const status = accept ? 'accepted' : 'rejected';
    const label = accept ? 'accepted' : 'rejected';

    Alert.alert(
      accept ? 'Accept Brand Change?' : 'Reject Brand Change?',
      accept
        ? `Accept ${suggestion.suggestedBrand} instead of ${suggestion.originalBrand} for ${suggestion.productName}?`
        : `Reject the suggested ${suggestion.suggestedBrand} for ${suggestion.productName}? The store will be notified.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: accept ? 'Accept' : 'Reject',
          style: accept ? 'default' : 'destructive',
          onPress: async () => {
            await respondToBrandSuggestion(suggestion.id, status);
            const updated = await loadBrandSuggestions();
            setSuggestions(updated);
            Alert.alert(
              'Done',
              `Brand suggestion ${label}. The store has been notified.`
            );
          },
        },
      ]
    );
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Brand Suggestions</Text>
      </View>

      {suggestions.length === 0 ? (
        <View style={styles.empty}>
          <Icon name="swap-horizontal-circle-outline" size={64} color={COLORS.text.muted} />
          <Text style={styles.emptyTitle}>No brand suggestions</Text>
          <Text style={styles.emptySub}>
            When a brand you selected is out of stock, the store will suggest an alternative here.
          </Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          {/* Pending Suggestions */}
          {pendingSuggestions.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>
                Action Required ({pendingSuggestions.length})
              </Text>
              {pendingSuggestions.map(suggestion => (
                <View key={suggestion.id} style={styles.suggestionCard}>
                  <View style={styles.suggestionHeader}>
                    <View style={styles.pendingBadge}>
                      <Text style={styles.pendingBadgeText}>PENDING</Text>
                    </View>
                    <Text style={styles.suggestionDate}>{formatDate(suggestion.createdAt)}</Text>
                  </View>

                  <Text style={styles.productName}>{suggestion.productName}</Text>
                  <Text style={styles.orderRef}>Order #{suggestion.orderId}</Text>

                  <View style={styles.brandSwapRow}>
                    <View style={styles.brandBox}>
                      <Text style={styles.brandBoxLabel}>Your Choice</Text>
                      <Text style={styles.brandBoxValue}>{suggestion.originalBrand}</Text>
                      <View style={styles.outOfStockBadge}>
                        <Text style={styles.outOfStockText}>Out of Stock</Text>
                      </View>
                    </View>
                    <Icon name="arrow-right" size={20} color={COLORS.text.muted} />
                    <View style={[styles.brandBox, styles.brandBoxSuggested]}>
                      <Text style={styles.brandBoxLabel}>Suggested</Text>
                      <Text style={[styles.brandBoxValue, { color: COLORS.primary }]}>
                        {suggestion.suggestedBrand}
                      </Text>
                      <View style={styles.availableBadge}>
                        <Text style={styles.availableText}>Available</Text>
                      </View>
                    </View>
                  </View>

                  {suggestion.reason && (
                    <View style={styles.reasonBox}>
                      <Icon name="message-text-outline" size={16} color={COLORS.text.secondary} />
                      <Text style={styles.reasonText}>{suggestion.reason}</Text>
                    </View>
                  )}

                  <View style={styles.actionRow}>
                    <TouchableOpacity
                      style={styles.rejectBtn}
                      onPress={() => handleRespond(suggestion, false)}
                    >
                      <Icon name="close" size={16} color={COLORS.status.error} />
                      <Text style={styles.rejectBtnText}>Reject</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.acceptBtn}
                      onPress={() => handleRespond(suggestion, true)}
                    >
                      <Icon name="check" size={16} color="#FFF" />
                      <Text style={styles.acceptBtnText}>Accept</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </>
          )}

          {/* Past Suggestions */}
          {pastSuggestions.length > 0 && (
            <>
              <Text style={[styles.sectionTitle, { marginTop: pendingSuggestions.length > 0 ? 20 : 0 }]}>
                Past Suggestions
              </Text>
              {pastSuggestions.map(suggestion => {
                const isAccepted = suggestion.status === 'accepted';
                return (
                  <View key={suggestion.id} style={[styles.suggestionCard, styles.pastCard]}>
                    <View style={styles.suggestionHeader}>
                      <View style={[styles.statusBadge, isAccepted ? styles.acceptedBadge : styles.rejectedBadge]}>
                        <Text style={[styles.statusBadgeText, isAccepted ? styles.acceptedText : styles.rejectedText]}>
                          {isAccepted ? 'ACCEPTED' : 'REJECTED'}
                        </Text>
                      </View>
                      <Text style={styles.suggestionDate}>{formatDate(suggestion.createdAt)}</Text>
                    </View>

                    <Text style={styles.productName}>{suggestion.productName}</Text>
                    <Text style={styles.orderRef}>Order #{suggestion.orderId}</Text>

                    <View style={styles.brandSwapCompact}>
                      <Text style={styles.brandSwapText}>
                        {suggestion.originalBrand}
                      </Text>
                      <Icon name="arrow-right" size={14} color={COLORS.text.muted} />
                      <Text style={[styles.brandSwapText, isAccepted && { color: COLORS.primary }]}>
                        {suggestion.suggestedBrand}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </>
          )}

          <View style={{ height: 40 }} />
        </ScrollView>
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
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text.primary, marginTop: 16, marginBottom: 8 },
  emptySub: { fontSize: 14, color: COLORS.text.muted, textAlign: 'center' },

  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text.primary, marginBottom: 12 },

  suggestionCard: {
    backgroundColor: '#FFF', borderRadius: RADIUS.xl,
    padding: SPACING.base, marginBottom: 12, ...SHADOW.sm,
  },
  pastCard: { opacity: 0.85 },
  suggestionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10,
  },
  pendingBadge: {
    backgroundColor: '#FFF3E0', borderRadius: RADIUS.sm,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  pendingBadgeText: { fontSize: 10, fontWeight: '800', color: COLORS.status.warning },
  statusBadge: { borderRadius: RADIUS.sm, paddingHorizontal: 8, paddingVertical: 3 },
  acceptedBadge: { backgroundColor: '#EAF7EB' },
  rejectedBadge: { backgroundColor: '#FFEBEE' },
  statusBadgeText: { fontSize: 10, fontWeight: '800' },
  acceptedText: { color: COLORS.primary },
  rejectedText: { color: COLORS.status.error },
  suggestionDate: { fontSize: 11, color: COLORS.text.muted },

  productName: { fontSize: 16, fontWeight: '700', color: COLORS.text.primary },
  orderRef: { fontSize: 12, color: COLORS.text.muted, marginTop: 2, marginBottom: 12 },

  brandSwapRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12,
  },
  brandBox: {
    flex: 1, backgroundColor: '#FFF', borderRadius: RADIUS.md,
    padding: SPACING.sm, alignItems: 'center',
    borderWidth: 1.5, borderColor: COLORS.border,
  },
  brandBoxSuggested: { borderColor: COLORS.primary, backgroundColor: '#EAF7EB' },
  brandBoxLabel: { fontSize: 10, color: COLORS.text.muted, marginBottom: 4 },
  brandBoxValue: { fontSize: 15, fontWeight: '800', color: COLORS.text.primary },
  outOfStockBadge: {
    backgroundColor: '#FFEBEE', borderRadius: RADIUS.sm,
    paddingHorizontal: 6, paddingVertical: 2, marginTop: 6,
  },
  outOfStockText: { fontSize: 9, fontWeight: '700', color: COLORS.status.error },
  availableBadge: {
    backgroundColor: '#EAF7EB', borderRadius: RADIUS.sm,
    paddingHorizontal: 6, paddingVertical: 2, marginTop: 6,
  },
  availableText: { fontSize: 9, fontWeight: '700', color: COLORS.primary },

  reasonBox: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    backgroundColor: '#F5F5F5', borderRadius: RADIUS.md,
    padding: SPACING.sm, marginBottom: 14,
  },
  reasonText: { flex: 1, fontSize: 13, color: COLORS.text.secondary, lineHeight: 18 },

  actionRow: { flexDirection: 'row', gap: 10 },
  rejectBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 12, borderRadius: RADIUS.full,
    borderWidth: 1.5, borderColor: '#FFCDD2', backgroundColor: '#FFF',
  },
  rejectBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.status.error },
  acceptBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 12, borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
  },
  acceptBtnText: { fontSize: 14, fontWeight: '700', color: '#FFF' },

  brandSwapCompact: {
    flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4,
  },
  brandSwapText: { fontSize: 14, fontWeight: '600', color: COLORS.text.secondary },
});
