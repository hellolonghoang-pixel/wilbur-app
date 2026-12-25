import { useEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { accounts } from '../data/sample';
import { categoryOf, money, when, whenLong } from '../data/money';
import { useStore } from '../data/store';
import type { Transaction } from '../data/types';
import { colors, font } from '../theme';
import { Icon, type IconName } from './Icon';

/** Money as text, or dots when balances are hidden. */
export function useMoney() {
  const { hidden } = useStore();
  return (n: number) => (hidden ? '$••••' : money(n));
}

export function Panel({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.panel, style]}>{children}</View>;
}

function iconFor(t: Transaction): IconName {
  const d = t.personal_finance_category.detailed;
  if (categoryOf(t) === 'Pokémon cards') return 'cards';
  if (d.includes('COFFEE')) return 'cup';
  if (d.includes('GROCERIES')) return 'cart';
  if (d.includes('TELEPHONE')) return 'phone';
  if (d.includes('ELECTRICITY')) return 'bolt';
  const byName: Record<string, IconName> = { Food: 'fork', 'Gas and rides': 'car', Fun: 'ticket', Health: 'heart' };
  return byName[categoryOf(t)] ?? 'bag';
}

export function TransactionList({ list, showCard }: { list: Transaction[]; showCard?: boolean }) {
  const fmt = useMoney();
  return (
    <Panel style={{ paddingHorizontal: 14 }}>
      {list.map((t, i) => (
        <View key={t.transaction_id} style={[styles.row, i > 0 && styles.line]} accessible>
          <View style={styles.tile}>
            <Icon name={iconFor(t)} size={22} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name} numberOfLines={1}>
              {t.name}
            </Text>
            <Text style={styles.meta} numberOfLines={1}>
              {showCard ? `${accounts.find((a) => a.account_id === t.account_id)?.name} · ${when(t.date)}` : whenLong(t)}
            </Text>
          </View>
          <Text style={styles.amount}>{fmt(t.amount)}</Text>
        </View>
      ))}
    </Panel>
  );
}

/** Counts from its last number to the new one. While `run` is false it rests at zero. */
export function CountUp({ value, run = true, duration = 1500, style }: { value: number; run?: boolean; duration?: number; style?: StyleProp<TextStyle> }) {
  const fmt = useMoney();
  const [shown, setShown] = useState(0);
  const now = useRef(0);
  useEffect(() => {
    if (!run) {
      now.current = 0;
      setShown(0);
      return;
    }
    const from = now.current;
    let start = 0;
    let id = 0;
    const step = (time: number) => {
      start ||= time;
      const u = Math.min(1, (time - start) / duration);
      now.current = u === 1 ? value : from + (value - from) * (1 - Math.pow(1 - Math.pow(u, 1.4), 3));
      setShown(now.current);
      if (u < 1) id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [value, run, duration]);
  return (
    <Text style={[{ fontVariant: ['tabular-nums'] }, style]} accessibilityLabel={fmt(value)} numberOfLines={1} adjustsFontSizeToFit>
      {fmt(shown)}
    </Text>
  );
}

/** Weekly or daily bars. The tallest one is dark. */
export function Bars({ values, labels, height = 70 }: { values: number[]; labels: string[]; height?: number }) {
  const fmt = useMoney();
  const max = Math.max(...values, 1);
  return (
    <View style={{ flexDirection: 'row', gap: values.length > 7 ? 5 : 10 }}>
      {values.map((v, i) => (
        <View key={i} style={{ flex: 1, alignItems: 'center', gap: 6 }} accessible accessibilityLabel={`${labels[i]}, ${fmt(v)}`}>
          <View style={{ height, alignSelf: 'stretch', justifyContent: 'flex-end' }}>
            <View style={{ height: Math.max(2, (v / max) * height), borderRadius: Math.min(8, Math.max(1, (v / max) * height) / 2), backgroundColor: v === max ? '#2b5f80' : v ? colors.bar : colors.line }} />
          </View>
          <Text style={styles.axis}>{labels[i]}</Text>
        </View>
      ))}
    </View>
  );
}

export const type = StyleSheet.create({
  section: { color: '#fff', fontFamily: font.bold, fontSize: 20, letterSpacing: -0.4 },
  caption: { color: '#fff', fontFamily: font.medium, fontSize: 13 },
  panelTitle: { color: colors.ink, fontFamily: font.semibold, fontSize: 15 },
  panelNote: { color: colors.inkSoft, fontFamily: font.regular, fontSize: 13 },
});

const styles = StyleSheet.create({
  panel: { backgroundColor: colors.panel, borderRadius: 24, borderWidth: 1, borderColor: '#fff', overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  line: { borderTopWidth: 1, borderTopColor: colors.line },
  tile: { width: 36, height: 36, borderRadius: 11, backgroundColor: colors.tile, alignItems: 'center', justifyContent: 'center' },
  name: { color: colors.ink, fontFamily: font.semibold, fontSize: 15, lineHeight: 19 },
  meta: { color: colors.inkSoft, fontFamily: font.regular, fontSize: 13, lineHeight: 17 },
  amount: { color: colors.ink, fontFamily: font.semibold, fontSize: 15.5, fontVariant: ['tabular-nums'] },
  axis: { color: colors.inkSoft, fontFamily: font.regular, fontSize: 11 },
});
