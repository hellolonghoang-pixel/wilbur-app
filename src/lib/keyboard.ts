import { useEffect } from 'react';
import { Keyboard, Platform } from 'react-native';
import { Easing, useSharedValue, withTiming } from 'react-native-reanimated';

/** Height of the on-screen keyboard, moving together with it. */
export function useKeyboardHeight() {
  const height = useSharedValue(0);
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const ios = Platform.OS === 'ios';
    const move = (to: number, duration = 250) => height.set(withTiming(to, { duration: duration || 250, easing: Easing.bezier(0.17, 0.59, 0.4, 0.98) }));
    const show = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', (e) => move(e.endCoordinates.height, e.duration));
    const hide = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', (e) => move(0, e?.duration));
    return () => {
      show.remove();
      hide.remove();
    };
  }, [height]);
  return height;
}
