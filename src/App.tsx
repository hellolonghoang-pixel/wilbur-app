import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Keyboard, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Frame } from './components/Frame';
import { ConnectSheet, PurchaseSheet } from './components/Sheet';
import { TabBar, tabs, type Tab } from './components/TabBar';
import { StoreProvider } from './data/store';
import { Settings } from './screens/Settings';
import { Spending } from './screens/Spending';
import { Wallet } from './screens/Wallet';
import { Wilbur, type Ask } from './screens/Wilbur';

SplashScreen.preventAutoHideAsync();

export default function App() {
  const [ready, failed] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold });
  useEffect(() => {
    if (ready || failed) SplashScreen.hideAsync();
  }, [ready, failed]);
  if (!ready && !failed) return null;
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <StatusBar style="light" />
        <Frame>
          <Main />
        </Frame>
      </StoreProvider>
    </SafeAreaProvider>
  );
}

type OpenSheet = { kind: 'connect' } | { kind: 'purchase'; accountId?: string };

function Main() {
  const [tab, setTab] = useState<Tab>('Wallet');
  const [menu, setMenu] = useState(true);
  const [ask, setAsk] = useState<Ask | null>(null);
  const [sheet, setSheet] = useState<OpenSheet | null>(null);

  // On the chat, the menu tucks away and the arrow at the bottom brings it back.
  const go = useCallback((t: Tab) => {
    Keyboard.dismiss();
    setTab(t);
    setMenu(t !== 'Wilbur');
  }, []);
  const askWilbur = useCallback(
    (text?: string) => {
      if (text) setAsk((a) => ({ id: (a?.id ?? 0) + 1, text }));
      go('Wilbur');
    },
    [go],
  );
  const connect = useCallback(() => setSheet({ kind: 'connect' }), []);
  const closeSheet = useCallback(() => setSheet(null), []);

  const screens: Record<Tab, ReactNode> = {
    Wallet: <Wallet onAsk={askWilbur} onAddCard={connect} onAddPurchase={(accountId) => setSheet({ kind: 'purchase', accountId })} onInsights={() => go('Spending')} />,
    Spending: <Spending onAsk={askWilbur} />,
    Wilbur: <Wilbur ask={ask} active={tab === 'Wilbur'} menu={menu} setMenu={setMenu} />,
    Settings: <Settings onAddCard={connect} />,
  };

  return (
    <>
      {tabs.map((t) => (
        <Screen key={t} on={t === tab}>
          {screens[t]}
        </Screen>
      ))}
      <TabBar tab={tab} onChange={go} down={!menu} />
      {sheet?.kind === 'connect' && <ConnectSheet onClosed={closeSheet} />}
      {sheet?.kind === 'purchase' && <PurchaseSheet accountId={sheet.accountId} onClosed={closeSheet} />}
    </>
  );
}

/** Every screen stays loaded, so each keeps its place, and they fade into each other. */
function Screen({ on, children }: { on: boolean; children: ReactNode }) {
  const o = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    o.set(withTiming(on ? 1 : 0, { duration: 220 }));
  }, [on, o]);
  const style = useAnimatedStyle(() => ({ opacity: o.get(), display: o.get() === 0 ? 'none' : 'flex' }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { zIndex: on ? 1 : 0 }, style]} pointerEvents={on ? 'auto' : 'none'} accessibilityElementsHidden={!on} importantForAccessibility={on ? 'auto' : 'no-hide-descendants'}>
      {children}
    </Animated.View>
  );
}
