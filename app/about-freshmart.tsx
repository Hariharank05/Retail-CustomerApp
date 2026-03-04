// app/about-freshmart.tsx - About FreshMart Screen
import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  StatusBar,
} from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOW } from '@/src/utils/theme';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function AboutFreshMartScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>About FreshMart</Text>
      </View>

      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.brand}>FreshMart</Text>
          <Text style={styles.version}>Version 1.0.0</Text>
          <Text style={styles.description}>
            FreshMart is your daily grocery companion for quick delivery, easy reorders,
            subscriptions, and a smooth shopping experience.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF',
    paddingHorizontal: SPACING.base, paddingVertical: SPACING.md,
    paddingTop: 44, ...SHADOW.sm,
  },
  back: { marginRight: SPACING.md },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text.primary },
  container: { padding: SPACING.base },
  card: {
    backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    padding: SPACING.base, ...SHADOW.sm,
  },
  brand: { fontSize: 24, fontWeight: '800', color: COLORS.primary },
  version: { fontSize: 13, color: COLORS.text.muted, marginTop: 4 },
  description: {
    fontSize: 14, color: COLORS.text.secondary,
    lineHeight: 21, marginTop: 12,
  },
});
