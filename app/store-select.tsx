// app/store-select.tsx - Store Selection Screen
import React from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Image, StatusBar,
} from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOW } from '@/src/utils/theme';
import storesData from '@/data/stores.json';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function StoreSelectScreen() {
  const router = useRouter();

  const renderStore = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={[styles.storeCard, !item.isOpen && styles.storeClosed]}
      onPress={() => {
        if (item.isOpen) router.back();
      }}
      activeOpacity={item.isOpen ? 0.7 : 1}
    >
      <Image source={{ uri: item.image }} style={styles.storeImage} />
      <View style={styles.storeInfo}>
        <View style={styles.storeHeader}>
          <Text style={styles.storeName}>{item.emoji} {item.name}</Text>
          {!item.isOpen && (
            <View style={styles.closedBadge}>
              <Text style={styles.closedText}>Closed</Text>
            </View>
          )}
        </View>
        <Text style={styles.storeLocation}>
          <Icon name="map-marker" size={12} color={COLORS.text.muted} /> {item.location}
        </Text>
        <View style={styles.storeDetails}>
          <View style={styles.detailChip}>
            <Icon name="star" size={12} color="#FFB300" />
            <Text style={styles.detailText}>{item.rating}</Text>
          </View>
          <View style={styles.detailChip}>
            <Icon name="clock-outline" size={12} color={COLORS.text.muted} />
            <Text style={styles.detailText}>{item.deliveryTime}</Text>
          </View>
          <View style={styles.detailChip}>
            <Icon name="truck-delivery-outline" size={12} color={COLORS.text.muted} />
            <Text style={styles.detailText}>
              {item.deliveryFee === 0 ? 'Free' : `\u20B9${item.deliveryFee}`}
            </Text>
          </View>
        </View>
        <Text style={styles.minOrder}>Min. order: {'\u20B9'}{item.minOrder}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Select Store</Text>
      </View>

      <View style={styles.infoBar}>
        <Icon name="information-outline" size={16} color={COLORS.primary} />
        <Text style={styles.infoText}>Choose a store near you for faster delivery</Text>
      </View>

      <FlatList
        data={storesData}
        keyExtractor={item => item.id}
        renderItem={renderStore}
        contentContainerStyle={styles.list}
      />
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
  infoBar: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#EAF7EB', paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.sm,
  },
  infoText: { fontSize: 13, color: COLORS.primary, fontWeight: '500' },
  list: { padding: SPACING.base },
  storeCard: {
    flexDirection: 'row', backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    padding: SPACING.md, marginBottom: 12, ...SHADOW.sm,
    borderWidth: 1, borderColor: COLORS.border,
  },
  storeClosed: { opacity: 0.5 },
  storeImage: { width: 80, height: 80, borderRadius: RADIUS.md },
  storeInfo: { flex: 1, marginLeft: 12 },
  storeHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  storeName: { fontSize: 15, fontWeight: '700', color: COLORS.text.primary },
  closedBadge: {
    backgroundColor: COLORS.status.error, borderRadius: RADIUS.sm,
    paddingHorizontal: 8, paddingVertical: 2,
  },
  closedText: { fontSize: 10, color: '#FFF', fontWeight: '700' },
  storeLocation: { fontSize: 12, color: COLORS.text.muted, marginTop: 4 },
  storeDetails: { flexDirection: 'row', gap: 10, marginTop: 8 },
  detailChip: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  detailText: { fontSize: 11, color: COLORS.text.secondary, fontWeight: '600' },
  minOrder: { fontSize: 11, color: COLORS.text.muted, marginTop: 4 },
});
