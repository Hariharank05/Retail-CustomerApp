import React from 'react';
import { Dimensions, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, RADIUS, SPACING } from '@/src/utils/theme';

const SCREEN_WIDTH = Dimensions.get('window').width;
const HORIZONTAL_PADDING = SPACING.base;
const GRID_GAP = 8;
const AVAILABLE_WIDTH = SCREEN_WIDTH - HORIZONTAL_PADDING * 2;
const CARD_WIDTH = Math.floor((AVAILABLE_WIDTH - GRID_GAP * 2) / 3);
const THUMB_SIZE = Math.floor((CARD_WIDTH - 20) / 2);

export interface FeaturedCollection {
  id: string;
  label: string;
  categoryId: string;
  productImages: [string, string, string?, string?];
  backgroundColor: string;
}

interface Props {
  title: string;
  collections: FeaturedCollection[];
  onPressCollection: (collection: FeaturedCollection) => void;
}

export default function FeaturedCollections({ title, collections, onPressCollection }: Props) {
  const rows: FeaturedCollection[][] = [];
  for (let i = 0; i < collections.length; i += 3) {
    rows.push(collections.slice(i, i + 3));
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {rows.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.row}>
          {row.map(item => (
            <TouchableOpacity
              key={item.id}
              style={[styles.card, { backgroundColor: item.backgroundColor }]}
              activeOpacity={0.85}
              onPress={() => onPressCollection(item)}
            >
              <Text style={styles.cardLabel} numberOfLines={2}>{item.label}</Text>
              <View style={styles.imageGrid}>
                <Image source={{ uri: item.productImages[0] }} style={styles.thumbnail} resizeMode="cover" />
                <Image source={{ uri: item.productImages[1] }} style={styles.thumbnail} resizeMode="cover" />
                {item.productImages[2] && (
                  <Image source={{ uri: item.productImages[2] }} style={styles.thumbnail} resizeMode="cover" />
                )}
                {item.productImages[3] && (
                  <Image source={{ uri: item.productImages[3] }} style={styles.thumbnail} resizeMode="cover" />
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: HORIZONTAL_PADDING,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: COLORS.primary,
    textAlign: 'center',
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: GRID_GAP,
  },
  card: {
    width: CARD_WIDTH,
    borderRadius: RADIUS.md,
    paddingVertical: 8,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  cardLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.text.primary,
    textAlign: 'center',
    marginBottom: 6,
    lineHeight: 13,
  },
  imageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 4,
  },
  thumbnail: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: RADIUS.sm,
    backgroundColor: '#F5F5F5',
  },
});
