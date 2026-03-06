// src/components/OfferBanners.tsx
import { COLORS, RADIUS, SHADOW, SPACING } from '@/src/utils/theme';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated, Dimensions, FlatList, Image, StyleSheet, Text, View,
  type ViewToken,
} from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BANNER_GAP = 16;
const BANNER_WIDTH = SCREEN_WIDTH - SPACING.base * 2 - BANNER_GAP;
const SNAP_INTERVAL = BANNER_WIDTH + BANNER_GAP;
const AUTO_SCROLL_INTERVAL = 3500;

interface OfferBanner {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  emoji: string;
  image?: string;
  gradientColors: readonly [string, string];
  tagColor: string;
}

const OFFERS: OfferBanner[] = [
  {
    id: '1',
    tag: 'DAILY OFFERS',
    title: 'Flat 20% off on Fruits & Veggies',
    subtitle: 'Fresh from the farm, every morning',
    emoji: '\ud83e\udd66',
    image: 'https://media.istockphoto.com/id/984117582/photo/bell-pepper-carrot-in-the-vegetable-market-in-asia.webp?a=1&b=1&s=612x612&w=0&k=20&c=MiJsk_KtjPvj5BfLv5wHUVLm2quE-3gXbE8SNDPLme4=',
    gradientColors: ['#E8F5E9', '#C8E6C9'] as const,
    tagColor: COLORS.primary,
  },
  // {
  //   id: '2',
  //   tag: '\ud83c\udf86 FESTIVAL SPECIAL',
  //   title: 'Diwali Mega Combo Offers!',
  //   subtitle: 'Sweets, Dry Fruits & Puja Essentials',
  //   emoji: '\ud83e\udde8',
  //   gradientColors: ['#FFF3E0', '#FFE0B2'] as const,
  //   tagColor: '#E65100',
  // },
  {
    id: '3',
    tag: 'SPECIAL DISCOUNT',
    title: 'Buy 2 Get 1 Free on Dairy',
    subtitle: 'Milk, Curd, Paneer & more',
    emoji: '\ud83e\udd5b',
    image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=200&auto=format&fit=crop&q=80',
    gradientColors: ['#E3F2FD', '#BBDEFB'] as const,
    tagColor: '#1565C0',
  },
  {
    id: '4',
    tag: '\ud83c\udf1f WEEKEND DEAL',
    title: 'Flat \u20B9100 off on orders above \u20B9499',
    subtitle: 'Use code: WEEKEND100',
    emoji: '\ud83c\udf89',
    gradientColors: ['#F3E5F5', '#E1BEE7'] as const,
    tagColor: '#7B1FA2',
  },
];

export default function OfferBanners() {
  const flatListRef = useRef<FlatList>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setActiveIndex(prev => {
        const next = (prev + 1) % OFFERS.length;
        flatListRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, AUTO_SCROLL_INTERVAL);
  }, []);

  useEffect(() => {
    startTimer();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [startTimer]);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index != null) {
        setActiveIndex(viewableItems[0].index);
      }
    }
  ).current;

  const viewabilityConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  const onScrollBeginDrag = () => {
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const onScrollEndDrag = () => {
    startTimer();
  };

  const renderBanner = ({ item }: { item: OfferBanner }) => (
    <View style={styles.bannerSlide}>
      <LinearGradient
        colors={item.gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.banner}
      >
        <View style={styles.bannerContent}>
          <Text style={[styles.bannerTag, { color: item.tagColor }]}>
            {item.tag}
          </Text>
          <Text style={styles.bannerTitle}>{item.title}</Text>
          <Text style={styles.bannerSubtitle}>{item.subtitle}</Text>
        </View>
        <View style={styles.bannerEmojiWrap}>
          {item.image ? (
            <Image source={{ uri: item.image }} style={styles.bannerImage} />
          ) : (
            <Text style={styles.bannerEmoji}>{item.emoji}</Text>
          )}
        </View>
      </LinearGradient>
    </View>
  );

  return (
    <View style={styles.wrapper}>
      <Animated.FlatList
        ref={flatListRef}
        data={OFFERS}
        keyExtractor={item => item.id}
        renderItem={renderBanner}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={SNAP_INTERVAL}
        snapToAlignment="start"
        decelerationRate="fast"
        contentContainerStyle={styles.listContent}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        onScrollBeginDrag={onScrollBeginDrag}
        onScrollEndDrag={onScrollEndDrag}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: true }
        )}
        getItemLayout={(_, index) => ({
          length: SNAP_INTERVAL,
          offset: SNAP_INTERVAL * index,
          index,
        })}
      />

      {/* Dot indicators */}
      <View style={styles.dotsRow}>
        {OFFERS.map((item, i) => (
          <View
            key={item.id}
            style={[
              styles.dot,
              i === activeIndex && styles.dotActive,
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: SPACING.base,
  },
  listContent: {
    paddingHorizontal: SPACING.base,
  },
  bannerSlide: {
    width: BANNER_WIDTH,
    marginRight: BANNER_GAP,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    ...SHADOW.sm,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.base,
    borderRadius: RADIUS.lg,
    minHeight: 110,
  },
  bannerContent: {
    flex: 1,
  },
  bannerTag: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 6,
  },
  bannerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text.primary,
    marginBottom: 4,
    lineHeight: 22,
  },
  bannerSubtitle: {
    fontSize: 12,
    color: COLORS.text.secondary,
    lineHeight: 16,
  },
  bannerEmojiWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  bannerEmoji: {
    fontSize: 36,
  },
  bannerImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.border,
  },
  dotActive: {
    width: 18,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
  },
});
