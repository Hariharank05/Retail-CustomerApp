import React from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, RADIUS, SHADOW, SPACING } from '@/src/utils/theme';

export interface OfferCard {
  id: string;
  emoji: string;
  title: string;
  subtitle: string;
  gradientColors: readonly [string, string];
}

interface Props {
  offers: OfferCard[];
  onPressOffer?: (offer: OfferCard) => void;
}

export default function OfferStrip({ offers, onPressOffer }: Props) {
  const renderCard = ({ item }: { item: OfferCard }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.85}
      onPress={() => onPressOffer?.(item)}
    >
      <LinearGradient
        colors={item.gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.cardGradient}
      >
        <Text style={styles.cardEmoji}>{item.emoji}</Text>
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
          <Text style={styles.cardSubtitle} numberOfLines={1}>{item.subtitle}</Text>
        </View>
        <Icon name="chevron-right" size={20} color={COLORS.text.secondary} />
      </LinearGradient>
    </TouchableOpacity>
  );

  return (
    <FlatList
      data={offers}
      keyExtractor={item => item.id}
      renderItem={renderCard}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.listContent}
    />
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: SPACING.base,
    gap: 10,
  },
  card: {
    width: 280,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    ...SHADOW.sm,
  },
  cardGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 10,
  },
  cardEmoji: {
    fontSize: 28,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.text.primary,
    marginBottom: 2,
  },
  cardSubtitle: {
    fontSize: 11,
    color: COLORS.text.secondary,
  },
});
