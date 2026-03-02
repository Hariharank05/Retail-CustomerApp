// app/see-all.tsx - See All Screen (Categories, Stores, Products)
import React from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Image, SafeAreaView, StatusBar,
} from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOW } from '@/src/utils/theme';
import { useCart } from '@/context/CartContext';
import categoriesData from '@/data/categories.json';
import productsData from '@/data/products.json';
import storesData from '@/data/stores.json';

export default function SeeAllScreen() {
  const router = useRouter();
  const { type, title } = useLocalSearchParams<{ type: string; title: string }>();
  const { addToCart, cartItems, updateQuantity } = useCart();

  const renderCategory = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={[styles.catCard, { backgroundColor: item.color }]}
      onPress={() => router.push({ pathname: '/category', params: { id: item.id, name: item.name } })}
    >
      <Image source={{ uri: item.image }} style={styles.catImage} />
      <Text style={styles.catName}>{item.name}</Text>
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

    return (
      <TouchableOpacity
        style={styles.productCard}
        onPress={() => router.push({ pathname: '/product-detail', params: { id: item.id } })}
      >
        <View style={styles.productImageWrap}>
          <Image source={{ uri: item.image }} style={styles.productImage} />
          {item.discount && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{item.discount}</Text>
            </View>
          )}
        </View>
        <Text style={styles.productName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.productUnit}>{item.unit}</Text>
        <View style={styles.productBottom}>
          <Text style={styles.productPrice}>{'\u20B9'}{item.price}</Text>
          {qty === 0 ? (
            <TouchableOpacity style={styles.addBtn} onPress={() => addToCart(item)}>
              <Icon name="plus" size={16} color="#FFF" />
            </TouchableOpacity>
          ) : (
            <View style={styles.qtyControl}>
              <TouchableOpacity onPress={() => updateQuantity(item.id, qty - 1)}>
                <Icon name="minus" size={12} color={COLORS.primary} />
              </TouchableOpacity>
              <Text style={styles.qtyText}>{qty}</Text>
              <TouchableOpacity onPress={() => addToCart(item)}>
                <Icon name="plus" size={12} color={COLORS.primary} />
              </TouchableOpacity>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const getData = () => {
    switch (type) {
      case 'categories': return categoriesData;
      case 'stores': return storesData;
      case 'products': return productsData;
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
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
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
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  back: { marginRight: SPACING.md },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text.primary, flex: 1 },
  count: { fontSize: 13, color: COLORS.text.muted },
  list: { padding: SPACING.base },
  row: { gap: 12 },

  // Category
  catCard: {
    flex: 1, borderRadius: RADIUS.lg, padding: SPACING.base,
    alignItems: 'center', marginBottom: 12,
  },
  catImage: { width: 48, height: 48, borderRadius: 24, marginBottom: 8 },
  catName: { fontSize: 13, fontWeight: '700', color: COLORS.text.primary, textAlign: 'center' },
  catCount: { fontSize: 11, color: COLORS.text.muted, marginTop: 2 },

  // Store
  storeCard: {
    flexDirection: 'row', backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    padding: SPACING.md, marginBottom: 12, ...SHADOW.sm,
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

  // Product
  productCard: {
    flex: 1, backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    padding: SPACING.md, marginBottom: 12, ...SHADOW.sm,
    borderWidth: 1, borderColor: COLORS.border,
  },
  productImageWrap: { position: 'relative', marginBottom: 8 },
  productImage: { width: '100%', height: 100, borderRadius: RADIUS.md },
  discountBadge: {
    position: 'absolute', top: 0, right: 0,
    backgroundColor: COLORS.accent, borderRadius: RADIUS.sm,
    paddingHorizontal: 5, paddingVertical: 2,
  },
  discountText: { fontSize: 8, color: '#FFF', fontWeight: '700' },
  productName: { fontSize: 13, fontWeight: '700', color: COLORS.text.primary, marginBottom: 2 },
  productUnit: { fontSize: 11, color: COLORS.text.muted, marginBottom: 8 },
  productBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  productPrice: { fontSize: 15, fontWeight: '800', color: COLORS.primary },
  addBtn: {
    width: 28, height: 28, borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center',
  },
  qtyControl: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    borderWidth: 1.5, borderColor: COLORS.primary, borderRadius: RADIUS.full,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  qtyText: { fontSize: 12, fontWeight: '700', color: COLORS.primary, minWidth: 14, textAlign: 'center' },
});
