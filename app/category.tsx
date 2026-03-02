// app/category.tsx - Category Products Screen
import React from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Image, SafeAreaView, StatusBar,
} from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOW } from '@/src/utils/theme';
import { useCart } from '@/context/CartContext';
import productsData from '@/data/products.json';

export default function CategoryScreen() {
  const router = useRouter();
  const { id, name } = useLocalSearchParams<{ id: string; name: string }>();
  const { addToCart, cartItems, updateQuantity } = useCart();

  const products = productsData.filter(p => p.category === name);

  const renderProduct = ({ item }: { item: any }) => {
    const cartItem = cartItems.find(i => i.id === item.id);
    const qty = cartItem?.quantity || 0;

    return (
      <TouchableOpacity
        style={styles.productCard}
        activeOpacity={0.8}
        onPress={() => router.push({ pathname: '/product-detail', params: { id: item.id } })}
      >
        <View style={styles.imageWrap}>
          <Image source={{ uri: item.image }} style={styles.productImage} />
          {item.discount && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{item.discount}</Text>
            </View>
          )}
        </View>
        <Text style={styles.productName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.productUnit}>{item.unit}</Text>
        <View style={styles.productBottom}>
          <Text style={styles.productPrice}>{'\u20B9'}{item.price}</Text>
          {qty === 0 ? (
            <TouchableOpacity style={styles.addBtn} onPress={() => addToCart(item)}>
              <Icon name="plus" size={16} color="#FFF" />
            </TouchableOpacity>
          ) : (
            <View style={styles.qtyControl}>
              <TouchableOpacity onPress={() => updateQuantity(item.id, qty - 1)} style={styles.qtyBtn}>
                <Icon name="minus" size={12} color={COLORS.primary} />
              </TouchableOpacity>
              <Text style={styles.qtyText}>{qty}</Text>
              <TouchableOpacity onPress={() => addToCart(item)} style={styles.qtyBtn}>
                <Icon name="plus" size={12} color={COLORS.primary} />
              </TouchableOpacity>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>{name || 'Category'}</Text>
        <Text style={styles.count}>{products.length} items</Text>
      </View>
      {products.length === 0 ? (
        <View style={styles.empty}>
          <Text style={{ fontSize: 64 }}>{'\ud83d\udd0d'}</Text>
          <Text style={styles.emptyTitle}>No products found</Text>
          <Text style={styles.emptySub}>Check back soon for new additions</Text>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={item => item.id}
          renderItem={renderProduct}
          numColumns={2}
          contentContainerStyle={styles.list}
          columnWrapperStyle={styles.row}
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
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  back: { marginRight: SPACING.md },
  title: { fontSize: 18, fontWeight: '800', color: COLORS.text.primary, flex: 1 },
  count: { fontSize: 13, color: COLORS.text.muted },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text.primary, marginTop: 16 },
  emptySub: { fontSize: 14, color: COLORS.text.muted, textAlign: 'center' },
  list: { padding: SPACING.base },
  row: { gap: 12 },
  productCard: {
    flex: 1, backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    padding: SPACING.md, marginBottom: 12, ...SHADOW.sm,
    borderWidth: 1, borderColor: COLORS.border,
  },
  imageWrap: { position: 'relative', marginBottom: 8 },
  productImage: { width: '100%', height: 100, borderRadius: RADIUS.md },
  discountBadge: {
    position: 'absolute', top: 0, right: 0,
    backgroundColor: COLORS.accent, borderRadius: RADIUS.sm,
    paddingHorizontal: 5, paddingVertical: 2,
  },
  discountText: { fontSize: 8, color: '#FFF', fontWeight: '700' },
  productName: { fontSize: 13, fontWeight: '700', color: COLORS.text.primary, marginBottom: 2 },
  productUnit: { fontSize: 11, color: COLORS.text.muted, marginBottom: 8 },
  productBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  productPrice: { fontSize: 15, fontWeight: '800', color: COLORS.primary },
  addBtn: {
    width: 28, height: 28, borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center',
  },
  qtyControl: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    borderWidth: 1.5, borderColor: COLORS.primary, borderRadius: RADIUS.full,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  qtyBtn: { padding: 2 },
  qtyText: { fontSize: 12, fontWeight: '700', color: COLORS.primary, minWidth: 14, textAlign: 'center' },
});
