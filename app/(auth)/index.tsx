// app/(auth)/index.tsx - Splash Screen (Blinkit-style yellow)
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { COLORS } from '@/src/utils/theme';

export default function SplashScreen() {
  const router = useRouter();
  const scale = useRef(new Animated.Value(0.5)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        useNativeDriver: true,
        tension: 50,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setTimeout(() => router.replace('/(auth)/onboarding'), 1000);
    });
  }, []);

  return (
    <LinearGradient colors={COLORS.gradient.header} style={styles.container}>
      <Animated.View style={[styles.logoWrap, { transform: [{ scale }], opacity }]}>
        <View style={styles.logoCircle}>
          <Text style={styles.logoEmoji}>{'\ud83d\uded2'}</Text>
        </View>
        <Text style={styles.appName}>FreshMart</Text>
        <Text style={styles.tagline}>Your Neighbourhood Store, Online</Text>
      </Animated.View>
      <Text style={styles.powered}>Powered by Zero-Commission Technology</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoWrap: {
    alignItems: 'center',
  },
  logoCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(255,255,255,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.6)',
  },
  logoEmoji: { fontSize: 52 },
  appName: {
    fontSize: 38,
    fontWeight: '800',
    color: COLORS.headerText,
    letterSpacing: 1,
  },
  tagline: {
    fontSize: 14,
    color: 'rgba(31,31,31,0.7)',
    marginTop: 8,
    letterSpacing: 0.5,
  },
  powered: {
    position: 'absolute',
    bottom: 40,
    fontSize: 11,
    color: 'rgba(31,31,31,0.4)',
  },
});
