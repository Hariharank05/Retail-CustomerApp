// app/_layout.tsx - Root layout with providers and auth redirect
import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';

import { AuthProvider, useAuth } from '@/context/AuthContext';
import { CartProvider, useCart } from '@/context/CartContext';
import { AppProvider } from '@/context/AppContext';
import { COLORS, SHADOW, SPACING } from '@/src/utils/theme';

function RootLayoutNav() {
  const { isLoading, isAuthenticated } = useAuth();
  const { getItemCount } = useCart();
  const segments = useSegments();
  const router = useRouter();
  const cartCount = getItemCount();

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/(auth)' as any);
    } else if (isAuthenticated && inAuthGroup) {
      router.replace('/(tabs)' as any);
    }
  }, [isAuthenticated, isLoading, segments]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const inAuthGroup = segments[0] === '(auth)';

  return (
    <>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: COLORS.background } }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="category" />
        <Stack.Screen name="product-detail" />
        <Stack.Screen name="search" />
        <Stack.Screen name="store-select" />
        <Stack.Screen name="see-all" />
        <Stack.Screen name="notifications" />
        <Stack.Screen name="subscription" />
        <Stack.Screen name="checkout" />
        <Stack.Screen name="order-detail" />
        <Stack.Screen name="order-tracking" />
        <Stack.Screen name="wallet" />
      </Stack>
      {!inAuthGroup && cartCount > 0 ? (
        <TouchableOpacity
          style={styles.floatingCart}
          activeOpacity={0.9}
          onPress={() => router.push('/(tabs)/cart')}
        >
          <Icon name="cart-outline" size={22} color="#FFF" />
          <View style={styles.floatingBadge}>
            <Text style={styles.floatingBadgeText}>{cartCount > 99 ? '99+' : cartCount}</Text>
          </View>
        </TouchableOpacity>
      ) : null}
      <StatusBar style="dark" translucent={true} backgroundColor="transparent" />
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <AppProvider>
          <CartProvider>
            <RootLayoutNav />
          </CartProvider>
        </AppProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  floatingCart: {
    position: 'absolute',
    right: SPACING.base,
    bottom: 82,
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    ...SHADOW.md,
  },
  floatingBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E52020',
    borderWidth: 1.5,
    borderColor: '#FFF',
  },
  floatingBadgeText: {
    color: '#FFF',
    fontSize: 9,
    fontWeight: '700',
  },
});
