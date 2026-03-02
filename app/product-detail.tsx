// app/product-detail.tsx - Product Detail Screen
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Image, SafeAreaView, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOW } from '@/src/utils/theme';
import { useCart } from '@/context/CartContext';
import productsData from '@/data/products.json';

export default function ProductDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { addToCart, cartItems, updateQuantity } = useCart();

  const product = productsData.find(p => p.id === id);
  const cartItem = cartItems.find(i => i.id === id);
  const qty = cartItem?.quantity || 0;

  const relatedProducts = productsData.filter(
    p => p.category === product?.category && p.id !== id
  ).slice(0, 4);

  if (!product) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.back}>
            <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Product Not Found</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.back}>
            <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Product Details</Text>
        </View>

        {/* Image */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: product.image }} style={styles.productImage} resizeMode="cover" />
          {product.discount && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{product.discount}</Text>
            </View>
          )}
        </View>

        {/* Info */}
        <View style={styles.infoSection}>
          <Text style={styles.productName}>{product.emoji} {product.name}</Text>
          <Text style={styles.productUnit}>{product.unit}</Text>

          <View style={styles.priceRow}>
            <Text style={styles.price}>{'\u20B9'}{product.price}</Text>
            {product.rating && (
              <View style={styles.ratingRow}>
                <Icon name="star" size={16} color="#FFB300" />
                <Text style={styles.ratingText}>{product.rating}</Text>
                <Text style={styles.reviewText}>({product.reviewCount} reviews)</Text>
              </View>
            )}
          </View>

          {product.description && (
            <Text style={styles.description}>{product.description}</Text>
          )}

          {/* Quantity Control */}
          <View style={styles.qtySection}>
            <Text style={styles.qtyLabel}>Quantity</Text>
            <View style={styles.qtyRow}>
              <TouchableOpacity
                style={[styles.qtyBtn, qty === 0 && styles.qtyBtnDisabled]}
                onPress={() => qty > 0 && updateQuantity(product.id, qty - 1)}
              >
                <Icon name="minus" size={20} color={qty === 0 ? COLORS.text.muted : COLORS.primary} />
              </TouchableOpacity>
              <Text style={styles.qtyText}>{qty}</Text>
              <TouchableOpacity style={styles.qtyBtn} onPress={() => addToCart(product as any)}>
                <Icon name="plus" size={20} color={COLORS.primary} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Add to Cart Button */}
          <TouchableOpacity
            style={styles.addToCartBtn}
            onPress={() => { if (qty === 0) addToCart(product as any); }}
          >
            <LinearGradient colors={COLORS.gradient.primary} style={styles.addToCartGrad}>
              <Icon name="cart-plus" size={20} color="#FFF" />
              <Text style={styles.addToCartText}>
                {qty > 0 ? `${qty} in Cart \u2022 \u20B9${product.price * qty}` : 'Add to Cart'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <View style={styles.relatedSection}>
            <Text style={styles.relatedTitle}>You might also like</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {relatedProducts.map(p => (
                <TouchableOpacity
                  key={p.id}
                  style={styles.relatedCard}
                  onPress={() => router.push({ pathname: '/product-detail', params: { id: p.id } })}
                >
                  <Image source={{ uri: p.image }} style={styles.relatedImage} />
                  <Text style={styles.relatedName} numberOfLines={1}>{p.name}</Text>
                  <Text style={styles.relatedPrice}>{'\u20B9'}{p.price}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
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
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text.primary },
  imageContainer: { position: 'relative', backgroundColor: '#FFF' },
  productImage: { width: '100%', height: 280 },
  discountBadge: {
    position: 'absolute', top: 12, right: 12,
    backgroundColor: COLORS.accent, borderRadius: RADIUS.md,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  discountText: { fontSize: 12, color: '#FFF', fontWeight: '700' },
  infoSection: {
    backgroundColor: '#FFF', padding: SPACING.base, marginTop: 2,
    borderTopLeftRadius: RADIUS.lg, borderTopRightRadius: RADIUS.lg,
  },
  productName: { fontSize: 24, fontWeight: '800', color: COLORS.text.primary, marginBottom: 4 },
  productUnit: { fontSize: 14, color: COLORS.text.muted, marginBottom: 12 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  price: { fontSize: 28, fontWeight: '800', color: COLORS.primary },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { fontSize: 14, fontWeight: '700', color: COLORS.text.primary },
  reviewText: { fontSize: 12, color: COLORS.text.muted },
  description: { fontSize: 14, color: COLORS.text.secondary, lineHeight: 22, marginBottom: 20 },
  qtySection: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  qtyLabel: { fontSize: 16, fontWeight: '700', color: COLORS.text.primary },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  qtyBtn: {
    width: 40, height: 40, borderRadius: 20,
    borderWidth: 1.5, borderColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center',
  },
  qtyBtnDisabled: { borderColor: COLORS.border },
  qtyText: { fontSize: 20, fontWeight: '800', color: COLORS.text.primary, minWidth: 24, textAlign: 'center' },
  addToCartBtn: { borderRadius: RADIUS.full, overflow: 'hidden' },
  addToCartGrad: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 16,
  },
  addToCartText: { color: '#FFF', fontWeight: '700', fontSize: 16 },
  relatedSection: { padding: SPACING.base },
  relatedTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text.primary, marginBottom: 12 },
  relatedCard: {
    width: 120, backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    padding: SPACING.sm, marginRight: 10, ...SHADOW.sm,
    borderWidth: 1, borderColor: COLORS.border,
  },
  relatedImage: { width: '100%', height: 80, borderRadius: RADIUS.md, marginBottom: 6 },
  relatedName: { fontSize: 12, fontWeight: '600', color: COLORS.text.primary },
  relatedPrice: { fontSize: 13, fontWeight: '700', color: COLORS.primary, marginTop: 2 },
});
