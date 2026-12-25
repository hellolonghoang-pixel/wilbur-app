import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { Panel } from '../components/bits';
import { Avatar, Backdrop, Header, Title } from '../components/Header';
import { Icon, type IconName } from '../components/Icon';
import { money } from '../data/money';
import { accounts } from '../data/sample';
import { useStore } from '../data/store';
import { useScreen } from '../lib/screen';
import { colors, font, GUTTER } from '../theme';

export function Settings({ onAddCard }: { onAddCard: () => void }) {
  const { headerBottom, clearBar } = useScreen();
  const { budget, setBudget, hidden, setHidden, reset } = useStore();
  return (
    <View style={StyleSheet.absoluteFill}>
      <Backdrop kind="plain" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: headerBottom + 4, paddingHorizontal: GUTTER, paddingBottom: clearBar, gap: 20 }}>
        <View style={styles.profile}>
          <Avatar size={56} />
          <View style={{ flex: 1 }}>
            <Text style={styles.who}>Your wallet</Text>
            <Text style={styles.note}>Showing sample purchases</Text>
          </View>
        </View>

        <Section title="Cards">
          <Row icon="wallet" label="Cards in your wallet" first>
            <Text style={styles.value}>{accounts.length}</Text>
          </Row>
          <Row icon="bank" label="Connect a card" onPress={onAddCard}>
            <Icon name="chevronRight" size={18} color={colors.inkSoft} width={2} />
          </Row>
        </Section>

        <Section title="Budget">
          <Row icon="spending" label="Monthly budget" sub={money(budget)} first>
            <Step icon="minus" label="Lower budget" onPress={() => setBudget(Math.max(100, budget - 100))} />
            <Step icon="plus" label="Raise budget" onPress={() => setBudget(budget + 100)} />
          </Row>
        </Section>

        <Section title="Privacy">
          <Row icon="eye" label="Hide balances" sub="Show dots in place of amounts" first>
            <Switch value={hidden} onValueChange={setHidden} accessibilityLabel="Hide balances" trackColor={{ false: '#c9d3da', true: '#1f6285' }} thumbColor="#fff" {...webThumb} />
          </Row>
          <Row icon="lock" label="Face ID">
            <Soon />
          </Row>
        </Section>

        <Section title="Reminders">
          <Row icon="bell" label="Payment due soon" first>
            <Soon />
          </Row>
          <Row icon="insights" label="Weekly summary">
            <Soon />
          </Row>
        </Section>

        <Section title="Sample data">
          <Row icon="loop" label="Start over" sub="Puts the sample purchases and budget back" onPress={reset} first />
        </Section>
      </ScrollView>
      <Header kind="plain">
        <Title>Settings</Title>
      </Header>
    </View>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={styles.section} accessibilityRole="header">
        {title}
      </Text>
      <Panel style={{ paddingHorizontal: 14 }}>{children}</Panel>
    </View>
  );
}

function Row({ icon, label, sub, children, onPress, first }: { icon: IconName; label: string; sub?: string; children?: ReactNode; onPress?: () => void; first?: boolean }) {
  const inside = (
    <>
      <View style={styles.tile}>
        <Icon name={icon} size={21} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.label}>{label}</Text>
        {sub && <Text style={styles.sub}>{sub}</Text>}
      </View>
      {children}
    </>
  );
  const style = [styles.row, !first && styles.line];
  return onPress ? (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [style, pressed && { opacity: 0.5 }]}>
      {inside}
    </Pressable>
  ) : (
    <View style={style}>{inside}</View>
  );
}

function Step({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={4} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [styles.step, pressed && { opacity: 0.5 }]}>
      <Icon name={icon} size={20} width={2} />
    </Pressable>
  );
}

// Browsers use their own name for the colour of the knob when it is on.
const webThumb = { activeThumbColor: '#fff' } as object;

const Soon = () => <Text style={styles.soon}>Soon</Text>;

const styles = StyleSheet.create({
  profile: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  who: { color: '#fff', fontFamily: font.semibold, fontSize: 19 },
  note: { color: 'rgba(255,255,255,.8)', fontFamily: font.regular, fontSize: 14 },
  section: { color: '#fff', fontFamily: font.semibold, fontSize: 15, marginLeft: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 58, paddingVertical: 8 },
  line: { borderTopWidth: 1, borderTopColor: colors.line },
  tile: { width: 36, height: 36, borderRadius: 11, backgroundColor: colors.tile, alignItems: 'center', justifyContent: 'center' },
  label: { color: colors.ink, fontFamily: font.semibold, fontSize: 15 },
  sub: { color: colors.inkSoft, fontFamily: font.regular, fontSize: 13 },
  value: { color: colors.inkSoft, fontFamily: font.medium, fontSize: 15 },
  soon: { color: colors.inkSoft, fontFamily: font.semibold, fontSize: 12, backgroundColor: colors.tile, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, overflow: 'hidden' },
  step: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.tile },
});
