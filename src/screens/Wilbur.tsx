import { useCallback, useEffect, useRef, useState } from 'react';
import { Image, Keyboard, Pressable, ScrollView, type ScrollViewInstance, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { CountUp, TransactionList, useMoney } from '../components/bits';
import { Backdrop, Header, RoundButton, Title } from '../components/Header';
import { Icon } from '../components/Icon';
import { answer, suggestions, type Answer } from '../data/answers';
import { useStore } from '../data/store';
import { useKeyboardHeight } from '../lib/keyboard';
import { useScreen } from '../lib/screen';
import { colors, font } from '../theme';

const orb = require('../../assets/orb.png');

type Message = { id: number; from: 'me'; text: string } | { id: number; from: 'wilbur'; answer: Answer };
export type Ask = { id: number; text: string };

export function Wilbur({ ask, active, menu, setMenu }: { ask: Ask | null; active: boolean; menu: boolean; setMenu: (up: boolean) => void }) {
  const { height, width, headerBottom, bottom, barBottom } = useScreen();
  const { transactions, budget } = useStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const scroller = useRef<ScrollViewInstance>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const nextId = useRef(1);

  const send = useCallback(
    (raw: string) => {
      const text = raw.trim();
      if (!text) return;
      setDraft('');
      setMessages((m) => [...m, { id: nextId.current++, from: 'me', text }]);
      timer.current = setTimeout(() => setMessages((m) => [...m, { id: nextId.current++, from: 'wilbur', answer: answer(text, transactions, budget) }]), 450);
    },
    [transactions, budget],
  );
  useEffect(() => () => clearTimeout(timer.current), []);

  // A question sent from another screen is asked once.
  const asked = useRef(0);
  useEffect(() => {
    if (!ask || asked.current === ask.id) return;
    asked.current = ask.id;
    send(ask.text);
  }, [ask, send]);

  const keyboard = useKeyboardHeight();
  const low = Math.max(bottom, 14) + 30;
  const high = barBottom + 62 + 12;
  const lift = useSharedValue(high);
  useEffect(() => {
    lift.set(withTiming(menu ? high : low, { duration: 340 }));
  }, [menu, high, low, lift]);
  const foot = useAnimatedStyle(() => ({ paddingBottom: Math.max(lift.get(), keyboard.get() + 10) }));
  const chevron = useAnimatedStyle(() => ({ opacity: (high - lift.get()) / (high - low) }));

  const empty = messages.length === 0;

  return (
    <View style={StyleSheet.absoluteFill}>
      <Backdrop kind="chat" />
      <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <RadialGradient id="glow" gradientUnits="userSpaceOnUse" cx={width * 0.36} cy={height * 0.52} r={width * 0.8} fx={width * 0.36} fy={height * 0.52}>
            <Stop offset="0" stopColor="#8db6cc" stopOpacity={0.6} />
            <Stop offset="0.5" stopColor="#8db6cc" stopOpacity={0.2} />
            <Stop offset="1" stopColor="#8db6cc" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width={width} height={height} fill="url(#glow)" />
      </Svg>

      <Animated.View style={[{ flex: 1 }, foot]}>
        <ScrollView
          ref={scroller}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => !empty && scroller.current?.scrollToEnd({ animated: true })}
          contentContainerStyle={{ flexGrow: 1, justifyContent: empty ? 'flex-end' : 'flex-start', paddingTop: headerBottom + 10, paddingHorizontal: 16, paddingBottom: 14, gap: 16 }}>
          {empty ? (
            <View style={{ gap: 12 }}>
              <Image source={orb} style={{ width: 66, height: 66 }} accessible={false} />
              <Text style={styles.hello} accessibilityRole="header">
                <Text style={{ color: 'rgba(255,255,255,.62)' }}>Hi,{'\n'}</Text>How can I help you?
              </Text>
              <View style={{ gap: 8, marginTop: 6 }}>
                {suggestions.map((s) => (
                  <Pressable key={s} onPress={() => send(s)} accessibilityRole="button" style={({ pressed }) => [styles.chip, pressed && { backgroundColor: 'rgba(255,255,255,.24)' }]}>
                    <Icon name="wilbur" size={17} color="rgba(255,255,255,.85)" />
                    <Text style={styles.chipText}>{s}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : (
            messages.map((m) =>
              m.from === 'me' ? (
                <Animated.View key={m.id} entering={FadeInDown.duration(280)} style={styles.me}>
                  <Text style={styles.meText}>{m.text}</Text>
                </Animated.View>
              ) : (
                <Reply key={m.id} answer={m.answer} />
              ),
            )
          )}
        </ScrollView>

        <View style={styles.input}>
          <Icon name="wilbur" size={22} color="#fff" />
          <TextInput
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={() => send(draft)}
            onFocus={() => setMenu(false)}
            submitBehavior="submit"
            returnKeyType="send"
            placeholder="Ask Wilbur anything"
            placeholderTextColor="rgba(255,255,255,.86)"
            accessibilityLabel="Ask Wilbur anything"
            selectionColor="#fff"
            editable={active}
            style={styles.field}
          />
          <Pressable
            onPress={() => {
              send(draft);
              Keyboard.dismiss();
            }}
            accessibilityRole="button"
            accessibilityLabel="Send"
            style={({ pressed }) => [styles.send, pressed && { transform: [{ scale: 0.92 }] }]}>
            <Icon name="up" size={24} color="#173a55" width={2} />
          </Pressable>
        </View>
      </Animated.View>

      <Animated.View style={[styles.chevron, { bottom: Math.max(bottom, 14) - 14 }, chevron]} pointerEvents={menu ? 'none' : 'auto'}>
        <Pressable
          onPress={() => {
            Keyboard.dismiss();
            setMenu(true);
          }}
          accessibilityRole="button"
          accessibilityLabel="Show menu"
          style={styles.chevronTap}>
          <Icon name="chevronUp" size={26} color="#fff" width={2} />
        </Pressable>
      </Animated.View>

      <Header kind="chat">
        <Title>Wilbur</Title>
        {!empty && <RoundButton icon="plus" label="New chat" onPress={() => setMessages([])} />}
      </Header>
    </View>
  );
}

function Reply({ answer: a }: { answer: Answer }) {
  const { hidden } = useStore();
  const fmt = useMoney();
  const max = Math.max(...(a.bars ?? []).map((b) => b.amount), 1);
  const words = split(a.text).map((x) => (hidden ? { ...x, w: x.w.replace(/\$[\d,.]*\d/, '$••••') } : x));
  const ready = 200 + words.length * 55;
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      <Animated.Image entering={FadeIn.duration(250)} source={orb} style={{ width: 34, height: 34, marginTop: 6 }} accessible={false} />
      <View style={{ flex: 1, gap: 12, alignItems: 'flex-start' }}>
        <Animated.View entering={FadeInDown.duration(260)} style={styles.reply} accessible accessibilityLabel={a.text.replace(/\*\*/g, '')} accessibilityLiveRegion="polite">
          {words.reduce<Word[][]>((rows, x) => (x.newLine ? [...rows, [x]] : [...rows.slice(0, -1), [...rows[rows.length - 1], x]]), [[]]).map((line, i) => (
              <View key={i} style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {line.map((x, j) => (
                  <Animated.Text key={j} entering={FadeIn.delay(120 + x.n * 55).duration(260)} style={[styles.replyText, x.bold && { fontFamily: font.bold }]}>
                    {x.w}
                  </Animated.Text>
                ))}
              </View>
            ))}
        </Animated.View>
        {a.list && (
          <Animated.View entering={FadeInDown.delay(ready).duration(420)} style={{ alignSelf: 'stretch' }}>
            {a.bars && (
              <View style={styles.bars}>
                {a.bars.map((b, i) => (
                  <View key={b.name} style={{ gap: 6 }} accessible accessibilityLabel={`${b.name}, ${fmt(b.amount)}`}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <Text style={styles.barText}>{b.name}</Text>
                      <Later ms={ready}>{(run) => <CountUp value={b.amount} run={run} duration={1100} style={styles.barText} />}</Later>
                    </View>
                    <Fill to={b.amount / max} delay={ready} color={i === 0 ? '#1b5475' : '#6ba5c5'} />
                  </View>
                ))}
              </View>
            )}
            <View style={a.bars && { marginTop: -24 }}>
              <TransactionList list={a.list} />
            </View>
          </Animated.View>
        )}
      </View>
    </View>
  );
}

type Word = { w: string; bold: boolean; n: number; newLine: boolean };

/** Cuts a reply into words, each fading in after the one before it. The space stays with the word it follows. */
function split(text: string): Word[] {
  const out: Word[] = [];
  let bold = false;
  let newLine = false;
  for (const part of text.split(/(\*\*|\s+)/)) {
    if (part === '**') bold = !bold;
    else if (part.includes('\n')) newLine = true;
    else if (part.trim() === '') {
      if (part && out.length) out[out.length - 1].w += ' ';
    } else {
      out.push({ w: part, bold, n: out.length, newLine });
      newLine = false;
    }
  }
  return out;
}

function Later({ ms, children }: { ms: number; children: (run: boolean) => React.ReactNode }) {
  const [run, setRun] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setRun(true), ms);
    return () => clearTimeout(t);
  }, [ms]);
  return children(run);
}

function Fill({ to, delay, color }: { to: number; delay: number; color: string }) {
  const w = useSharedValue(0);
  useEffect(() => {
    const t = setTimeout(() => w.set(withTiming(to, { duration: 1100 })), delay);
    return () => clearTimeout(t);
  }, [to, delay, w]);
  const style = useAnimatedStyle(() => ({ width: `${w.get() * 100}%` }));
  return (
    <View style={styles.track}>
      <Animated.View style={[{ height: '100%', borderRadius: 5, backgroundColor: color }, style]} />
    </View>
  );
}

const styles = StyleSheet.create({
  hello: { color: '#fff', fontFamily: font.semibold, fontSize: 32, lineHeight: 38, letterSpacing: -0.9 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44, paddingHorizontal: 14, borderRadius: 16, backgroundColor: 'rgba(255,255,255,.13)', borderWidth: 1, borderColor: 'rgba(255,255,255,.22)' },
  chipText: { color: '#fff', fontFamily: font.medium, fontSize: 15 },
  me: { alignSelf: 'flex-end', maxWidth: '82%', paddingHorizontal: 17, paddingVertical: 11, borderRadius: 22, borderBottomRightRadius: 7, backgroundColor: '#fcfdfd', boxShadow: '0 8px 20px rgba(8,34,60,.2)' },
  meText: { color: '#101820', fontFamily: font.medium, fontSize: 17, lineHeight: 22, letterSpacing: -0.2 },
  reply: { paddingHorizontal: 16, paddingVertical: 11, borderRadius: 22, borderBottomLeftRadius: 7, backgroundColor: 'rgba(5,22,46,.34)', borderWidth: 1, borderColor: 'rgba(255,255,255,.17)' },
  replyText: { color: '#fff', fontFamily: font.regular, fontSize: 17, lineHeight: 23, letterSpacing: -0.25 },
  bars: { gap: 14, paddingHorizontal: 18, paddingTop: 18, paddingBottom: 38, backgroundColor: colors.panel, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  barText: { color: '#0f1822', fontFamily: font.semibold, fontSize: 15 },
  track: { height: 9, borderRadius: 5, overflow: 'hidden', backgroundColor: colors.track },
  input: { marginHorizontal: 14, height: 60, borderRadius: 30, paddingLeft: 20, paddingRight: 6, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: 'rgba(255,255,255,.22)', borderWidth: 1, borderColor: 'rgba(255,255,255,.6)', boxShadow: '0 12px 26px rgba(12,52,84,.25)' },
  field: { flex: 1, height: '100%', minWidth: 0, color: '#fff', fontFamily: font.medium, fontSize: 17, letterSpacing: -0.25, outlineWidth: 0 },
  send: { width: 47, height: 47, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fcfdfd' },
  chevron: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  chevronTap: { width: 90, height: 40, alignItems: 'center', justifyContent: 'center' },
});
