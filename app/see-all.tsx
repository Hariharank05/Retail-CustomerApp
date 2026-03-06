// app/see-all.tsx - See All Screen (Categories, Stores, Products)
import React from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Image, StatusBar,
} from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOW } from '@/src/utils/theme';
import { useCart } from '@/context/CartContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import categoriesData from '@/data/categories.json';
import productsData from '@/data/products.json';
import storesData from '@/data/stores.json';

export default function SeeAllScreen() {
  const router = useRouter();
  const { type, title } = useLocalSearchParams<{ type: string; title: string }>();
  const { addToCart, cartItems, updateQuantity } = useCart();

  const renderCategory = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.catCard}
      onPress={() => router.push({ pathname: '/category', params: { id: item.id, name: item.name } })}
    >
      <View style={[styles.catImageWrap, { backgroundColor: item.color }]}>
        <Image source={{ uri: item.image }} style={styles.catImage} />
      </View>
      <Text style={styles.catName} numberOfLines={2}>{item.name}</Text>
      <Text style={styles.catCount}>{item.productCount} items</Text>
    </TouchableOpacity>
  );

  const renderStore = ({ item }: { item: any }) => (
    <TouchableOpacity style={styles.storeCard} activeOpacity={0.8}>
      <Image source={{ uri: item.image }} style={styles.storeImage} />
      <View style={styles.storeInfo}>
        <Text style={styles.storeName}>{item.emoji} {item.name}</Text>
        <Text style={styles.storeLocation}>{item.location}</Text>
        <View style={styles.storeRow}>
          <Icon name="star" size={12} color="#FFB300" />
          <Text style={styles.storeRating}>{item.rating}</Text>
          <Text style={styles.storeDot}>{'\u2022'}</Text>
          <Text style={styles.storeTime}>{item.deliveryTime}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderProduct = ({ item }: { item: any }) => {
    const cartItem = cartItems.find(i => i.id === item.id);
    const qty = cartItem?.quantity || 0;
    const isPriceOnRequest = !!item.priceOnRequest || item.price == null;

    return (
      <TouchableOpacity
        style={styles.productCard}
        activeOpacity={0.8}
        onPress={() => router.push({ pathname: '/product-detail', params: { id: item.id } })}
      >
        <View style={styles.productImageWrap}>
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
        {typeof item.rating === 'number' && (
          <View style={styles.ratingRow}>
            <Icon name="star" size={10} color="#FFB300" />
            <Text style={styles.ratingText}>{item.rating.toFixed(1)}</Text>
          </View>
        )}
        <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
        <Text style={styles.productUnit}>{item.unit}</Text>
        <Text style={styles.productPrice}>
          {isPriceOnRequest ? 'Price on request' : `${'\u20B9'}${item.price}`}
        </Text>
      </TouchableOpacity>
    );
  };

  const getData = () => {
    switch (type) {
      case 'categories': return categoriesData;
      case 'stores': return storesData;
      case 'products': return productsData.filter(p => !p.isBrandVariant);
      default: return [];
    }
  };

  const getRenderItem = () => {
    switch (type) {
      case 'categories': return renderCategory;
      case 'stores': return renderStore;
      case 'products': return renderProduct;
      default: return renderProduct;
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{title || 'All Items'}</Text>
        <Text style={styles.count}>{getData().length} items</Text>
      </View>
      <FlatList
        data={getData()}
        keyExtractor={(item: any) => item.id}
        renderItem={getRenderItem() as any}
        numColumns={type === 'stores' ? 1 : 2}
        key={type === 'stores' ? 'list' : 'grid'}
        contentContainerStyle={styles.list}
        columnWrapperStyle={type !== 'stores' ? styles.row : undefined}
      />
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
  count: { fontSize: 13, color: COLORS.text.muted },
  list: { padding: SPACING.base },
  row: { gap: 10 },

  // Category
  catCard: {
    flex: 1, borderRadius: RADIUS.lg, padding: SPACING.base,
    alignItems: 'center', marginBottom: 12, backgroundColor: '#FFF',
    borderWidth: 1, borderColor: COLORS.border,
  },
  catImageWrap: {
    width: 52, height: 52, borderRadius: RADIUS.lg,
    alignItems: 'center', justifyContent: 'center', marginBottom: 8,
  },
  catImage: { width: 36, height: 36, borderRadius: 18 },
  catName: { fontSize: 12, fontWeight: '700', color: COLORS.text.primary, textAlign: 'center' },
  catCount: { fontSize: 10, color: COLORS.text.muted, marginTop: 2 },

  // Store
  storeCard: {
    flexDirection: 'row', backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    padding: SPACING.md, marginBottom: 12,
    borderWidth: 1, borderColor: COLORS.border,
  },
  storeImage: { width: 70, height: 70, borderRadius: RADIUS.md },
  storeInfo: { flex: 1, marginLeft: 12, justifyContent: 'center' },
  storeName: { fontSize: 15, fontWeight: '700', color: COLORS.text.primary },
  storeLocation: { fontSize: 12, color: COLORS.text.muted, marginTop: 2 },
  storeRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
  storeRating: { fontSize: 12, fontWeight: '700', color: COLORS.text.primary },
  storeDot: { color: COLORS.text.muted },
  storeTime: { fontSize: 12, color: COLORS.text.muted },

  // Product (Blinkit-style)
  productCard: {
    flex: 1, backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    marginBottom: 12,
    overflow: 'hidden', ...SHADOW.sm,
  },
  productImageWrap: { position: 'relative' },
  productImage: { width: '100%', height: 110, backgroundColor: '#F7F7F7' },
  discountBadge: {
    position: 'absolute', top: 6, left: 6,
    backgroundColor: '#536DFE', borderRadius: 4,
    paddingHorizontal: 5, paddingVertical: 2,
  },
  discountText: { fontSize: 8, color: '#FFF', fontWeight: '700' },
  addBtn: {
    position: 'absolute', bottom: -14, right: 8,
    borderWidth: 1.5, borderColor: COLORS.primary,
    borderRadius: RADIUS.sm, backgroundColor: '#FFF',
    paddingHorizontal: 14, paddingVertical: 4, ...SHADOW.sm,
  },
  addBtnText: { fontSize: 12, fontWeight: '800', color: COLORS.primary },
  qtyControl: {
    position: 'absolute', bottom: -14, right: 8,
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.primary, borderRadius: RADIUS.sm,
    paddingHorizontal: 4, paddingVertical: 2, ...SHADOW.sm,
  },
  qtyBtn: { padding: 4 },
  qtyText: { fontSize: 13, fontWeight: '700', color: '#FFF', minWidth: 18, textAlign: 'center' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 10, marginTop: 18 },
  ratingText: { fontSize: 9, fontWeight: '700', color: COLORS.text.muted },
  productName: { fontSize: 12, fontWeight: '600', color: COLORS.text.primary, paddingHorizontal: 10, marginTop: 2, lineHeight: 16 },
  productUnit: { fontSize: 11, color: COLORS.text.muted, paddingHorizontal: 10, marginTop: 1 },
  productPrice: { fontSize: 14, fontWeight: '800', color: COLORS.text.primary, paddingHorizontal: 10, paddingBottom: 10, marginTop: 2 },
});
