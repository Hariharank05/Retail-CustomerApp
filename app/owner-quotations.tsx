import React, { useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, StatusBar, Alert,
} from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuotations } from '@/context/QuotationContext';
import { COLORS, RADIUS, SHADOW, SPACING } from '@/src/utils/theme';

type DraftState = Record<string, { totalQuoted: string; response: string }>;

export default function OwnerQuotationsScreen() {
  const router = useRouter();
  const { quotations, updateQuotationStatus } = useQuotations();
  const [drafts, setDrafts] = useState<DraftState>({});

  const pending = useMemo(
    () => quotations.filter(q => q.status === 'pending'),
    [quotations]
  );

  const getDraft = (id: string) => drafts[id] ?? { totalQuoted: '', response: '' };

  const updateDraft = (id: string, patch: Partial<DraftState[string]>) => {
    setDrafts(prev => ({
      ...prev,
      [id]: { ...getDraft(id), ...patch },
    }));
  };

  const sendQuotation = (id: string) => {
    const draft = getDraft(id);
    const quotedTotal = Number(draft.totalQuoted);
    if (!Number.isFinite(quotedTotal) || quotedTotal <= 0) {
      Alert.alert('Invalid amount', 'Please enter a valid quoted total.');
      return;
    }

    updateQuotationStatus(
      id,
      'quoted',
      draft.response.trim() || 'Final pricing is shared. Please review and accept to place order.',
      quotedTotal
    );
    setDrafts(prev => ({ ...prev, [id]: { totalQuoted: '', response: '' } }));
    Alert.alert('Quotation sent', `Quote ${id} has been sent to customer.`);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Owner Quotations</Text>
      </View>

      {pending.length === 0 ? (
        <View style={styles.empty}>
          <Icon name="check-decagram-outline" size={56} color={COLORS.primary} />
          <Text style={styles.emptyTitle}>No pending requests</Text>
          <Text style={styles.emptySub}>All customer quotation requests are processed.</Text>
        </View>
      ) : (
        <FlatList
          data={pending}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const draft = getDraft(item.id);
            return (
              <View style={styles.card}>
                <View style={styles.cardTop}>
                  <Text style={styles.quoteId}>{item.id}</Text>
                  <Text style={styles.meta}>{item.items.length} item(s)</Text>
                </View>
                <Text style={styles.meta}>Estimated: {'\u20B9'}{item.totalEstimated}</Text>

                <TextInput
                  style={styles.input}
                  placeholder="Quoted total (e.g., 450)"
                  placeholderTextColor={COLORS.text.muted}
                  keyboardType="numeric"
                  value={draft.totalQuoted}
                  onChangeText={value => updateDraft(item.id, { totalQuoted: value })}
                />

                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Response to customer (optional)"
                  placeholderTextColor={COLORS.text.muted}
                  multiline
                  value={draft.response}
                  onChangeText={value => updateDraft(item.id, { response: value })}
                />

                <TouchableOpacity style={styles.sendBtn} onPress={() => sendQuotation(item.id)}>
                  <Icon name="send" size={16} color="#FFF" />
                  <Text style={styles.sendText}>Send Quote</Text>
                </TouchableOpacity>
              </View>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF',
    paddingHorizontal: SPACING.base, paddingVertical: SPACING.md, paddingTop: 44,
    ...SHADOW.sm,
  },
  back: { marginRight: SPACING.md },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text.primary },
  list: { padding: SPACING.base },
  card: {
    backgroundColor: '#FFF', borderRadius: RADIUS.lg, padding: SPACING.base, marginBottom: 12,
    ...SHADOW.sm,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  quoteId: { fontSize: 14, fontWeight: '800', color: COLORS.text.primary },
  meta: { fontSize: 12, color: COLORS.text.muted, marginBottom: 8 },
  input: {
    borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md,
    paddingHorizontal: 12, paddingVertical: 10, color: COLORS.text.primary, marginBottom: 10,
    backgroundColor: '#FFF',
  },
  textArea: { minHeight: 70, textAlignVertical: 'top' },
  sendBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: COLORS.primary, borderRadius: RADIUS.full, paddingVertical: 12,
  },
  sendText: { color: '#FFF', fontWeight: '700' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text.primary, marginTop: 12 },
  emptySub: { fontSize: 13, color: COLORS.text.muted, textAlign: 'center', marginTop: 6 },
});
