import { useCallback, useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { scheduleOnRN } from 'react-native-worklets';

import { Bars, CountUp, Panel, TransactionList, type } from '../components/bits';
import { CreditCard } from '../components/CreditCard';
import { Backdrop, Header, RoundButton } from '../components/Header';
import { Icon, type IconName } from '../components/Icon';
import { byWeek, MONTH_NAMES, shortDate, sum } from '../data/money';
import { liabilities, TODAY } from '../data/sample';
import { useStore } from '../data/store';
import type { Account } from '../data/types';
import { useScreen } from '../lib/screen';
import { colors, font, GUTTER } from '../theme';

type Props = {
  account: Account;
  /** Where the card was on the Wallet screen. It flies from there. */
  fromY: number;
  onClosed: () => void;
  onAsk: (q: string) => void;
  onInsights: () => void;
  onAddPurchase: (accountId: string) => void;
};

export function CardPage({ account, fromY, onClosed, onAsk, onInsights, onAddPurchase }: Props) {
  const { width, headerBottom, clearBar } = useScreen();
  const { transactions } = useStore();
  const list = transactions.filter((t) => t.account_id === account.account_id);
  const due = liabilities.find((l) => l.account_id === account.account_id)!.next_payment_due_date;
  const top = headerBottom + 4;

  const open = useSharedValue(0);
  const y = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    y.set(e.contentOffset.y);
  });

  useEffect(() => {
    open.set(withTiming(1, { duration: 520, easing: Easing.bezier(0.25, 0.1, 0.1, 1) }));
  }, [open]);

  const close = useCallback(() => {
    open.set(
      withTiming(0, { duration: 380, easing: Easing.bezier(0.3, 0, 0.1, 1) }, (done) => {
        if (done) scheduleOnRN(onClosed);
      }),
    );
  }, [open, onClosed]);

  const back = useAnimatedStyle(() => ({ opacity: interpolate(open.get(), [0, 0.7], [0, 1], 'clamp') }));
  const head = useAnimatedStyle(() => ({ opacity: interpolate(open.get(), [0.2, 0.8], [0, 1], 'clamp') }));
  const card = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - open.get()) * (fromY - top + y.get()) }] }));
  const body = useAnimatedStyle(() => ({
    opacity: interpolate(open.get(), [0.35, 1], [0, 1], 'clamp'),
    transform: [{ translateY: (1 - open.get()) * 60 }],
  }));

  return (
    <View style={StyleSheet.absoluteFill} accessibilityViewIsModal>
      <Animated.View style={[StyleSheet.absoluteFill, back]}>
        <Backdrop />
      </Animated.View>
      <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={1} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: top, paddingHorizontal: GUTTER, paddingBottom: clearBar }}>
        <Animated.View style={[styles.card, card]}>
          <CreditCard account={account} width={width - GUTTER * 2} />
        </Animated.View>
        <Animated.View style={[{ gap: 14, marginTop: 14 }, body]}>
          <View style={styles.numbers}>
            <View>
              <Text style={type.caption}>Spent this month</Text>
              <CountUp value={sum(list)} duration={1000} style={styles.amount} />
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={type.caption}>Payment due</Text>
              <Text style={styles.due}>{shortDate(due)}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Action icon="dollar" label="Pay" dark onPress={() => onAsk(`When is my ${account.name} payment due?`)} />
            <Action icon="insights" label="Insights" onPress={onInsights} />
            <Action icon="wilbur" label="Ask Wilbur" onPress={() => onAsk(`What did I spend on ${account.name}?`)} />
          </View>
          <Panel style={{ padding: 16, gap: 14 }}>
            <View style={styles.between}>
              <Text style={type.panelTitle}>By week</Text>
              <Text style={type.panelNote}>{MONTH_NAMES[Number(TODAY.slice(5, 7)) - 1]}</Text>
            </View>
            <Bars values={byWeek(list)} labels={['W1', 'W2', 'W3', 'W4', 'W5']} height={58} />
          </Panel>
          <Text style={[type.section, { marginTop: 4, marginBottom: -4 }]} accessibilityRole="header">
            Latest transactions
          </Text>
          <TransactionList list={list} />
        </Animated.View>
      </Animated.ScrollView>
      <Animated.View style={[StyleSheet.absoluteFill, head]} pointerEvents="box-none">
        <Header>
          <Pressable onPress={close} hitSlop={12} style={{ width: 60 }} accessibilityRole="button">
            <Text style={styles.done}>Done</Text>
          </Pressable>
          <Text style={styles.name} numberOfLines={1} accessibilityRole="header">
            {account.name}
          </Text>
          <View style={{ width: 60, alignItems: 'flex-end' }}>
            <RoundButton icon="plus" label="Add a purchase to this card" onPress={() => onAddPurchase(account.account_id)} />
          </View>
        </Header>
      </Animated.View>
    </View>
  );
}

function Action({ icon, label, dark, onPress }: { icon: IconName; label: string; dark?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.action, dark && { borderColor: 'rgba(255,255,255,.25)' }, pressed && { opacity: 0.7 }]}>
      {dark && <LinearGradient colors={[colors.deepTop, colors.deep]} style={StyleSheet.absoluteFill} />}
      <View>
        <Icon name={icon} size={22} color={dark ? '#fff' : colors.ink} />
      </View>
      <Text style={[styles.actionText, dark && { color: '#fff' }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 18, boxShadow: '0 8px 24px rgba(0,20,40,.25)', zIndex: 1 },
  numbers: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', paddingHorizontal: 2 },
  amount: { color: '#fff', fontFamily: font.bold, fontSize: 34, lineHeight: 41, letterSpacing: -1.1 },
  due: { color: '#fff', fontFamily: font.semibold, fontSize: 21, lineHeight: 34 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  done: { color: '#fff', fontFamily: font.semibold, fontSize: 17 },
  name: { flex: 1, textAlign: 'center', color: '#fff', fontFamily: font.semibold, fontSize: 17 },
  action: { flex: 1, height: 62, borderRadius: 18, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', gap: 3, backgroundColor: colors.panel, borderWidth: 1, borderColor: '#fff' },
  actionText: { color: colors.ink, fontFamily: font.semibold, fontSize: 13 },
});
