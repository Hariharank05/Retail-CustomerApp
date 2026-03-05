// app/subscription-manage.tsx - Add / Edit Subscription Set Screen
import React, { useState, useEffect, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  StatusBar, Image, Alert, TextInput, Modal, FlatList,
} from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOW } from '@/src/utils/theme';
import { useSubscriptions } from '@/context/SubscriptionContext';
import subscriptionSetsData from '@/data/subscriptionSets.json';
import productsData from '@/data/products.json';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import type { SubscriptionSetTemplate, SubscriptionItem } from '@/types';

type Frequency = 'daily' | 'alternate' | 'weekly';

const sets = subscriptionSetsData as SubscriptionSetTemplate[];

const FREQ_OPTIONS: { value: Frequency; label: string; desc: string; icon: string }[] = [
  { value: 'daily', label: 'Every day', desc: 'Delivered daily at 7 AM', icon: 'calendar-today' },
  { value: 'alternate', label: 'Alternate days', desc: 'Delivered every other day', icon: 'calendar-range' },
  { value: 'weekly', label: 'Once a week', desc: 'Delivered every Monday', icon: 'calendar-week' },
];

const resolveProducts = (productIds: string[]) =>
  productIds
    .map(id => productsData.find(p => p.id === id))
    .filter(Boolean) as typeof productsData[number][];

export default function SubscriptionManageScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ subscriptionId?: string }>();
  const { subscriptions, addSubscription, updateSubscription, getSubscriptionById } = useSubscriptions();

  const editingSub = params.subscriptionId
    ? getSubscriptionById(params.subscriptionId)
    : null;

  const isEditing = !!editingSub;
  const insets = useSafeAreaInsets();

  const [selectedSetId, setSelectedSetId] = useState<string | null>(
    editingSub?.setId ?? null
  );
  const [frequency, setFrequency] = useState<Frequency>(editingSub?.frequency ?? 'daily');
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [extraProductIds, setExtraProductIds] = useState<string[]>([]);
  const [showProductPicker, setShowProductPicker] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');

  const selectedSet = sets.find(s => s.id === selectedSetId);
  const setProducts = selectedSet ? resolveProducts(selectedSet.productIds) : [];
  const extraProducts = resolveProducts(extraProductIds);
  const selectedProducts = [...setProducts, ...extraProducts];

  // Products available to add (not already in set or extras)
  const allProductIds = useMemo(() => {
    const inSet = new Set(selectedSet?.productIds ?? []);
    extraProductIds.forEach(id => inSet.add(id));
    return inSet;
  }, [selectedSet, extraProductIds]);

  const availableProducts = useMemo(() => {
    const query = pickerSearch.toLowerCase().trim();
    return (productsData as typeof productsData).filter(p =>
      !allProductIds.has(p.id) && (p.inStock !== false) &&
      (!query || p.name.toLowerCase().includes(query) || p.category.toLowerCase().includes(query))
    );
  }, [allProductIds, pickerSearch]);

  const addExtraProduct = (productId: string) => {
    setExtraProductIds(prev => [...prev, productId]);
    setQuantities(prev => ({ ...prev, [productId]: 1 }));
  };

  const removeExtraProduct = (productId: string) => {
    setExtraProductIds(prev => prev.filter(id => id !== productId));
    setQuantities(prev => {
      const next = { ...prev };
      delete next[productId];
      return next;
    });
  };

  // Initialize quantities when set is selected or editing
  useEffect(() => {
    if (isEditing && editingSub) {
      const qtys: Record<string, number> = {};
      editingSub.items.forEach(item => { qtys[item.productId] = item.quantity; });
      setQuantities(qtys);
      // Detect extra products (items not in the set template)
      const setTemplate = sets.find(s => s.id === editingSub.setId);
      if (setTemplate) {
        const templateIds = new Set(setTemplate.productIds);
        const extras = editingSub.items
          .filter(item => !templateIds.has(item.productId))
          .map(item => item.productId);
        setExtraProductIds(extras);
      }
    } else if (selectedSet) {
      setQuantities(prev => {
        const qtys: Record<string, number> = {};
        selectedSet.productIds.forEach(pid => { qtys[pid] = prev[pid] || 1; });
        extraProductIds.forEach(pid => { qtys[pid] = prev[pid] || 1; });
        return qtys;
      });
    }
  }, [selectedSetId]);

  const handleSelectSet = (setId: string) => {
    if (selectedSetId === setId) return;
    setSelectedSetId(setId);
    const set = sets.find(s => s.id === setId);
    if (set && !isEditing) {
      setFrequency(set.suggestedFrequency);
    }
  };

  const updateQuantity = (id: string, delta: number) => {
    setQuantities(prev => ({
      ...prev,
      [id]: Math.max(1, (prev[id] || 1) + delta),
    }));
  };

  const nextDeliveryLabel = () => {
    if (frequency === 'daily') return 'Tomorrow, 7:00 AM';
    if (frequency === 'alternate') return 'Day after tomorrow, 7:00 AM';
    return 'Next Monday, 7:00 AM';
  };

  const getTotalPerDelivery = () => {
    return selectedProducts.reduce(
      (sum, p) => sum + p.price * (quantities[p.id] || 1),
      0
    );
  };

  const getSetTotalPrice = (set: SubscriptionSetTemplate) => {
    const products = resolveProducts(set.productIds);
    return products.reduce((sum, p) => sum + p.price, 0);
  };

  const handleSave = () => {
    if (!selectedSet || selectedProducts.length === 0) {
      Alert.alert('Select Set', 'Please choose a subscription set.');
      return;
    }

    const items: SubscriptionItem[] = selectedProducts.map(p => ({
      productId: p.id,
      productName: p.name,
      emoji: p.emoji,
      image: p.image,
      quantity: quantities[p.id] || 1,
      unit: p.unit,
      price: p.price,
    }));

    const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    if (isEditing && editingSub) {
      updateSubscription(editingSub.id, {
        setId: selectedSet.id,
        setName: selectedSet.name,
        setEmoji: selectedSet.emoji,
        setImage: selectedSet.image,
        items,
        frequency,
        totalPrice,
        nextDelivery: nextDeliveryLabel(),
      });
      Alert.alert('Updated', `${selectedSet.name} subscription updated.`, [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } else {
      addSubscription({
        setId: selectedSet.id,
        setName: selectedSet.name,
        setEmoji: selectedSet.emoji,
        setImage: selectedSet.image,
        items,
        frequency,
        totalPrice,
        isActive: true,
        nextDelivery: nextDeliveryLabel(),
      });
      Alert.alert('Subscribed!', `${selectedSet.name} added to your subscriptions.`, [
        { text: 'OK', onPress: () => router.back() },
      ]);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isEditing ? 'Edit Subscription' : 'New Subscription'}
        </Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Step 1: Choose Subscription Set */}
        <View style={styles.section}>
          <View style={styles.stepRow}>
            <View style={styles.stepBadge}><Text style={styles.stepNum}>1</Text></View>
            <Text style={styles.sectionTitle}>Choose a Set</Text>
          </View>

          {sets.map(set => {
            const isSelected = selectedSetId === set.id;
            const products = resolveProducts(set.productIds);
            const totalPrice = getSetTotalPrice(set);

            return (
              <TouchableOpacity
                key={set.id}
                style={[styles.setCard, isSelected && styles.setCardSelected]}
                onPress={() => handleSelectSet(set.id)}
                activeOpacity={0.7}
              >
                <View style={styles.setCardHeader}>
                  {set.image ? (
                    <Image source={{ uri: set.image }} style={[styles.setImage, { backgroundColor: set.color }]} />
                  ) : (
                    <View style={[styles.setEmojiWrap, { backgroundColor: set.color }]}>
                      <Text style={styles.setEmojiText}>{set.emoji}</Text>
                    </View>
                  )}
                  <View style={{ flex: 1 }}>
                    <View style={styles.setNameRow}>
                      <Text style={styles.setName}>{set.name}</Text>
                      {set.tag && (
                        <View style={styles.setTag}>
                          <Text style={styles.setTagText}>{set.tag}</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.setDesc}>{set.description}</Text>
                    <Text style={styles.setPrice}>
                      {'\u20B9'}{totalPrice} per delivery
                    </Text>
                  </View>
                  <Icon
                    name={isSelected ? 'checkbox-marked-circle' : 'checkbox-blank-circle-outline'}
                    size={24}
                    color={isSelected ? COLORS.primary : COLORS.text.muted}
                  />
                </View>

                {/* Product chips */}
                <View style={styles.setProducts}>
                  {products.map(p => (
                    <View key={p.id} style={styles.setProductChip}>
                      {p.image ? (
                        <Image source={{ uri: p.image }} style={styles.setProductChipImage} />
                      ) : (
                        <Text style={{ fontSize: 12 }}>{p.emoji}</Text>
                      )}
                      <Text style={styles.setProductChipText}>{p.name}</Text>
                    </View>
                  ))}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Step 2: Frequency */}
        <View style={styles.section}>
          <View style={styles.stepRow}>
            <View style={styles.stepBadge}><Text style={styles.stepNum}>2</Text></View>
            <Text style={styles.sectionTitle}>Delivery Frequency</Text>
          </View>
          {FREQ_OPTIONS.map(opt => (
            <TouchableOpacity
              key={opt.value}
              style={[styles.freqCard, frequency === opt.value && styles.freqCardSelected]}
              onPress={() => setFrequency(opt.value)}
            >
              <Icon
                name={opt.icon as any}
                size={22}
                color={frequency === opt.value ? COLORS.primary : COLORS.text.muted}
              />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.freqLabel}>{opt.label}</Text>
                <Text style={styles.freqDesc}>{opt.desc}</Text>
              </View>
              <Icon
                name={frequency === opt.value ? 'radiobox-marked' : 'radiobox-blank'}
                size={22}
                color={frequency === opt.value ? COLORS.primary : COLORS.text.muted}
              />
            </TouchableOpacity>
          ))}
        </View>

        {/* Step 3: Quantity per Product */}
        <View style={styles.section}>
          <View style={styles.stepRow}>
            <View style={styles.stepBadge}><Text style={styles.stepNum}>3</Text></View>
            <Text style={styles.sectionTitle}>Quantity per Delivery</Text>
          </View>
          {selectedProducts.length === 0 ? (
            <Text style={styles.noProductHint}>Select a set above to adjust quantities</Text>
          ) : (
            <>
              {selectedProducts.map(p => {
                const isExtra = extraProductIds.includes(p.id);
                return (
                  <View key={p.id} style={[styles.qtyCard, isExtra && styles.qtyCardExtra]}>
                    {p.image ? (
                      <Image source={{ uri: p.image }} style={styles.qtyImage} />
                    ) : (
                      <Text style={{ fontSize: 24 }}>{p.emoji}</Text>
                    )}
                    <View style={{ flex: 1 }}>
                      <View style={styles.qtyNameRow}>
                        <Text style={styles.qtyProductName}>{p.name}</Text>
                        {isExtra && (
                          <View style={styles.addedBadge}>
                            <Text style={styles.addedBadgeText}>Added</Text>
                          </View>
                        )}
                      </View>
                      <Text style={styles.qtyProductUnit}>{p.unit} - {'\u20B9'}{p.price}</Text>
                    </View>
                    {isExtra && (
                      <TouchableOpacity
                        onPress={() => removeExtraProduct(p.id)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        style={styles.removeExtraBtn}
                      >
                        <Icon name="close-circle" size={20} color={COLORS.status.error} />
                      </TouchableOpacity>
                    )}
                    <View style={styles.qtyControls}>
                      <TouchableOpacity
                        style={styles.qtyBtn}
                        onPress={() => updateQuantity(p.id, -1)}
                      >
                        <Icon name="minus" size={16} color={COLORS.primary} />
                      </TouchableOpacity>
                      <Text style={styles.qtyText}>{quantities[p.id] || 1}</Text>
                      <TouchableOpacity
                        style={styles.qtyBtn}
                        onPress={() => updateQuantity(p.id, 1)}
                      >
                        <Icon name="plus" size={16} color={COLORS.primary} />
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })}
              {/* Add Product Button */}
              {selectedSet && (
                <TouchableOpacity
                  style={styles.addProductBtn}
                  onPress={() => { setPickerSearch(''); setShowProductPicker(true); }}
                >
                  <Icon name="plus-circle-outline" size={20} color={COLORS.primary} />
                  <Text style={styles.addProductBtnText}>Add more products</Text>
                </TouchableOpacity>
              )}
            </>
          )}
        </View>

        {/* Summary */}
        {selectedSet && selectedProducts.length > 0 && (
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Subscription Summary</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Set</Text>
              <Text style={styles.summaryValue}>{selectedSet.name}</Text>
            </View>
            {selectedProducts.map(p => (
              <View key={p.id} style={styles.summaryRow}>
                <Text style={styles.summaryLabel} numberOfLines={1}>
                  {p.name} x {quantities[p.id] || 1}
                </Text>
                <Text style={styles.summaryValue}>
                  {'\u20B9'}{p.price * (quantities[p.id] || 1)}
                </Text>
              </View>
            ))}
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Frequency</Text>
              <Text style={styles.summaryValue}>
                {FREQ_OPTIONS.find(f => f.value === frequency)?.label}
              </Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryTotal}>Per delivery</Text>
              <Text style={styles.summaryTotalValue}>
                {'\u20B9'}{getTotalPerDelivery()}
              </Text>
            </View>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Save Button */}
      <View style={[styles.footer, { paddingBottom: SPACING.base + insets.bottom }]}>
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Icon name={isEditing ? 'check' : 'plus'} size={18} color="#FFF" />
          <Text style={styles.saveBtnText}>
            {isEditing ? 'Update Subscription' : 'Subscribe to Set'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Product Picker Modal */}
      <Modal visible={showProductPicker} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Product</Text>
              <TouchableOpacity onPress={() => setShowProductPicker(false)}>
                <Icon name="close" size={24} color={COLORS.text.primary} />
              </TouchableOpacity>
            </View>
            <View style={styles.searchBox}>
              <Icon name="magnify" size={20} color={COLORS.text.muted} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search products..."
                placeholderTextColor={COLORS.text.muted}
                value={pickerSearch}
                onChangeText={setPickerSearch}
                autoFocus
              />
              {pickerSearch.length > 0 && (
                <TouchableOpacity onPress={() => setPickerSearch('')}>
                  <Icon name="close-circle" size={18} color={COLORS.text.muted} />
                </TouchableOpacity>
              )}
            </View>
            <FlatList
              data={availableProducts}
              keyExtractor={item => item.id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 20 }}
              ListEmptyComponent={
                <Text style={styles.pickerEmpty}>No products found</Text>
              }
              renderItem={({ item: p }) => (
                <TouchableOpacity
                  style={styles.pickerItem}
                  onPress={() => {
                    addExtraProduct(p.id);
                    setShowProductPicker(false);
                  }}
                >
                  {p.image ? (
                    <Image source={{ uri: p.image }} style={styles.pickerImage} />
                  ) : (
                    <Text style={{ fontSize: 24 }}>{p.emoji}</Text>
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={styles.pickerName}>{p.name}</Text>
                    <Text style={styles.pickerUnit}>{p.unit} - {'\u20B9'}{p.price}</Text>
                  </View>
                  <Icon name="plus-circle" size={24} color={COLORS.primary} />
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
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

  section: { marginBottom: 24 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  stepBadge: {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
  },
  stepNum: { color: '#FFF', fontSize: 13, fontWeight: '800' },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text.primary },

  // Set selection cards
  setCard: {
    backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    padding: SPACING.base, marginBottom: 10,
    borderWidth: 1.5, borderColor: COLORS.border,
  },
  setCardSelected: {
    borderColor: COLORS.primary, backgroundColor: '#EAF7EB',
  },
  setCardHeader: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 12,
  },
  setImage: {
    width: 52, height: 52, borderRadius: RADIUS.md,
  },
  setEmojiWrap: {
    width: 52, height: 52, borderRadius: RADIUS.md,
    alignItems: 'center', justifyContent: 'center',
  },
  setEmojiText: { fontSize: 26 },
  setNameRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap',
  },
  setName: { fontSize: 15, fontWeight: '700', color: COLORS.text.primary },
  setTag: {
    backgroundColor: COLORS.primary + '15', borderRadius: RADIUS.full,
    paddingHorizontal: 8, paddingVertical: 2,
  },
  setTagText: { fontSize: 10, fontWeight: '700', color: COLORS.primary },
  setDesc: { fontSize: 12, color: COLORS.text.muted, marginTop: 3 },
  setPrice: { fontSize: 14, fontWeight: '800', color: COLORS.primary, marginTop: 4 },
  setProducts: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10,
    paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.border,
  },
  setProductChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#F5F7F9', borderRadius: RADIUS.full,
    paddingHorizontal: 8, paddingVertical: 4,
  },
  setProductChipImage: { width: 18, height: 18, borderRadius: 9, backgroundColor: '#EEE' },
  setProductChipText: { fontSize: 11, color: COLORS.text.secondary },

  // Frequency
  freqCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    padding: SPACING.md, marginBottom: 8,
    borderWidth: 1.5, borderColor: COLORS.border,
  },
  freqCardSelected: { borderColor: COLORS.primary, backgroundColor: '#EAF7EB' },
  freqLabel: { fontSize: 14, fontWeight: '700', color: COLORS.text.primary },
  freqDesc: { fontSize: 12, color: COLORS.text.muted },

  // Quantity per product
  noProductHint: { fontSize: 13, color: COLORS.text.muted, fontStyle: 'italic' },
  qtyCard: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    padding: SPACING.md, marginBottom: 8,
    borderWidth: 1, borderColor: COLORS.border,
  },
  qtyCardExtra: { borderColor: COLORS.primary + '40', backgroundColor: '#FAFFFE' },
  qtyImage: { width: 36, height: 36, borderRadius: RADIUS.sm, backgroundColor: '#F5F5F5' },
  qtyNameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  qtyProductName: { fontSize: 14, fontWeight: '600', color: COLORS.text.primary },
  qtyProductUnit: { fontSize: 12, color: COLORS.text.muted },
  addedBadge: {
    backgroundColor: COLORS.primary + '15', borderRadius: RADIUS.full,
    paddingHorizontal: 6, paddingVertical: 1,
  },
  addedBadgeText: { fontSize: 9, fontWeight: '700', color: COLORS.primary },
  removeExtraBtn: { marginRight: -4 },
  addProductBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 12, marginTop: 4,
    borderWidth: 1.5, borderColor: COLORS.primary, borderStyle: 'dashed',
    borderRadius: RADIUS.lg, backgroundColor: '#FFF',
  },
  addProductBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.primary },
  qtyControls: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  qtyBtn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: '#EAF7EB', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: COLORS.primary,
  },
  qtyText: { fontSize: 16, fontWeight: '800', color: COLORS.text.primary, minWidth: 24, textAlign: 'center' },

  // Summary
  summaryCard: {
    backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    padding: SPACING.base, borderWidth: 1, borderColor: COLORS.border,
  },
  summaryTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text.primary, marginBottom: 12 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  summaryLabel: { fontSize: 14, color: COLORS.text.secondary, flex: 1, marginRight: 8 },
  summaryValue: { fontSize: 14, fontWeight: '600', color: COLORS.text.primary },
  summaryDivider: { height: 1, backgroundColor: COLORS.border, marginVertical: 8 },
  summaryTotal: { fontSize: 16, fontWeight: '800', color: COLORS.text.primary },
  summaryTotalValue: { fontSize: 16, fontWeight: '800', color: COLORS.primary },

  // Footer
  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: '#FFF', padding: SPACING.base, ...SHADOW.md,
  },
  saveBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, backgroundColor: COLORS.primary, borderRadius: RADIUS.full,
    paddingVertical: 14,
  },
  saveBtnText: { color: '#FFF', fontWeight: '700', fontSize: 16 },

  // Product Picker Modal
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20,
    maxHeight: '75%', paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: SPACING.base, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  modalTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text.primary },
  searchBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#F5F7F9', borderRadius: RADIUS.lg,
    margin: SPACING.base, marginTop: SPACING.sm,
    paddingHorizontal: 12, paddingVertical: 8,
  },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.text.primary, padding: 0 },
  pickerEmpty: {
    fontSize: 14, color: COLORS.text.muted, textAlign: 'center',
    marginTop: 40,
  },
  pickerItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: SPACING.base, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  pickerImage: { width: 40, height: 40, borderRadius: RADIUS.sm, backgroundColor: '#F5F5F5' },
  pickerName: { fontSize: 14, fontWeight: '600', color: COLORS.text.primary },
  pickerUnit: { fontSize: 12, color: COLORS.text.muted },
});
