// app/dish-packs.tsx - Dish Packs Listing Screen
import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Image, StatusBar,
} from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOW } from '@/src/utils/theme';
import { DISH_PACKS } from '@/data/dishPacks';
import productsData from '@/data/products.json';
import { SafeAreaView } from 'react-native-safe-area-context';

type FilterType = 'all' | 'veg' | 'fruit';

const FRUIT_PACK_IDS = ['pack_fruit_salad', 'pack_fruit_juice'];

export default function DishPacksScreen() {
  const router = useRouter();
  const [filter, setFilter] = useState<FilterType>('all');

  const packs = useMemo(() => {
    if (filter === 'all') return DISH_PACKS;
    if (filter === 'fruit') return DISH_PACKS.filter(p => FRUIT_PACK_IDS.includes(p.id));
    return DISH_PACKS.filter(p => !FRUIT_PACK_IDS.includes(p.id));
  }, [filter]);

  const getPackImages = (pack: typeof DISH_PACKS[0]) => {
    return pack.items.slice(0, 4).map(item => {
      const product = productsData.find(p => p.id === item.productId);
      return product?.image ?? '';
    }).filter(Boolean);
  };

  const renderPack = ({ item }: { item: typeof DISH_PACKS[0] }) => {
    const images = getPackImages(item);
    return (
      <TouchableOpacity
        style={[styles.packCard, { backgroundColor: item.color }]}
        activeOpacity={0.85}
        onPress={() => router.push({ pathname: '/dish-pack-detail', params: { id: item.id } })}
      >
        <View style={styles.packHeader}>
          <Text style={styles.packEmoji}>{item.emoji}</Text>
          <View style={{ flex: 1 }}>
            <View style={styles.packNameRow}>
              <Text style={styles.packName}>{item.name}</Text>
              {item.tag && (
                <View style={styles.tagBadge}>
                  <Text style={styles.tagText}>{item.tag}</Text>
                </View>
              )}
            </View>
            <Text style={styles.packDesc}>{item.description}</Text>
          </View>
        </View>

        {/* Product image thumbnails */}
        <View style={styles.thumbRow}>
          {images.map((img, i) => (
            <View key={i} style={styles.thumbWrap}>
              <Image source={{ uri: img }} style={styles.thumbImg} resizeMode="cover" />
            </View>
          ))}
          {item.items.length > 4 && (
            <View style={styles.thumbMore}>
              <Text style={styles.thumbMoreText}>+{item.items.length - 4}</Text>
            </View>
          )}
        </View>

        <View style={styles.packFooter}>
          <View>
            <Text style={styles.packPrice}>{'\u20B9'}{item.price}</Text>
            <Text style={styles.packServes}>{item.items.length} items | 250g - 1kg packs</Text>
          </View>
          <View style={styles.viewBtn}>
            <Text style={styles.viewBtnText}>View Pack</Text>
            <Icon name="chevron-right" size={16} color={COLORS.primary} />
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

      {/* Header */}
      <LinearGradient colors={['#C8E6C9', '#E8F5E9']} style={styles.header}>
        <SafeAreaView edges={['top']} style={{ backgroundColor: 'transparent' }}>
          <View style={styles.headerRow}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{'\uD83C\uDF71'} Dish Packs</Text>
            <View style={{ width: 40 }} />
          </View>
        </SafeAreaView>
      </LinearGradient>

      {/* Hero */}
      <View style={styles.heroBanner}>
        <LinearGradient colors={COLORS.gradient.primary} style={styles.heroGrad}>
          <Text style={styles.heroTitle}>Cook Smarter, Order Faster!</Text>
          <Text style={styles.heroDesc}>
            Pick a dish, get all the vegetables & fruits you need in one pack. Customize quantities and add extras!
          </Text>
        </LinearGradient>
      </View>

      {/* Filter Chips */}
      <View style={styles.filterRow}>
        {([
          { key: 'all' as FilterType, label: 'All Packs' },
          { key: 'veg' as FilterType, label: 'Veg Dishes' },
          { key: 'fruit' as FilterType, label: 'Fruit Packs' },
        ]).map(f => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterChip, filter === f.key && styles.filterChipActive]}
            onPress={() => setFilter(f.key)}
          >
            <Text style={[styles.filterChipText, filter === f.key && styles.filterChipTextActive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Pack List */}
      <FlatList
        data={packs}
        keyExtractor={i => i.id}
        renderItem={renderPack}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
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
  heroTitle: { fontSize: 17, fontWeight: '800', color: '#FFF', marginBottom: 4 },
  heroDesc: { fontSize: 12, color: 'rgba(255,255,255,0.9)', lineHeight: 17 },

  filterRow: {
    flexDirection: 'row', paddingHorizontal: SPACING.base,
    marginTop: SPACING.md, marginBottom: SPACING.sm, gap: 8,
  },
  filterChip: {
    paddingVertical: 8, paddingHorizontal: 16,
    borderRadius: RADIUS.full, borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: '#FFF',
  },
  filterChipActive: { borderColor: COLORS.primary, backgroundColor: '#EAF7EB' },
  filterChipText: { fontSize: 13, fontWeight: '700', color: COLORS.text.secondary },
  filterChipTextActive: { color: COLORS.primary },

  list: { paddingHorizontal: SPACING.base, paddingBottom: 40 },

  packCard: {
    borderRadius: RADIUS.xl, padding: SPACING.base, marginBottom: SPACING.md,
    ...SHADOW.sm,
  },
  packHeader: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  packEmoji: { fontSize: 36 },
  packNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 },
  packName: { fontSize: 17, fontWeight: '800', color: COLORS.text.primary },
  tagBadge: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.sm,
    paddingHorizontal: 8, paddingVertical: 2,
  },
  tagText: { fontSize: 10, fontWeight: '700', color: '#FFF' },
  packDesc: { fontSize: 12, color: COLORS.text.secondary, lineHeight: 17 },

  thumbRow: { flexDirection: 'row', gap: 6, marginBottom: 12 },
  thumbWrap: {
    width: 48, height: 48, borderRadius: RADIUS.md, overflow: 'hidden',
    borderWidth: 2, borderColor: '#FFF',
  },
  thumbImg: { width: '100%', height: '100%' },
  thumbMore: {
    width: 48, height: 48, borderRadius: RADIUS.md,
    backgroundColor: 'rgba(0,0,0,0.06)', justifyContent: 'center', alignItems: 'center',
  },
  thumbMoreText: { fontSize: 13, fontWeight: '700', color: COLORS.text.secondary },

  packFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  packPrice: { fontSize: 18, fontWeight: '800', color: COLORS.text.primary },
  packServes: { fontSize: 11, color: COLORS.text.muted, marginTop: 1 },
  viewBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    borderWidth: 1.5, borderColor: COLORS.primary, borderRadius: RADIUS.full,
    paddingVertical: 8, paddingHorizontal: 16,
  },
  viewBtnText: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
});
