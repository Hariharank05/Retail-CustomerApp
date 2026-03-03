// app/_layout.tsx - Root layout with providers and auth redirect
import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from '@/context/AuthContext';
import { CartProvider, useCart } from '@/context/CartContext';
import { AppProvider } from '@/context/AppContext';
import { COLORS } from '@/src/utils/theme';
import FloatingCartBar from '@/src/components/FloatingCartBar';

function RootLayoutNav() {
  const { isLoading, isAuthenticated } = useAuth();
  const { getItemCount, getTotal, clearCart } = useCart();
  const segments = useSegments();
  const router = useRouter();
  const cartCount = getItemCount();

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!isAuthenticated && !inAuthGroup) {
      clearCart();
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
  const inCartTab = segments[0] === '(tabs)' && segments[1] === 'cart';
  const inCheckout = segments[0] === 'checkout';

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
      <FloatingCartBar
        itemCount={cartCount}
        totalAmount={getTotal()}
        onPress={() => router.push('/(tabs)/cart')}
        visible={isAuthenticated && !inAuthGroup && !inCartTab && !inCheckout && cartCount > 0}
      />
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
