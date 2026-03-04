// app/language.tsx - Language Screen
import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  StatusBar,
} from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOW } from '@/src/utils/theme';
import { SafeAreaView } from 'react-native-safe-area-context';

const LANGUAGES = ['English', 'Tamil', 'Hindi'];

export default function LanguageScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Language</Text>
      </View>

      <View style={styles.container}>
        {LANGUAGES.map((name, index) => (
          <View key={name} style={[styles.item, index === 0 && styles.itemActive]}>
            <Text style={[styles.itemText, index === 0 && styles.itemTextActive]}>{name}</Text>
            {index === 0 && <Icon name="check-circle" size={20} color={COLORS.primary} />}
          </View>
        ))}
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
  container: { padding: SPACING.base, gap: 10 },
  item: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.base, paddingVertical: 14, ...SHADOW.sm,
  },
  itemActive: { borderWidth: 1.2, borderColor: COLORS.primaryLight + '55' },
  itemText: { fontSize: 15, fontWeight: '600', color: COLORS.text.primary },
  itemTextActive: { color: COLORS.primary },
});
