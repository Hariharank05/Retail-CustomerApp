import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, RADIUS, SHADOW } from '@/src/utils/theme';

const SCREEN_WIDTH = Dimensions.get('window').width;
const BAR_MARGIN = 48;

interface Props {
  itemCount: number;
  totalAmount: number;
  onPress: () => void;
  visible: boolean;
  firstItemImage?: string;
}

export default function FloatingCartBar({ itemCount, totalAmount, onPress, visible, firstItemImage }: Props) {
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

  return (
    <Animated.View
      style={[
        styles.container,
        { bottom: 68 + insets.bottom, transform: [{ translateY: slideAnim }] },
      ]}
    >
      <TouchableOpacity style={styles.bar} activeOpacity={0.9} onPress={onPress}>
        {/* Product thumbnail */}
        <View style={styles.imageWrapper}>
          {firstItemImage ? (
            <Image source={{ uri: firstItemImage }} style={styles.productImage} />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Icon name="cart" size={20} color={COLORS.primary} />
            </View>
          )}
        </View>

        {/* View cart text */}
        <View style={styles.textSection}>
          <Text style={styles.viewCartText}>View cart</Text>
          <Text style={styles.itemCountText}>
            {itemCount} {itemCount === 1 ? 'item' : 'items'}
          </Text>
        </View>

        {/* Chevron */}
        <Icon name="chevron-right" size={24} color="#FFF" />
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 68,
    alignSelf: 'center',
    width: SCREEN_WIDTH - BAR_MARGIN * 2,
    left: BAR_MARGIN,
    ...SHADOW.floating,
  },
  bar: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingLeft: 10,
    paddingRight: 16,
    gap: 12,
  },
  imageWrapper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  productImage: {
    width: 44,
    height: 44,
    borderRadius: 22,
    resizeMode: 'cover',
  },
  imagePlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textSection: {
    flex: 1,
  },
  viewCartText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  itemCountText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    fontWeight: '500',
    marginTop: 1,
  },
});
