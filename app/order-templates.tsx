// app/order-templates.tsx - Order Templates Screen
import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  StatusBar, Alert, Image,
} from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS, SPACING, RADIUS, SHADOW } from '@/src/utils/theme';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCart } from '@/context/CartContext';
import type { OrderTemplate } from '@/types';
import { loadOrderTemplates, deleteOrderTemplate } from '@/src/utils/localJsonStorage';
import productsData from '@/data/products.json';

export default function OrderTemplatesScreen() {
  const router = useRouter();
  const { addToCart, addCustomItem } = useCart();
  const [templates, setTemplates] = useState<OrderTemplate[]>([]);

  useFocusEffect(
    useCallback(() => {
      let mounted = true;
      const fetch = async () => {
        const data = await loadOrderTemplates();
        if (mounted) setTemplates(data);
      };
      fetch();
      return () => { mounted = false; };
    }, [])
  );

  const handleUseTemplate = (template: OrderTemplate) => {
    for (const item of template.items) {
      if (item.isCustomItem) {
        addCustomItem(item.productName, item.quantity, item.unit);
      } else {
        const product = productsData.find(p => p.id === item.productId);
        if (product) addToCart(product as any, item.quantity);
      }
    }
    Alert.alert(
      'Items Added',
      `${template.items.length} items from "${template.name}" added to cart.`,
      [{ text: 'Go to Cart', onPress: () => router.push('/(tabs)/cart') }, { text: 'OK' }]
    );
  };

  const handleDelete = (template: OrderTemplate) => {
    Alert.alert('Delete Template', `Delete "${template.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          await deleteOrderTemplate(template.id);
          setTemplates(prev => prev.filter(t => t.id !== template.id));
        },
      },
    ]);
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order Templates</Text>
      </View>

      {templates.length === 0 ? (
        <View style={styles.empty}>
          <Text style={{ fontSize: 64 }}>{'\ud83d\udccb'}</Text>
          <Text style={styles.emptyTitle}>No templates yet</Text>
          <Text style={styles.emptySub}>
            Save your cart as a template from the cart screen to quickly reorder your favorite items
          </Text>
          <TouchableOpacity style={styles.shopBtn} onPress={() => router.replace('/(tabs)')}>
            <Text style={styles.shopBtnText}>Start Shopping</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <Text style={styles.hint}>Tap "Use" to add all items from a template to your cart</Text>
          {templates.map(template => (
            <View key={template.id} style={styles.templateCard}>
              <View style={styles.templateTop}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.templateName}>{template.name}</Text>
                  <Text style={styles.templateMeta}>
                    {template.items.length} items  {'\u2022'}  {formatDate(template.createdAt)}
                  </Text>
                </View>
                <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(template)}>
                  <Icon name="trash-can-outline" size={18} color={COLORS.status.error} />
                </TouchableOpacity>
              </View>
              <View style={styles.itemsPreview}>
                {template.items.slice(0, 4).map((item, idx) => (
                  item.image ? (
                    <Image key={idx} source={{ uri: item.image }} style={styles.itemThumb} />
                  ) : (
                    <View key={idx} style={styles.itemEmojiWrap}>
                      <Text style={styles.itemEmoji}>{item.emoji}</Text>
                    </View>
                  )
                ))}
                {template.items.length > 4 && (
                  <View style={styles.moreItems}>
                    <Text style={styles.moreText}>+{template.items.length - 4}</Text>
                  </View>
                )}
              </View>
              <TouchableOpacity style={styles.useBtn} onPress={() => handleUseTemplate(template)}>
                <Icon name="cart-plus" size={18} color="#FFF" />
                <Text style={styles.useBtnText}>Use Template</Text>
              </TouchableOpacity>
            </View>
          ))}
          <View style={{ height: 40 }} />
        </ScrollView>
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
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text.primary },
  content: { padding: SPACING.base },
  hint: { fontSize: 13, color: COLORS.text.muted, marginBottom: 12 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 22, fontWeight: '800', color: COLORS.text.primary, marginTop: 16, marginBottom: 8 },
  emptySub: { fontSize: 14, color: COLORS.text.muted, textAlign: 'center', marginBottom: 24, lineHeight: 20 },
  shopBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.full,
    paddingVertical: 14, paddingHorizontal: 32,
  },
  shopBtnText: { color: '#FFF', fontWeight: '700', fontSize: 15 },
  templateCard: {
    backgroundColor: '#FFF', borderRadius: RADIUS.xl, padding: SPACING.base,
    marginBottom: 12, ...SHADOW.sm,
  },
  templateTop: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 },
  templateName: { fontSize: 16, fontWeight: '800', color: COLORS.text.primary },
  templateMeta: { fontSize: 12, color: COLORS.text.muted, marginTop: 3 },
  deleteBtn: { padding: 6 },
  itemsPreview: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 14 },
  itemThumb: { width: 36, height: 36, borderRadius: 8, backgroundColor: '#F7F7F7' },
  itemEmojiWrap: {
    width: 36, height: 36, borderRadius: 8, backgroundColor: '#F7F7F7',
    justifyContent: 'center', alignItems: 'center',
  },
  itemEmoji: { fontSize: 18 },
  moreItems: {
    width: 36, height: 36, borderRadius: 8, backgroundColor: COLORS.background,
    justifyContent: 'center', alignItems: 'center',
  },
  moreText: { fontSize: 11, fontWeight: '700', color: COLORS.text.muted },
  useBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: COLORS.primary, borderRadius: RADIUS.full,
    paddingVertical: 12,
  },
  useBtnText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
});
