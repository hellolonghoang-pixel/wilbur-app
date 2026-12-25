import type { ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenContext } from '../lib/screen';

export function Frame({ children }: { children: ReactNode }) {
  const { width, height } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  return (
    <ScreenContext.Provider value={{ width, height, top, bottom }}>
      <View style={styles.fill}>{children}</View>
    </ScreenContext.Provider>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1, overflow: 'hidden', backgroundColor: '#0f3a57' } });
