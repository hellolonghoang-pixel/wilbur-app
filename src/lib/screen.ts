import { createContext, useContext } from 'react';

import { HEADER } from '../theme';

export type ScreenSize = { width: number; height: number; top: number; bottom: number };

export const ScreenContext = createContext<ScreenSize>({ width: 402, height: 874, top: 59, bottom: 34 });

export function useScreen() {
  const s = useContext(ScreenContext);
  const barBottom = s.bottom >= 30 ? 14 : s.bottom + 12;
  return {
    ...s,
    /** Bottom edge of the fixed header. */
    headerBottom: s.top + HEADER,
    /** Distance from the bottom of the screen to the menu. */
    barBottom,
    /** Space that a scrolling screen needs below its last item. */
    clearBar: barBottom + 62 + 22,
  };
}
