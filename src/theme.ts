export const colors = {
  ink: '#141a24',
  inkSoft: '#707880',
  white: '#ffffff',
  panel: '#f0f4f8',
  tile: '#e1e6ea',
  line: '#dde3e8',
  deep: '#1a5273',
  deepTop: '#2a7196',
  bar: '#9fbfd2',
  track: '#d5e1e6',
};

/** Background of the Wallet, Spending, Settings and card screens. */
export const walletGradient = {
  colors: ['#0f3a57', '#144563', '#1f597a', '#2f6b8c', '#46809f', '#7ca6bc', '#c3d4dc', '#dbe4e9'],
  locations: [0, 0.12, 0.28, 0.44, 0.58, 0.7, 0.86, 1],
} as const;

/** The same blue, but it stays darker at the bottom, for screens with white headings all the way down. */
export const plainGradient = {
  colors: ['#0f3a57', '#144563', '#1f597a', '#2f6b8c', '#46809f', '#6f9db5'],
  locations: [0, 0.12, 0.28, 0.44, 0.66, 1],
} as const;

/** Background of the Wilbur chat. */
export const chatGradient = {
  colors: ['#04121f', '#081b2d', '#0f2a42', '#1b3a55', '#2c5676', '#427ba5', '#4f8ab6', '#6aa6d0'],
  locations: [0, 0.18, 0.28, 0.37, 0.48, 0.7, 0.82, 1],
} as const;

export const font = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
};

/** Space between the screen edge and the content. */
export const GUTTER = 20;
export const HEADER = 62;
export const CARD_RATIO = 1.586;
