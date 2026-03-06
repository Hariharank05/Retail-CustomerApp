// app/wallet.tsx - Wallet Screen
import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS, SPACING, RADIUS, SHADOW } from '@/src/utils/theme';
import walletData from '@/data/wallet.json';
import { SafeAreaView } from 'react-native-safe-area-context';
import { loadOrders } from '@/src/utils/localJsonStorage';
import type { Order } from '@/types';

export default function WalletScreen() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);

  useFocusEffect(
    useCallback(() => {
      let mounted = true;
      const fetch = async () => {
        const data = await loadOrders();
        if (mounted) setOrders(data);
      };
      fetch();
      return () => { mounted = false; };
    }, [])
  );

  const now = new Date();
  const validOrders = orders.filter(o => o.status !== 'cancelled' && o.status !== 'rejected');
  const thisMonthOrders = validOrders.filter(o => {
    const d = new Date(o.createdAt);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const lastMonthOrders = validOrders.filter(o => {
    const d = new Date(o.createdAt);
    const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    return d.getMonth() === prev.getMonth() && d.getFullYear() === prev.getFullYear();
  });
  const thisMonthSpend = thisMonthOrders.reduce((s, o) => s + o.total, 0);
  const lastMonthSpend = lastMonthOrders.reduce((s, o) => s + o.total, 0);

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const renderTransaction = ({ item }: { item: any }) => {
    const isCredit = item.type === 'credit';
    return (
      <View style={styles.txnCard}>
        <View style={[styles.txnIcon, isCredit ? styles.txnIconCredit : styles.txnIconDebit]}>
          <Icon
            name={isCredit ? 'arrow-down-circle' : 'arrow-up-circle'}
            size={22}
            color={isCredit ? COLORS.primary : COLORS.status.error}
          />
        </View>
        <View style={styles.txnInfo}>
          <Text style={styles.txnDesc}>{item.description}</Text>
          <Text style={styles.txnDate}>{formatDate(item.date)}</Text>
        </View>
        <Text style={[styles.txnAmount, isCredit ? styles.txnAmountCredit : styles.txnAmountDebit]}>
          {isCredit ? '+' : '-'}{'\u20B9'}{item.amount}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Wallet</Text>
      </View>

      {/* Balance Card */}
      <LinearGradient colors={COLORS.gradient.primary} style={styles.balanceCard}>
        <View style={styles.balanceRow}>
          <View>
            <Text style={styles.balanceLabel}>Available Balance</Text>
            <Text style={styles.balanceAmount}>{'\u20B9'}{walletData.balance}</Text>
          </View>
          <View style={styles.walletIconWrap}>
            <Icon name="wallet" size={36} color="rgba(255,255,255,0.5)" />
          </View>
        </View>
        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.actionBtn}>
            <Icon name="plus-circle-outline" size={18} color="#FFF" />
            <Text style={styles.actionText}>Add Money</Text>
          </TouchableOpacity>
          <View style={styles.actionDivider} />
          <TouchableOpacity style={styles.actionBtn}>
            <Icon name="send" size={18} color="#FFF" />
            <Text style={styles.actionText}>Transfer</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Quick Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Icon name="arrow-down-circle" size={22} color={COLORS.primary} />
          <Text style={styles.statValue}>
            {'\u20B9'}{walletData.transactions
              .filter((t: any) => t.type === 'credit')
              .reduce((sum: number, t: any) => sum + t.amount, 0)}
          </Text>
          <Text style={styles.statLabel}>Total Earned</Text>
        </View>
        <View style={styles.statCard}>
          <Icon name="arrow-up-circle" size={22} color={COLORS.status.error} />
          <Text style={styles.statValue}>
            {'\u20B9'}{walletData.transactions
              .filter((t: any) => t.type === 'debit')
              .reduce((sum: number, t: any) => sum + t.amount, 0)}
          </Text>
          <Text style={styles.statLabel}>Total Spent</Text>
        </View>
        <View style={styles.statCard}>
          <Icon name="swap-horizontal" size={22} color={COLORS.status.info} />
          <Text style={styles.statValue}>{walletData.transactions.length}</Text>
          <Text style={styles.statLabel}>Transactions</Text>
        </View>
      </View>

      {/* Spending Insights */}
      <View style={styles.insightsCard}>
        <Text style={styles.insightsTitle}>Spending Insights</Text>
        <View style={styles.insightsRow}>
          <View style={styles.insightItem}>
            <Text style={styles.insightLabel}>This Month</Text>
            <Text style={styles.insightValue}>{'\u20B9'}{thisMonthSpend}</Text>
            <Text style={styles.insightSub}>{thisMonthOrders.length} orders</Text>
          </View>
          <View style={styles.insightDivider} />
          <View style={styles.insightItem}>
            <Text style={styles.insightLabel}>Last Month</Text>
            <Text style={styles.insightValue}>{'\u20B9'}{lastMonthSpend}</Text>
            <Text style={styles.insightSub}>{lastMonthOrders.length} orders</Text>
          </View>
          <View style={styles.insightDivider} />
          <View style={styles.insightItem}>
            <Text style={styles.insightLabel}>All Time</Text>
            <Text style={styles.insightValue}>{'\u20B9'}{validOrders.reduce((s, o) => s + o.total, 0)}</Text>
            <Text style={styles.insightSub}>{validOrders.length} orders</Text>
          </View>
        </View>
        {lastMonthSpend > 0 && thisMonthSpend !== lastMonthSpend && (
          <View style={styles.insightCompare}>
            <Icon
              name={thisMonthSpend > lastMonthSpend ? 'trending-up' : 'trending-down'}
              size={16}
              color={thisMonthSpend > lastMonthSpend ? COLORS.status.error : COLORS.primary}
            />
            <Text style={[styles.insightCompareText, { color: thisMonthSpend > lastMonthSpend ? COLORS.status.error : COLORS.primary }]}>
              {thisMonthSpend > lastMonthSpend
                ? `\u20B9${thisMonthSpend - lastMonthSpend} more than last month`
                : `\u20B9${lastMonthSpend - thisMonthSpend} less than last month`}
            </Text>
          </View>
        )}
      </View>

      {/* Transaction History */}
      <View style={styles.txnSection}>
        <Text style={styles.txnTitle}>Transaction History</Text>
      </View>

      {walletData.transactions.length === 0 ? (
        <View style={styles.empty}>
          <Text style={{ fontSize: 48 }}>{'\ud83d\udcb3'}</Text>
          <Text style={styles.emptyTitle}>No transactions yet</Text>
          <Text style={styles.emptySub}>Your wallet activity will appear here</Text>
        </View>
      ) : (
        <FlatList
          data={walletData.transactions}
          keyExtractor={item => item.id}
          renderItem={renderTransaction}
          contentContainerStyle={styles.txnList}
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
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text.primary },

  balanceCard: {
    margin: SPACING.base, borderRadius: RADIUS.lg,
    padding: SPACING.lg, ...SHADOW.md,
  },
  balanceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  balanceLabel: { fontSize: 14, color: 'rgba(255,255,255,0.7)' },
  balanceAmount: { fontSize: 36, fontWeight: '800', color: '#FFF', marginTop: 4 },
  walletIconWrap: {
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center', alignItems: 'center',
  },
  actionRow: {
    flexDirection: 'row', marginTop: 20,
    borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.2)',
    paddingTop: 16,
  },
  actionBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 8,
  },
  actionText: { color: '#FFF', fontWeight: '600', fontSize: 14 },
  actionDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.2)' },

  statsRow: {
    flexDirection: 'row', gap: 10,
    paddingHorizontal: SPACING.base, marginBottom: SPACING.base,
  },
  statCard: {
    flex: 1, backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    padding: SPACING.md, alignItems: 'center', ...SHADOW.sm,
  },
  statValue: { fontSize: 15, fontWeight: '800', color: COLORS.text.primary, marginTop: 6 },
  statLabel: { fontSize: 10, color: COLORS.text.muted, marginTop: 2 },

  txnSection: { paddingHorizontal: SPACING.base, marginBottom: SPACING.sm },
  txnTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text.primary },
  txnList: { paddingHorizontal: SPACING.base },
  txnCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF',
    borderRadius: RADIUS.lg, padding: SPACING.md, marginBottom: 8,
    ...SHADOW.sm,
  },
  txnIcon: {
    width: 40, height: 40, borderRadius: 20,
    justifyContent: 'center', alignItems: 'center',
  },
  txnIconCredit: { backgroundColor: '#EAF7EB' },
  txnIconDebit: { backgroundColor: '#FFEBEE' },
  txnInfo: { flex: 1, marginLeft: 12 },
  txnDesc: { fontSize: 14, fontWeight: '600', color: COLORS.text.primary },
  txnDate: { fontSize: 12, color: COLORS.text.muted, marginTop: 2 },
  txnAmount: { fontSize: 15, fontWeight: '800' },
  txnAmountCredit: { color: COLORS.primary },
  txnAmountDebit: { color: COLORS.status.error },

  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text.primary, marginTop: 12 },
  emptySub: { fontSize: 14, color: COLORS.text.muted },

  insightsCard: {
    backgroundColor: '#FFF', marginHorizontal: SPACING.base,
    borderRadius: RADIUS.lg, padding: SPACING.base, marginBottom: SPACING.base,
    ...SHADOW.sm,
  },
  insightsTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text.primary, marginBottom: 12 },
  insightsRow: { flexDirection: 'row' },
  insightItem: { flex: 1, alignItems: 'center' },
  insightLabel: { fontSize: 11, color: COLORS.text.muted, marginBottom: 4 },
  insightValue: { fontSize: 18, fontWeight: '800', color: COLORS.text.primary },
  insightSub: { fontSize: 10, color: COLORS.text.muted, marginTop: 2 },
  insightDivider: { width: 1, backgroundColor: COLORS.divider },
  insightCompare: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.divider,
  },
  insightCompareText: { fontSize: 12, fontWeight: '600' },
});
