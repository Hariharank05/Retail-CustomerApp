import React, { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, RADIUS, SHADOW } from '@/src/utils/theme';

const IMG_SIZE = 36;
const OVERLAP = 12;

interface Props {
  itemCount: number;
  totalAmount: number;
  onPress: () => void;
  visible: boolean;
  cartImages: string[];
}

export default function FloatingCartBar({ itemCount, totalAmount, onPress, visible, cartImages }: Props) {
  const insets = useSafeAreaInsets();
  const slideAnim = useRef(new Animated.Value(100)).current;

  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: visible ? 0 : 100,
      useNativeDriver: true,
      friction: 8,
      tension: 65,
    }).start();
  }, [visible, slideAnim]);

  if (!visible) return null;

  const images = cartImages.slice(-3);
  const stackWidth = images.length > 0 ? IMG_SIZE + (images.length - 1) * (IMG_SIZE - OVERLAP) : 0;

  return (
    <Animated.View
      style={[
        styles.container,
        { bottom: 68 + insets.bottom, transform: [{ translateY: slideAnim }] },
      ]}
    >
      <TouchableOpacity style={styles.bar} activeOpacity={0.9} onPress={onPress}>
        {/* Stacked product images */}
        <View style={[styles.imagesStack, { width: stackWidth }]}>
          {images.map((img, i) => (
            <Image
              key={i}
              source={{ uri: img }}
              style={[
                styles.stackImage,
                { left: i * (IMG_SIZE - OVERLAP), zIndex: images.length - i },
              ]}
            />
          ))}
        </View>

        {/* Text column: View cart on top, items below */}
        <View style={styles.textCol}>
          <Text style={styles.viewCartText}>View cart</Text>
          <Text style={styles.itemCountText}>{itemCount} {itemCount === 1 ? 'item' : 'items'}</Text>
        </View>

        {/* Arrow */}
        <Icon name="chevron-right" size={20} color="#FFF" />
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 68,
    alignSelf: 'center',
    ...SHADOW.floating,
  },
  bar: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingLeft: 6,
    paddingRight: 12,
    gap: 8,
  },
  imagesStack: {
    height: IMG_SIZE,
    position: 'relative',
  },
  stackImage: {
    position: 'absolute',
    width: IMG_SIZE,
    height: IMG_SIZE,
    borderRadius: IMG_SIZE / 2,
    borderWidth: 2,
    borderColor: COLORS.primary,
    backgroundColor: '#FFF',
  },
  textCol: {
    justifyContent: 'center',
  },
  viewCartText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 18,
  },
  itemCountText: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 11,
    fontWeight: '500',
    lineHeight: 14,
  },
});
