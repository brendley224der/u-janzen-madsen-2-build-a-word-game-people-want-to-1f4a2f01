// Letter Market's rules, as pure state: no DOM here, so the same logic drives the game
// a person plays, the autopilot that stages the screenshots, and the tests.
//
// A run lasts DAYS market days. Each day the market shows MARKET_SIZE letter tiles.
// Buying a tile moves it to the satchel; spelling a word from satchel letters and
// selling it pays the letters' values plus a length bonus, with the day's hot letter
// paying double and bargain tiles costing half. Unsold satchel letters spoil when the
// day closes. Reach TARGET_COINS by the end of the last day to take the crown.

import {
  BARGAINS_PER_DAY,
  DAYS,
  LENGTH_BONUS,
  LETTER_VALUE,
  LETTER_WEIGHT,
  MARKET_SIZE,
  MAX_COPIES_PER_LETTER,
  MIN_WORD,
  RANKS,
  START_COINS,
  TARGET_COINS,
  VOWELS,
} from './config.js';
import { createRandom, pickWeighted } from './random.js';
import { WORDS, isWord } from './words.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

/** A fresh run: title screen, no market yet. */
export function createMarket(seed) {
  return {
    seed,
    random: createRandom(seed),
    screen: SCREEN_TITLE,
    day: 0,
    coins: START_COINS,
    score: 0,
    market: [],
    hotLetter: null,
    satchel: [],
    tray: [],
    sold: [],
    message: '',
    messageKind: '',
    howtoOpen: true,
    bestWord: null,
    daysPlayed: 0,
  };
}

/** One market tile: a letter, what it costs, and whether it is a bargain today. */
function makeTile(random, letter, bargain) {
  const full = LETTER_VALUE[letter];
  const price = bargain ? Math.max(1, Math.floor(full / 2)) : full;
  return { letter, price, bargain, hot: false };
}

/** Draw a day's market: weighted letters, at most two copies of each, at least two vowels. */
function drawMarket(random) {
  const counts = {};
  const letters = [];
  while (letters.length < MARKET_SIZE) {
    const letter = pickWeighted(random, LETTER_WEIGHT);
    if ((counts[letter] ?? 0) >= MAX_COPIES_PER_LETTER) continue;
    counts[letter] = (counts[letter] ?? 0) + 1;
    letters.push(letter);
  }
  let vowels = letters.filter((letter) => VOWELS.includes(letter)).length;
  for (let index = letters.length - 1; index >= 0 && vowels < 2; index -= 1) {
    if (VOWELS.includes(letters[index])) continue;
    const vowel = VOWELS[Math.floor(random() * VOWELS.length)];
    if ((counts[vowel] ?? 0) >= MAX_COPIES_PER_LETTER) continue;
    counts[letters[index]] -= 1;
    counts[vowel] = (counts[vowel] ?? 0) + 1;
    letters[index] = vowel;
    vowels += 1;
  }
  const bargainAt = new Set();
  while (bargainAt.size < BARGAINS_PER_DAY) bargainAt.add(Math.floor(random() * MARKET_SIZE));
  const hotIndex = Math.floor(random() * MARKET_SIZE);
  return letters.map((letter, index) => {
    const tile = makeTile(random, letter, bargainAt.has(index));
    tile.hot = index === hotIndex;
    return tile;
  });
}

/** Open the next day's market. Day 1 starts the run. */
export function openDay(state) {
  state.day += 1;
  state.daysPlayed = state.day;
  state.market = drawMarket(state.random);
  state.hotLetter = state.market.find((tile) => tile.hot)?.letter ?? null;
  state.satchel = [];
  state.tray = [];
  state.screen = SCREEN_PLAY;
  state.message = state.day === 1
    ? 'Day 1 — buy letters, spell a word, sell it for more than you paid.'
    : `Day ${state.day} — fresh market, fresh prices.`;
  state.messageKind = '';
  return state;
}

/** Start a run from the title screen. */
export function startRun(state) {
  state.coins = START_COINS;
  state.score = 0;
  state.sold = [];
  state.bestWord = null;
  state.howtoOpen = false;
  openDay(state);
  return state;
}

/** Buy the market tile at `index` into the satchel. Returns false with a message when it cannot. */
export function buyTile(state, index) {
  const tile = state.market[index];
  if (!tile || state.screen !== SCREEN_PLAY) return false;
  if (state.coins < tile.price) {
    state.message = `Not enough coins — ${tile.letter} costs ${tile.price}.`;
    state.messageKind = 'bad';
    return false;
  }
  state.coins -= tile.price;
  state.market.splice(index, 1);
  // `paid` is what the letter cost; `value` is what it sells for — a bargain letter
  // bought cheap still sells at its full value, which is where the profit is.
  state.satchel.push({ letter: tile.letter, paid: tile.price, value: LETTER_VALUE[tile.letter], hot: tile.hot });
  state.message = `Bought ${tile.letter} for ${tile.price} coins${tile.bargain ? ' (bargain!)' : ''}.`;
  state.messageKind = 'good';
  return true;
}

/** Return a satchel letter to the market for half what was paid. */
export function returnTile(state, index) {
  const tile = state.satchel[index];
  if (!tile || state.screen !== SCREEN_PLAY) return false;
  const refund = Math.floor(tile.paid / 2);
  state.coins += refund;
  state.satchel.splice(index, 1);
  // Any tray letters after the returned one shift down with it; the tray holds satchel
  // indexes, so drop tray entries that pointed at the returned tile and shift the rest.
  state.tray = state.tray
    .filter((satchelIndex) => satchelIndex !== index)
    .map((satchelIndex) => (satchelIndex > index ? satchelIndex - 1 : satchelIndex));
  state.message = refund > 0
    ? `Returned ${tile.letter} for ${refund} coins.`
    : `${tile.letter} returned — no refund on a 1-coin letter.`;
  state.messageKind = '';
  return true;
}

/** The word spelled in the tray, as a string. */
export function trayWord(state) {
  return state.tray.map((index) => state.satchel[index].letter).join('');
}

/** What the tray's word would sell for: letter values, hot letters doubled, plus the length bonus. */
export function trayValue(state) {
  let value = 0;
  for (const index of state.tray) {
    const tile = state.satchel[index];
    value += tile.hot ? tile.value * 2 : tile.value;
  }
  const length = state.tray.length;
  if (length > MIN_WORD) value += LENGTH_BONUS * (length - MIN_WORD);
  return value;
}

/** Add the satchel letter at `index` to the tray. */
export function addToTray(state, index) {
  if (state.screen !== SCREEN_PLAY) return false;
  if (index < 0 || index >= state.satchel.length) return false;
  if (state.tray.includes(index)) return false;
  state.tray.push(index);
  return true;
}

/** Take the tray's last letter back, or remove the tray letter at `position`. */
export function removeFromTray(state, position = state.tray.length - 1) {
  if (position < 0 || position >= state.tray.length) return false;
  state.tray.splice(position, 1);
  return true;
}

/** Sell the tray's word. Returns 'sold', 'short', or 'not-a-word'. */
export function sellTray(state) {
  const word = trayWord(state);
  if (word.length < MIN_WORD) {
    state.message = `Too short — a word needs ${MIN_WORD} letters or more.`;
    state.messageKind = 'bad';
    return 'short';
  }
  if (!isWord(word)) {
    state.message = `"${word}" is not in the market dictionary — try another word.`;
    state.messageKind = 'bad';
    return 'not-a-word';
  }
  const value = trayValue(state);
  const letters = [...state.tray].sort((a, b) => b - a);
  for (const index of letters) state.satchel.splice(index, 1);
  state.tray = [];
  state.coins += value;
  state.score += value;
  state.sold.push({ word, value, day: state.day });
  if (!state.bestWord || value > state.bestWord.value) state.bestWord = { word, value };
  state.message = `Sold "${word}" for ${value} coins!`;
  state.messageKind = 'good';
  return 'sold';
}

/** Close the day: unsold satchel letters spoil, then the next day opens or the run ends. */
export function closeDay(state) {
  if (state.screen !== SCREEN_PLAY) return state;
  const spoiled = state.satchel.length;
  state.satchel = [];
  state.tray = [];
  if (spoiled > 0) {
    state.message = `${spoiled} unsold letter${spoiled === 1 ? '' : 's'} spoiled at closing time.`;
    state.messageKind = 'bad';
  }
  if (state.day >= DAYS) {
    state.screen = SCREEN_OVER;
    state.message = '';
    return state;
  }
  openDay(state);
  return state;
}

/** The rank a final coin total earns. */
export function rankFor(coins) {
  for (const rank of RANKS) {
    if (coins >= rank.min) return rank;
  }
  return RANKS[RANKS.length - 1];
}

/** True when the run beat the target and takes the crown. */
export function won(state) {
  return state.coins >= TARGET_COINS;
}

/**
 * The best word the player could spell right now from the market and satchel, given
 * the coins on hand: the highest sale value whose letters can be bought (market) or
 * are already held (satchel) and paid for. Returns null when no word is affordable.
 * The screenshot autopilot and the tests drive the game through this, never around it.
 */
export function findBestWord(state) {
  let best = null;
  for (const word of WORDS) {
    const heldCopy = state.satchel.map((tile) => ({ ...tile }));
    const marketCopy = state.market.map((tile) => ({ ...tile }));
    let cost = 0;
    let value = 0;
    let possible = true;
    for (const letter of [...word.toUpperCase()]) {
      const heldAt = heldCopy.findIndex((tile) => tile.letter === letter);
      if (heldAt !== -1) {
        const tile = heldCopy.splice(heldAt, 1)[0];
        value += tile.hot ? tile.value * 2 : tile.value;
        continue;
      }
      const marketAt = marketCopy.findIndex((tile) => tile.letter === letter);
      if (marketAt === -1) { possible = false; break; }
      const tile = marketCopy.splice(marketAt, 1)[0];
      cost += tile.price;
      value += tile.hot ? LETTER_VALUE[tile.letter] * 2 : LETTER_VALUE[tile.letter];
    }
    if (!possible || cost > state.coins) continue;
    if (word.length > MIN_WORD) value += LENGTH_BONUS * (word.length - MIN_WORD);
    const profit = value - cost;
    if (!best || profit > best.profit || (profit === best.profit && value > best.value)) {
      best = { word, value, cost, profit };
    }
  }
  return best;
}

/** Buy the letters of `word` from the market, then spell it into the tray. */
export function buyAndSpell(state, word) {
  for (const letter of [...word.toUpperCase()]) {
    const heldAt = state.satchel.findIndex((tile, index) => tile.letter === letter && !state.tray.includes(index));
    if (heldAt !== -1) {
      addToTray(state, heldAt);
      continue;
    }
    const marketAt = state.market.findIndex((tile) => tile.letter === letter);
    if (marketAt === -1) return false;
    if (!buyTile(state, marketAt)) return false;
    addToTray(state, state.satchel.length - 1);
  }
  return trayWord(state) === word.toUpperCase();
}
