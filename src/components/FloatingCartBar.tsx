import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { COLORS, RADIUS, SHADOW, SPACING } from '@/src/utils/theme';

const SCREEN_WIDTH = Dimensions.get('window').width;
const BAR_MARGIN = 24;

interface Props {
  itemCount: number;
  totalAmount: number;
  onPress: () => void;
  visible: boolean;
}

export default function FloatingCartBar({ itemCount, totalAmount, onPress, visible }: Props) {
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
        { transform: [{ translateY: slideAnim }] },
      ]}
    >
      <TouchableOpacity style={styles.bar} activeOpacity={0.9} onPress={onPress}>
        <View style={styles.left}>
          <Icon name="cart" size={16} color="#FFF" />
          <Text style={styles.itemText}>
            {itemCount} {itemCount === 1 ? 'item' : 'items'} | {'\u20B9'}{totalAmount}
          </Text>
        </View>
        <View style={styles.right}>
          <Text style={styles.viewText}>View cart</Text>
          <Icon name="chevron-right" size={16} color="#FFF" />
        </View>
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
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  itemText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '700',
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  viewText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
