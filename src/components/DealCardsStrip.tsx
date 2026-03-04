import React from 'react';
import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, RADIUS, SHADOW, SPACING } from '@/src/utils/theme';

export interface DealCard {
  id: string;
  title: string;
  discount: string;
  badgeColor: string;
  backgroundColor: string;
  images: string[];
  categoryId: string;
}

interface Props {
  deals: DealCard[];
  onPressDeal: (deal: DealCard) => void;
}

export default function DealCardsStrip({ deals, onPressDeal }: Props) {
  return (
    <FlatList
      data={deals}
      horizontal
      showsHorizontalScrollIndicator={false}
      keyExtractor={i => i.id}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={[styles.card, { backgroundColor: item.backgroundColor }]}
          activeOpacity={0.85}
          onPress={() => onPressDeal(item)}
        >
          <View style={[styles.badge, { backgroundColor: item.badgeColor }]}>
            <Text style={styles.badgeText}>{item.discount}</Text>
          </View>
          <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
          <View style={styles.imagesRow}>
            {item.images.slice(0, 4).map((img, i) => (
              <Image key={i} source={{ uri: img }} style={styles.thumb} />
            ))}
          </View>
        </TouchableOpacity>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: SPACING.base,
    gap: 12,
  },
  card: {
    width: 170,
    borderRadius: RADIUS.lg,
    padding: 12,
    ...SHADOW.sm,
  },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '800',
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text.primary,
    marginTop: 8,
    lineHeight: 21,
  },
  imagesRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 10,
  },
  thumb: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: '#FFF',
  },
});
