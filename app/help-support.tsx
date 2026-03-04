// app/help-support.tsx - Help & Support Screen
import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  StatusBar,
} from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOW } from '@/src/utils/theme';
import { SafeAreaView } from 'react-native-safe-area-context';

const HELP_ITEMS = [
  { icon: 'phone-outline', label: 'Call Support', value: '+91 1800-123-4567' },
  { icon: 'email-outline', label: 'Email', value: 'support@freshmart.com' },
  { icon: 'clock-outline', label: 'Support Hours', value: '8:00 AM - 10:00 PM' },
];

export default function HelpSupportScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Help & Support</Text>
      </View>

      <View style={styles.container}>
        {HELP_ITEMS.map(item => (
          <View key={item.label} style={styles.card}>
            <View style={styles.iconWrap}>
              <Icon name={item.icon as any} size={18} color={COLORS.status.info} />
            </View>
            <View style={styles.content}>
              <Text style={styles.label}>{item.label}</Text>
              <Text style={styles.value}>{item.value}</Text>
            </View>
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
  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    padding: SPACING.base, ...SHADOW.sm,
  },
  iconWrap: {
    width: 34, height: 34, borderRadius: 17,
    justifyContent: 'center', alignItems: 'center',
    backgroundColor: '#E3F2FD', marginRight: 10,
  },
  content: { flex: 1 },
  label: { fontSize: 13, color: COLORS.text.muted, marginBottom: 2 },
  value: { fontSize: 15, fontWeight: '600', color: COLORS.text.primary },
});
