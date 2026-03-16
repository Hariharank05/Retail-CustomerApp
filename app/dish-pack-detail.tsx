// app/dish-pack-detail.tsx - Dish Pack Detail Screen
import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Image, StatusBar, Alert,
} from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOW } from '@/src/utils/theme';
import { useCart } from '@/context/CartContext';
import { DISH_PACKS, PACK_SIZES, DEFAULT_PACK_SIZE, type PackSize } from '@/data/dishPacks';
import { CUT_TYPE_OPTIONS, CUTTABLE_CATEGORIES } from '@/data/cutTypes';
import productsData from '@/data/products.json';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import type { CutType } from '@/types';

const FRUIT_PACK_IDS = ['pack_fruit_salad', 'pack_fruit_juice'];

export default function DishPackDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { addToCart, cartItems } = useCart();
  const insets = useSafeAreaInsets();

  const pack = DISH_PACKS.find(p => p.id === id);
  const isFruitPack = FRUIT_PACK_IDS.includes(id ?? '');

  // Pack size selection
  const [selectedSize, setSelectedSize] = useState<PackSize>(DEFAULT_PACK_SIZE);

  // Per-item weight in grams (for kg-based items)
  const [itemWeights, setItemWeights] = useState<Record<string, number>>(() => {
    if (!pack) return {};
    const w: Record<string, number> = {};
    pack.items.forEach(i => { w[i.productId] = DEFAULT_PACK_SIZE.weightGrams; });
    return w;
  });

  const handleSizeChange = (size: PackSize) => {
    setSelectedSize(size);
    if (!pack) return;
    // Auto-adjust all pack item weights to the selected size
    setItemWeights(prev => {
      const next = { ...prev };
      pack.items.forEach(item => {
        next[item.productId] = size.weightGrams;
      });
      return next;
    });
  };

  const handleItemWeightChange = (productId: string, weightGrams: number) => {
    setItemWeights(prev => ({ ...prev, [productId]: weightGrams }));
  };

  // Local quantity overrides per product
  const [quantities, setQuantities] = useState<Record<string, number>>(() => {
    if (!pack) return {};
    const q: Record<string, number> = {};
    pack.items.forEach(i => { q[i.productId] = i.quantity; });
    return q;
  });

  // Cut type selection per product
  const [cutSelections, setCutSelections] = useState<Record<string, CutType>>({});

  // Extra products (beyond pack defaults)
  const [extras, setExtras] = useState<string[]>([]);

  const packProducts = useMemo(() => {
    if (!pack) return [];
    return pack.items.map(item => {
      const product = productsData.find(p => p.id === item.productId);
      return product ? { ...product, defaultQty: item.quantity } : null;
    }).filter(Boolean) as (typeof productsData[0] & { defaultQty: number })[];
  }, [pack]);

  // Available extras: same category products not already in pack
  const extraProducts = useMemo(() => {
    if (!pack) return [];
    const packIds = new Set(pack.items.map(i => i.productId));
    const categories = isFruitPack ? ['Fruits'] : ['Vegetables'];
    return productsData.filter(
      p => categories.includes(p.category) && !packIds.has(p.id)
        && !(p as any).isBrandVariant && p.inStock !== false
    );
  }, [pack, isFruitPack]);

  const updateQty = (productId: string, delta: number) => {
    setQuantities(prev => {
      const current = prev[productId] ?? 1;
      const next = Math.max(0, current + delta);
      return { ...prev, [productId]: next };
    });
  };

  const toggleExtra = (productId: string) => {
    setExtras(prev => {
      if (prev.includes(productId)) {
        const next = prev.filter(id => id !== productId);
        setQuantities(q => { const n = { ...q }; delete n[productId]; return n; });
        return next;
      }
      setQuantities(q => ({ ...q, [productId]: 1 }));
      return [...prev, productId];
    });
  };

  const toggleCut = (productId: string, cutId: CutType) => {
    setCutSelections(prev => {
      if (prev[productId] === cutId) {
        const next = { ...prev };
        delete next[productId];
        return next;
      }
      return { ...prev, [productId]: cutId };
    });
  };

  const totalItems = Object.values(quantities).reduce((s, q) => s + q, 0);
  const estimatedPrice = useMemo(() => {
    let total = 0;
    const allIds = [...(pack?.items.map(i => i.productId) ?? []), ...extras];
    allIds.forEach(pid => {
      const product = productsData.find(p => p.id === pid);
      const qty = quantities[pid] ?? 0;
      if (product && qty > 0) {
        const weight = itemWeights[pid];
        // If weight is set and product is kg-based, scale price proportionally
        if (weight && product.unit.includes('kg')) {
          total += Math.round((product.price * weight / 1000) * qty);
        } else {
          total += product.price * qty;
        }
      }
    });
    return total;
  }, [pack, extras, quantities, itemWeights]);

  const handleAddAllToCart = () => {
    if (totalItems === 0) {
      Alert.alert('Empty Pack', 'Please add at least one item.');
      return;
    }
    const allIds = [...(pack?.items.map(i => i.productId) ?? []), ...extras];
    let added = 0;
    allIds.forEach(pid => {
      const product = productsData.find(p => p.id === pid);
      const qty = quantities[pid] ?? 0;
      if (product && qty > 0) {
        const weight = itemWeights[pid];
        const useWeight = weight && product.unit.includes('kg') ? weight : undefined;
        addToCart(product as any, qty, useWeight, undefined, cutSelections[pid]);
        added++;
      }
    });
    Alert.alert(
      'Added to Cart!',
      `${added} items from "${pack?.name}" added to your cart.`,
      [{ text: 'Go to Cart', onPress: () => router.push('/(tabs)/cart') },
       { text: 'Continue', style: 'cancel' }]
    );
  };

  if (!pack) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.headerPlain}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Pack Not Found</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

      {/* Header */}
      <LinearGradient colors={['#C8E6C9', '#E8F5E9']} style={styles.header}>
        <SafeAreaView edges={['top']} style={{ backgroundColor: 'transparent' }}>
          <View style={styles.headerRow}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{pack.emoji} {pack.name}</Text>
            <View style={{ width: 40 }} />
          </View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Pack Info */}
        <View style={[styles.infoCard, { backgroundColor: pack.color }]}>
          <Text style={styles.infoDesc}>{pack.description}</Text>
          <View style={styles.infoRow}>
            <View style={styles.infoPill}>
              <Icon name="account-group-outline" size={14} color={COLORS.text.secondary} />
              <Text style={styles.infoPillText}>{selectedSize.serves}</Text>
            </View>
            <View style={styles.infoPill}>
              <Icon name="package-variant" size={14} color={COLORS.text.secondary} />
              <Text style={styles.infoPillText}>{pack.items.length} items</Text>
            </View>
          </View>
        </View>

        {/* Pack Size Selector */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Choose Pack Size</Text>
          <Text style={styles.sectionSub}>Select based on how many people you're cooking for</Text>
          <View style={styles.sizeRow}>
            {PACK_SIZES.map(size => {
              const isActive = selectedSize.id === size.id;
              return (
                <TouchableOpacity
                  key={size.id}
                  style={[styles.sizeChip, isActive && styles.sizeChipActive]}
                  onPress={() => handleSizeChange(size)}
                >
                  <Text style={[styles.sizeWeight, isActive && styles.sizeWeightActive]}>
                    {size.weightLabel}
                  </Text>
                  <Text style={[styles.sizeLabel, isActive && styles.sizeLabelActive]}>
                    {size.label}
                  </Text>
                  <Text style={[styles.sizeServes, isActive && styles.sizeServesActive]}>
                    {size.serves}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Pack Items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pack Items</Text>
          <Text style={styles.sectionSub}>Adjust weight & quantity per item</Text>

          {packProducts.map(product => {
            const qty = quantities[product.id] ?? 0;
            const cut = cutSelections[product.id];
            const isCuttable = CUTTABLE_CATEGORIES.includes(product.category);
            return (
              <View key={product.id} style={styles.itemCard}>
                <Image source={{ uri: product.image }} style={styles.itemImg} resizeMode="cover" />
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{product.name}</Text>
                  <Text style={styles.itemUnit}>{product.unit}</Text>
                  <Text style={styles.itemPrice}>
                    {product.unit.includes('kg')
                      ? `${'\u20B9'}${Math.round(product.price * (itemWeights[product.id] ?? 500) / 1000)}`
                      : `${'\u20B9'}${product.price}`
                    }
                    {product.unit.includes('kg') && (
                      <Text style={styles.itemWeightLabel}> / {(itemWeights[product.id] ?? 500) >= 1000 ? '1 kg' : `${itemWeights[product.id] ?? 500}g`}</Text>
                    )}
                  </Text>

                  {/* Per-item weight selector */}
                  {product.unit.includes('kg') && (
                    <View style={styles.weightRow}>
                      {PACK_SIZES.map(s => {
                        const isActive = (itemWeights[product.id] ?? 500) === s.weightGrams;
                        return (
                          <TouchableOpacity
                            key={s.id}
                            style={[styles.weightChip, isActive && styles.weightChipActive]}
                            onPress={() => handleItemWeightChange(product.id, s.weightGrams)}
                          >
                            <Text style={[styles.weightChipText, isActive && styles.weightChipTextActive]}>
                              {s.weightLabel}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  )}

                  {/* Cut type chips */}
                  {isCuttable && (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.cutScroll}>
                      <View style={styles.cutRow}>
                        {CUT_TYPE_OPTIONS.map(opt => {
                          const isActive = cut === opt.id;
                          return (
                            <TouchableOpacity
                              key={opt.id}
                              style={[styles.cutChip, isActive && styles.cutChipActive]}
                              onPress={() => toggleCut(product.id, opt.id)}
                            >
                              <Text style={[styles.cutChipText, isActive && styles.cutChipTextActive]}>
                                {opt.emoji} {opt.label}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    </ScrollView>
                  )}
                </View>
                <View style={styles.qtyControl}>
                  <TouchableOpacity onPress={() => updateQty(product.id, -1)} style={styles.qtyBtn}>
                    <Icon name="minus" size={14} color={COLORS.primary} />
                  </TouchableOpacity>
                  <Text style={styles.qtyText}>{qty}</Text>
                  <TouchableOpacity onPress={() => updateQty(product.id, 1)} style={styles.qtyBtn}>
                    <Icon name="plus" size={14} color={COLORS.primary} />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </View>

        {/* Add Extra Items */}
        {extraProducts.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Add Extra Items</Text>
            <Text style={styles.sectionSub}>Want more? Add additional items to your pack</Text>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.extrasRow}>
              {extraProducts.map(product => {
                const isAdded = extras.includes(product.id);
                return (
                  <TouchableOpacity
                    key={product.id}
                    style={[styles.extraCard, isAdded && styles.extraCardActive]}
                    onPress={() => toggleExtra(product.id)}
                    activeOpacity={0.8}
                  >
                    <Image source={{ uri: product.image }} style={styles.extraImg} resizeMode="cover" />
                    <Text style={styles.extraName} numberOfLines={1}>{product.name}</Text>
                    <Text style={styles.extraPrice}>{'\u20B9'}{product.price}</Text>
                    {isAdded ? (
                      <View style={styles.extraCheck}>
                        <Icon name="check" size={14} color="#FFF" />
                      </View>
                    ) : (
                      <View style={styles.extraAdd}>
                        <Icon name="plus" size={14} color={COLORS.primary} />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Quantity controls for added extras */}
            {extras.map(pid => {
              const product = productsData.find(p => p.id === pid);
              if (!product) return null;
              const qty = quantities[pid] ?? 1;
              const cut = cutSelections[pid];
              const isCuttable = CUTTABLE_CATEGORIES.includes(product.category);
              return (
                <View key={pid} style={styles.extraItemRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.extraItemName}>{product.name} - {'\u20B9'}{product.price}</Text>
                    {isCuttable && (
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 4 }}>
                        <View style={styles.cutRow}>
                          {CUT_TYPE_OPTIONS.map(opt => {
                            const isActive = cut === opt.id;
                            return (
                              <TouchableOpacity
                                key={opt.id}
                                style={[styles.cutChip, isActive && styles.cutChipActive]}
                                onPress={() => toggleCut(pid, opt.id)}
                              >
                                <Text style={[styles.cutChipText, isActive && styles.cutChipTextActive]}>
                                  {opt.emoji} {opt.label}
                                </Text>
                              </TouchableOpacity>
                            );
                          })}
                        </View>
                      </ScrollView>
                    )}
                  </View>
                  <View style={styles.qtyControl}>
                    <TouchableOpacity onPress={() => updateQty(pid, -1)} style={styles.qtyBtn}>
                      <Icon name="minus" size={14} color={COLORS.primary} />
                    </TouchableOpacity>
                    <Text style={styles.qtyText}>{qty}</Text>
                    <TouchableOpacity onPress={() => updateQty(pid, 1)} style={styles.qtyBtn}>
                      <Icon name="plus" size={14} color={COLORS.primary} />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Sticky Bottom Bar */}
      <View style={[styles.stickyBar, { paddingBottom: SPACING.md + insets.bottom }]}>
        <View>
          <Text style={styles.stickyPrice}>{'\u20B9'}{estimatedPrice}</Text>
          <Text style={styles.stickyItems}>{totalItems} items</Text>
        </View>
        <TouchableOpacity style={styles.addAllBtn} onPress={handleAddAllToCart}>
          <Icon name="cart-plus" size={18} color="#FFF" />
          <Text style={styles.addAllText}>Add Pack to Cart</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingBottom: SPACING.md, paddingHorizontal: SPACING.base },
  headerPlain: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF',
    paddingHorizontal: SPACING.base, paddingVertical: SPACING.md,
  },
  headerRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: SPACING.sm,
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text.primary },

  infoCard: {
    marginHorizontal: SPACING.base, marginTop: SPACING.md,
    borderRadius: RADIUS.xl, padding: SPACING.base,
  },
  infoDesc: { fontSize: 14, color: COLORS.text.secondary, lineHeight: 20, marginBottom: 10 },
  infoRow: { flexDirection: 'row', gap: 10 },
  infoPill: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: RADIUS.full,
    paddingHorizontal: 10, paddingVertical: 5,
  },
  infoPillText: { fontSize: 12, fontWeight: '600', color: COLORS.text.secondary },

  section: { marginTop: SPACING.lg, paddingHorizontal: SPACING.base },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text.primary, marginBottom: 2 },
  sectionSub: { fontSize: 12, color: COLORS.text.muted, marginBottom: 12 },

  sizeRow: { flexDirection: 'row', gap: 6 },
  sizeChip: {
    flex: 1, alignItems: 'center', paddingVertical: 10, paddingHorizontal: 4,
    borderRadius: RADIUS.lg, borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: '#FFF',
  },
  sizeChipActive: { borderColor: COLORS.primary, backgroundColor: '#EAF7EB' },
  sizeWeight: { fontSize: 15, fontWeight: '800', color: COLORS.text.secondary },
  sizeWeightActive: { color: COLORS.primary },
  sizeLabel: { fontSize: 11, fontWeight: '600', color: COLORS.text.secondary, marginTop: 2 },
  sizeLabelActive: { color: COLORS.primary },
  sizeServes: { fontSize: 8, color: COLORS.text.muted, marginTop: 2, textAlign: 'center' },
  sizeServesActive: { color: COLORS.primary },

  itemCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFF', borderRadius: RADIUS.lg, padding: 10,
    marginBottom: 8, ...SHADOW.sm,
  },
  itemImg: { width: 56, height: 56, borderRadius: RADIUS.md, marginRight: 10 },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 14, fontWeight: '700', color: COLORS.text.primary },
  itemUnit: { fontSize: 11, color: COLORS.text.muted, marginTop: 1 },
  itemPrice: { fontSize: 13, fontWeight: '700', color: COLORS.text.primary, marginTop: 2 },
  itemWeightLabel: { fontSize: 11, fontWeight: '600', color: COLORS.text.muted },

  weightRow: { flexDirection: 'row', gap: 4, marginTop: 4 },
  weightChip: {
    paddingVertical: 3, paddingHorizontal: 8,
    borderRadius: RADIUS.sm, borderWidth: 1, borderColor: COLORS.border, backgroundColor: '#F7F7F7',
  },
  weightChipActive: { borderColor: COLORS.primary, backgroundColor: '#EAF7EB' },
  weightChipText: { fontSize: 10, fontWeight: '600', color: COLORS.text.muted },
  weightChipTextActive: { color: COLORS.primary, fontWeight: '700' },

  cutScroll: { marginTop: 4 },
  cutRow: { flexDirection: 'row', gap: 4 },
  cutChip: {
    paddingVertical: 3, paddingHorizontal: 7,
    borderRadius: RADIUS.sm, borderWidth: 1, borderColor: COLORS.border, backgroundColor: '#F7F7F7',
  },
  cutChipActive: { borderColor: '#FF7043', backgroundColor: '#FFF3E0' },
  cutChipText: { fontSize: 9, fontWeight: '600', color: COLORS.text.muted },
  cutChipTextActive: { color: '#E65100', fontWeight: '700' },

  qtyControl: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: COLORS.primary, borderRadius: RADIUS.md,
    paddingHorizontal: 2, paddingVertical: 2,
  },
  qtyBtn: { padding: 6 },
  qtyText: { fontSize: 14, fontWeight: '800', color: COLORS.text.primary, minWidth: 24, textAlign: 'center' },

  extrasRow: { gap: 10, paddingBottom: 8 },
  extraCard: {
    width: 90, backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    padding: 6, alignItems: 'center', ...SHADOW.sm,
    borderWidth: 1.5, borderColor: 'transparent',
  },
  extraCardActive: { borderColor: COLORS.primary, backgroundColor: '#EAF7EB' },
  extraImg: { width: 60, height: 60, borderRadius: RADIUS.md, marginBottom: 4 },
  extraName: { fontSize: 11, fontWeight: '600', color: COLORS.text.primary, textAlign: 'center' },
  extraPrice: { fontSize: 11, fontWeight: '700', color: COLORS.text.secondary, marginTop: 2 },
  extraCheck: {
    position: 'absolute', top: 4, right: 4,
    width: 20, height: 20, borderRadius: 10,
    backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center',
  },
  extraAdd: {
    position: 'absolute', top: 4, right: 4,
    width: 20, height: 20, borderRadius: 10,
    backgroundColor: '#F0F0F0', justifyContent: 'center', alignItems: 'center',
  },

  extraItemRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFF', borderRadius: RADIUS.lg, padding: 10,
    marginTop: 8, ...SHADOW.sm,
  },
  extraItemName: { fontSize: 13, fontWeight: '600', color: COLORS.text.primary },

  stickyBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#FFF', paddingHorizontal: SPACING.base, paddingVertical: SPACING.md,
    ...SHADOW.md,
  },
  stickyPrice: { fontSize: 20, fontWeight: '800', color: COLORS.text.primary },
  stickyItems: { fontSize: 12, color: COLORS.text.muted, marginTop: 1 },
  addAllBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: COLORS.primary, borderRadius: RADIUS.full,
    paddingVertical: 13, paddingHorizontal: 22,
  },
  addAllText: { color: '#FFF', fontWeight: '700', fontSize: 15 },
});
