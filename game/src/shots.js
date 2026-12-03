// The screenshot scenes behind ?shot=howto|play|sold|end. Each one plays the real rules
// forward from a fresh run for a fixed script, steered by the same best-word search a
// sharp player would use, so every frame is what a short game really looks like and
// the same seed always gives the same frame.

import { DAYS } from './config.js';
import {
  SCREEN_OVER,
  buyAndSpell,
  closeDay,
  findBestWord,
  sellTray,
  startRun,
} from './market.js';

/** Sell the best profitable word on offer, again and again, until none is left. */
function sellProfitableWords(state, maxSales = 6) {
  let sales = 0;
  for (let round = 0; round < maxSales; round += 1) {
    const best = findBestWord(state);
    if (!best || best.profit <= 0) break;
    if (!buyAndSpell(state, best.word)) break;
    if (sellTray(state) !== 'sold') break;
    sales += 1;
  }
  return sales;
}

/** Play whole days the greedy way: sell what pays, then close the market. */
function autoplayDays(state, days) {
  for (let day = 0; day < days; day += 1) {
    if (state.screen === SCREEN_OVER) break;
    sellProfitableWords(state);
    closeDay(state);
  }
}

/**
 * Set `state` to the named scene (howto, play, sold or end; any other name is howto).
 * The title scene is the fresh run with its how-to sheet open; the play scene is day 1
 * with one word sold and a second spelled in the tray; the sold scene is day 3 with a
 * full ledger; the end scene is the whole five-day run played out.
 */
export function stageShot(name, state) {
  if (name !== 'play' && name !== 'sold' && name !== 'end') {
    state.howtoOpen = true;
    return state;
  }
  startRun(state);
  if (name === 'play') {
    sellProfitableWords(state, 1);
    const best = findBestWord(state);
    if (best && best.profit > 0) buyAndSpell(state, best.word);
    return state;
  }
  if (name === 'sold') {
    autoplayDays(state, 2);
    sellProfitableWords(state, 2);
    return state;
  }
  autoplayDays(state, DAYS);
  return state;
}
