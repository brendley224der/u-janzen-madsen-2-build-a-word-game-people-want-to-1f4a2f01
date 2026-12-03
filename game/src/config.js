// Every tuning number and colour in one place. Letter Market is a DOM game laid out for a
// 1280x720 window; the layout scales down, so no rule below depends on the screen size.

/** A market day is one round; the game runs this many days. */
export const DAYS = 5;

/** Coins the player starts with, and the coins that win the market crown. */
export const START_COINS = 60;
export const TARGET_COINS = 150;

/** How many letter tiles the market shows each day. */
export const MARKET_SIZE = 10;

/** A word must be at least this long to sell. */
export const MIN_WORD = 3;

/** Bonus coins per letter beyond the third in a sold word. */
export const LENGTH_BONUS = 5;

/** How many bargain tiles (half price) each day's market holds. */
export const BARGAINS_PER_DAY = 2;

/** The price — and the sale value — of each letter, by rarity. */
export const LETTER_VALUE = {
  A: 2, E: 2, I: 2, O: 2, U: 2, T: 2,
  N: 3, R: 3, S: 3, L: 3,
  D: 4, G: 4,
  B: 5, C: 5, M: 5, P: 5,
  F: 6, H: 6, W: 6, Y: 6,
  V: 8, K: 8,
  J: 10, X: 10,
  Q: 12, Z: 12,
};

/** How often each letter is drawn into the market, by English frequency. */
export const LETTER_WEIGHT = {
  E: 12, A: 9, I: 9, O: 8, N: 7, R: 7, T: 7, L: 6, S: 6, U: 6,
  D: 5, G: 4, B: 3, C: 3, M: 3, P: 3, F: 2, H: 2, W: 2, Y: 2,
  V: 1, K: 1, J: 1, X: 1, Q: 1, Z: 1,
};

export const VOWELS = ['A', 'E', 'I', 'O', 'U'];

/** At most this many copies of one letter in a single market. */
export const MAX_COPIES_PER_LETTER = 2;

/** Rank titles by final coins, lowest first. */
export const RANKS = [
  { min: 250, title: 'Grand Wordmaster', line: 'The whole market speaks your name.' },
  { min: 200, title: 'Letter Tycoon', line: 'You own the market square.' },
  { min: 150, title: 'Word Merchant', line: 'You beat the target and take the crown.' },
  { min: 100, title: 'Market Stallholder', line: 'A tidy stall — just short of the crown.' },
  { min: 0, title: 'Street Peddler', line: 'Every merchant starts somewhere.' },
];

export const PALETTE = {
  backdrop: '#f3e6cf',
  panel: '#fff8ec',
  panelEdge: '#c9a872',
  ink: '#3a2a1a',
  muted: '#7a6248',
  wood: '#6b4a2f',
  woodDark: '#4e3319',
  amber: '#e8a33d',
  amberDark: '#b97a1a',
  green: '#2f6b4f',
  greenSoft: '#dcefe2',
  red: '#b3402e',
  redSoft: '#f7ddd6',
  tile: '#fffdf6',
  tileEdge: '#d8b98a',
  hot: '#c22e6e',
  bargain: '#2f6b4f',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
