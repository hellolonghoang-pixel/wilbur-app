import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, { interpolate, interpolateColor, useAnimatedStyle, useSharedValue, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';

import { useScreen } from '../lib/screen';
import { colors, font } from '../theme';
import { Icon, type IconName } from './Icon';

export const tabs = ['Wallet', 'Spending', 'Wilbur', 'Settings'] as const;
export type Tab = (typeof tabs)[number];
const icons: Record<Tab, IconName> = { Wallet: 'wallet', Spending: 'spending', Wilbur: 'wilbur', Settings: 'settings' };
const PAD = 6;

export function TabBar({ tab, onChange, down }: { tab: Tab; onChange: (t: Tab) => void; down: boolean }) {
  const { width, barBottom } = useScreen();
  const barWidth = width - 36;
  const cell = (barWidth - PAD * 2) / tabs.length;
  const index = tabs.indexOf(tab);
  const at = useSharedValue(index);
  const away = useSharedValue(0);

  useEffect(() => {
    at.set(withSpring(index, { damping: 22, stiffness: 240, mass: 0.8 }));
  }, [index, at]);
  useEffect(() => {
    away.set(withTiming(down ? 1 : 0, { duration: 340 }));
  }, [down, away]);

  const pill = useAnimatedStyle(() => ({ transform: [{ translateX: at.get() * cell }] }));
  const bar = useAnimatedStyle(() => ({ transform: [{ translateY: away.get() * (barBottom + 90) }] }));

  return (
    <Animated.View
      style={[styles.bar, { bottom: barBottom, width: barWidth }, bar]}
      accessibilityRole="tablist"
      accessibilityElementsHidden={down}
      importantForAccessibility={down ? 'no-hide-descendants' : 'auto'}>
      <Animated.View style={[styles.pill, { width: cell }, pill]}>
        <LinearGradient colors={[colors.deepTop, colors.deep]} style={StyleSheet.absoluteFill} />
      </Animated.View>
      {tabs.map((t, i) => (
        <Pressable
          key={t}
          style={styles.tab}
          accessibilityRole="tab"
          accessibilityLabel={t}
          accessibilityState={{ selected: t === tab }}
          onPress={() => {
            if (t !== tab && Platform.OS === 'ios') Haptics.selectionAsync();
            onChange(t);
          }}>
          <TabFace at={at} i={i} tab={t} />
        </Pressable>
      ))}
    </Animated.View>
  );
}

function TabFace({ at, i, tab }: { at: SharedValue<number>; i: number; tab: Tab }) {
  const near = (v: number) => {
    'worklet';
    return Math.max(0, 1 - Math.abs(v - i));
  };
  const text = useAnimatedStyle(() => ({ color: interpolateColor(near(at.get()), [0, 1], ['#17202b', '#ffffff']) }));
  const on = useAnimatedStyle(() => ({ opacity: interpolate(near(at.get()), [0, 1], [0, 1]) }));
  const off = useAnimatedStyle(() => ({ opacity: interpolate(near(at.get()), [0, 1], [1, 0]) }));
  return (
    <>
      <View style={{ width: 24, height: 24 }}>
        <Animated.View style={[StyleSheet.absoluteFill, off]}>
          <Icon name={icons[tab]} color="#17202b" width={1.7} />
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, on]}>
          <Icon name={icons[tab]} color="#fff" width={1.7} />
        </Animated.View>
      </View>
      <Animated.Text style={[styles.label, text]} maxFontSizeMultiplier={1.15}>
        {tab}
      </Animated.Text>
    </>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', zIndex: 2, left: 18, height: 62, borderRadius: 31, padding: PAD - 1, backgroundColor: '#f9fbfb', borderWidth: 1, borderColor: '#fff', flexDirection: 'row', boxShadow: '0 10px 26px rgba(12,42,66,.24)' },
  pill: { position: 'absolute', left: PAD - 1, top: PAD - 1, bottom: PAD - 1, borderRadius: 26, overflow: 'hidden' },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 1 },
  label: { fontFamily: font.semibold, fontSize: 11, lineHeight: 14 },
});
