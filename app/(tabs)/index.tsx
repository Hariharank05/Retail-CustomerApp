// app/(tabs)/index.tsx - Customer Home Screen
import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  FlatList, Image, SafeAreaView, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOW } from '@/src/utils/theme';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';

import categoriesData from '@/data/categories.json';
import productsData from '@/data/products.json';
import storesData from '@/data/stores.json';

function ProductCard({ product }: { product: any }) {
  const router = useRouter();
  const { addToCart, cartItems, updateQuantity } = useCart();
  const cartItem = cartItems.find(i => i.id === product.id);
  const qty = cartItem?.quantity || 0;

  return (
    <TouchableOpacity
      style={styles.productCard}
      activeOpacity={0.8}
      onPress={() => router.push({ pathname: '/product-detail', params: { id: product.id } })}
    >
      <View style={styles.productEmoji}>
        <Image source={{ uri: product.image }} style={styles.productThumb} resizeMode="cover" />
        {product.discount && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>{product.discount}</Text>
          </View>
        )}
      </View>
      <Text style={styles.productName} numberOfLines={1}>{product.name}</Text>
      <Text style={styles.productUnit}>{product.unit}</Text>
      <View style={styles.productBottom}>
        <Text style={styles.productPrice}>{'\u20B9'}{product.price}</Text>
        {qty === 0 ? (
          <TouchableOpacity style={styles.addBtn} onPress={() => addToCart(product)}>
            <Icon name="plus" size={16} color="#FFF" />
          </TouchableOpacity>
        ) : (
          <View style={styles.qtyControl}>
            <TouchableOpacity onPress={() => updateQuantity(product.id, qty - 1)} style={styles.qtyBtn}>
              <Icon name="minus" size={12} color={COLORS.primary} />
            </TouchableOpacity>
            <Text style={styles.qtyText}>{qty}</Text>
            <TouchableOpacity onPress={() => addToCart(product)} style={styles.qtyBtn}>
              <Icon name="plus" size={12} color={COLORS.primary} />
            </TouchableOpacity>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient colors={['#1B5E20', '#2E7D32']} style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.greeting}>Hello, {user?.name?.split(' ')[0] || 'Friend'} {'\ud83d\udc4b'}</Text>
              <TouchableOpacity style={styles.locationRow} onPress={() => router.push('/store-select')}>
                <Icon name="map-marker" size={14} color="rgba(255,255,255,0.9)" />
                <Text style={styles.locationText}>Coimbatore, Tamil Nadu</Text>
                <Icon name="chevron-down" size={14} color="rgba(255,255,255,0.9)" />
              </TouchableOpacity>
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity onPress={() => router.push('/notifications')} style={styles.notifBtn}>
                <Icon name="bell-outline" size={22} color="#FFF" />
                <View style={styles.notifDot} />
              </TouchableOpacity>
              <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
                <Icon name="logout" size={20} color="rgba(255,255,255,0.9)" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Search Bar */}
          <TouchableOpacity
            style={styles.searchBar}
            onPress={() => router.push('/search')}
            activeOpacity={0.9}
          >
            <Icon name="magnify" size={20} color={COLORS.text.muted} />
            <Text style={styles.searchPlaceholder}>Search or voice search... {'\ud83c\udf99\ufe0f'}</Text>
          </TouchableOpacity>
        </LinearGradient>

        {/* Promo Banner */}
        <LinearGradient colors={['#FF6F00', '#FFB300']} style={styles.promoBanner}>
          <View style={{ flex: 1 }}>
            <Text style={styles.promoTag}>ZERO COMMISSION</Text>
            <Text style={styles.promoTitle}>Save 15-25% vs other apps</Text>
            <Text style={styles.promoSub}>Your local store, direct to door</Text>
          </View>
          <Text style={{ fontSize: 48 }}>{'\ud83d\udcb0'}</Text>
        </LinearGradient>

        {/* Categories */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Browse Categories</Text>
            <TouchableOpacity onPress={() => router.push({ pathname: '/see-all', params: { title: 'All Categories', type: 'categories' } })}>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={categoriesData}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={i => i.id}
            contentContainerStyle={{ paddingLeft: SPACING.base, gap: 10 }}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.catCard, { backgroundColor: item.color }]}
                onPress={() => router.push({ pathname: '/category', params: { id: item.id, name: item.name } })}
              >
                <Image source={{ uri: item.image }} style={styles.catImage} />
                <Text style={styles.catName}>{item.name}</Text>
              </TouchableOpacity>
            )}
          />
        </View>

        {/* Nearby Stores */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Nearby Stores</Text>
            <TouchableOpacity onPress={() => router.push({ pathname: '/see-all', params: { title: 'Nearby Stores', type: 'stores' } })}>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={storesData}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={i => i.id}
            contentContainerStyle={{ paddingLeft: SPACING.base, gap: 12 }}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.storeCard} activeOpacity={0.8}>
                <Image source={{ uri: item.image }} style={styles.storeThumb} resizeMode="cover" />
                <Text style={styles.storeName}>{item.name}</Text>
                <Text style={styles.storeLocation}>{item.location}</Text>
                <View style={styles.storeMeta}>
                  <Icon name="star" size={12} color="#FFB300" />
                  <Text style={styles.storeRating}>{item.rating}</Text>
                  <View style={styles.dot} />
                  <Text style={styles.storeTime}>{item.deliveryTime}</Text>
                </View>
              </TouchableOpacity>
            )}
          />
        </View>

        {/* Featured Products */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today's Fresh Picks</Text>
            <TouchableOpacity onPress={() => router.push({ pathname: '/see-all', params: { title: "Today's Fresh Picks", type: 'featured' } })}>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={productsData}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={i => i.id}
            contentContainerStyle={{ paddingLeft: SPACING.base, gap: 12 }}
            renderItem={({ item }) => <ProductCard product={item} />}
          />
        </View>

        {/* Subscription Feature */}
        <TouchableOpacity style={styles.subscriptionBanner} onPress={() => router.push('/subscription')} activeOpacity={0.9}>
          <LinearGradient colors={['#00796B', '#00ACC1']} style={styles.subGrad}>
            <Text style={styles.subIcon}>{'\ud83d\udcc5'}</Text>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={styles.subTitle}>Daily Subscriptions</Text>
              <Text style={styles.subDesc}>Auto-order milk, bread & essentials every morning</Text>
            </View>
            <Icon name="chevron-right" size={20} color="#FFF" />
          </LinearGradient>
        </TouchableOpacity>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingTop: SPACING.lg + (StatusBar.currentHeight || 0), paddingBottom: SPACING.xl, paddingHorizontal: SPACING.base },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  greeting: { fontSize: 20, fontWeight: '800', color: '#FFF', marginBottom: 4 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  locationText: { fontSize: 13, color: 'rgba(255,255,255,0.9)', fontWeight: '500' },
  headerActions: { flexDirection: 'row', alignItems: 'center' },
  notifBtn: { padding: 8, position: 'relative' },
  logoutBtn: { padding: 8 },
  notifDot: {
    position: 'absolute', top: 8, right: 8,
    width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.accent,
    borderWidth: 1.5, borderColor: COLORS.primary,
  },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#FFF', borderRadius: RADIUS.full,
    paddingHorizontal: 16, paddingVertical: 12,
  },
  searchPlaceholder: { color: COLORS.text.muted, fontSize: 14, flex: 1 },
  promoBanner: {
    marginHorizontal: SPACING.base, marginTop: SPACING.base,
    borderRadius: RADIUS.lg, padding: SPACING.base,
    flexDirection: 'row', alignItems: 'center',
  },
  promoTag: { fontSize: 11, fontWeight: '800', color: 'rgba(255,255,255,0.8)', letterSpacing: 1, marginBottom: 4 },
  promoTitle: { fontSize: 18, fontWeight: '800', color: '#FFF', marginBottom: 2 },
  promoSub: { fontSize: 12, color: 'rgba(255,255,255,0.85)' },
  section: { marginTop: SPACING.xl },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingHorizontal: SPACING.base, marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text.primary },
  seeAll: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
  catCard: {
    width: 88, paddingVertical: 14, borderRadius: RADIUS.lg,
    alignItems: 'center', justifyContent: 'center',
  },
  catImage: { width: 28, height: 28, borderRadius: 14, marginBottom: 6 },
  catName: { fontSize: 11, fontWeight: '700', color: COLORS.text.secondary, textAlign: 'center' },
  storeCard: {
    width: 160, backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    padding: SPACING.md, ...SHADOW.sm,
    borderWidth: 1, borderColor: COLORS.border,
  },
  storeThumb: { width: '100%', height: 88, borderRadius: RADIUS.md, marginBottom: 8 },
  storeName: { fontSize: 14, fontWeight: '700', color: COLORS.text.primary, marginBottom: 2 },
  storeLocation: { fontSize: 12, color: COLORS.text.muted, marginBottom: 6 },
  storeMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  storeRating: { fontSize: 12, fontWeight: '600', color: COLORS.text.secondary },
  dot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: COLORS.text.muted },
  storeTime: { fontSize: 11, color: COLORS.text.muted },
  productCard: {
    width: 140, backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    padding: SPACING.md, ...SHADOW.sm,
    borderWidth: 1, borderColor: COLORS.border,
  },
  productEmoji: { position: 'relative', marginBottom: 8 },
  productThumb: { width: '100%', height: 78, borderRadius: RADIUS.md },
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
    flexDirection: 'row', alignItems: 'center', gap: 8,
    borderWidth: 1.5, borderColor: COLORS.primary, borderRadius: RADIUS.full,
    paddingHorizontal: 6, paddingVertical: 3,
  },
  qtyBtn: { padding: 2 },
  qtyText: { fontSize: 13, fontWeight: '700', color: COLORS.primary, minWidth: 16, textAlign: 'center' },
  subscriptionBanner: { marginHorizontal: SPACING.base, marginTop: SPACING.xl, borderRadius: RADIUS.lg, overflow: 'hidden' },
  subGrad: { flexDirection: 'row', alignItems: 'center', padding: SPACING.base },
  subIcon: { fontSize: 32 },
  subTitle: { fontSize: 16, fontWeight: '800', color: '#FFF', marginBottom: 3 },
  subDesc: { fontSize: 12, color: 'rgba(255,255,255,0.85)' },
});
