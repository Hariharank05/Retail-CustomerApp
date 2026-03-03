// app/notifications.tsx - Notifications Screen
import React from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  StatusBar,
} from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOW } from '@/src/utils/theme';
import { useApp } from '@/context/AppContext';
import { SafeAreaView } from 'react-native-safe-area-context';

const TYPE_COLORS: Record<string, string> = {
  order: COLORS.primary,
  promo: COLORS.accent,
  delivery: COLORS.secondary,
  system: COLORS.status.info,
};

export default function NotificationsScreen() {
  const router = useRouter();
  const { notifications, markAllRead, unreadCount } = useApp();

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHrs / 24);

    if (diffHrs < 1) return 'Just now';
    if (diffHrs < 24) return `${diffHrs}h ago`;
    if (diffDays === 1) return 'Yesterday';
    return `${diffDays}d ago`;
  };

  const renderNotification = ({ item }: { item: any }) => (
    <View style={[styles.notifCard, !item.read && styles.notifUnread]}>
      <View style={[styles.iconCircle, { backgroundColor: (TYPE_COLORS[item.type] || COLORS.primary) + '15' }]}>
        <Text style={styles.iconEmoji}>{item.icon}</Text>
      </View>
      <View style={styles.notifContent}>
        <View style={styles.notifHeader}>
          <Text style={[styles.notifTitle, !item.read && styles.notifTitleBold]}>{item.title}</Text>
          <Text style={styles.notifTime}>{formatTime(item.createdAt)}</Text>
        </View>
        <Text style={styles.notifMessage} numberOfLines={2}>{item.message}</Text>
        <View style={styles.typeBadge}>
          <Text style={[styles.typeText, { color: TYPE_COLORS[item.type] || COLORS.primary }]}>
            {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
          </Text>
        </View>
      </View>
      {!item.read && <View style={styles.unreadDot} />}
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        {unreadCount > 0 && (
          <TouchableOpacity onPress={markAllRead} style={styles.markAllBtn}>
            <Text style={styles.markAllText}>Mark all read</Text>
          </TouchableOpacity>
        )}
      </View>

      {unreadCount > 0 && (
        <View style={styles.unreadBar}>
          <Icon name="bell-ring-outline" size={16} color={COLORS.primary} />
          <Text style={styles.unreadText}>{unreadCount} unread notification{unreadCount > 1 ? 's' : ''}</Text>
        </View>
      )}

      {notifications.length === 0 ? (
        <View style={styles.empty}>
          <Text style={{ fontSize: 64 }}>{'\ud83d\udd14'}</Text>
          <Text style={styles.emptyTitle}>No notifications yet</Text>
          <Text style={styles.emptySub}>You'll see order updates and offers here</Text>
        </View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={item => item.id}
          renderItem={renderNotification}
          contentContainerStyle={styles.list}
        />
      )}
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
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text.primary, flex: 1 },
  markAllBtn: { paddingVertical: 4, paddingHorizontal: 10 },
  markAllText: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
  unreadBar: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#EAF7EB', paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.sm,
  },
  unreadText: { fontSize: 13, color: COLORS.primary, fontWeight: '500' },
  list: { padding: SPACING.base },
  notifCard: {
    flexDirection: 'row', backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    padding: SPACING.md, marginBottom: 10, ...SHADOW.sm,
  },
  notifUnread: { backgroundColor: '#EAF7EB', borderColor: COLORS.primaryLight + '30' },
  iconCircle: {
    width: 44, height: 44, borderRadius: 22,
    justifyContent: 'center', alignItems: 'center',
  },
  iconEmoji: { fontSize: 20 },
  notifContent: { flex: 1, marginLeft: 12 },
  notifHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  notifTitle: { fontSize: 14, fontWeight: '600', color: COLORS.text.primary, flex: 1 },
  notifTitleBold: { fontWeight: '800' },
  notifTime: { fontSize: 11, color: COLORS.text.muted, marginLeft: 8 },
  notifMessage: { fontSize: 13, color: COLORS.text.secondary, marginTop: 4, lineHeight: 18 },
  typeBadge: { marginTop: 6 },
  typeText: { fontSize: 11, fontWeight: '600' },
  unreadDot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: COLORS.primary, marginLeft: 4, marginTop: 4,
  },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text.primary, marginTop: 16 },
  emptySub: { fontSize: 14, color: COLORS.text.muted, textAlign: 'center' },
});
