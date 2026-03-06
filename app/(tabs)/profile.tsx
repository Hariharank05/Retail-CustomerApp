// app/(tabs)/profile.tsx - Profile Screen
import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  StatusBar, Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOW } from '@/src/utils/theme';
import { useAuth } from '@/context/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';

const MENU_ITEMS = [
  { icon: 'heart-outline', label: 'My Favorites', color: '#C62828', route: '/favorites' },
  { icon: 'clipboard-list-outline', label: 'Order Templates', color: '#E65100', route: '/order-templates' },
  { icon: 'map-marker-outline', label: 'My Addresses', color: '#1B5E20', route: '/my-addresses' },
  { icon: 'wallet-outline', label: 'Wallet', color: '#00796B', route: '/wallet' },
  { icon: 'calendar-clock', label: 'Subscriptions', color: '#4527A0', route: '/subscription' },
  { icon: 'swap-horizontal-circle-outline', label: 'Brand Suggestions', color: '#6A1B9A', route: '/brand-suggestions' },
  { icon: 'bell-outline', label: 'Notifications', color: '#E65100', route: '/notifications' },
  { icon: 'translate', label: 'Language', color: '#1565C0', route: '/language' },
  { icon: 'help-circle-outline', label: 'Help & Support', color: '#00796B', route: '/help-support' },
  { icon: 'information-outline', label: 'About FreshMart', color: '#4527A0', route: '/about-freshmart' },
];

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();

  return (
    <SafeAreaView style={styles.safe} edges={[]}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <LinearGradient colors={['#B8E0CF', '#D6EFE3'] as const} style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* User Card */}
        <View style={styles.userCard}>
          {user?.avatar ? (
            <View style={styles.avatarWrap}>
              <Image source={{ uri: user.avatar }} style={styles.avatarImg} resizeMode="cover" />
            </View>
          ) : (
            <LinearGradient colors={COLORS.gradient.primary} style={styles.avatarCircle}>
              <Text style={styles.avatarText}>
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </Text>
            </LinearGradient>
          )}
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user?.name || 'Customer'}</Text>
            <Text style={styles.userPhone}>{user?.phone ? `+91 ${user.phone}` : ''}</Text>
            {user?.email && <Text style={styles.userEmail}>{user.email}</Text>}
          </View>
          <TouchableOpacity style={styles.editBtn} onPress={() => router.push('/edit-profile' as any)}>
            <Icon name="pencil-outline" size={18} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        {/* Quick Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>5</Text>
            <Text style={styles.statLabel}>Orders</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{'\u20B9'}245</Text>
            <Text style={styles.statLabel}>Wallet</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>2</Text>
            <Text style={styles.statLabel}>Subscriptions</Text>
          </View>
        </View>

        {/* Menu Items */}
        <View style={styles.menuCard}>
          {MENU_ITEMS.map((item, index) => (
            <React.Fragment key={item.label}>
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => item.route && router.push(item.route as any)}
                activeOpacity={0.7}
              >
                <View style={[styles.menuIcon, { backgroundColor: item.color + '15' }]}>
                  <Icon name={item.icon as any} size={20} color={item.color} />
                </View>
                <Text style={styles.menuLabel}>{item.label}</Text>
                <Icon name="chevron-right" size={20} color={COLORS.text.muted} />
              </TouchableOpacity>
              {index < MENU_ITEMS.length - 1 && <View style={styles.menuDivider} />}
            </React.Fragment>
          ))}
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Icon name="logout" size={20} color={COLORS.status.error} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        <Text style={styles.version}>FreshMart v1.0.0</Text>
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.base, paddingTop: 44,
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: COLORS.text.primary },
  userCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFF', margin: SPACING.base, borderRadius: RADIUS.xl,
    padding: SPACING.base, ...SHADOW.sm,
  },
  avatarCircle: {
    width: 56, height: 56, borderRadius: 28,
    justifyContent: 'center', alignItems: 'center', marginRight: 14,
  },
  avatarWrap: {
    width: 56, height: 56, borderRadius: 28, marginRight: 14,
    overflow: 'hidden',
  },
  avatarImg: {
    width: 56, height: 56,
  },
  avatarText: { fontSize: 24, fontWeight: '800', color: '#FFF' },
  userInfo: { flex: 1 },
  userName: { fontSize: 18, fontWeight: '700', color: COLORS.text.primary, marginBottom: 2 },
  userPhone: { fontSize: 13, color: COLORS.text.secondary, marginBottom: 1 },
  userEmail: { fontSize: 12, color: COLORS.text.muted },
  editBtn: { padding: 8, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.full },
  statsRow: {
    flexDirection: 'row', backgroundColor: '#FFF', marginHorizontal: SPACING.base,
    borderRadius: RADIUS.xl, padding: SPACING.base, ...SHADOW.sm,
    marginBottom: SPACING.base,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 18, fontWeight: '800', color: COLORS.primary, marginBottom: 2 },
  statLabel: { fontSize: 11, color: COLORS.text.muted },
  statDivider: { width: 1, backgroundColor: COLORS.divider },
  menuCard: {
    backgroundColor: '#FFF', marginHorizontal: SPACING.base,
    borderRadius: RADIUS.xl, ...SHADOW.sm, marginBottom: SPACING.base,
  },
  menuItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: SPACING.base, paddingVertical: 14,
  },
  menuIcon: {
    width: 36, height: 36, borderRadius: RADIUS.md,
    justifyContent: 'center', alignItems: 'center', marginRight: 14,
  },
  menuLabel: { flex: 1, fontSize: 15, fontWeight: '600', color: COLORS.text.primary },
  menuDivider: { height: 1, backgroundColor: COLORS.divider, marginLeft: 66 },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    marginHorizontal: SPACING.base, marginTop: SPACING.xl,
    backgroundColor: '#FFF', borderRadius: RADIUS.lg, paddingVertical: 14,
    borderWidth: 1.5, borderColor: '#FFCDD2',
  },
  logoutText: { fontSize: 15, fontWeight: '700', color: COLORS.status.error },
  version: { textAlign: 'center', fontSize: 12, color: COLORS.text.muted, marginTop: SPACING.base },
});
