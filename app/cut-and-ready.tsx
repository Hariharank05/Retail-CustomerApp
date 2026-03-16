// app/cut-and-ready.tsx - Cut & Ready Screen
import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Image, ScrollView, StatusBar, useWindowDimensions,
} from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOW } from '@/src/utils/theme';
import { useCart } from '@/context/CartContext';
import { CUT_TYPE_OPTIONS, CUTTABLE_CATEGORIES, getCutFee } from '@/data/cutTypes';
import productsData from '@/data/products.json';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { CutType } from '@/types';

const CATEGORIES = CUTTABLE_CATEGORIES;

export default function CutAndReadyScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { addToCart, cartItems } = useCart();

  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0]);
  const [selectedCuts, setSelectedCuts] = useState<Record<string, CutType>>({});

  const products = useMemo(
    () => productsData.filter(
      p => p.category === activeCategory && !(p as any).isBrandVariant && p.inStock !== false
    ),
    [activeCategory]
  );

  const cardWidth = (width - SPACING.base * 2 - 10) / 2;

  const getCartQty = (productId: string) => {
    const item = cartItems.find(i => i.id === productId);
    return item?.quantity ?? 0;
  };

  const handleSelectCut = (productId: string, cutId: CutType) => {
    setSelectedCuts(prev => {
      if (prev[productId] === cutId) {
        const next = { ...prev };
        delete next[productId];
        return next;
      }
      return { ...prev, [productId]: cutId };
    });
  };

  const handleAdd = (product: any) => {
    const cut = selectedCuts[product.id];
    addToCart(product, 1, undefined, undefined, cut);
  };

  const renderProduct = ({ item }: { item: any }) => {
    const cut = selectedCuts[item.id];
    const qty = getCartQty(item.id);
    const fee = getCutFee(cut);

    return (
      <View style={[styles.card, { width: cardWidth }]}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => router.push({ pathname: '/product-detail', params: { id: item.id } })}
        >
          <Image source={{ uri: item.image }} style={styles.cardImage} resizeMode="cover" />
          {item.discount && (
            <View style={styles.discountTag}>
              <Text style={styles.discountTagText}>{item.discount}</Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.cardBody}>
          <Text style={styles.cardName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.cardUnit}>{item.unit}</Text>

          <View style={styles.cardPriceRow}>
            <Text style={styles.cardPrice}>{'\u20B9'}{item.price}</Text>
            {fee > 0 && <Text style={styles.cardFee}>+{'\u20B9'}{fee} cut</Text>}
          </View>

          {/* Cut type chips */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.cutChipsRow}
          >
            {CUT_TYPE_OPTIONS.map(opt => {
              const isActive = cut === opt.id;
              return (
                <TouchableOpacity
                  key={opt.id}
                  style={[styles.cutChip, isActive && styles.cutChipActive]}
                  onPress={() => handleSelectCut(item.id, opt.id)}
                >
                  <Text style={[styles.cutChipText, isActive && styles.cutChipTextActive]}>
                    {opt.emoji} {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Add / Qty button */}
          {qty === 0 ? (
            <TouchableOpacity style={styles.addBtn} onPress={() => handleAdd(item)}>
              <Text style={styles.addBtnText}>ADD</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.qtyRow}>
              <Text style={styles.qtyInCart}>{qty} in cart</Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

      {/* Header */}
      <LinearGradient colors={['#FFCCBC', '#FFE0B2']} style={styles.header}>
        <SafeAreaView edges={['top']} style={{ backgroundColor: 'transparent' }}>
          <View style={styles.headerRow}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{'\uD83D\uDD2A'} Cut & Ready</Text>
            <View style={{ width: 40 }} />
          </View>
        </SafeAreaView>
      </LinearGradient>

      {/* Hero Banner */}
      <View style={styles.heroBanner}>
        <LinearGradient colors={['#FF8A65', '#FF7043']} style={styles.heroGrad}>
          <Text style={styles.heroTitle}>Fresh Cut, Ready to Cook!</Text>
          <Text style={styles.heroDesc}>
            Select your vegetables & fruits, choose how you want them cut, and we'll deliver them ready for your kitchen.
          </Text>
        </LinearGradient>
      </View>

      {/* Dish Packs Link */}
      <TouchableOpacity
        style={styles.dishPacksLink}
        onPress={() => router.push('/dish-packs')}
        activeOpacity={0.85}
      >
        <Text style={styles.dishPacksEmoji}>{'\uD83C\uDF71'}</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.dishPacksLinkTitle}>Dish Packs</Text>
          <Text style={styles.dishPacksLinkDesc}>Sambar, Biryani, Fruit Salad & more</Text>
        </View>
        <Icon name="chevron-right" size={18} color={COLORS.primary} />
      </TouchableOpacity>

      {/* Category Toggle */}
      <View style={styles.categoryRow}>
        {CATEGORIES.map(cat => (
          <TouchableOpacity
            key={cat}
            style={[styles.categoryChip, activeCategory === cat && styles.categoryChipActive]}
            onPress={() => setActiveCategory(cat)}
          >
            <Text style={[styles.categoryChipText, activeCategory === cat && styles.categoryChipTextActive]}>
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Product Grid */}
      <FlatList
        data={products}
        numColumns={2}
        keyExtractor={i => i.id}
        renderItem={renderProduct}
        contentContainerStyle={styles.grid}
        columnWrapperStyle={styles.gridRow}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No products available</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingBottom: SPACING.md, paddingHorizontal: SPACING.base },
  headerRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: SPACING.sm,
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text.primary },

  heroBanner: { marginHorizontal: SPACING.base, marginTop: SPACING.md, borderRadius: RADIUS.lg, overflow: 'hidden' },
  heroGrad: { padding: SPACING.base },
  heroTitle: { fontSize: 18, fontWeight: '800', color: '#FFF', marginBottom: 4 },
  heroDesc: { fontSize: 13, color: 'rgba(255,255,255,0.9)', lineHeight: 18 },

  dishPacksLink: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    marginHorizontal: SPACING.base, marginTop: SPACING.md,
    backgroundColor: '#FFF', borderRadius: RADIUS.lg, padding: 12,
    borderWidth: 1.5, borderColor: COLORS.primary + '30', ...SHADOW.sm,
  },
  dishPacksEmoji: { fontSize: 28 },
  dishPacksLinkTitle: { fontSize: 14, fontWeight: '800', color: COLORS.text.primary },
  dishPacksLinkDesc: { fontSize: 11, color: COLORS.text.muted, marginTop: 1 },

  categoryRow: {
    flexDirection: 'row', paddingHorizontal: SPACING.base,
    marginTop: SPACING.md, marginBottom: SPACING.sm, gap: 8,
  },
  categoryChip: {
    flex: 1, paddingVertical: 10, alignItems: 'center',
    borderRadius: RADIUS.full, borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: '#FFF',
  },
  categoryChipActive: { borderColor: '#FF7043', backgroundColor: '#FFF3E0' },
  categoryChipText: { fontSize: 14, fontWeight: '700', color: COLORS.text.secondary },
  categoryChipTextActive: { color: '#E65100' },

  grid: { paddingHorizontal: SPACING.base, paddingBottom: 40 },
  gridRow: { justifyContent: 'space-between', marginBottom: 10 },

  card: {
    backgroundColor: '#FFF', borderRadius: RADIUS.lg, ...SHADOW.sm, overflow: 'hidden',
  },
  cardImage: { width: '100%', height: 110, borderTopLeftRadius: RADIUS.lg, borderTopRightRadius: RADIUS.lg },
  discountTag: {
    position: 'absolute', top: 6, left: 6,
    backgroundColor: '#536DFE', borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2,
  },
  discountTagText: { fontSize: 10, fontWeight: '700', color: '#FFF' },
  cardBody: { padding: 8 },
  cardName: { fontSize: 13, fontWeight: '700', color: COLORS.text.primary },
  cardUnit: { fontSize: 11, color: COLORS.text.muted, marginBottom: 4 },
  cardPriceRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  cardPrice: { fontSize: 15, fontWeight: '800', color: COLORS.text.primary },
  cardFee: { fontSize: 11, fontWeight: '600', color: '#E65100' },

  cutChipsRow: { flexDirection: 'row', gap: 4, marginBottom: 8 },
  cutChip: {
    paddingVertical: 4, paddingHorizontal: 8,
    borderRadius: RADIUS.sm, borderWidth: 1, borderColor: COLORS.border, backgroundColor: '#F7F7F7',
  },
  cutChipActive: { borderColor: '#FF7043', backgroundColor: '#FFF3E0' },
  cutChipText: { fontSize: 10, fontWeight: '600', color: COLORS.text.muted },
  cutChipTextActive: { color: '#E65100', fontWeight: '700' },

  addBtn: {
    borderWidth: 1.5, borderColor: COLORS.primary, borderRadius: RADIUS.sm,
    paddingVertical: 5, alignItems: 'center',
  },
  addBtnText: { fontSize: 13, fontWeight: '800', color: COLORS.primary },
  qtyRow: { alignItems: 'center', paddingVertical: 5 },
  qtyInCart: { fontSize: 12, fontWeight: '700', color: COLORS.primary },

  empty: { alignItems: 'center', paddingVertical: 40 },
  emptyText: { fontSize: 14, color: COLORS.text.muted },
});
