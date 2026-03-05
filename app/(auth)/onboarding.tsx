// app/(auth)/onboarding.tsx - Onboarding Slides (Blinkit-style)
import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADIUS } from '@/src/utils/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

const slides = [
  {
    id: '1',
    emoji: '\ud83c\udfea',
    title: 'Your Local Store Online',
    subtitle: 'Order directly from your favourite neighbourhood supermarket. No middlemen, no inflated prices.',
    bg: ['#F8CB46', '#F5C03C'] as const,
    dark: true,
  },
  {
    id: '2',
    emoji: '\ud83d\ude80',
    title: 'Fast & Reliable Delivery',
    subtitle: 'Get your groceries delivered to your doorstep with real-time order tracking and delivery updates.',
    bg: ['#0C831F', '#318616'] as const,
    dark: false,
  },
  {
    id: '3',
    emoji: '\ud83d\udcb0',
    title: 'Zero Extra Commission',
    subtitle: 'We charge shops a one-time fee, not per order \u2014 so you always get the best price on your groceries.',
    bg: ['#F8CB46', '#F5C03C'] as const,
    dark: true,
  },
  {
    id: '4',
    emoji: '\ud83d\udde3\ufe0f',
    title: 'Voice Search in Tamil & English',
    subtitle: 'Just say "Vengayam 2 kilo" and add it to your cart instantly. Easy for everyone!',
    bg: ['#0C831F', '#318616'] as const,
    dark: false,
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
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

  const currentSlide = slides[currentIndex];
  const isDark = currentSlide?.dark;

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
            <Text style={[styles.title, item.dark && styles.titleDark]}>{item.title}</Text>
            <Text style={[styles.subtitle, item.dark && styles.subtitleDark]}>{item.subtitle}</Text>
          </LinearGradient>
        )}
      />
      <View style={[styles.footer, { paddingBottom: 24 + insets.bottom }]}>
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
            <Text style={styles.nextText}>
              {currentIndex === slides.length - 1 ? 'Get Started' : 'Next'}
            </Text>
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
  titleDark: { color: COLORS.headerText },
  subtitle: {
    fontSize: 16, color: 'rgba(255,255,255,0.85)',
    textAlign: 'center', lineHeight: 24,
  },
  subtitleDark: { color: 'rgba(31,31,31,0.7)' },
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
  nextBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.full,
    paddingVertical: 14, paddingHorizontal: 32,
  },
  nextText: { color: '#FFF', fontWeight: '700', fontSize: 15 },
});
