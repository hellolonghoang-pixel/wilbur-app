import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Bars, CountUp, Panel, TransactionList, type, useMoney } from '../components/bits';
import { Backdrop, Header, RoundButton, Title } from '../components/Header';
import { byCategory, byWeek, daysAgo, MONTH_NAMES, sum, weekday } from '../data/money';
import { earlierMonths, TODAY } from '../data/sample';
import { useStore } from '../data/store';
import { useScreen } from '../lib/screen';
import { colors, font, GUTTER } from '../theme';

const periods = ['Week', 'Month', 'Year'] as const;
const shades = ['#1b5475', '#6ba5c5', '#a9cbdc', '#3f86a8', '#8a9aa6', '#c4d3dc', '#5c7382'];

export function Spending({ onAsk }: { onAsk: (q?: string) => void }) {
  const { headerBottom, clearBar } = useScreen();
  const { transactions, budget } = useStore();
  const fmt = useMoney();
  const [period, setPeriod] = useState<(typeof periods)[number]>('Month');

  const month = sum(transactions);
  const months = [...earlierMonths, month];
  // The week starts on Monday.
  const dayOfWeek = (weekday(TODAY) + 6) % 7;
  const week = transactions.filter((t) => daysAgo(t.date) <= dayOfWeek);
  const days = [0, 0, 0, 0, 0, 0, 0];
  for (const t of week) days[(weekday(t.date) + 6) % 7] += t.amount;

  const year = months.reduce((a, b) => a + b, 0);
  const last = months[months.length - 2];
  const change = Math.round((month / last - 1) * 100);
  const dayOfMonth = Number(TODAY.slice(8));

  const view = {
    Week: { caption: 'Spent this week', total: sum(week), values: days, labels: ['M', 'T', 'W', 'T', 'F', 'S', 'S'], average: ['Average per day', sum(week) / (dayOfWeek + 1)] as const },
    Month: { caption: 'Spent in December', total: month, values: byWeek(transactions), labels: ['W1', 'W2', 'W3', 'W4', 'W5'], average: ['Average per day', month / dayOfMonth] as const },
    Year: { caption: 'Spent in 2026', total: year, values: months, labels: [...'JFMAMJJASOND'], average: ['Average per month', year / 12] as const },
  }[period];

  const list = period === 'Week' ? week : transactions;
  const cats = byCategory(list);
  const left = budget - month;

  return (
    <View style={StyleSheet.absoluteFill}>
      <Backdrop kind="plain" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: headerBottom + 4, paddingHorizontal: GUTTER, paddingBottom: clearBar, gap: 14 }}>
        <View style={styles.periods} accessibilityRole="tablist">
          {periods.map((p) => (
            <Pressable key={p} onPress={() => setPeriod(p)} accessibilityRole="tab" accessibilityState={{ selected: p === period }} style={[styles.period, p === period && { backgroundColor: '#fff' }]}>
              <Text style={[styles.periodText, p === period && { color: colors.ink }]}>{p}</Text>
            </Pressable>
          ))}
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <View style={{ flexShrink: 1 }}>
            <Text style={type.caption}>{view.caption}</Text>
            <CountUp value={view.total} duration={700} style={styles.total} />
          </View>
          {period === 'Month' && (
            <Text style={styles.change}>
              {change >= 0 ? '▲' : '▼'} {Math.abs(change)}% vs Nov
            </Text>
          )}
        </View>

        <Panel style={{ padding: 16, gap: 14 }}>
          <View style={styles.between}>
            <Text style={type.panelTitle}>{period === 'Week' ? 'By day' : period === 'Month' ? 'By week' : 'By month'}</Text>
            <Text style={type.panelNote}>
              {view.average[0]} {fmt(view.average[1])}
            </Text>
          </View>
          <Bars values={view.values} labels={view.labels} height={96} />
        </Panel>

        {period === 'Month' && (
          <Panel style={{ padding: 16, gap: 10 }}>
            <View style={styles.between}>
              <Text style={type.panelTitle}>{left >= 0 ? 'Left in your budget' : 'Over your budget'}</Text>
              <Text style={styles.strong}>{fmt(Math.abs(left))}</Text>
            </View>
            <View style={styles.track}>
              <View style={{ width: `${Math.min(100, (month / budget) * 100)}%`, height: '100%', borderRadius: 5, backgroundColor: '#1b5475' }} />
            </View>
            <Text style={type.panelNote}>
              {fmt(month)} of {fmt(budget)}
            </Text>
          </Panel>
        )}

        {period === 'Year' ? (
          <Panel style={{ paddingHorizontal: 16 }}>
            {months
              .map((v, i) => ({ v, name: MONTH_NAMES[i] }))
              .reverse()
              .map((m, i) => (
                <View key={m.name} style={[styles.month, i > 0 && styles.line]}>
                  <Text style={[styles.rowText, { width: 92 }]}>{m.name}</Text>
                  <View style={[styles.track, { flex: 1 }]}>
                    <View style={{ width: `${(m.v / Math.max(...months)) * 100}%`, height: '100%', borderRadius: 5, backgroundColor: '#6ba5c5' }} />
                  </View>
                  <Text style={[styles.strong, { width: 84, textAlign: 'right' }]}>{fmt(m.v)}</Text>
                </View>
              ))}
          </Panel>
        ) : (
          <>
            <Panel style={{ padding: 16, paddingBottom: 4, gap: 12 }}>
              <Text style={type.panelTitle}>By category</Text>
              <View style={styles.split}>
                {cats.map((c, i) => (
                  <View key={c.name} style={{ flex: c.amount, backgroundColor: shades[i] }} />
                ))}
              </View>
              <View>
                {cats.map((c, i) => (
                  <View key={c.name} style={[styles.category, i > 0 && styles.line]}>
                    <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: shades[i] }} />
                    <Text style={[styles.rowText, { flex: 1 }]}>{c.name}</Text>
                    <Text style={type.panelNote}>{Math.round((c.amount / view.total) * 100)}%</Text>
                    <Text style={[styles.strong, { width: 82, textAlign: 'right' }]}>{fmt(c.amount)}</Text>
                  </View>
                ))}
              </View>
            </Panel>
            <Text style={[type.section, { marginTop: 4, marginBottom: -4 }]} accessibilityRole="header">
              {period === 'Week' ? 'This week' : 'This month'}
            </Text>
            <TransactionList list={list} showCard />
          </>
        )}
      </ScrollView>
      <Header kind="plain">
        <Title>Spending</Title>
        <RoundButton icon="chat" label="Ask Wilbur about my spending" onPress={() => onAsk('Where is my money going?')} />
      </Header>
    </View>
  );
}

const styles = StyleSheet.create({
  periods: { flexDirection: 'row', padding: 4, borderRadius: 18, backgroundColor: 'rgba(255,255,255,.17)' },
  period: { flex: 1, height: 36, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  periodText: { color: '#fff', fontFamily: font.semibold, fontSize: 14 },
  total: { color: '#fff', fontFamily: font.bold, fontSize: 40, lineHeight: 48, letterSpacing: -1.4 },
  change: { color: '#fff', fontFamily: font.semibold, fontSize: 12, backgroundColor: 'rgba(255,255,255,.18)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 14, overflow: 'hidden', marginBottom: 9 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  strong: { color: colors.ink, fontFamily: font.semibold, fontSize: 15, fontVariant: ['tabular-nums'] },
  rowText: { color: colors.ink, fontFamily: font.medium, fontSize: 15 },
  track: { height: 9, borderRadius: 5, overflow: 'hidden', backgroundColor: colors.track },
  split: { flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'hidden', gap: 2 },
  category: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 42 },
  month: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44 },
  line: { borderTopWidth: 1, borderTopColor: colors.line },
});
