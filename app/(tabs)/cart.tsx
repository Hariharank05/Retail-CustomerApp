// app/(tabs)/cart.tsx - Cart Screen
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, SafeAreaView, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOW } from '@/src/utils/theme';
import { useCart } from '@/context/CartContext';
import deliverySlotsData from '@/data/deliverySlots.json';

export default function CartScreen() {
  const router = useRouter();
  const {
    cartItems, updateQuantity, removeFromCart,
    getSubtotal, getTotal, getDeliveryFee,
    applyCoupon, couponCode, discount, selectedSlot, setSelectedSlot,
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState('');

  const handleCoupon = () => {
    const res = applyCoupon(couponInput.toUpperCase());
    setCouponMsg(res.message);
  };

  if (cartItems.length === 0) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>My Cart</Text>
        </View>
        <View style={styles.empty}>
          <Text style={{ fontSize: 72 }}>{'\ud83d\uded2'}</Text>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptySub}>Add items from the store to get started</Text>
          <TouchableOpacity style={styles.shopBtn} onPress={() => router.replace('/(tabs)')}>
            <LinearGradient colors={COLORS.gradient.primary} style={styles.shopBtnGrad}>
              <Text style={styles.shopBtnText}>Start Shopping</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Cart</Text>
        <Text style={styles.headerSub}>{cartItems.length} items</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Items */}
        <View style={styles.card}>
          {cartItems.map((item, index) => (
            <View key={item.id}>
              <View style={styles.cartItem}>
                <Text style={styles.itemEmoji}>{item.emoji}</Text>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemUnit}>{item.unit}</Text>
                  <Text style={styles.itemPrice}>{'\u20B9'}{item.price * item.quantity}</Text>
                </View>
                <View style={styles.qtyControl}>
                  <TouchableOpacity onPress={() => updateQuantity(item.id, item.quantity - 1)} style={styles.qtyBtn}>
                    <Icon name="minus" size={14} color={COLORS.primary} />
                  </TouchableOpacity>
                  <Text style={styles.qtyText}>{item.quantity}</Text>
                  <TouchableOpacity onPress={() => updateQuantity(item.id, item.quantity + 1)} style={styles.qtyBtn}>
                    <Icon name="plus" size={14} color={COLORS.primary} />
                  </TouchableOpacity>
                </View>
                <TouchableOpacity onPress={() => removeFromCart(item.id)} style={styles.deleteBtn}>
                  <Icon name="trash-can-outline" size={18} color="#F44336" />
                </TouchableOpacity>
              </View>
              {index < cartItems.length - 1 && <View style={styles.divider} />}
            </View>
          ))}
        </View>

        {/* AI Suggestion */}
        <View style={styles.aiBox}>
          <Text style={styles.aiTitle}>{'\ud83e\udd16'} AI Suggestions</Text>
          <Text style={styles.aiSub}>Based on your cart, you might also want:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {[{ name: 'Butter', emoji: '\ud83e\uddc8', price: 50 }, { name: 'Jam', emoji: '\ud83c\udf53', price: 80 }, { name: 'Eggs', emoji: '\ud83e\udd5a', price: 90 }].map(p => (
              <TouchableOpacity key={p.name} style={styles.suggestCard}>
                <Text style={{ fontSize: 28 }}>{p.emoji}</Text>
                <Text style={styles.suggestName}>{p.name}</Text>
                <Text style={styles.suggestPrice}>{'\u20B9'}{p.price}</Text>
                <View style={styles.addSmallBtn}><Icon name="plus" size={12} color="#FFF" /></View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Delivery Slot */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>{'\ud83d\ude9a'} Delivery Slot</Text>
          <View style={styles.slotsRow}>
            {deliverySlotsData.map(slot => (
              <TouchableOpacity
                key={slot.id}
                style={[styles.slot, selectedSlot === slot.id && styles.slotActive]}
                onPress={() => setSelectedSlot(slot.id)}
              >
                <Text>{slot.icon}</Text>
                <Text style={[styles.slotLabel, selectedSlot === slot.id && styles.slotLabelActive]}>{slot.label}</Text>
                <Text style={styles.slotSub}>{slot.sub}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Coupon */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>{'\ud83c\udff7\ufe0f'} Apply Coupon</Text>
          <View style={styles.couponRow}>
            <TextInput
              style={styles.couponInput}
              placeholder="Enter coupon code"
              placeholderTextColor={COLORS.text.muted}
              value={couponInput}
              onChangeText={setCouponInput}
              autoCapitalize="characters"
            />
            <TouchableOpacity style={styles.applyBtn} onPress={handleCoupon}>
              <Text style={styles.applyText}>Apply</Text>
            </TouchableOpacity>
          </View>
          {couponMsg ? <Text style={[styles.couponMsg, { color: discount > 0 ? COLORS.status.success : COLORS.status.error }]}>{couponMsg}</Text> : null}
          <Text style={styles.couponHint}>Try: FIRST10, SAVE50, FRESH20</Text>
        </View>

        {/* Bill Summary */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>{'\ud83d\udcb0'} Bill Summary</Text>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Subtotal</Text>
            <Text style={styles.billValue}>{'\u20B9'}{getSubtotal()}</Text>
          </View>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Delivery Fee</Text>
            <Text style={[styles.billValue, getDeliveryFee() === 0 && { color: COLORS.status.success }]}>
              {getDeliveryFee() === 0 ? 'FREE' : `\u20B9${getDeliveryFee()}`}
            </Text>
          </View>
          {discount > 0 && (
            <View style={styles.billRow}>
              <Text style={[styles.billLabel, { color: COLORS.status.success }]}>Discount ({couponCode})</Text>
              <Text style={[styles.billValue, { color: COLORS.status.success }]}>-{'\u20B9'}{discount}</Text>
            </View>
          )}
          <View style={[styles.billRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{'\u20B9'}{getTotal()}</Text>
          </View>
          {getSubtotal() < 500 && (
            <Text style={styles.freeDeliveryHint}>
              Add {'\u20B9'}{500 - getSubtotal()} more for FREE delivery!
            </Text>
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Checkout Footer */}
      <View style={styles.footer}>
        <View>
          <Text style={styles.footerTotal}>{'\u20B9'}{getTotal()}</Text>
          <Text style={styles.footerItems}>{cartItems.length} items</Text>
        </View>
        <TouchableOpacity style={styles.checkoutBtn} onPress={() => router.push('/checkout')}>
          <LinearGradient colors={COLORS.gradient.primary} style={styles.checkoutGrad}>
            <Text style={styles.checkoutText}>Proceed to Checkout</Text>
            <Icon name="arrow-right" size={18} color="#FFF" />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: { backgroundColor: '#FFF', paddingHorizontal: SPACING.base, paddingVertical: SPACING.base, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  headerTitle: { fontSize: 22, fontWeight: '800', color: COLORS.text.primary },
  headerSub: { fontSize: 13, color: COLORS.text.muted },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 22, fontWeight: '800', color: COLORS.text.primary, marginTop: 16, marginBottom: 8 },
  emptySub: { fontSize: 14, color: COLORS.text.muted, textAlign: 'center', marginBottom: 24 },
  shopBtn: { borderRadius: RADIUS.full, overflow: 'hidden' },
  shopBtnGrad: { paddingVertical: 14, paddingHorizontal: 32 },
  shopBtnText: { color: '#FFF', fontWeight: '700', fontSize: 15 },
  card: { backgroundColor: '#FFF', marginHorizontal: SPACING.base, marginTop: SPACING.md, borderRadius: RADIUS.lg, padding: SPACING.base, ...SHADOW.sm },
  cartItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  itemEmoji: { fontSize: 32, marginRight: 12 },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 14, fontWeight: '700', color: COLORS.text.primary },
  itemUnit: { fontSize: 11, color: COLORS.text.muted, marginBottom: 2 },
  itemPrice: { fontSize: 14, fontWeight: '700', color: COLORS.primary },
  qtyControl: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    borderWidth: 1.5, borderColor: COLORS.primary, borderRadius: RADIUS.full,
    paddingHorizontal: 8, paddingVertical: 4, marginRight: 8,
  },
  qtyBtn: { padding: 2 },
  qtyText: { fontSize: 14, fontWeight: '700', color: COLORS.primary, minWidth: 16, textAlign: 'center' },
  deleteBtn: { padding: 4 },
  divider: { height: 1, backgroundColor: COLORS.divider, marginVertical: 4 },
  aiBox: { backgroundColor: '#E8F5E9', marginHorizontal: SPACING.base, marginTop: SPACING.md, borderRadius: RADIUS.lg, padding: SPACING.base },
  aiTitle: { fontSize: 15, fontWeight: '800', color: COLORS.primary, marginBottom: 4 },
  aiSub: { fontSize: 12, color: COLORS.text.secondary, marginBottom: 12 },
  suggestCard: { backgroundColor: '#FFF', borderRadius: RADIUS.md, padding: 10, marginRight: 10, alignItems: 'center', width: 80, ...SHADOW.sm },
  suggestName: { fontSize: 11, fontWeight: '600', color: COLORS.text.primary, marginTop: 4 },
  suggestPrice: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  addSmallBtn: { marginTop: 4, width: 20, height: 20, borderRadius: 10, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center' },
  sectionLabel: { fontSize: 15, fontWeight: '800', color: COLORS.text.primary, marginBottom: 12 },
  slotsRow: { flexDirection: 'row', gap: 8 },
  slot: { flex: 1, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, padding: 8, alignItems: 'center' },
  slotActive: { borderColor: COLORS.primary, backgroundColor: '#E8F5E9' },
  slotLabel: { fontSize: 12, fontWeight: '700', color: COLORS.text.secondary, marginTop: 2 },
  slotLabelActive: { color: COLORS.primary },
  slotSub: { fontSize: 9, color: COLORS.text.muted, textAlign: 'center', marginTop: 1 },
  couponRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  couponInput: { flex: 1, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 12, fontSize: 14, color: COLORS.text.primary },
  applyBtn: { backgroundColor: COLORS.primary, borderRadius: RADIUS.md, paddingHorizontal: 16, justifyContent: 'center' },
  applyText: { color: '#FFF', fontWeight: '700' },
  couponMsg: { fontSize: 12, marginBottom: 4 },
  couponHint: { fontSize: 11, color: COLORS.text.muted },
  billRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  billLabel: { fontSize: 14, color: COLORS.text.secondary },
  billValue: { fontSize: 14, fontWeight: '600', color: COLORS.text.primary },
  totalRow: { borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 10, marginTop: 4 },
  totalLabel: { fontSize: 16, fontWeight: '800', color: COLORS.text.primary },
  totalValue: { fontSize: 18, fontWeight: '800', color: COLORS.primary },
  freeDeliveryHint: { fontSize: 12, color: COLORS.accent, fontWeight: '600', marginTop: 6 },
  footer: {
    backgroundColor: '#FFF', flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingHorizontal: SPACING.base, paddingVertical: SPACING.md,
    borderTopWidth: 1, borderTopColor: COLORS.border, ...SHADOW.lg,
  },
  footerTotal: { fontSize: 20, fontWeight: '800', color: COLORS.primary },
  footerItems: { fontSize: 12, color: COLORS.text.muted },
  checkoutBtn: { borderRadius: RADIUS.full, overflow: 'hidden' },
  checkoutGrad: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 14, paddingHorizontal: 20 },
  checkoutText: { color: '#FFF', fontWeight: '700', fontSize: 15 },
});
