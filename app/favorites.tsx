// app/favorites.tsx - Favorites/Wishlist Screen
import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Image, StatusBar,
} from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOW } from '@/src/utils/theme';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFavorites } from '@/context/FavoritesContext';
import { useCart } from '@/context/CartContext';
import productsData from '@/data/products.json';

export default function FavoritesScreen() {
  const router = useRouter();
  const { favorites, toggleFavorite } = useFavorites();
  const { addToCart, cartItems } = useCart();

  const favoriteProducts = productsData.filter(p => favorites.includes(p.id));

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Favorites</Text>
      </View>

      {favoriteProducts.length === 0 ? (
        <View style={styles.empty}>
          <Text style={{ fontSize: 64 }}>{'\u2764\uFE0F'}</Text>
          <Text style={styles.emptyTitle}>No favorites yet</Text>
          <Text style={styles.emptySub}>Tap the heart icon on products to save them here</Text>
          <TouchableOpacity style={styles.shopBtn} onPress={() => router.replace('/(tabs)')}>
            <Text style={styles.shopBtnText}>Browse Products</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          {favoriteProducts.map(product => {
            const inCart = cartItems.some(i => i.id === product.id);
            const isPOR = product.priceOnRequest || product.price == null || product.price === 0;
            return (
              <TouchableOpacity
                key={product.id}
                style={styles.productCard}
                activeOpacity={0.8}
                onPress={() => router.push({ pathname: '/product-detail', params: { id: product.id } })}
              >
                <Image source={{ uri: product.image }} style={styles.productImage} />
                <View style={styles.productInfo}>
                  <Text style={styles.productName} numberOfLines={1}>{product.name}</Text>
                  <Text style={styles.productUnit}>{product.unit}</Text>
                  <Text style={styles.productPrice}>
                    {isPOR ? 'Price on request' : `\u20B9${product.price}`}
                  </Text>
                </View>
                <View style={styles.actions}>
                  <TouchableOpacity style={styles.heartBtn} onPress={() => toggleFavorite(product.id)}>
                    <Icon name="heart" size={20} color={COLORS.status.error} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.addBtn, inCart && styles.addBtnInCart]}
                    onPress={() => !inCart && addToCart(product as any)}
                  >
                    <Text style={[styles.addBtnText, inCart && styles.addBtnTextInCart]}>
                      {inCart ? 'In Cart' : 'ADD'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            );
          })}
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
  emptyTitle: { fontSize: 22, fontWeight: '800', color: COLORS.text.primary, marginTop: 16, marginBottom: 8 },
  emptySub: { fontSize: 14, color: COLORS.text.muted, textAlign: 'center', marginBottom: 24 },
  shopBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.full,
    paddingVertical: 14, paddingHorizontal: 32,
  },
  shopBtnText: { color: '#FFF', fontWeight: '700', fontSize: 15 },
  productCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF',
    borderRadius: RADIUS.xl, padding: SPACING.md, marginBottom: 10,
    ...SHADOW.sm,
  },
  productImage: { width: 56, height: 56, borderRadius: RADIUS.md, marginRight: 12, backgroundColor: '#F7F7F7' },
  productInfo: { flex: 1 },
  productName: { fontSize: 15, fontWeight: '700', color: COLORS.text.primary },
  productUnit: { fontSize: 12, color: COLORS.text.muted, marginTop: 2 },
  productPrice: { fontSize: 15, fontWeight: '800', color: COLORS.text.primary, marginTop: 4 },
  actions: { alignItems: 'center', gap: 8 },
  heartBtn: { padding: 4 },
  addBtn: {
    borderWidth: 1.5, borderColor: COLORS.primary, borderRadius: RADIUS.sm,
    paddingHorizontal: 14, paddingVertical: 4,
  },
  addBtnInCart: { borderColor: COLORS.border, backgroundColor: '#F5F5F5' },
  addBtnText: { fontSize: 12, fontWeight: '800', color: COLORS.primary },
  addBtnTextInCart: { color: COLORS.text.muted },
});
