// Boot and the one loop: the game is event-driven — every click or key changes the
// state and repaints it — so there is no frame loop to run.
//
// ?seed=N fixes the market's draw. ?shot=howto|play|sold|end (with &seed=N) stages that
// scene instead of the interactive game, paints it twice and sets window.__shotReady
// for a screenshot.

import { SCREEN_PLAY, addToTray, buyTile, closeDay, createMarket, removeFromTray, returnTile, sellTray, startRun } from './market.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const state = createMarket(seed);
let renderer = null;

function redraw() {
  renderer.draw(state);
}

const handlers = {
  start() {
    startRun(state);
    redraw();
  },
  again() {
    const fresh = createMarket(Math.floor(Math.random() * 4294967296));
    Object.assign(state, fresh);
    startRun(state);
    redraw();
  },
  openHowto() {
    state.howtoOpen = true;
    redraw();
  },
  closeHowto() {
    state.howtoOpen = false;
    redraw();
  },
  buy(index) {
    if (state.screen !== SCREEN_PLAY) return;
    buyTile(state, index);
    redraw();
  },
  satchel(index, event) {
    if (state.screen !== SCREEN_PLAY) return;
    // A plain click spells with the letter (or takes it back from the tray); a
    // shift-click returns it to the market for half back. The renderer marks the
    // tray letters, so the player sees which is which.
    if (event?.shiftKey) {
      returnTile(state, index);
    } else if (state.tray.includes(index)) {
      removeFromTray(state, state.tray.indexOf(index));
    } else {
      addToTray(state, index);
    }
    redraw();
  },
  tray(position) {
    if (removeFromTray(state, position)) redraw();
  },
  sell() {
    if (sellTray(state)) redraw();
  },
  clearTray() {
    state.tray = [];
    redraw();
  },
  closeDay() {
    closeDay(state);
    redraw();
  },
};

renderer = createRenderer(handlers);
createInput(state, redraw);

if (shot) {
  stageShot(shot, state);
  let painted = 0;
  function paint() {
    renderer.draw(state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
} else {
  renderer.draw(state);
}
