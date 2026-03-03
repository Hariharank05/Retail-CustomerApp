// app/(tabs)/index.tsx - Customer Home Screen (Blinkit-inspired)
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { COLORS, RADIUS, SHADOW, SPACING } from '@/src/utils/theme';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  FlatList,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import categoriesData from '@/data/categories.json';
import productsData from '@/data/products.json';
import AnimatedSearchPlaceholder from '@/src/components/AnimatedSearchPlaceholder';
import CategorySpotlightGrid, { type SpotlightItem } from '@/src/components/CategorySpotlightGrid';
import CategoryTabs from '@/src/components/CategoryTabs';
import FeaturedCollections, { type FeaturedCollection } from '@/src/components/FeaturedCollections';
import OfferBanners from '@/src/components/OfferBanners';
import OfferStrip, { type OfferCard } from '@/src/components/OfferStrip';

// --- Category Grid Data (first 8 categories) ---
const SPOTLIGHT_ITEMS: SpotlightItem[] = categoriesData.slice(0, 8).map(cat => ({
  id: `sg${cat.id}`,
  categoryId: cat.id,
  label: cat.name,
  image: cat.image,
  backgroundColor: cat.color,
  itemCount: `${cat.productCount}+ items`,
}));

// --- Offer Cards Data ---
const OFFER_CARDS: OfferCard[] = [
  { id: 'oc1', emoji: '%', title: 'Enjoy FLAT \u20B950 OFF', subtitle: 'On your first order above \u20B9199', gradientColors: ['#FFFDE7', '#FFF9C4'] },
  { id: 'oc2', emoji: '\ud83d\ude9a', title: 'FREE Delivery', subtitle: 'On all orders above \u20B9500', gradientColors: ['#E8F5E9', '#C8E6C9'] },
  { id: 'oc3', emoji: '\ud83c\udf81', title: 'Buy 2 Get 1 Free', subtitle: 'On select dairy products', gradientColors: ['#E3F2FD', '#BBDEFB'] },
  { id: 'oc4', emoji: '\ud83d\udcb0', title: 'Cashback \u20B9100', subtitle: 'On orders above \u20B9599', gradientColors: ['#F3E5F5', '#E1BEE7'] },
];

// --- Featured Collections Data ---
const FEATURED_COLLECTIONS: FeaturedCollection[] = [
  { id: 'fc1', label: 'Breakfast Essentials', categoryId: '3', productImages: ['https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=200&q=80', 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=200&q=80', 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&w=200&q=80', 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=200&q=80'], backgroundColor: '#E3F2FD' },
  { id: 'fc2', label: 'Healthy Snacking', categoryId: '15', productImages: ['https://images.unsplash.com/photo-1608797178974-15b35a64ede9?auto=format&fit=crop&w=200&q=80', 'https://images.unsplash.com/photo-1563292769-4e05b684851a?auto=format&fit=crop&w=200&q=80', 'https://images.unsplash.com/photo-1596451190630-186aff535bf2?auto=format&fit=crop&w=200&q=80', 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=200&q=80'], backgroundColor: '#FFF3E0' },
  { id: 'fc3', label: 'Cooking Essentials', categoryId: '8', productImages: ['https://images.unsplash.com/photo-1532336414038-cf19250c5757?auto=format&fit=crop&w=200&q=80', 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=200&q=80', 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=200&q=80', 'https://images.unsplash.com/photo-1599909533601-aa08c8e6d2d9?auto=format&fit=crop&w=200&q=80'], backgroundColor: '#FBE9E7' },
  { id: 'fc4', label: 'Instant Meals', categoryId: '14', productImages: ['https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?auto=format&fit=crop&w=200&q=80', 'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=200&q=80', 'https://images.unsplash.com/photo-1567337710282-00832b415979?auto=format&fit=crop&w=200&q=80', 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=200&q=80'], backgroundColor: '#E8F5E9' },
  { id: 'fc5', label: 'Sweet Cravings', categoryId: '16', productImages: ['https://images.unsplash.com/photo-1481391319762-47dff72954d9?auto=format&fit=crop&w=200&q=80', 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?auto=format&fit=crop&w=200&q=80', 'https://images.unsplash.com/photo-1666190050946-b6b4a9880c19?auto=format&fit=crop&w=200&q=80', 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=200&q=80'], backgroundColor: '#EFEBE9' },
  { id: 'fc6', label: 'Clean & Fresh Home', categoryId: '11', productImages: ['https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&w=200&q=80', 'https://images.unsplash.com/photo-1584813470613-5b1c1cad3d69?auto=format&fit=crop&w=200&q=80', 'https://images.unsplash.com/photo-1610557892470-55d9e80c0bce?auto=format&fit=crop&w=200&q=80', 'https://images.unsplash.com/photo-1584556812952-905ffd0c611a?auto=format&fit=crop&w=200&q=80'], backgroundColor: '#E0F2F1' },
];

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
  const { user } = useAuth();
  const [activeCategory, setActiveCategory] = useState('All');

  const handleCategorySelect = (name: string) => {
    setActiveCategory(name);
    if (name !== 'All') {
      const cat = categoriesData.find(c => c.name === name);
      if (cat) {
        router.push({ pathname: '/category', params: { id: cat.id, name: cat.name } });
      }
    }
  };

  const handleSpotlightPress = (categoryId: string, label: string) => {
    const cat = categoriesData.find(c => c.id === categoryId);
    router.push({ pathname: '/category', params: { id: categoryId, name: cat?.name || label } });
  };

  const handleCollectionPress = (collection: FeaturedCollection) => {
    const cat = categoriesData.find(c => c.id === collection.categoryId);
    router.push({ pathname: '/category', params: { id: collection.categoryId, name: cat?.name || collection.label } });
  };

  const bestsellers = productsData.filter(p => (p.rating ?? 0) >= 4.4).slice(0, 12);
  const freshPicks = productsData.filter(p => ['Vegetables', 'Fruits', 'Dairy'].includes(p.category)).slice(0, 10);

  return (
    <View style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* ===== HEADER ===== */}
        <LinearGradient colors={['#B8E0CF', '#D6EFE3'] as const} style={styles.header}>
          <SafeAreaView edges={['top']} style={{ backgroundColor: 'transparent' }}>
            <View style={styles.headerTop}>
              <View style={{ flex: 1 }}>
                <Text style={styles.brandLabel}>Soruban in</Text>
                <Text style={styles.deliveryTitle}>15 minutes</Text>
                <TouchableOpacity style={styles.locationRow} onPress={() => router.push('/store-select')}>
                  <Text style={styles.locationText}>{user?.address || 'Tamil Nadu, 641107, India'}</Text>
                  <Icon name="chevron-down" size={14} color={COLORS.headerText} />
                </TouchableOpacity>
              </View>
              <View style={styles.headerActions}>
                <TouchableOpacity onPress={() => router.push('/wallet')} style={styles.headerIconBtn}>
                  <View style={styles.walletIcon}>
                    <Icon name="wallet-outline" size={20} color={COLORS.headerText} />
                  </View>
                  <Text style={styles.walletText}>{'\u20B9'}0</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => router.push('/(tabs)/profile')} style={styles.headerIconBtn}>
                  <View style={styles.profileIcon}>
                    <Icon name="account" size={20} color="#FFF" />
                  </View>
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
              <AnimatedSearchPlaceholder />
              <Icon name="microphone" size={20} color={COLORS.text.muted} />
            </TouchableOpacity>
          </SafeAreaView>
        </LinearGradient>

        {/* ===== CATEGORY TABS ===== */}
        <CategoryTabs
          categories={categoriesData}
          activeCategory={activeCategory}
          onSelectCategory={handleCategorySelect}
        />

        {/* ===== HERO BANNER CAROUSEL ===== */}
        <OfferBanners />

        {/* ===== CATEGORY SPOTLIGHT GRID ===== */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Grocery & Kitchen</Text>
            <TouchableOpacity onPress={() => router.push({ pathname: '/see-all', params: { title: 'All Categories', type: 'categories' } })}>
              <Text style={styles.seeAll}>see all</Text>
            </TouchableOpacity>
          </View>
          <CategorySpotlightGrid
            items={SPOTLIGHT_ITEMS}
            onPressItem={handleSpotlightPress}
          />
        </View>

        {/* ===== OFFER STRIP ===== */}
        <View style={styles.section}>
          <OfferStrip offers={OFFER_CARDS} />
        </View>

        {/* ===== BESTSELLERS ===== */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Bestsellers</Text>
            <TouchableOpacity onPress={() => router.push({ pathname: '/see-all', params: { title: 'Bestsellers', type: 'products' } })}>
              <Text style={styles.seeAll}>see all</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={bestsellers}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={i => i.id}
            contentContainerStyle={{ paddingLeft: SPACING.base, gap: 10 }}
            renderItem={({ item }) => <ProductCard product={item} />}
          />
        </View>

        {/* ===== FEATURED COLLECTIONS ===== */}
        <View style={styles.section}>
          <FeaturedCollections
            title="DAILY ESSENTIALS"
            collections={FEATURED_COLLECTIONS}
            onPressCollection={handleCollectionPress}
          />
        </View>

        {/* ===== FRESH PICKS ===== */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Fresh Picks for You</Text>
          </View>
          <FlatList
            data={freshPicks}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={i => i.id}
            contentContainerStyle={{ paddingLeft: SPACING.base, gap: 10 }}
            renderItem={({ item }) => <ProductCard product={item} />}
          />
        </View>

        {/* ===== SUBSCRIPTION BANNER ===== */}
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

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { paddingBottom: 120 },

  // --- Header ---
  header: {
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
    paddingHorizontal: SPACING.base,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  brandLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.headerText,
  },
  deliveryTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.headerText,
    lineHeight: 30,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
  },
  locationText: {
    fontSize: 12,
    color: COLORS.headerText,
    fontWeight: '500',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  headerIconBtn: {
    alignItems: 'center',
    gap: 2,
  },
  walletIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  walletText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.headerText,
  },
  profileIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.text.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFF',
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    paddingVertical: 12,
    ...SHADOW.sm,
  },

  // --- Sections ---
  section: { marginTop: SPACING.xl },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.base,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text.primary,
  },
  seeAll: {
    fontSize: 13,
    color: COLORS.primary,
    fontWeight: '700',
  },

  // --- Product Card ---
  productCard: {
    width: 155,
    backgroundColor: '#FFF',
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    ...SHADOW.sm,
  },
  productImageWrap: { position: 'relative' },
  productThumb: { width: '100%', height: 125, backgroundColor: '#F9F9F9' },
  discountBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: '#536DFE',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  discountText: { fontSize: 9, color: '#FFF', fontWeight: '700' },
  addBtn: {
    position: 'absolute',
    bottom: -14,
    right: 8,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderRadius: RADIUS.sm,
    backgroundColor: '#FFF',
    paddingHorizontal: 16,
    paddingVertical: 5,
    ...SHADOW.sm,
  },
  addBtnText: { fontSize: 12, fontWeight: '800', color: COLORS.primary },
  qtyControl: {
    position: 'absolute',
    bottom: -14,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 4,
    paddingVertical: 2,
    ...SHADOW.sm,
  },
  qtyBtn: { padding: 4 },
  qtyText: { fontSize: 13, fontWeight: '700', color: '#FFF', minWidth: 18, textAlign: 'center' },
  deliveryRow: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 10, marginTop: 18 },
  deliveryTime: { fontSize: 9, fontWeight: '700', color: COLORS.text.muted },
  productName: { fontSize: 12, fontWeight: '600', color: COLORS.text.primary, paddingHorizontal: 10, marginTop: 3, lineHeight: 16 },
  productUnit: { fontSize: 11, color: COLORS.text.muted, paddingHorizontal: 10, marginTop: 1 },
  productPrice: { fontSize: 14, fontWeight: '800', color: COLORS.text.primary, paddingHorizontal: 10, paddingBottom: 12, marginTop: 3 },

  // --- Subscription Banner ---
  subscriptionBanner: { marginHorizontal: SPACING.base, marginTop: SPACING.xl, marginBottom: SPACING.base, borderRadius: RADIUS.lg, overflow: 'hidden' },
  subGrad: { flexDirection: 'row', alignItems: 'center', padding: SPACING.base },
  subIcon: { fontSize: 32 },
  subTitle: { fontSize: 16, fontWeight: '800', color: '#FFF', marginBottom: 3 },
  subDesc: { fontSize: 12, color: 'rgba(255,255,255,0.85)' },
});
