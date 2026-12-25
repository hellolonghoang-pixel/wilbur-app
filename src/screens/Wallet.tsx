import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  scrollTo,
  withDelay,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import { CountUp, TransactionList, type } from '../components/bits';
import { CreditCard } from '../components/CreditCard';
import { Avatar, Backdrop, Header, RoundButton, Title } from '../components/Header';
import { sum } from '../data/money';
import { accounts } from '../data/sample';
import { useStore } from '../data/store';
import { useScreen } from '../lib/screen';
import { CARD_RATIO, font, GUTTER } from '../theme';
import { CardPage } from './CardPage';

const LAST = accounts.length - 1;
/** How much of each card shows in the closed stack. */
const CLOSED = 9;
/** Room for the total between the cards and "Recent". */
const GAP = 122;
/** Extra scroll that the closed stack resists before it moves on. */
const RESIST = 70;

type Props = { onAsk: (q?: string) => void; onAddPurchase: (accountId?: string) => void; onAddCard: () => void; onInsights: () => void };

export function Wallet({ onAsk, onAddPurchase, onAddCard, onInsights }: Props) {
  const { width, height, headerBottom, clearBar } = useScreen();
  const { transactions } = useStore();
  const [picked, setPicked] = useState<{ index: number; fromY: number } | null>(null);
  const [totalSeen, setTotalSeen] = useState(false);

  const cardW = width - GUTTER * 2;
  const cardH = cardW / CARD_RATIO;
  const top = headerBottom + 4;
  // Cards spread as far as the screen allows, with "Recent" just showing above the menu.
  const step = Math.max(64, Math.min(116, (height - top - cardH - clearBar - 46) / LAST));
  const closeAt = LAST * (step - CLOSED);
  const revealAt = closeAt + GAP + RESIST / 2;

  const scroller = useAnimatedRef<Animated.ScrollView>();
  const y = useSharedValue(0);
  const spread = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    y.set(e.contentOffset.y);
  });

  useEffect(() => {
    spread.set(withDelay(250, withTiming(1, { duration: 900, easing: Easing.bezier(0.3, 0, 0.1, 1) })));
  }, [spread]);

  useAnimatedReaction(
    () => y.get() > closeAt + 14,
    (seen, before) => {
      if (seen !== before) scheduleOnRN(setTotalSeen, seen);
    },
  );

  /** How far the closed stack has slid up under the header. */
  const slide = (s: number) => {
    'worklet';
    const x = Math.max(0, s - closeAt);
    return x < RESIST ? (x * x) / (2 * RESIST) : x - RESIST / 2;
  };
  /** Top edge of a card, measured from the first card's resting place. */
  const cardY = (i: number, s: number) => {
    'worklet';
    const gap = CLOSED + (step - CLOSED) * spread.get();
    if (s < 0) return i * gap - s * (1 + i * 0.12);
    return Math.max(i * gap - s, i * CLOSED) - slide(s);
  };

  const press = (i: number) => {
    const s = y.get();
    if (s > closeAt * 0.25) {
      scheduleOnUI(() => {
        'worklet';
        scrollTo(scroller, 0, 0, true);
      });
      return;
    }
    setPicked({ index: i, fromY: top + cardY(i, s) });
  };

  const rest = useAnimatedStyle(() => ({ transform: [{ translateY: Math.min(Math.max(0, y.get() - closeAt), revealAt - closeAt) }] }));
  const total = useAnimatedStyle(() => ({
    transform: [{ translateY: top + LAST * CLOSED + cardH - GAP - Math.max(0, y.get() - revealAt) }],
    opacity: y.get() > closeAt - 1 ? 1 : 0,
  }));

  return (
    <View style={StyleSheet.absoluteFill}>
      <Backdrop />
      <Animated.View style={[styles.total, total]} pointerEvents="none">
        <Text style={styles.caption}>Spent this month · all cards</Text>
        <CountUp value={sum(transactions)} run={totalSeen} style={styles.amount} />
      </Animated.View>

      <Animated.ScrollView
        ref={scroller}
        onScroll={onScroll}
        scrollEventThrottle={1}
        showsVerticalScrollIndicator={false}
        snapToOffsets={[0, closeAt, revealAt]}
        snapToEnd={false}
        decelerationRate="normal"
        contentContainerStyle={{ paddingTop: top, paddingHorizontal: GUTTER, paddingBottom: clearBar + revealAt - closeAt }}>
        <View style={{ height: LAST * step + cardH }}>
          {accounts.map((a, i) => (
            <CardTouch key={a.account_id} label={a.official_name} place={(s) => {
              'worklet';
              return cardY(i, s) + s;
            }} y={y} height={cardH} onPress={() => press(i)} />
          ))}
        </View>
        <Animated.View style={rest}>
          <View style={styles.recent}>
            <Text style={type.section} accessibilityRole="header">
              Recent
            </Text>
            <RoundButton icon="plus" label="Add a purchase" light size={36} onPress={() => onAddPurchase()} />
          </View>
          <TransactionList list={transactions.slice(0, 12)} showCard />
        </Animated.View>
      </Animated.ScrollView>

      {/* The cards are drawn above the list, so they never shake while it scrolls. */}
      <View style={[StyleSheet.absoluteFill, { top, left: GUTTER }]} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {accounts.map((a, i) => (
          <StackCard key={a.account_id} y={y} spread={spread} index={i} closeAt={closeAt} place={cardY} gone={picked?.index === i}>
            <CreditCard account={a} width={cardW} />
          </StackCard>
        ))}
      </View>

      <Header>
        <Avatar />
        <Title>Wallet</Title>
        <RoundButton icon="chat" label="Ask Wilbur" onPress={() => onAsk()} />
        <RoundButton icon="plus" label="Add a card" onPress={onAddCard} />
      </Header>

      {picked && (
        <CardPage
          account={accounts[picked.index]}
          fromY={picked.fromY}
          onClosed={() => setPicked(null)}
          onAsk={onAsk}
          onInsights={onInsights}
          onAddPurchase={onAddPurchase}
        />
      )}
    </View>
  );
}

function StackCard({ children, y, spread, index, closeAt, place, gone }: { children: ReactNode; y: SharedValue<number>; spread: SharedValue<number>; index: number; closeAt: number; place: (i: number, s: number) => number; gone: boolean }) {
  const style = useAnimatedStyle(() => {
    const closed = Math.max(1 - spread.get(), interpolate(y.get(), [0, closeAt], [0, 1], Extrapolation.CLAMP));
    return { transform: [{ translateY: place(index, y.get()) }, { scale: 1 - 0.022 * (LAST - index) * closed }] };
  });
  return <Animated.View style={[styles.card, style, gone && { opacity: 0 }]}>{children}</Animated.View>;
}

/** An invisible button that follows a card, inside the scroll view so that dragging a card scrolls. */
function CardTouch({ label, y, place, height, onPress }: { label: string; y: SharedValue<number>; place: (s: number) => number; height: number; onPress: () => void }) {
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: place(y.get()) }] }));
  return (
    <Animated.View style={[styles.touch, { height }, style]}>
      <Pressable style={{ flex: 1 }} onPress={onPress} accessibilityRole="button" accessibilityLabel={label} accessibilityHint="Opens the card" />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  total: { position: 'absolute', left: GUTTER, right: GUTTER, height: GAP, alignItems: 'center', justifyContent: 'center' },
  caption: { color: '#fff', fontFamily: font.medium, fontSize: 14, letterSpacing: 0.1 },
  amount: { color: '#fff', fontFamily: font.bold, fontSize: 58, lineHeight: 68, letterSpacing: -2.2 },
  recent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 36, marginTop: 14, marginBottom: 10 },
  card: { position: 'absolute', transformOrigin: 'top', borderRadius: 18, boxShadow: '0 -2px 12px rgba(0,0,0,.2)' },
  touch: { position: 'absolute', left: 0, right: 0, top: 0 },
});
