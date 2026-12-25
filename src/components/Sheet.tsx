import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { accounts } from '../data/sample';
import { useStore } from '../data/store';
import { useKeyboardHeight } from '../lib/keyboard';
import { useScreen } from '../lib/screen';
import { colors, font } from '../theme';

/** A panel that slides up from the bottom. `children` gets a function that closes it. */
function Sheet({ title, onClosed, children }: { title: string; onClosed: () => void; children: (close: () => void) => ReactNode }) {
  const { height, bottom } = useScreen();
  const open = useSharedValue(0);
  const keyboard = useKeyboardHeight();
  useEffect(() => {
    open.set(withTiming(1, { duration: 380, easing: Easing.bezier(0.2, 0.8, 0.2, 1) }));
  }, [open]);
  const close = useCallback(() => {
    Keyboard.dismiss();
    open.set(
      withTiming(0, { duration: 240 }, (done) => {
        if (done) scheduleOnRN(onClosed);
      }),
    );
  }, [open, onClosed]);
  const dim = useAnimatedStyle(() => ({ opacity: open.get() }));
  const panel = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - open.get()) * height * 0.7 }],
    paddingBottom: Math.max(Math.max(bottom, 16) + 8, keyboard.get() + 16),
  }));
  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 3 }]} accessibilityViewIsModal>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(4,20,34,.5)' }, dim]}>
        <Pressable style={{ flex: 1 }} onPress={close} accessibilityRole="button" accessibilityLabel="Close" />
      </Animated.View>
      <Animated.View style={[styles.panel, panel]}>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        {children(close)}
      </Animated.View>
    </View>
  );
}

export function ConnectSheet({ onClosed }: { onClosed: () => void }) {
  return (
    <Sheet title="Connect a card" onClosed={onClosed}>
      {(close) => (
        <>
          <Text style={styles.body}>You’ll sign in to your bank through Plaid, and your cards and purchases will show up here by themselves. This isn’t ready yet, so the app is showing sample cards.</Text>
          <Button label="Got it" onPress={close} />
        </>
      )}
    </Sheet>
  );
}

export function PurchaseSheet({ accountId, onClosed }: { accountId?: string; onClosed: () => void }) {
  const { addPurchase } = useStore();
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [card, setCard] = useState(accountId ?? 'chase');
  const value = Math.round(parseFloat(amount.replace(/[^\d.]/g, '')) * 100) / 100;
  const ok = name.trim().length > 0 && value > 0 && value < 1e6;
  return (
    <Sheet title="Add a purchase" onClosed={onClosed}>
      {(close) => (
        <>
          <TextInput value={name} onChangeText={setName} placeholder="What was it?" placeholderTextColor={colors.inkSoft} accessibilityLabel="What was it?" style={styles.input} maxLength={40} returnKeyType="done" />
          <TextInput value={amount} onChangeText={setAmount} placeholder="$0.00" placeholderTextColor={colors.inkSoft} accessibilityLabel="Amount" keyboardType="decimal-pad" inputMode="decimal" style={styles.input} maxLength={10} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {accounts.map((a) => (
              <Pressable key={a.account_id} onPress={() => setCard(a.account_id)} accessibilityRole="radio" accessibilityState={{ checked: a.account_id === card }} style={[styles.pick, a.account_id === card && { backgroundColor: colors.deep }]}>
                <Text style={[styles.pickText, a.account_id === card && { color: '#fff' }]}>{a.name}</Text>
              </Pressable>
            ))}
          </View>
          <Button
            label="Add purchase"
            disabled={!ok}
            onPress={() => {
              addPurchase({ name: name.trim(), amount: value, account_id: card });
              close();
            }}
          />
        </>
      )}
    </Sheet>
  );
}

function Button({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" style={({ pressed }) => [styles.button, (pressed || disabled) && { opacity: 0.45 }]}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  panel: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 24, paddingHorizontal: 20, gap: 14, borderTopLeftRadius: 30, borderTopRightRadius: 30, backgroundColor: colors.panel },
  title: { color: colors.ink, fontFamily: font.bold, fontSize: 22, letterSpacing: -0.5 },
  body: { color: '#46505a', fontFamily: font.regular, fontSize: 16, lineHeight: 23 },
  input: { height: 52, borderRadius: 16, paddingHorizontal: 16, backgroundColor: '#fff', color: colors.ink, fontFamily: font.medium, fontSize: 17 },
  pick: { height: 40, paddingHorizontal: 15, borderRadius: 20, justifyContent: 'center', backgroundColor: colors.tile },
  pickText: { color: colors.ink, fontFamily: font.semibold, fontSize: 14 },
  button: { height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.deep },
  buttonText: { color: '#fff', fontFamily: font.semibold, fontSize: 16 },
});
