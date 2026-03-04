// app/my-addresses.tsx - My Addresses Screen
import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  StatusBar,
} from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOW } from '@/src/utils/theme';
import { useAuth } from '@/context/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function MyAddressesScreen() {
  const router = useRouter();
  const { user } = useAuth();

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Addresses</Text>
      </View>

      <View style={styles.container}>
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.iconWrap}>
              <Icon name="map-marker" size={18} color={COLORS.primary} />
            </View>
            <Text style={styles.cardTitle}>Default Address</Text>
          </View>
          <Text style={styles.addressText}>{user?.address || 'No address added yet.'}</Text>
          {user?.phone && <Text style={styles.phoneText}>Phone: +91 {user.phone}</Text>}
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
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  iconWrap: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: '#EAF7EB', justifyContent: 'center', alignItems: 'center',
    marginRight: 8,
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text.primary },
  addressText: { fontSize: 14, color: COLORS.text.secondary, lineHeight: 20 },
  phoneText: { marginTop: 8, fontSize: 13, color: COLORS.text.muted },
});
