// app/(tabs)/index.tsx - Customer Home Screen (Blinkit-inspired)
import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  FlatList, Image, SafeAreaView, StatusBar, Dimensions,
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

const SCREEN_WIDTH = Dimensions.get('window').width;
const CAT_ITEM_SIZE = (SCREEN_WIDTH - SPACING.base * 2 - 12 * 3) / 4;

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
      <View style={styles.productImageWrap}>
        <Image source={{ uri: product.image }} style={styles.productThumb} resizeMode="cover" />
        {product.discount && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>{product.discount}</Text>
          </View>
        )}
        {/* ADD button overlay on image */}
        {qty === 0 ? (
          <TouchableOpacity style={styles.addBtn} onPress={() => addToCart(product)}>
            <Text style={styles.addBtnText}>ADD</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.qtyControl}>
            <TouchableOpacity onPress={() => updateQuantity(product.id, qty - 1)} style={styles.qtyBtn}>
              <Icon name="minus" size={14} color="#FFF" />
            </TouchableOpacity>
            <Text style={styles.qtyText}>{qty}</Text>
            <TouchableOpacity onPress={() => addToCart(product)} style={styles.qtyBtn}>
              <Icon name="plus" size={14} color="#FFF" />
            </TouchableOpacity>
          </View>
        )}
      </View>
      <View style={styles.deliveryRow}>
        <Icon name="clock-outline" size={10} color={COLORS.text.muted} />
        <Text style={styles.deliveryTime}>10 MINS</Text>
      </View>
      <Text style={styles.productName} numberOfLines={2}>{product.name}</Text>
      <Text style={styles.productUnit}>{product.unit}</Text>
      <Text style={styles.productPrice}>{'\u20B9'}{product.price}</Text>
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.header} />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Yellow Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.brandLabel}>FreshMart in</Text>
              <Text style={styles.deliveryTitle}>10 minutes</Text>
              <TouchableOpacity style={styles.locationRow} onPress={() => router.push('/store-select')}>
                <Text style={styles.locationText}>HOME - {user?.address || 'Coimbatore, TN'}</Text>
                <Icon name="chevron-down" size={14} color={COLORS.headerText} />
              </TouchableOpacity>
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity onPress={() => router.push('/notifications')} style={styles.headerBtn}>
                <Icon name="bell-outline" size={22} color={COLORS.headerText} />
                <View style={styles.notifDot} />
              </TouchableOpacity>
              <TouchableOpacity onPress={logout} style={styles.headerBtn}>
                <Icon name="account-circle-outline" size={24} color={COLORS.headerText} />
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
            <Text style={styles.searchPlaceholder}>Search "milk, bread, eggs"</Text>
            <Icon name="microphone" size={20} color={COLORS.text.muted} />
          </TouchableOpacity>
        </View>

        {/* Promo Banner */}
        <View style={styles.promoBanner}>
          <View style={styles.promoContent}>
            <Text style={styles.promoTag}>FRESH DEALS</Text>
            <Text style={styles.promoTitle}>Save 15-25% vs other apps</Text>
            <Text style={styles.promoSub}>Your local store, direct to door</Text>
          </View>
          <View style={styles.promoRight}>
            <Text style={{ fontSize: 48 }}>{'\ud83d\udcb0'}</Text>
          </View>
        </View>

        {/* Categories Grid (4-column like Blinkit) */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Grocery & Kitchen</Text>
            <TouchableOpacity onPress={() => router.push({ pathname: '/see-all', params: { title: 'All Categories', type: 'categories' } })}>
              <Text style={styles.seeAll}>see all</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.catGrid}>
            {categoriesData.slice(0, 8).map(item => (
              <TouchableOpacity
                key={item.id}
                style={styles.catCard}
                onPress={() => router.push({ pathname: '/category', params: { id: item.id, name: item.name } })}
              >
                <View style={[styles.catImageWrap, { backgroundColor: item.color }]}>
                  <Image source={{ uri: item.image }} style={styles.catImage} />
                </View>
                <Text style={styles.catName} numberOfLines={2}>{item.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Nearby Stores */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Nearby Stores</Text>
            <TouchableOpacity onPress={() => router.push({ pathname: '/see-all', params: { title: 'Nearby Stores', type: 'stores' } })}>
              <Text style={styles.seeAll}>see all</Text>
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

        {/* Bestsellers */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Bestsellers</Text>
            <TouchableOpacity onPress={() => router.push({ pathname: '/see-all', params: { title: 'Bestsellers', type: 'products' } })}>
              <Text style={styles.seeAll}>see all</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={productsData.slice(0, 10)}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={i => i.id}
            contentContainerStyle={{ paddingLeft: SPACING.base, gap: 10 }}
            renderItem={({ item }) => <ProductCard product={item} />}
          />
        </View>

        {/* Fresh Picks */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Fresh Picks for You</Text>
          </View>
          <FlatList
            data={productsData.slice(8)}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={i => i.id}
            contentContainerStyle={{ paddingLeft: SPACING.base, gap: 10 }}
            renderItem={({ item }) => <ProductCard product={item} />}
          />
        </View>

        {/* Subscription Feature */}
        <TouchableOpacity style={styles.subscriptionBanner} onPress={() => router.push('/subscription')} activeOpacity={0.9}>
          <LinearGradient colors={COLORS.gradient.primary} style={styles.subGrad}>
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
  header: {
    backgroundColor: COLORS.header,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.base,
    paddingHorizontal: SPACING.base,
  },
  headerTop: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'flex-start', marginBottom: 12,
  },
  brandLabel: { fontSize: 13, fontWeight: '600', color: COLORS.headerText },
  deliveryTitle: { fontSize: 24, fontWeight: '800', color: COLORS.headerText },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  locationText: { fontSize: 12, color: COLORS.headerText, fontWeight: '500' },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  headerBtn: { padding: 8, position: 'relative' },
  notifDot: {
    position: 'absolute', top: 8, right: 8,
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: '#E52020',
  },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#FFF', borderRadius: RADIUS.md,
    paddingHorizontal: 14, paddingVertical: 11,
    borderWidth: 1, borderColor: COLORS.border,
  },
  searchPlaceholder: { color: COLORS.text.muted, fontSize: 14, flex: 1 },

  promoBanner: {
    marginHorizontal: SPACING.base, marginTop: SPACING.base,
    borderRadius: RADIUS.lg, padding: SPACING.base,
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFF5E0', borderWidth: 1, borderColor: '#FFE0A0',
  },
  promoContent: { flex: 1 },
  promoTag: { fontSize: 10, fontWeight: '800', color: COLORS.primary, letterSpacing: 1, marginBottom: 4 },
  promoTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text.primary, marginBottom: 2 },
  promoSub: { fontSize: 12, color: COLORS.text.secondary },
  promoRight: { marginLeft: 10 },

  section: { marginTop: SPACING.xl },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingHorizontal: SPACING.base, marginBottom: 12,
  },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text.primary },
  seeAll: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },

  catGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: SPACING.base, gap: 12,
  },
  catCard: {
    width: CAT_ITEM_SIZE, alignItems: 'center',
  },
  catImageWrap: {
    width: CAT_ITEM_SIZE - 8, height: CAT_ITEM_SIZE - 8,
    borderRadius: RADIUS.lg, alignItems: 'center', justifyContent: 'center',
    marginBottom: 6,
  },
  catImage: { width: 40, height: 40, borderRadius: 20 },
  catName: { fontSize: 10, fontWeight: '600', color: COLORS.text.secondary, textAlign: 'center' },

  storeCard: {
    width: 160, backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    padding: SPACING.md,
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
    width: 150, backgroundColor: '#FFF', borderRadius: RADIUS.md,
    borderWidth: 1, borderColor: COLORS.border,
    overflow: 'hidden',
  },
  productImageWrap: { position: 'relative' },
  productThumb: { width: '100%', height: 120, backgroundColor: '#F7F7F7' },
  discountBadge: {
    position: 'absolute', top: 6, left: 6,
    backgroundColor: '#536DFE', borderRadius: 4,
    paddingHorizontal: 5, paddingVertical: 2,
  },
  discountText: { fontSize: 9, color: '#FFF', fontWeight: '700' },
  addBtn: {
    position: 'absolute', bottom: -14, right: 8,
    borderWidth: 1.5, borderColor: COLORS.primary,
    borderRadius: RADIUS.sm, backgroundColor: '#FFF',
    paddingHorizontal: 14, paddingVertical: 4,
    ...SHADOW.sm,
  },
  addBtnText: { fontSize: 12, fontWeight: '800', color: COLORS.primary },
  qtyControl: {
    position: 'absolute', bottom: -14, right: 8,
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.primary, borderRadius: RADIUS.sm,
    paddingHorizontal: 4, paddingVertical: 2,
    ...SHADOW.sm,
  },
  qtyBtn: { padding: 4 },
  qtyText: { fontSize: 13, fontWeight: '700', color: '#FFF', minWidth: 18, textAlign: 'center' },
  deliveryRow: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 10, marginTop: 18 },
  deliveryTime: { fontSize: 9, fontWeight: '700', color: COLORS.text.muted },
  productName: { fontSize: 12, fontWeight: '600', color: COLORS.text.primary, paddingHorizontal: 10, marginTop: 2, lineHeight: 16 },
  productUnit: { fontSize: 11, color: COLORS.text.muted, paddingHorizontal: 10, marginTop: 1 },
  productPrice: { fontSize: 14, fontWeight: '800', color: COLORS.text.primary, paddingHorizontal: 10, paddingBottom: 10, marginTop: 2 },

  subscriptionBanner: { marginHorizontal: SPACING.base, marginTop: SPACING.xl, borderRadius: RADIUS.lg, overflow: 'hidden' },
  subGrad: { flexDirection: 'row', alignItems: 'center', padding: SPACING.base },
  subIcon: { fontSize: 32 },
  subTitle: { fontSize: 16, fontWeight: '800', color: '#FFF', marginBottom: 3 },
  subDesc: { fontSize: 12, color: 'rgba(255,255,255,0.85)' },
});
