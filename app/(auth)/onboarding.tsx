// app/(auth)/onboarding.tsx - Onboarding Slides
import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADIUS } from '@/src/utils/theme';

const { width } = Dimensions.get('window');

const slides = [
  {
    id: '1',
    emoji: '\ud83c\udfea',
    title: 'Your Local Store Online',
    subtitle: 'Order directly from your favourite neighbourhood supermarket. No middlemen, no inflated prices.',
    bg: ['#1B5E20', '#2E7D32'] as const,
  },
  {
    id: '2',
    emoji: '\ud83d\ude80',
    title: 'Fast & Reliable Delivery',
    subtitle: 'Get your groceries delivered to your doorstep with real-time order tracking and delivery updates.',
    bg: ['#00796B', '#00ACC1'] as const,
  },
  {
    id: '3',
    emoji: '\ud83d\udcb0',
    title: 'Zero Extra Commission',
    subtitle: 'We charge shops a one-time fee, not per order \u2014 so you always get the best price on your groceries.',
    bg: ['#E65100', '#FF6F00'] as const,
  },
  {
    id: '4',
    emoji: '\ud83d\udde3\ufe0f',
    title: 'Voice Search in Tamil & English',
    subtitle: 'Just say "Vengayam 2 kilo" and add it to your cart instantly. Easy for everyone!',
    bg: ['#4527A0', '#7B1FA2'] as const,
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatRef = useRef<FlatList>(null);

  const next = () => {
    if (currentIndex < slides.length - 1) {
      flatRef.current?.scrollToIndex({ index: currentIndex + 1 });
      setCurrentIndex(currentIndex + 1);
    } else {
      router.replace('/(auth)/login');
    }
  };

  const skip = () => router.replace('/(auth)/login');

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatRef}
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={e => {
          const idx = Math.round(e.nativeEvent.contentOffset.x / width);
          setCurrentIndex(idx);
        }}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <LinearGradient colors={item.bg} style={styles.slide}>
            <Text style={styles.emoji}>{item.emoji}</Text>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.subtitle}>{item.subtitle}</Text>
          </LinearGradient>
        )}
      />
      <View style={styles.footer}>
        <View style={styles.dots}>
          {slides.map((_, i) => (
            <View key={i} style={[styles.dot, i === currentIndex && styles.dotActive]} />
          ))}
        </View>
        <View style={styles.buttons}>
          <TouchableOpacity onPress={skip} style={styles.skipBtn}>
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={next} style={styles.nextBtn}>
            <LinearGradient colors={COLORS.gradient.primary} style={styles.nextGrad}>
              <Text style={styles.nextText}>
                {currentIndex === slides.length - 1 ? 'Get Started' : 'Next'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  slide: {
    width,
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingTop: 60,
  },
  emoji: { fontSize: 80, marginBottom: 32 },
  title: {
    fontSize: 28, fontWeight: '800', color: '#FFF',
    textAlign: 'center', lineHeight: 36, marginBottom: 16,
  },
  subtitle: {
    fontSize: 16, color: 'rgba(255,255,255,0.85)',
    textAlign: 'center', lineHeight: 24,
  },
  footer: {
    backgroundColor: '#FFF',
    paddingVertical: 24,
    paddingHorizontal: 24,
  },
  dots: { flexDirection: 'row', justifyContent: 'center', marginBottom: 20 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#DDD', marginHorizontal: 4 },
  dotActive: { width: 24, backgroundColor: COLORS.primary },
  buttons: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  skipBtn: { padding: 12 },
  skipText: { color: COLORS.text.muted, fontSize: 15, fontWeight: '600' },
  nextBtn: { borderRadius: RADIUS.full, overflow: 'hidden' },
  nextGrad: { paddingVertical: 14, paddingHorizontal: 32 },
  nextText: { color: '#FFF', fontWeight: '700', fontSize: 15 },
});
