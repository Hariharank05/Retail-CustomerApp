// app/checkout.tsx - Checkout Screen (Blinkit-style)
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Image, StatusBar, Alert,
} from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOW } from '@/src/utils/theme';
import { useCart, parseProductUnit, isDivisibleProduct, formatQuantityLabel, calcSubunitPrice } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useQuotations } from '@/context/QuotationContext';
import { getCutLabel, getCutFee } from '@/data/cutTypes';
import deliverySlotsData from '@/data/deliverySlots.json';
import productsData from '@/data/products.json';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { createAndStoreOrder } from '@/src/utils/localJsonStorage';

export default function CheckoutScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const {
    cartItems, selectedSlot, setSelectedSlot,
    orderType, setOrderType,
    couponCode, discount, getSubtotal, getDeliveryFee, getTotal,
    getItemCount, clearCart, applyCoupon,
  } = useCart();
  const { addQuotation } = useQuotations();

  const isPriceOnRequestItem = (item: typeof cartItems[number]) => {
    if (item.isCustomItem) return true;
    const product = productsData.find(p => p.id === item.id);
    return !!product?.priceOnRequest || product?.price == null || product?.price === 0;
  };

  const hasPriceOnRequest = cartItems.some(item => isPriceOnRequestItem(item));
  const priceOnRequestItems = cartItems.filter(item => {
    return isPriceOnRequestItem(item);
  });

  const insets = useSafeAreaInsets();
  const [couponInput, setCouponInput] = useState(couponCode);
  const [couponMsg, setCouponMsg] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [instructions, setInstructions] = useState('');

  const subtotal = getSubtotal();
  const deliveryFee = getDeliveryFee();
  const total = getTotal();
  const cuttingTotal = cartItems.reduce((s, i) => s + getCutFee(i.cutType) * i.quantity, 0);

  const handleApplyCoupon = () => {
    const result = applyCoupon(couponInput);
    setCouponMsg(result.message);
  };

  const handlePlaceOrder = async () => {
    if (!selectedSlot) {
      Alert.alert(
        orderType === 'pickup' ? 'Select Pickup Slot' : 'Select Delivery Slot',
        orderType === 'pickup' ? 'Please choose a pickup time slot.' : 'Please choose a delivery time slot.'
      );
      return;
    }

    await createAndStoreOrder({
      items: cartItems,
      subtotal,
      deliveryFee,
      discount,
      couponCode,
      selectedSlot,
      address: user?.address,
      orderType,
    });

    Alert.alert(
      'Order Placed!',
      orderType === 'pickup'
        ? `Your pickup order of ${getItemCount()} items totaling \u20B9${total} has been placed! Collect from store when ready.`
        : `Your order of ${getItemCount()} items totaling \u20B9${total} has been placed successfully!`,
      [{
        text: 'OK',
        onPress: () => {
          clearCart();
          router.replace('/(tabs)/orders');
        },
      }]
    );
  };

  const handlePlaceOrderWithoutQuote = () => {
    Alert.alert(
      'Place Order Without Quote?',
      'Some items have price on request. Final bill may be updated by the store before delivery. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Place Order',
          onPress: () => {
            void handlePlaceOrder();
          },
        },
      ]
    );
  };

  const handleRequestQuote = () => {
    if (!selectedSlot) {
      Alert.alert(
        orderType === 'pickup' ? 'Select Pickup Slot' : 'Select Delivery Slot',
        orderType === 'pickup' ? 'Please choose a pickup time slot.' : 'Please choose a delivery time slot.'
      );
      return;
    }

    const quotation = addQuotation({
      items: cartItems.map(item => ({
        productId: item.id,
        productName: item.name,
        emoji: item.emoji,
        image: item.image,
        quantity: item.quantity,
        unit: item.unit,
        estimatedPrice: item.price != null ? item.price * item.quantity : 0,
      })),
      status: 'pending',
      totalEstimated: subtotal,
      deliverySlot: selectedSlot,
      deliveryAddress: user?.address || '42, Anna Nagar, Coimbatore',
      note: instructions || undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    Alert.alert(
      'Quote Requested!',
      `Your price quote request (${quotation.id}) for ${getItemCount()} items has been sent to the store. You'll be notified once the store responds.`,
      [{
        text: 'View Quotations',
        onPress: () => {
          clearCart();
          router.replace('/quotation-list' as any);
        },
      }]
    );
  };

  if (cartItems.length === 0) {
    return (
      <SafeAreaView style={styles.safe} edges={[]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.back}>
            <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Checkout</Text>
        </View>
        <View style={styles.empty}>
          <Text style={{ fontSize: 64 }}>{'\ud83d\uded2'}</Text>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <TouchableOpacity onPress={() => router.replace('/(tabs)')}>
            <Text style={styles.emptyLink}>Go shopping</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={[]}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Order Type Toggle */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="swap-horizontal" size={20} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Order Type</Text>
          </View>
          <View style={styles.orderTypeRow}>
            <TouchableOpacity
              style={[styles.orderTypeCard, orderType === 'delivery' && styles.orderTypeSelected]}
              onPress={() => setOrderType('delivery')}
            >
              <Icon name="truck-delivery-outline" size={24} color={orderType === 'delivery' ? COLORS.primary : COLORS.text.muted} />
              <Text style={[styles.orderTypeLabel, orderType === 'delivery' && styles.orderTypeLabelSelected]}>Home Delivery</Text>
              <Text style={styles.orderTypeSub}>Delivered to your door</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.orderTypeCard, orderType === 'pickup' && styles.orderTypeSelected]}
              onPress={() => setOrderType('pickup')}
            >
              <Icon name="store-outline" size={24} color={orderType === 'pickup' ? COLORS.primary : COLORS.text.muted} />
              <Text style={[styles.orderTypeLabel, orderType === 'pickup' && styles.orderTypeLabelSelected]}>Shop Pickup</Text>
              <Text style={styles.orderTypeSub}>Collect from store</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Delivery Address / Pickup Store */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name={orderType === 'pickup' ? 'store' : 'map-marker'} size={20} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>{orderType === 'pickup' ? 'Pickup Store' : 'Delivery Address'}</Text>
          </View>
          <View style={styles.addressCard}>
            <View style={styles.addressRow}>
              <Icon name={orderType === 'pickup' ? 'store-outline' : 'home-outline'} size={18} color={COLORS.text.secondary} />
              <View style={{ flex: 1, marginLeft: 10 }}>
                {orderType === 'pickup' ? (
                  <>
                    <Text style={styles.addressName}>Fresh & More</Text>
                    <Text style={styles.addressText}>Main Street, Coimbatore</Text>
                    <Text style={styles.addressPhone}>Open: 8AM - 9PM</Text>
                  </>
                ) : (
                  <>
                    <Text style={styles.addressName}>{user?.name || 'Customer'}</Text>
                    <Text style={styles.addressText}>{user?.address || '42, Anna Nagar, Coimbatore'}</Text>
                    <Text style={styles.addressPhone}>{user?.phone || '9876543210'}</Text>
                  </>
                )}
              </View>
            </View>
          </View>
        </View>

        {/* Order Summary */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="cart-outline" size={20} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Order Summary ({getItemCount()} items)</Text>
          </View>
          {cartItems.map(item => {
            const isPOR = isPriceOnRequestItem(item);
            const info = parseProductUnit(item.unit);
            const divisible = isDivisibleProduct(item.unit);
            const unitPrice = divisible && item.selectedWeight
              ? calcSubunitPrice(item.price ?? 0, info.baseValue, item.selectedWeight)
              : (item.price ?? 0);
            return (
              <View key={item.id} style={styles.itemRow}>
                {item.isCustomItem ? (
                  <View style={styles.customItemIcon}>
                    <Icon name="text-box-outline" size={18} color={COLORS.primary} />
                  </View>
                ) : (
                  <Image source={{ uri: item.image }} style={styles.itemImage} />
                )}
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  {item.selectedBrand && (
                    <Text style={styles.itemBrand}>{item.selectedBrand}</Text>
                  )}
                  <Text style={styles.itemUnit}>
                    {divisible && item.selectedWeight ? formatQuantityLabel(item.selectedWeight, info) : item.unit}
                    {' x '}{item.quantity}
                  </Text>
                  {item.cutType && (
                    <View style={styles.cutBadge}>
                      <Text style={styles.cutBadgeText}>{getCutLabel(item.cutType)}</Text>
                    </View>
                  )}
                  {isPOR && (
                    <View style={styles.porBadge}>
                      <Text style={styles.porBadgeText}>Price on Request</Text>
                    </View>
                  )}
                </View>
                <Text style={[styles.itemPrice, isPOR && styles.itemPriceEstimate]}>
                  {isPOR
                    ? 'Price on request'
                    : `${'\u20B9'}${unitPrice * item.quantity}`}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Delivery / Pickup Slot */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="clock-outline" size={20} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>{orderType === 'pickup' ? 'Pickup Slot' : 'Delivery Slot'}</Text>
          </View>
          <View style={styles.slotGrid}>
            {deliverySlotsData.map(slot => (
              <TouchableOpacity
                key={slot.id}
                style={[styles.slotCard, selectedSlot === slot.id && styles.slotSelected]}
                onPress={() => setSelectedSlot(slot.id)}
              >
                <Text style={styles.slotIcon}>{slot.icon}</Text>
                <Text style={[styles.slotLabel, selectedSlot === slot.id && styles.slotLabelSelected]}>
                  {slot.label}
                </Text>
                <Text style={styles.slotSub}>{slot.sub}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Coupon */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="ticket-percent-outline" size={20} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Apply Coupon</Text>
          </View>
          <View style={styles.couponRow}>
            <TextInput
              style={styles.couponInput}
              placeholder="Enter coupon code"
              placeholderTextColor={COLORS.text.muted}
              value={couponInput}
              onChangeText={setCouponInput}
              autoCapitalize="characters"
            />
            <TouchableOpacity style={styles.couponBtn} onPress={handleApplyCoupon}>
              <Text style={styles.couponBtnText}>Apply</Text>
            </TouchableOpacity>
          </View>
          {couponMsg !== '' && (
            <Text style={[styles.couponMsg, discount > 0 ? styles.couponSuccess : styles.couponError]}>
              {couponMsg}
            </Text>
          )}
        </View>

        {/* Special Instructions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="note-text-outline" size={20} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Special Instructions</Text>
          </View>
          <TextInput
            style={styles.instructionsInput}
            placeholder="E.g., Ring the bell twice, Leave at door..."
            placeholderTextColor={COLORS.text.muted}
            value={instructions}
            onChangeText={setInstructions}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Payment Method */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="credit-card-outline" size={20} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Payment Method</Text>
          </View>
          {[
            { id: 'cod', label: 'Cash on Delivery', icon: 'cash', desc: 'Pay when you receive' },
            { id: 'upi', label: 'UPI Payment', icon: 'cellphone', desc: 'Google Pay, PhonePe, etc.' },
            { id: 'wallet', label: 'Wallet Balance', icon: 'wallet', desc: '\u20B9245 available' },
          ].map(method => (
            <TouchableOpacity
              key={method.id}
              style={[styles.paymentCard, paymentMethod === method.id && styles.paymentSelected]}
              onPress={() => setPaymentMethod(method.id)}
            >
              <Icon name={method.icon as any} size={22} color={paymentMethod === method.id ? COLORS.primary : COLORS.text.muted} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.paymentLabel}>{method.label}</Text>
                <Text style={styles.paymentDesc}>{method.desc}</Text>
              </View>
              <Icon
                name={paymentMethod === method.id ? 'radiobox-marked' : 'radiobox-blank'}
                size={22}
                color={paymentMethod === method.id ? COLORS.primary : COLORS.text.muted}
              />
            </TouchableOpacity>
          ))}
        </View>

        {/* Bill Summary */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="receipt" size={20} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Bill Summary</Text>
          </View>
          <View style={styles.billCard}>
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Subtotal</Text>
              <Text style={styles.billValue}>{'\u20B9'}{subtotal}</Text>
            </View>
            {cuttingTotal > 0 && (
              <View style={styles.billRow}>
                <Text style={styles.billLabel}>Cutting Charges</Text>
                <Text style={styles.billValue}>{'\u20B9'}{cuttingTotal}</Text>
              </View>
            )}
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Delivery Fee</Text>
              <Text style={[styles.billValue, deliveryFee === 0 && { color: COLORS.primary }]}>
                {deliveryFee === 0 ? 'FREE' : `\u20B9${deliveryFee}`}
              </Text>
            </View>
            {discount > 0 && (
              <View style={styles.billRow}>
                <Text style={[styles.billLabel, { color: COLORS.primary }]}>Discount</Text>
                <Text style={[styles.billValue, { color: COLORS.primary }]}>-{'\u20B9'}{discount}</Text>
              </View>
            )}
            <View style={styles.billDivider} />
            <View style={styles.billRow}>
              <Text style={styles.billTotal}>Total</Text>
              <Text style={styles.billTotalValue}>{'\u20B9'}{total}</Text>
            </View>
          </View>
        </View>

        <View style={{ height: 16 }} />
      </ScrollView>

      {/* Price on Request Notice */}
      {hasPriceOnRequest && (
        <View style={styles.porNotice}>
          <Icon name="information-outline" size={18} color={COLORS.status.warning} />
          <Text style={styles.porNoticeText}>
            {priceOnRequestItems.length} item(s) require price confirmation from the store.
            You can request a quote first or place the order directly.
          </Text>
        </View>
      )}

      {/* Place Order / Request Quote Button */}
      <View style={[styles.footer, { paddingBottom: SPACING.base + insets.bottom }]}>
        <View style={styles.footerInfo}>
          <Text style={styles.footerTotal}>{'\u20B9'}{total}</Text>
          <Text style={styles.footerItems}>
            {getItemCount()} items{hasPriceOnRequest ? ' (est.)' : ''}
          </Text>
        </View>
        {hasPriceOnRequest ? (
          <View style={styles.dualActionWrap}>
            <TouchableOpacity style={[styles.placeOrderBtn, styles.quoteBtn, styles.dualActionBtn]} onPress={handleRequestQuote}>
              <Icon name="file-document-edit-outline" size={18} color="#FFF" />
              <Text style={styles.placeOrderText}>Request Quote</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.placeOrderBtn, styles.directOrderBtn, styles.dualActionBtn]} onPress={handlePlaceOrderWithoutQuote}>
              <Icon name="cart-check" size={18} color="#FFF" />
              <Text style={styles.placeOrderText} numberOfLines={1}>Place Order</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity style={styles.placeOrderBtn} onPress={handlePlaceOrder}>
            <Text style={styles.placeOrderText}>Place Order</Text>
            <Icon name="arrow-right" size={18} color="#FFF" />
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF',
    paddingHorizontal: SPACING.base, paddingVertical: SPACING.md,
    paddingTop: 44,
    ...SHADOW.sm,
  },
  back: { marginRight: SPACING.md },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text.primary },
  content: { padding: SPACING.base },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text.primary, marginTop: 16 },
  emptyLink: { fontSize: 15, color: COLORS.primary, fontWeight: '700', marginTop: 12 },

  section: { marginBottom: 20 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text.primary },

  orderTypeRow: { flexDirection: 'row', gap: 10 },
  orderTypeCard: {
    flex: 1, backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    padding: SPACING.md, alignItems: 'center',
    borderWidth: 1.5, borderColor: COLORS.border,
  },
  orderTypeSelected: { borderColor: COLORS.primary, backgroundColor: '#EAF7EB' },
  orderTypeLabel: { fontSize: 13, fontWeight: '700', color: COLORS.text.primary, marginTop: 6 },
  orderTypeLabelSelected: { color: COLORS.primary },
  orderTypeSub: { fontSize: 11, color: COLORS.text.muted, marginTop: 2, textAlign: 'center' },

  addressCard: {
    backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    padding: SPACING.base,
    borderWidth: 1, borderColor: COLORS.border,
  },
  addressRow: { flexDirection: 'row', alignItems: 'flex-start' },
  addressName: { fontSize: 15, fontWeight: '700', color: COLORS.text.primary },
  addressText: { fontSize: 13, color: COLORS.text.secondary, marginTop: 2 },
  addressPhone: { fontSize: 13, color: COLORS.text.muted, marginTop: 2 },

  itemRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFF', borderRadius: RADIUS.md,
    padding: SPACING.sm, marginBottom: 6,
    borderWidth: 1, borderColor: COLORS.border,
  },
  itemImage: { width: 40, height: 40, borderRadius: RADIUS.sm, marginRight: 10, backgroundColor: '#F7F7F7' },
  itemName: { fontSize: 14, fontWeight: '600', color: COLORS.text.primary },
  itemBrand: { fontSize: 11, fontWeight: '600', color: COLORS.primary, marginTop: 1 },
  itemUnit: { fontSize: 12, color: COLORS.text.muted },
  itemPrice: { fontSize: 14, fontWeight: '700', color: COLORS.text.primary },
  itemPriceEstimate: { color: COLORS.text.muted, fontStyle: 'italic' },
  porBadge: {
    backgroundColor: '#FFF3E0', borderRadius: RADIUS.sm,
    paddingHorizontal: 6, paddingVertical: 2, alignSelf: 'flex-start', marginTop: 3,
  },
  porBadgeText: { fontSize: 10, fontWeight: '700', color: COLORS.status.warning },
  cutBadge: {
    backgroundColor: '#FFF3E0', borderRadius: RADIUS.sm,
    paddingHorizontal: 6, paddingVertical: 2, alignSelf: 'flex-start', marginTop: 3,
  },
  cutBadgeText: { fontSize: 10, fontWeight: '700', color: '#E65100' },

  slotGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  slotCard: {
    width: '47%', backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    padding: SPACING.md, alignItems: 'center',
    borderWidth: 1.5, borderColor: COLORS.border,
  },
  slotSelected: { borderColor: COLORS.primary, backgroundColor: '#EAF7EB' },
  slotIcon: { fontSize: 24, marginBottom: 4 },
  slotLabel: { fontSize: 14, fontWeight: '700', color: COLORS.text.primary },
  slotLabelSelected: { color: COLORS.primary },
  slotSub: { fontSize: 11, color: COLORS.text.muted, marginTop: 2 },

  couponRow: { flexDirection: 'row', gap: 10 },
  couponInput: {
    flex: 1, backgroundColor: '#FFF', borderRadius: RADIUS.md,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 14,
    borderWidth: 1, borderColor: COLORS.border, color: COLORS.text.primary,
  },
  couponBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.md,
    paddingHorizontal: 20, justifyContent: 'center',
  },
  couponBtnText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
  couponMsg: { fontSize: 13, marginTop: 6 },
  couponSuccess: { color: COLORS.primary },
  couponError: { color: COLORS.status.error },

  instructionsInput: {
    backgroundColor: '#FFF', borderRadius: RADIUS.md,
    padding: 14, fontSize: 14, color: COLORS.text.primary,
    borderWidth: 1, borderColor: COLORS.border,
    textAlignVertical: 'top', minHeight: 80,
  },

  paymentCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF',
    borderRadius: RADIUS.lg, padding: SPACING.md, marginBottom: 8,
    borderWidth: 1.5, borderColor: COLORS.border,
  },
  paymentSelected: { borderColor: COLORS.primary, backgroundColor: '#EAF7EB' },
  paymentLabel: { fontSize: 14, fontWeight: '700', color: COLORS.text.primary },
  paymentDesc: { fontSize: 12, color: COLORS.text.muted },

  billCard: {
    backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    padding: SPACING.base,
    borderWidth: 1, borderColor: COLORS.border,
  },
  billRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  billLabel: { fontSize: 14, color: COLORS.text.secondary },
  billValue: { fontSize: 14, fontWeight: '600', color: COLORS.text.primary },
  billDivider: { height: 1, backgroundColor: COLORS.border, marginVertical: 8 },
  billTotal: { fontSize: 16, fontWeight: '800', color: COLORS.text.primary },
  billTotalValue: { fontSize: 16, fontWeight: '800', color: COLORS.primary },

  footer: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFF', padding: SPACING.base,
    borderTopLeftRadius: RADIUS.xl, borderTopRightRadius: RADIUS.xl,
    borderTopWidth: 1, borderTopColor: COLORS.border,
    ...SHADOW.md,
  },
  footerInfo: { marginRight: SPACING.base },
  footerTotal: { fontSize: 20, fontWeight: '800', color: COLORS.text.primary },
  footerItems: { fontSize: 12, color: COLORS.text.muted },
  placeOrderBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, backgroundColor: COLORS.primary, borderRadius: RADIUS.full,
    paddingVertical: 14,
  },
  placeOrderText: { color: '#FFF', fontWeight: '700', fontSize: 14, flexShrink: 1 },
  quoteBtn: { backgroundColor: '#F59E0B' },
  directOrderBtn: { backgroundColor: COLORS.primary },
  dualActionWrap: { flex: 1, flexDirection: 'row', gap: 8 },
  dualActionBtn: { flex: 1, paddingVertical: 12, paddingHorizontal: 10 },
  porNotice: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    backgroundColor: '#FFF8E1', borderRadius: RADIUS.md,
    padding: SPACING.md, marginHorizontal: SPACING.base, marginBottom: 12,
    borderWidth: 1, borderColor: '#FFE082',
  },
  porNoticeText: { flex: 1, fontSize: 13, color: COLORS.text.secondary, lineHeight: 18 },
  customItemIcon: { width: 40, height: 40, borderRadius: RADIUS.sm, marginRight: 10, backgroundColor: '#EDE7F6', justifyContent: 'center', alignItems: 'center' },
});
