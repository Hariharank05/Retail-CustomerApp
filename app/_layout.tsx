// app/_layout.tsx - Root layout with providers and auth redirect
import React, { useEffect, useRef } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from '@/context/AuthContext';
import { CartProvider, useCart } from '@/context/CartContext';
import { AppProvider } from '@/context/AppContext';
import { SubscriptionProvider } from '@/context/SubscriptionContext';
import { QuotationProvider } from '@/context/QuotationContext';
import { FavoritesProvider } from '@/context/FavoritesContext';
import { COLORS } from '@/src/utils/theme';
import FloatingCartBar from '@/src/components/FloatingCartBar';

function RootLayoutNav() {
  const { isLoading, isAuthenticated } = useAuth();
  const { cartItems, getItemCount, getTotal, clearCart } = useCart();
  const segments = useSegments();
  const router = useRouter();
  const cartCount = getItemCount();

  const hasNavigated = useRef(false);

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!isAuthenticated && !inAuthGroup) {
      if (!hasNavigated.current) {
        hasNavigated.current = true;
        clearCart();
        router.replace('/(auth)' as any);
      }
    } else if (isAuthenticated && inAuthGroup) {
      if (!hasNavigated.current) {
        hasNavigated.current = true;
        router.replace('/(tabs)' as any);
      }
    } else {
      hasNavigated.current = false;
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
        <Stack.Screen name="subscription-manage" />
        <Stack.Screen name="checkout" />
        <Stack.Screen name="order-detail" />
        <Stack.Screen name="order-tracking" />
        <Stack.Screen name="wallet" />
        <Stack.Screen name="my-addresses" />
        <Stack.Screen name="language" />
        <Stack.Screen name="help-support" />
        <Stack.Screen name="about-freshmart" />
        <Stack.Screen name="quotation-list" />
        <Stack.Screen name="quotation-detail" />
        <Stack.Screen name="owner-quotations" />
        <Stack.Screen name="favorites" />
        <Stack.Screen name="order-templates" />
        <Stack.Screen name="brand-suggestions" />
        <Stack.Screen name="edit-profile" />
        <Stack.Screen name="cut-and-ready" />
        <Stack.Screen name="dish-packs" />
        <Stack.Screen name="dish-pack-detail" />
      </Stack>
      <FloatingCartBar
        itemCount={cartCount}
        totalAmount={getTotal()}
        onPress={() => router.push('/(tabs)/cart')}
        visible={isAuthenticated && !inAuthGroup && !inCartTab && !inCheckout && cartCount > 0}
        cartImages={cartItems.map(item => item.image).filter(Boolean) as string[]}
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
            <SubscriptionProvider>
              <QuotationProvider>
                <FavoritesProvider>
                  <RootLayoutNav />
                </FavoritesProvider>
              </QuotationProvider>
            </SubscriptionProvider>
          </CartProvider>
        </AppProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
