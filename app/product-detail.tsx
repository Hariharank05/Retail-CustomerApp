// app/product-detail.tsx - Product Detail Screen (Blinkit-style)
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Image, StatusBar,
} from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOW } from '@/src/utils/theme';
import { useCart, parseProductUnit, isDivisibleProduct, getQuantityOptions, formatQuantityLabel, calcSubunitPrice } from '@/context/CartContext';
import productsData from '@/data/products.json';
import { CUT_TYPE_OPTIONS, CUTTABLE_CATEGORIES } from '@/data/cutTypes';
import type { CutType } from '@/types';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFavorites } from '@/context/FavoritesContext';

export default function ProductDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { addToCart, cartItems, updateQuantity, updateWeight } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const insets = useSafeAreaInsets();

  const product = productsData.find(p => p.id === id);
  // For brand products, check if any variant of this product is in cart
  const brandGroup = product ? (product as any).brandGroup : undefined;
  const brandVariantIds = brandGroup
    ? productsData.filter(p => (p as any).brandGroup === brandGroup).map(p => p.id)
    : [id];
  const cartItem = cartItems.find(i => brandVariantIds.includes(i.id));
  const qty = cartItem?.quantity || 0;
  const isPriceOnRequest = !!product?.priceOnRequest || product?.price == null || product?.price === 0;

  // Brand variants: all products sharing the same brandGroup
  const brandVariants = product?.brandGroup
    ? productsData.filter(p => (p as any).brandGroup === product.brandGroup)
    : [];
  const hasBrands = brandVariants.length > 1;
  const [selectedBrandId, setSelectedBrandId] = useState<string>(
    cartItem?.id ?? id ?? ''
  );
  const activeBrandProduct = hasBrands
    ? (productsData.find(p => p.id === selectedBrandId) ?? product)
    : product;
  // Use the active brand product for pricing/details
  const activeProduct = activeBrandProduct ?? product;

  const unitInfo = activeProduct ? parseProductUnit(activeProduct.unit) : { type: 'fixed' as const, baseValue: 1, baseUnit: '' };
  const divisible = activeProduct ? isDivisibleProduct(activeProduct.unit) : false;
  const quantityOptions = getQuantityOptions(unitInfo);
  const [selectedWeight, setSelectedWeight] = useState<number>(
    cartItem?.selectedWeight ?? unitInfo.baseValue
  );
  const isCuttable = product ? CUTTABLE_CATEGORIES.includes(product.category) : false;
  const [selectedCutType, setSelectedCutType] = useState<CutType | undefined>(
    cartItem?.cutType
  );
  const displayPrice = activeProduct && divisible && !isPriceOnRequest
    ? calcSubunitPrice(activeProduct.price, unitInfo.baseValue, selectedWeight)
    : activeProduct?.price ?? 0;

  const relatedProducts = productsData.filter(
    p => p.category === product?.category && p.id !== id && (!product?.brandGroup || (p as any).brandGroup !== product.brandGroup)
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
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Image with overlay actions */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: product.image }} style={styles.productImage} resizeMode="cover" />
          {product.discount && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{product.discount}</Text>
            </View>
          )}
          <View style={styles.imageOverlay}>
            <TouchableOpacity onPress={() => router.back()} style={styles.overlayBtn}>
              <Icon name="arrow-left" size={22} color={COLORS.text.primary} />
            </TouchableOpacity>
            <View style={styles.overlayRight}>
              <TouchableOpacity style={styles.overlayBtn} onPress={() => toggleFavorite(product.id)}>
                <Icon name={isFavorite(product.id) ? 'heart' : 'heart-outline'} size={22} color={isFavorite(product.id) ? COLORS.status.error : COLORS.text.primary} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.overlayBtn}>
                <Icon name="share-variant-outline" size={22} color={COLORS.text.primary} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Info */}
        <View style={styles.infoSection}>
          <Text style={styles.productName}>{product.name}</Text>
          <Text style={styles.productUnit}>{product.unit}</Text>

          <View style={styles.priceRow}>
            <Text style={styles.price}>
              {isPriceOnRequest ? 'Price on request' : `${'\u20B9'}${displayPrice}`}
            </Text>
            {product.rating && (
              <View style={styles.ratingRow}>
                <Icon name="star" size={16} color="#FFB300" />
                <Text style={styles.ratingText}>{product.rating}</Text>
                <Text style={styles.reviewText}>({product.reviewCount} reviews)</Text>
              </View>
            )}
          </View>

          {activeProduct?.description && (
            <Text style={styles.description}>{activeProduct.description}</Text>
          )}

          {/* Brand Selector */}
          {hasBrands && (
            <View style={styles.brandSection}>
              <Text style={styles.brandLabel}>Select Brand</Text>
              <View style={styles.brandRow}>
                {brandVariants.map(variant => {
                  const isActive = selectedBrandId === variant.id;
                  const isOutOfStock = variant.inStock === false;
                  return (
                    <TouchableOpacity
                      key={variant.id}
                      style={[
                        styles.brandChip,
                        isActive && styles.brandChipActive,
                        isOutOfStock && styles.brandChipOutOfStock,
                      ]}
                      onPress={() => {
                        if (!isOutOfStock) setSelectedBrandId(variant.id);
                      }}
                      disabled={isOutOfStock}
                    >
                      <Text style={[
                        styles.brandChipText,
                        isActive && styles.brandChipTextActive,
                        isOutOfStock && styles.brandChipTextOutOfStock,
                      ]}>
                        {(variant as any).brand}
                      </Text>
                      <Text style={[
                        styles.brandChipPrice,
                        isActive && styles.brandChipPriceActive,
                        isOutOfStock && styles.brandChipTextOutOfStock,
                      ]}>
                        {isOutOfStock ? 'Out of stock' : `\u20B9${variant.price}`}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* Quantity Selector for divisible products */}
          {divisible && quantityOptions.length > 0 && (
            <View style={styles.weightSection}>
              <Text style={styles.weightLabel}>Select Quantity</Text>
              <View style={styles.weightRow}>
                {quantityOptions.map(opt => {
                  const isActive = selectedWeight === opt.value;
                  const optPrice = !isPriceOnRequest ? calcSubunitPrice(activeProduct!.price, unitInfo.baseValue, opt.value) : 0;
                  return (
                    <TouchableOpacity
                      key={opt.value}
                      style={[styles.weightChip, isActive && styles.weightChipActive]}
                      onPress={() => {
                        setSelectedWeight(opt.value);
                        if (qty > 0) updateWeight(activeProduct!.id, opt.value);
                      }}
                    >
                      <Text style={[styles.weightChipText, isActive && styles.weightChipTextActive]}>{opt.label}</Text>
                      {!isPriceOnRequest && (
                        <Text style={[styles.weightChipPrice, isActive && styles.weightChipPriceActive]}>{'\u20B9'}{optPrice}</Text>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* Cut & Ready Selector */}
          {isCuttable && (
            <View style={styles.cutSection}>
              <Text style={styles.cutLabel}>{'\uD83D\uDD2A'} Cut & Ready</Text>
              <Text style={styles.cutSubLabel}>Optional - get it pre-cut, ready to cook</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cutRow}>
                <TouchableOpacity
                  style={[styles.cutChip, !selectedCutType && styles.cutChipActive]}
                  onPress={() => setSelectedCutType(undefined)}
                >
                  <Text style={[styles.cutChipText, !selectedCutType && styles.cutChipTextActive]}>No Cut</Text>
                </TouchableOpacity>
                {CUT_TYPE_OPTIONS.map(opt => {
                  const isActive = selectedCutType === opt.id;
                  return (
                    <TouchableOpacity
                      key={opt.id}
                      style={[styles.cutChip, isActive && styles.cutChipActive]}
                      onPress={() => setSelectedCutType(opt.id)}
                    >
                      <Text style={[styles.cutChipText, isActive && styles.cutChipTextActive]}>
                        {opt.emoji} {opt.label}
                      </Text>
                      <Text style={[styles.cutChipPrice, isActive && styles.cutChipPriceActive]}>
                        +{'\u20B9'}{opt.fee}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* Quantity Control */}
          <View style={styles.qtySection}>
            <Text style={styles.qtyLabel}>Quantity</Text>
            <View style={styles.qtyRow}>
              <TouchableOpacity
                style={[styles.qtyBtn, qty === 0 && styles.qtyBtnDisabled]}
                onPress={() => qty > 0 && updateQuantity(activeProduct!.id, qty - 1)}
              >
                <Icon name="minus" size={20} color={qty === 0 ? COLORS.text.muted : COLORS.primary} />
              </TouchableOpacity>
              <Text style={styles.qtyText}>{qty}</Text>
              <TouchableOpacity style={styles.qtyBtn} onPress={() => addToCart(activeProduct as any, 1, divisible ? selectedWeight : undefined, (activeProduct as any)?.brand, selectedCutType)}>
                <Icon name="plus" size={20} color={COLORS.primary} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <View style={styles.relatedSection}>
            <Text style={styles.relatedTitle}>You might also like</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.relatedListContent}
            >
              {relatedProducts.map(p => (
                <TouchableOpacity
                  key={p.id}
                  style={styles.relatedCard}
                  onPress={() => router.push({ pathname: '/product-detail', params: { id: p.id } })}
                >
                  <Image source={{ uri: p.image }} style={styles.relatedImage} />
                  <Text style={styles.relatedName} numberOfLines={1}>{p.name}</Text>
                  <Text style={styles.relatedPrice}>
                    {(p.priceOnRequest || p.price == null) ? 'Ask Price' : `${'\u20B9'}${p.price}`}
                  </Text>
                  <TouchableOpacity
                    style={styles.relatedAddBtn}
                    onPress={() => addToCart(p as any)}
                  >
                    <Text style={styles.relatedAddText}>ADD</Text>
                  </TouchableOpacity>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        <View style={{ height: 180 }} />
      </ScrollView>

      {/* Sticky Bottom Bar */}
      <View style={[styles.stickyBar, { paddingBottom: SPACING.md + insets.bottom }]}>
        <View>
          <Text style={styles.stickyPrice}>
            {isPriceOnRequest ? 'Price on request' : `${'\u20B9'}${displayPrice}`}
          </Text>
          {hasBrands && (activeProduct as any)?.brand && (
            <Text style={styles.stickyWeightLabel}>{(activeProduct as any).brand}</Text>
          )}
          {divisible && (
            <Text style={styles.stickyWeightLabel}>{formatQuantityLabel(selectedWeight, unitInfo)}</Text>
          )}
          {activeProduct?.discount && !isPriceOnRequest && (
            <Text style={styles.stickyMrp}>MRP {'\u20B9'}{Math.round(displayPrice * 1.2)}</Text>
          )}
        </View>
        {qty === 0 ? (
          <TouchableOpacity style={styles.addToCartBtn} onPress={() => addToCart(activeProduct as any, 1, divisible ? selectedWeight : undefined, (activeProduct as any)?.brand, selectedCutType)}>
            <Icon name="cart-plus" size={20} color="#FFF" />
            <Text style={styles.addToCartText}>{isPriceOnRequest ? 'Add for Quote' : 'Add to Cart'}</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.stickyQtyControl}>
            <TouchableOpacity onPress={() => updateQuantity(activeProduct!.id, qty - 1)} style={styles.stickyQtyBtn}>
              <Icon name="minus" size={18} color="#FFF" />
            </TouchableOpacity>
            <Text style={styles.stickyQtyText}>{qty} in cart</Text>
            <TouchableOpacity onPress={() => addToCart(activeProduct as any, 1, divisible ? selectedWeight : undefined, (activeProduct as any)?.brand, selectedCutType)} style={styles.stickyQtyBtn}>
              <Icon name="plus" size={18} color="#FFF" />
            </TouchableOpacity>
          </View>
        )}
      </View>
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
  imageContainer: { position: 'relative', backgroundColor: '#FFF', paddingTop: 0 },
  productImage: { width: '100%', height: 320 },
  discountBadge: {
    position: 'absolute', top: 60, left: 12,
    backgroundColor: '#536DFE', borderRadius: 4,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  discountText: { fontSize: 12, color: '#FFF', fontWeight: '700' },
  imageOverlay: {
    position: 'absolute', top: 44, left: 12, right: 12,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  overlayBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.9)', justifyContent: 'center', alignItems: 'center',
    ...SHADOW.sm,
  },
  overlayRight: { flexDirection: 'row', gap: 8 },

  infoSection: {
    backgroundColor: '#FFF', padding: SPACING.base, marginTop: 2,
  },
  productName: { fontSize: 22, fontWeight: '800', color: COLORS.text.primary, marginBottom: 4 },
  productUnit: { fontSize: 14, color: COLORS.text.muted, marginBottom: 12 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  price: { fontSize: 26, fontWeight: '800', color: COLORS.text.primary },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { fontSize: 14, fontWeight: '700', color: COLORS.text.primary },
  reviewText: { fontSize: 12, color: COLORS.text.muted },
  description: { fontSize: 14, color: COLORS.text.secondary, lineHeight: 22, marginBottom: 20 },

  brandSection: { marginBottom: 20 },
  brandLabel: { fontSize: 16, fontWeight: '700', color: COLORS.text.primary, marginBottom: 10 },
  brandRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  brandChip: {
    alignItems: 'center', paddingVertical: 10, paddingHorizontal: 16,
    borderRadius: RADIUS.md, borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: '#FFF',
  },
  brandChipActive: { borderColor: COLORS.primary, backgroundColor: '#EAF7EB' },
  brandChipOutOfStock: { borderColor: COLORS.border, backgroundColor: '#F5F5F5', opacity: 0.7 },
  brandChipText: { fontSize: 14, fontWeight: '700', color: COLORS.text.secondary },
  brandChipTextActive: { color: COLORS.primary },
  brandChipTextOutOfStock: { color: COLORS.text.muted },
  brandChipPrice: { fontSize: 12, color: COLORS.text.muted, marginTop: 2 },
  brandChipPriceActive: { color: COLORS.primary },

  weightSection: { marginBottom: 20 },
  weightLabel: { fontSize: 16, fontWeight: '700', color: COLORS.text.primary, marginBottom: 10 },
  weightRow: { flexDirection: 'row', gap: 8 },
  weightChip: {
    flex: 1, alignItems: 'center', paddingVertical: 10, paddingHorizontal: 8,
    borderRadius: RADIUS.md, borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: '#FFF',
  },
  weightChipActive: { borderColor: COLORS.primary, backgroundColor: '#EAF7EB' },
  weightChipText: { fontSize: 14, fontWeight: '700', color: COLORS.text.secondary },
  weightChipTextActive: { color: COLORS.primary },
  weightChipPrice: { fontSize: 12, color: COLORS.text.muted, marginTop: 2 },
  weightChipPriceActive: { color: COLORS.primary },

  cutSection: { marginBottom: 20 },
  cutLabel: { fontSize: 16, fontWeight: '700', color: COLORS.text.primary, marginBottom: 2 },
  cutSubLabel: { fontSize: 12, color: COLORS.text.muted, marginBottom: 10 },
  cutRow: { flexDirection: 'row', gap: 8 },
  cutChip: {
    alignItems: 'center', paddingVertical: 8, paddingHorizontal: 14,
    borderRadius: RADIUS.md, borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: '#FFF',
  },
  cutChipActive: { borderColor: '#FF7043', backgroundColor: '#FFF3E0' },
  cutChipText: { fontSize: 13, fontWeight: '700', color: COLORS.text.secondary },
  cutChipTextActive: { color: '#E65100' },
  cutChipPrice: { fontSize: 11, color: COLORS.text.muted, marginTop: 2 },
  cutChipPriceActive: { color: '#E65100' },

  stickyWeightLabel: { fontSize: 12, color: COLORS.text.muted, marginTop: 1 },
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

  relatedSection: { paddingVertical: SPACING.base, paddingLeft: SPACING.base },
  relatedTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text.primary, marginBottom: 12 },
  relatedListContent: {
    paddingRight: SPACING.base,
    paddingBottom: 4,
  },
  relatedCard: {
    width: 120, backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    padding: SPACING.sm, marginRight: SPACING.sm,
    justifyContent: 'flex-start',
    ...SHADOW.sm,
  },
  relatedImage: { width: '100%', height: 80, borderRadius: RADIUS.md, marginBottom: 6 },
  relatedName: { fontSize: 12, fontWeight: '600', color: COLORS.text.primary },
  relatedPrice: { fontSize: 13, fontWeight: '700', color: COLORS.text.primary, marginTop: 2 },
  relatedAddBtn: { marginTop: 6, borderWidth: 1.5, borderColor: COLORS.primary, borderRadius: RADIUS.sm, paddingHorizontal: 12, paddingVertical: 3, alignSelf: 'center' },
  relatedAddText: { fontSize: 11, fontWeight: '800', color: COLORS.primary },

  // Sticky Bottom Bar
  stickyBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#FFF', paddingHorizontal: SPACING.base, paddingVertical: SPACING.md,
    ...SHADOW.md,
  },
  stickyPrice: { fontSize: 22, fontWeight: '800', color: COLORS.text.primary },
  stickyMrp: { fontSize: 12, color: COLORS.text.muted, textDecorationLine: 'line-through' },
  addToCartBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: COLORS.primary, borderRadius: RADIUS.full,
    paddingVertical: 14, paddingHorizontal: 24,
  },
  addToCartText: { color: '#FFF', fontWeight: '700', fontSize: 16 },
  stickyQtyControl: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.primary, borderRadius: RADIUS.full,
    paddingHorizontal: 4, paddingVertical: 4,
  },
  stickyQtyBtn: { padding: 8 },
  stickyQtyText: { fontSize: 14, fontWeight: '700', color: '#FFF', paddingHorizontal: 12 },
});
