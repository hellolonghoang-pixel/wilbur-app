import type { ReactNode } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { ScreenContext } from '../lib/screen';
import { font } from '../theme';

const W = 402;
const H = 874;
const EDGE = 11;

/** In a browser the app fills a phone screen, or sits in a drawn phone on anything wider. */
export function Frame({ children }: { children: ReactNode }) {
  const win = useWindowDimensions();
  if (win.width < 560) {
    return (
      <ScreenContext.Provider value={{ width: win.width, height: win.height, top: 10, bottom: 6 }}>
        <View style={styles.fill}>{children}</View>
      </ScreenContext.Provider>
    );
  }
  const scale = Math.min(1, (win.height - 32) / (H + EDGE * 2));
  return (
    <ScreenContext.Provider value={{ width: W, height: H, top: 59, bottom: 34 }}>
      <View style={styles.desk}>
        <View style={[styles.phone, { transform: [{ scale }] }]}>
          <View style={styles.screen}>
            {children}
            <View style={styles.status} pointerEvents="none">
              <Text style={styles.time}>9:41</Text>
              <View style={styles.island} />
              <Svg width={62} height={14} viewBox="0 0 62 14">
                <Path d="M1.5 12V9M6 12V7M10.5 12V4.500M15 12V2" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
                <Rect x={27.5} y={1} width={26} height={12} rx={4} stroke="#fff" strokeOpacity={0.5} fill="none" />
                <Rect x={29.5} y={3} width={22} height={8} rx={2.5} fill="#fff" />
                <Path d="M56 5.500v3" stroke="#fff" strokeOpacity={0.5} strokeWidth={2} strokeLinecap="round" />
              </Svg>
            </View>
          </View>
        </View>
      </View>
    </ScreenContext.Provider>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, overflow: 'hidden', backgroundColor: '#0f3a57' },
  desk: { flex: 1, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundColor: '#74cdf0' },
  phone: { width: W + EDGE * 2, height: H + EDGE * 2, padding: EDGE, borderRadius: 66, backgroundColor: '#0b0d10', flexShrink: 0, boxShadow: '0 40px 80px rgba(8,60,100,.35), inset 0 0 0 2px #3a4048' },
  screen: { width: W, height: H, borderRadius: 55, overflow: 'hidden', backgroundColor: '#0f3a57' },
  status: { position: 'absolute', top: 0, left: 0, right: 0, height: 59, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 30, zIndex: 100 },
  time: { width: 62, textAlign: 'center', color: '#fff', fontFamily: font.semibold, fontSize: 17 },
  island: { width: 122, height: 36, borderRadius: 18, backgroundColor: '#000' },
});
