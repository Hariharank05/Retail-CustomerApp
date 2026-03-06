// app/category.tsx - Category Products Screen (Blinkit-style with sidebar)
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Image, StatusBar, ScrollView, useWindowDimensions,
} from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOW } from '@/src/utils/theme';
import { useCart } from '@/context/CartContext';
import productsData from '@/data/products.json';
import categoriesData from '@/data/categories.json';
import { SafeAreaView } from 'react-native-safe-area-context';

const SIDEBAR_WIDTH = 64;

export default function CategoryScreen() {
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();
  const { id, name } = useLocalSearchParams<{ id: string; name: string }>();
  const { addToCart, cartItems, updateQuantity } = useCart();
  const cardWidth = (screenWidth - SIDEBAR_WIDTH - SPACING.md * 2 - 10) / 2;

  const [activeCategory, setActiveCategory] = useState(name || categoriesData[0]?.name);

  const products = productsData.filter(p => p.category === activeCategory && !p.isBrandVariant);

  const renderProduct = ({ item }: { item: any }) => {
    const cartItem = cartItems.find(i => i.id === item.id);
    const qty = cartItem?.quantity || 0;
    const isPriceOnRequest = !!item.priceOnRequest || item.price == null;

    return (
      <TouchableOpacity
        style={[styles.productCard, { width: cardWidth }]}
        activeOpacity={0.8}
        onPress={() => router.push({ pathname: '/product-detail', params: { id: item.id } })}
      >
        <View style={styles.imageWrap}>
          <Image source={{ uri: item.image }} style={styles.productImage} resizeMode="cover" />
          {item.discount && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{item.discount}</Text>
            </View>
          )}
          {qty === 0 ? (
            <TouchableOpacity style={styles.addBtn} onPress={() => addToCart(item)}>
              <Text style={styles.addBtnText}>ADD</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.qtyControl}>
              <TouchableOpacity onPress={() => updateQuantity(item.id, qty - 1)} style={styles.qtyBtn}>
                <Icon name="minus" size={14} color="#FFF" />
              </TouchableOpacity>
              <Text style={styles.qtyText}>{qty}</Text>
              <TouchableOpacity onPress={() => addToCart(item)} style={styles.qtyBtn}>
                <Icon name="plus" size={14} color="#FFF" />
              </TouchableOpacity>
            </View>
          )}
        </View>
        <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
        <Text style={styles.productUnit}>{item.unit}</Text>
        <View style={styles.ratingRow}>
          <Icon name="star" size={11} color="#F5A623" />
          <Text style={styles.ratingText}>
            {(item.rating ?? 0).toFixed(1)} ({item.reviewCount ?? 0})
          </Text>
        </View>
        {item.discount ? (
          <View style={styles.offerRow}>
            <Icon name="tag-outline" size={10} color={COLORS.primary} />
            <Text style={styles.offerText}>{item.discount}</Text>
          </View>
        ) : null}
        <Text style={styles.productPrice}>
          {isPriceOnRequest ? 'Price on request' : `${'\u20B9'}${item.price}`}
        </Text>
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
        <Text style={styles.title}>{activeCategory || 'Category'}</Text>
        <TouchableOpacity onPress={() => router.push('/search')}>
          <Icon name="magnify" size={22} color={COLORS.text.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.body}>
        {/* Left Sidebar */}
        <ScrollView style={styles.sidebar} showsVerticalScrollIndicator={false}>
          {categoriesData.map(cat => {
            const isActive = cat.name === activeCategory;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[styles.sidebarItem, isActive && styles.sidebarItemActive]}
                onPress={() => setActiveCategory(cat.name)}
                activeOpacity={0.7}
              >
                {isActive && <View style={styles.activeIndicator} />}
                <View style={[styles.sidebarImageWrap, { backgroundColor: cat.color }]}>
                  <Image source={{ uri: cat.image }} style={styles.sidebarImage} />
                </View>
                <Text style={[styles.sidebarLabel, isActive && styles.sidebarLabelActive]} numberOfLines={2}>
                  {cat.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Right Content */}
        <View style={styles.content}>
          {products.length === 0 ? (
            <View style={styles.empty}>
              <Text style={{ fontSize: 48 }}>{'\ud83d\udd0d'}</Text>
              <Text style={styles.emptyTitle}>No products found</Text>
              <Text style={styles.emptySub}>Check back soon</Text>
            </View>
          ) : (
            <FlatList
              data={products}
              keyExtractor={item => item.id}
              renderItem={renderProduct}
              numColumns={2}
              contentContainerStyle={styles.grid}
              columnWrapperStyle={styles.row}
            />
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF',
    paddingHorizontal: SPACING.base, paddingVertical: SPACING.md,
    paddingTop: 44,
    borderBottomWidth: 0.5, borderBottomColor: '#E0E0E0',
  },
  back: { marginRight: SPACING.md },
  title: { fontSize: 16, fontWeight: '800', color: COLORS.text.primary, flex: 1 },

  body: { flex: 1, flexDirection: 'row' },

  // Sidebar
  sidebar: {
    width: SIDEBAR_WIDTH,
    minWidth: SIDEBAR_WIDTH,
    maxWidth: SIDEBAR_WIDTH,
    backgroundColor: '#FFF',
    borderRightWidth: 1, borderRightColor: COLORS.border,
  },
  sidebarItem: {
    alignItems: 'center', paddingVertical: 12,
    paddingHorizontal: 4, position: 'relative',
  },
  sidebarItemActive: { backgroundColor: COLORS.background },
  activeIndicator: {
    position: 'absolute', left: 0, top: 4, bottom: 4,
    width: 3, backgroundColor: COLORS.primary, borderTopRightRadius: 3, borderBottomRightRadius: 3,
  },
  sidebarImageWrap: {
    width: 44, height: 44, borderRadius: RADIUS.md,
    alignItems: 'center', justifyContent: 'center', marginBottom: 4,
  },
  sidebarImage: { width: 30, height: 30, borderRadius: 15 },
  sidebarLabel: { fontSize: 9, fontWeight: '600', color: COLORS.text.muted, textAlign: 'center' },
  sidebarLabelActive: { color: COLORS.primary, fontWeight: '700' },

  // Content
  content: { flex: 1 },
  grid: { padding: SPACING.md },
  row: { gap: 10 },

  // Product Card (Blinkit-style)
  productCard: {
    backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    marginBottom: 12,
    overflow: 'hidden',
    ...SHADOW.sm,
  },
  imageWrap: { position: 'relative' },
  productImage: { width: '100%', height: 100, backgroundColor: '#F7F7F7' },
  discountBadge: {
    position: 'absolute', top: 6, left: 6,
    backgroundColor: '#536DFE', borderRadius: 4,
    paddingHorizontal: 5, paddingVertical: 2,
  },
  discountText: { fontSize: 8, color: '#FFF', fontWeight: '700' },
  addBtn: {
    position: 'absolute', bottom: -14, right: 6,
    borderWidth: 1.5, borderColor: COLORS.primary,
    borderRadius: RADIUS.sm, backgroundColor: '#FFF',
    paddingHorizontal: 12, paddingVertical: 3,
    ...SHADOW.sm,
  },
  addBtnText: { fontSize: 11, fontWeight: '800', color: COLORS.primary },
  qtyControl: {
    position: 'absolute', bottom: -14, right: 6,
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.primary, borderRadius: RADIUS.sm,
    paddingHorizontal: 4, paddingVertical: 2, ...SHADOW.sm,
  },
  qtyBtn: { padding: 3 },
  qtyText: { fontSize: 12, fontWeight: '700', color: '#FFF', minWidth: 16, textAlign: 'center' },
  productName: { fontSize: 11, fontWeight: '600', color: COLORS.text.primary, paddingHorizontal: 8, marginTop: 18, lineHeight: 14 },
  productUnit: { fontSize: 10, color: COLORS.text.muted, paddingHorizontal: 8, marginTop: 1 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 8, marginTop: 3 },
  ratingText: { fontSize: 9, color: COLORS.text.secondary, fontWeight: '600' },
  offerRow: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 8, marginTop: 3 },
  offerText: { fontSize: 9, color: COLORS.primary, fontWeight: '700' },
  productPrice: { fontSize: 13, fontWeight: '800', color: COLORS.text.primary, paddingHorizontal: 8, paddingBottom: 10, marginTop: 4 },

  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text.primary, marginTop: 12 },
  emptySub: { fontSize: 13, color: COLORS.text.muted, textAlign: 'center' },
});
