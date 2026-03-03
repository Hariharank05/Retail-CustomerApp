// src/components/AnimatedSearchPlaceholder.tsx
import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { COLORS } from '@/src/utils/theme';

const PLACEHOLDER_ITEMS = [
  'Search "Milk"',
  'Search "Vegetables"',
  'Search "Fruits"',
  'Search "Groceries"',
  'Search "Bread & Eggs"',
  'Search "Rice & Dal"',
  'Search "Snacks"',
  'Search "Cold Drinks"',
];

const ITEM_HEIGHT = 20;
const CYCLE_DURATION = 2000;

export default function AnimatedSearchPlaceholder() {
  const [index, setIndex] = useState(0);
  const slideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const interval = setInterval(() => {
      Animated.timing(slideAnim, {
        toValue: -ITEM_HEIGHT,
        duration: 350,
        useNativeDriver: true,
      }).start(() => {
        setIndex(prev => (prev + 1) % PLACEHOLDER_ITEMS.length);
        slideAnim.setValue(0);
      });
    }, CYCLE_DURATION);

    return () => clearInterval(interval);
  }, [slideAnim]);

  const currentIndex = index;
  const nextIndex = (index + 1) % PLACEHOLDER_ITEMS.length;

  const opacity = slideAnim.interpolate({
    inputRange: [-ITEM_HEIGHT, -ITEM_HEIGHT * 0.3, 0],
    outputRange: [0, 1, 1],
  });

  const nextOpacity = slideAnim.interpolate({
    inputRange: [-ITEM_HEIGHT, -ITEM_HEIGHT * 0.5, 0],
    outputRange: [1, 0, 0],
  });

  return (
    <View style={styles.container}>
      <Animated.Text
        style={[
          styles.text,
          {
            transform: [{ translateY: slideAnim }],
            opacity,
          },
        ]}
        numberOfLines={1}
      >
        {PLACEHOLDER_ITEMS[currentIndex]}
      </Animated.Text>
      <Animated.Text
        style={[
          styles.text,
          styles.nextText,
          {
            transform: [
              {
                translateY: slideAnim.interpolate({
                  inputRange: [-ITEM_HEIGHT, 0],
                  outputRange: [0, ITEM_HEIGHT],
                }),
              },
            ],
            opacity: nextOpacity,
          },
        ]}
        numberOfLines={1}
      >
        {PLACEHOLDER_ITEMS[nextIndex]}
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    height: ITEM_HEIGHT,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  text: {
    fontSize: 14,
    color: COLORS.text.muted,
  },
  nextText: {
    position: 'absolute',
    left: 0,
  },
});
