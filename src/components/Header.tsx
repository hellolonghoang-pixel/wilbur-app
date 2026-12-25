import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { useScreen } from '../lib/screen';
import { chatGradient, font, GUTTER, HEADER, plainGradient, walletGradient } from '../theme';
import { Icon, type IconName } from './Icon';

const gradients = { wallet: walletGradient, plain: plainGradient, chat: chatGradient };
type Kind = keyof typeof gradients;

export function Backdrop({ kind = 'wallet' }: { kind?: Kind }) {
  const g = gradients[kind];
  return <LinearGradient colors={g.colors} locations={g.locations} style={StyleSheet.absoluteFill} pointerEvents="none" />;
}

/** Stays at the top. It paints the same background as the screen, so lists slide away under it. */
export function Header({ children, kind = 'wallet' }: { children: ReactNode; kind?: Kind }) {
  const { height, headerBottom, top } = useScreen();
  return (
    <View style={[styles.header, { height: headerBottom }]} pointerEvents="box-none">
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height }}>
        <Backdrop kind={kind} />
      </View>
      <View style={[styles.row, { marginTop: top }]}>{children}</View>
    </View>
  );
}

export function Title({ children }: { children: string }) {
  return (
    <Text style={styles.title} accessibilityRole="header">
      {children}
    </Text>
  );
}

export function RoundButton({ icon, label, onPress, light, size = 42 }: { icon: IconName; label: string; onPress: () => void; light?: boolean; size?: number }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={4}
      style={({ pressed }) => [
        styles.round,
        { width: size, height: size, borderRadius: size / 2, opacity: pressed ? 0.6 : 1 },
        light && { backgroundColor: 'rgba(240,244,247,.8)', borderColor: '#fff' },
      ]}>
      <Icon name={icon} size={size * 0.56} color={light ? '#141a24' : '#fff'} />
    </Pressable>
  );
}

export function Avatar({ size = 42 }: { size?: number }) {
  return (
    <View style={[styles.round, { width: size, height: size, borderRadius: size / 2, overflow: 'hidden' }]}>
      <Svg width={size} height={size} viewBox="0 0 42 42">
        <Circle cx={21} cy={16.5} r={6.5} fill="#fff" />
        <Path d="M8 39c0-8 5.5-12.5 13-12.500S34 31 34 39v4H8z" fill="#fff" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { position: 'absolute', top: 0, left: 0, right: 0, overflow: 'hidden' },
  row: { height: HEADER, paddingHorizontal: GUTTER, flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { flex: 1, color: '#fff', fontFamily: font.bold, fontSize: 31, letterSpacing: -0.9 },
  round: { alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,.17)', borderWidth: 1, borderColor: 'rgba(255,255,255,.34)' },
});
