// app/(tabs)/cart.tsx - Cart Screen (Blinkit-style)
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Image, StatusBar, Alert, Modal,
} from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOW } from '@/src/utils/theme';
import { useCart, parseProductUnit, isDivisibleProduct, getQuantityOptions, formatQuantityLabel, calcSubunitPrice } from '@/context/CartContext';
import { createOrderTemplate } from '@/src/utils/localJsonStorage';
import { getCutLabel, getCutFee } from '@/data/cutTypes';
import deliverySlotsData from '@/data/deliverySlots.json';
import productsData from '@/data/products.json';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

export default function CartScreen() {
  const router = useRouter();
  const {
    cartItems, addToCart, addCustomItem, updateQuantity, updateWeight, removeFromCart,
    getSubtotal, getTotal, getDeliveryFee,
    applyCoupon, couponCode, discount, selectedSlot, setSelectedSlot,
  } = useCart();

  const cartItemIds = cartItems.map(i => i.id);
  const suggestProducts = productsData
    .filter(p => !cartItemIds.includes(p.id) && p.price != null && !p.priceOnRequest)
    .slice(0, 3);

  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState('');
  const [customItemText, setCustomItemText] = useState('');
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [templateName, setTemplateName] = useState('');

  const handleCoupon = () => {
    const res = applyCoupon(couponInput.toUpperCase());
    setCouponMsg(res.message);
  };

  if (cartItems.length === 0) {
    return (
      <SafeAreaView style={styles.safe} edges={[]}>
        <LinearGradient colors={['#B8E0CF', '#D6EFE3'] as const} style={styles.header}>
          <Text style={styles.headerTitle}>My Cart</Text>
        </LinearGradient>
        <View style={styles.empty}>
          <Text style={{ fontSize: 72 }}>{'\ud83d\uded2'}</Text>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptySub}>Add items from the store to get started</Text>
          <TouchableOpacity style={styles.shopBtn} onPress={() => router.replace('/(tabs)')}>
            <Text style={styles.shopBtnText}>Start Shopping</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={[]}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <LinearGradient colors={['#B8E0CF', '#D6EFE3'] as const} style={styles.header}>
        <Text style={styles.headerTitle}>My Cart</Text>
        <Text style={styles.headerSub}>{cartItems.length} items</Text>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Items */}
        <View style={[styles.card, cartItems.length > 4 && { maxHeight: 340 }]}>
          <ScrollView nestedScrollEnabled showsVerticalScrollIndicator={cartItems.length > 4}>
            {cartItems.map((item, index) => {
              const info = parseProductUnit(item.unit);
              const divisible = isDivisibleProduct(item.unit);
              const options = getQuantityOptions(info);
              const unitPrice = divisible && item.selectedWeight
                ? calcSubunitPrice(item.price ?? 0, info.baseValue, item.selectedWeight)
                : (item.price ?? 0);
              const isPOR = item.priceOnRequest || item.price == null || item.price === 0;
              return (
                <View key={item.id}>
                  <View style={styles.cartItem}>
                    {item.isCustomItem ? (
                      <View style={styles.customItemIcon}>
                        <Icon name="text-box-outline" size={22} color={COLORS.primary} />
                      </View>
                    ) : (
                      <Image source={{ uri: item.image }} style={styles.itemImage} />
                    )}
                    <View style={styles.itemInfo}>
                      <Text style={styles.itemName}>{item.name}</Text>
                      {item.selectedBrand && (
                        <Text style={styles.itemBrand}>{item.selectedBrand}</Text>
                      )}
                      <Text style={styles.itemUnit}>
                        {divisible && item.selectedWeight ? formatQuantityLabel(item.selectedWeight, info) : item.unit}
                        {' x '}{item.quantity}
                      </Text>
                      {divisible && item.selectedWeight && options.length > 0 && (
                        <View style={styles.weightChipsRow}>
                          {options.map(opt => (
                            <TouchableOpacity
                              key={opt.value}
                              style={[styles.weightMiniChip, item.selectedWeight === opt.value && styles.weightMiniChipActive]}
                              onPress={() => updateWeight(item.id, opt.value)}
                            >
                              <Text style={[styles.weightMiniChipText, item.selectedWeight === opt.value && styles.weightMiniChipTextActive]}>
                                {opt.label}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                      )}
                      {item.cutType && (
                        <View style={styles.cutBadge}>
                          <Text style={styles.cutBadgeText}>{getCutLabel(item.cutType)} (+{'\u20B9'}{getCutFee(item.cutType)})</Text>
                        </View>
                      )}
                      <Text style={styles.itemPrice}>
                        {isPOR
                          ? 'Price on request'
                          : `${'\u20B9'}${unitPrice * item.quantity + getCutFee(item.cutType) * item.quantity}`}
                      </Text>
                    </View>
                    <View style={styles.qtyControl}>
                      <TouchableOpacity onPress={() => updateQuantity(item.id, item.quantity - 1)} style={styles.qtyBtn}>
                        <Icon name="minus" size={14} color="#FFF" />
                      </TouchableOpacity>
                      <Text style={styles.qtyText}>{item.quantity}</Text>
                      <TouchableOpacity onPress={() => updateQuantity(item.id, item.quantity + 1)} style={styles.qtyBtn}>
                        <Icon name="plus" size={14} color="#FFF" />
                      </TouchableOpacity>
                    </View>
                    <TouchableOpacity onPress={() => removeFromCart(item.id)} style={styles.deleteBtn}>
                      <Icon name="trash-can-outline" size={18} color={COLORS.status.error} />
                    </TouchableOpacity>
                  </View>
                  {index < cartItems.length - 1 && <View style={styles.divider} />}
                </View>
              );
            })}
          </ScrollView>
        </View>

        {/* Add Custom Item */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Add Custom Item</Text>
          <Text style={styles.customHint}>Type any item you need (e.g., "1kg basmati rice", "Colgate toothpaste large")</Text>
          <View style={styles.customRow}>
            <TextInput
              style={styles.customInput}
              placeholder="Type item name or description..."
              placeholderTextColor={COLORS.text.muted}
              value={customItemText}
              onChangeText={setCustomItemText}
              returnKeyType="done"
              onSubmitEditing={() => {
                if (customItemText.trim()) {
                  addCustomItem(customItemText.trim());
                  setCustomItemText('');
                }
              }}
            />
            <TouchableOpacity
              style={[styles.customAddBtn, !customItemText.trim() && styles.customAddBtnDisabled]}
              onPress={() => {
                if (customItemText.trim()) {
                  addCustomItem(customItemText.trim());
                  setCustomItemText('');
                }
              }}
              disabled={!customItemText.trim()}
            >
              <Icon name="plus" size={18} color="#FFF" />
            </TouchableOpacity>
          </View>
          <Text style={styles.customNote}>Custom items will be sent to the store for pricing</Text>
        </View>

        {/* You might also like */}
        <View style={styles.suggestBox}>
          <Text style={styles.suggestTitle}>You might also like</Text>
          <Text style={styles.suggestSub}>Based on your cart items</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {suggestProducts.map(p => (
              <TouchableOpacity key={p.id} style={styles.suggestCard}>
                <Image source={{ uri: p.image }} style={styles.suggestImage} />
                <Text style={styles.suggestName}>{p.name}</Text>
                <Text style={styles.suggestPrice}>{'\u20B9'}{p.price}</Text>
                <TouchableOpacity style={styles.suggestAddBtn} onPress={() => addToCart(p as any)}>
                  <Text style={styles.suggestAddText}>ADD</Text>
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Delivery Slot */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Delivery Slot</Text>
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
          <Text style={styles.sectionLabel}>Apply Coupon</Text>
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
          <Text style={styles.sectionLabel}>Bill Summary</Text>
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

        {/* Save as Template */}
        <TouchableOpacity style={styles.saveTemplateBtn} onPress={() => {
          setTemplateName('');
          setShowTemplateModal(true);
        }}>
          <Icon name="content-save-outline" size={18} color={COLORS.primary} />
          <Text style={styles.saveTemplateText}>Save as Template</Text>
        </TouchableOpacity>

        <View style={{ height: 16 }} />
      </ScrollView>

      {/* Checkout Footer */}
      <View style={styles.footer}>
        <View>
          <Text style={styles.footerTotal}>{'\u20B9'}{getTotal()}</Text>
          <Text style={styles.footerItems}>{cartItems.length} items</Text>
        </View>
        <TouchableOpacity style={styles.checkoutBtn} onPress={() => router.push('/checkout')}>
          <Text style={styles.checkoutText}>Proceed to Checkout</Text>
          <Icon name="arrow-right" size={18} color="#FFF" />
        </TouchableOpacity>
      </View>

      {/* Save Template Modal */}
      <Modal visible={showTemplateModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Save as Template</Text>
            <Text style={styles.modalSub}>Give your template a name</Text>
            <TextInput
              style={styles.modalInput}
              placeholder='E.g., "Weekly Groceries"'
              placeholderTextColor={COLORS.text.muted}
              value={templateName}
              onChangeText={setTemplateName}
              autoFocus
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setShowTemplateModal(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalSave, !templateName.trim() && styles.modalSaveDisabled]}
                disabled={!templateName.trim()}
                onPress={async () => {
                  await createOrderTemplate(templateName.trim(), cartItems);
                  setShowTemplateModal(false);
                  Alert.alert('Template Saved!', `"${templateName.trim()}" saved with ${cartItems.length} items.`);
                }}
              >
                <Text style={styles.modalSaveText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingHorizontal: SPACING.base, paddingVertical: SPACING.base, paddingTop: 44 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: COLORS.text.primary },
  headerSub: { fontSize: 13, color: COLORS.text.muted },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 22, fontWeight: '800', color: COLORS.text.primary, marginTop: 16, marginBottom: 8 },
  emptySub: { fontSize: 14, color: COLORS.text.muted, textAlign: 'center', marginBottom: 24 },
  shopBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.full,
    paddingVertical: 14, paddingHorizontal: 32,
    ...SHADOW.sm,
  },
  shopBtnText: { color: '#FFF', fontWeight: '700', fontSize: 15 },
  card: { backgroundColor: '#FFF', marginHorizontal: SPACING.base, marginTop: SPACING.base, borderRadius: RADIUS.xl, padding: SPACING.base, ...SHADOW.sm },
  cartItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  itemImage: { width: 48, height: 48, borderRadius: RADIUS.md, marginRight: 12, backgroundColor: '#F7F7F7' },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 14, fontWeight: '700', color: COLORS.text.primary },
  itemBrand: { fontSize: 11, fontWeight: '600', color: COLORS.primary, marginTop: 1 },
  itemUnit: { fontSize: 11, color: COLORS.text.muted, marginBottom: 2 },
  itemPrice: { fontSize: 14, fontWeight: '700', color: COLORS.text.primary },
  qtyControl: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.primary, borderRadius: RADIUS.sm,
    paddingHorizontal: 2, paddingVertical: 2, marginRight: 8,
  },
  qtyBtn: { padding: 4 },
  qtyText: { fontSize: 13, fontWeight: '700', color: '#FFF', minWidth: 20, textAlign: 'center' },
  deleteBtn: { padding: 4 },
  weightChipsRow: { flexDirection: 'row', gap: 4, marginTop: 4, marginBottom: 2 },
  weightMiniChip: {
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.sm,
    borderWidth: 1, borderColor: COLORS.border, backgroundColor: '#F7F7F7',
  },
  weightMiniChipActive: { borderColor: COLORS.primary, backgroundColor: '#EAF7EB' },
  weightMiniChipText: { fontSize: 10, fontWeight: '600', color: COLORS.text.muted },
  weightMiniChipTextActive: { color: COLORS.primary, fontWeight: '700' },
  cutBadge: {
    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start',
    backgroundColor: '#FFF3E0', borderRadius: RADIUS.sm,
    paddingHorizontal: 6, paddingVertical: 2, marginTop: 3,
  },
  cutBadgeText: { fontSize: 10, fontWeight: '700', color: '#E65100' },
  divider: { height: 1, backgroundColor: COLORS.divider, marginVertical: 4 },

  suggestBox: { marginHorizontal: SPACING.base, marginTop: SPACING.base, borderRadius: RADIUS.xl, padding: SPACING.base, backgroundColor: '#FFF', ...SHADOW.sm },
  suggestTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text.primary, marginBottom: 2 },
  suggestSub: { fontSize: 12, color: COLORS.text.secondary, marginBottom: 12 },
  suggestCard: { backgroundColor: '#F7F7F7', borderRadius: RADIUS.md, padding: 10, marginRight: 10, alignItems: 'center', width: 90, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden' },
  suggestImage: { width: 48, height: 48, borderRadius: RADIUS.sm },
  suggestName: { fontSize: 11, fontWeight: '600', color: COLORS.text.primary, marginTop: 4 },
  suggestPrice: { fontSize: 12, fontWeight: '700', color: COLORS.text.primary },
  suggestAddBtn: { marginTop: 6, borderWidth: 1.5, borderColor: COLORS.primary, borderRadius: RADIUS.sm, paddingHorizontal: 10, paddingVertical: 2 },
  suggestAddText: { fontSize: 10, fontWeight: '800', color: COLORS.primary },

  sectionLabel: { fontSize: 15, fontWeight: '800', color: COLORS.text.primary, marginBottom: 12 },
  slotsRow: { flexDirection: 'row', gap: 8 },
  slot: { flex: 1, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, padding: 8, alignItems: 'center' },
  slotActive: { borderColor: COLORS.primary, backgroundColor: '#EAF7EB' },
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
  freeDeliveryHint: { fontSize: 12, color: COLORS.status.warning, fontWeight: '600', marginTop: 6 },
  footer: {
    backgroundColor: '#FFF', flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingHorizontal: SPACING.base, paddingVertical: SPACING.md,
    ...SHADOW.md,
  },
  footerTotal: { fontSize: 20, fontWeight: '800', color: COLORS.text.primary },
  footerItems: { fontSize: 12, color: COLORS.text.muted },
  checkoutBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: COLORS.primary, borderRadius: RADIUS.full,
    paddingVertical: 14, paddingHorizontal: 20,
  },
  checkoutText: { color: '#FFF', fontWeight: '700', fontSize: 15 },

  customHint: { fontSize: 12, color: COLORS.text.muted, marginBottom: 10, lineHeight: 17 },
  customRow: { flexDirection: 'row', gap: 8 },
  customInput: { flex: 1, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 12, fontSize: 14, color: COLORS.text.primary },
  customAddBtn: { width: 44, height: 44, borderRadius: RADIUS.md, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center' },
  customAddBtnDisabled: { backgroundColor: COLORS.border },
  customNote: { fontSize: 11, color: COLORS.text.muted, fontStyle: 'italic', marginTop: 8 },
  customItemIcon: { width: 48, height: 48, borderRadius: RADIUS.md, marginRight: 12, backgroundColor: '#EDE7F6', justifyContent: 'center', alignItems: 'center' },

  saveTemplateBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    marginHorizontal: SPACING.base, marginTop: SPACING.base,
    backgroundColor: '#FFF', borderRadius: RADIUS.full, paddingVertical: 12,
    borderWidth: 1.5, borderColor: COLORS.primary,
  },
  saveTemplateText: { fontSize: 14, fontWeight: '700', color: COLORS.primary },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 30 },
  modalCard: { backgroundColor: '#FFF', borderRadius: RADIUS.xl, padding: SPACING.lg, width: '100%' },
  modalTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text.primary, marginBottom: 4 },
  modalSub: { fontSize: 13, color: COLORS.text.muted, marginBottom: 16 },
  modalInput: { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: COLORS.text.primary, marginBottom: 20 },
  modalActions: { flexDirection: 'row', gap: 10 },
  modalCancel: { flex: 1, paddingVertical: 12, borderRadius: RADIUS.full, borderWidth: 1.5, borderColor: COLORS.border, alignItems: 'center' },
  modalCancelText: { fontSize: 14, fontWeight: '700', color: COLORS.text.secondary },
  modalSave: { flex: 1, paddingVertical: 12, borderRadius: RADIUS.full, backgroundColor: COLORS.primary, alignItems: 'center' },
  modalSaveDisabled: { backgroundColor: COLORS.border },
  modalSaveText: { fontSize: 14, fontWeight: '700', color: '#FFF' },
});
