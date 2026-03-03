import React from 'react';
import { Dimensions, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, RADIUS, SHADOW, SPACING } from '@/src/utils/theme';

const SCREEN_WIDTH = Dimensions.get('window').width;
const GRID_GAP = 10;
const COLS = 4;
const CARD_WIDTH = Math.floor((SCREEN_WIDTH - SPACING.base * 2 - GRID_GAP * (COLS - 1)) / COLS);
const IMAGE_SIZE = CARD_WIDTH - 20;

export interface SpotlightItem {
  id: string;
  categoryId: string;
  label: string;
  image: string;
  backgroundColor: string;
  itemCount?: string;
  priceTag?: string;
  span?: 'normal' | 'tall';
}

interface Props {
  items: SpotlightItem[];
  onPressItem: (categoryId: string, label: string) => void;
}

export default function CategorySpotlightGrid({ items, onPressItem }: Props) {
  return (
    <View style={styles.grid}>
      {items.map(item => (
        <TouchableOpacity
          key={item.id}
          style={styles.card}
          activeOpacity={0.8}
          onPress={() => onPressItem(item.categoryId, item.label)}
        >
          <View style={[styles.imageWrap, { backgroundColor: item.backgroundColor }]}>
            <Image source={{ uri: item.image }} style={styles.image} resizeMode="cover" />
          </View>
          <Text style={styles.label} numberOfLines={2}>{item.label}</Text>
          {item.itemCount && <Text style={styles.meta}>{item.itemCount}</Text>}
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SPACING.base,
    gap: GRID_GAP,
  },
  card: {
    width: CARD_WIDTH,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    paddingVertical: 10,
    paddingHorizontal: 4,
    ...SHADOW.sm,
  },
  imageWrap: {
    width: IMAGE_SIZE,
    height: IMAGE_SIZE,
    borderRadius: IMAGE_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: 6,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.text.primary,
    textAlign: 'center',
    lineHeight: 14,
  },
  meta: {
    fontSize: 9,
    color: COLORS.text.muted,
    fontWeight: '600',
    marginTop: 2,
  },
});
