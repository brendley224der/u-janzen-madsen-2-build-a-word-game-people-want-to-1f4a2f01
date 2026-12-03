// Keyboard play: type letters to spell, Backspace to take one back, Enter to sell,
// Escape to close the how-to sheet. Mouse play lives on the buttons in render.js.

import { SCREEN_OVER, SCREEN_PLAY, addToTray, removeFromTray, sellTray } from './market.js';

/** Wire the keyboard to the game state; `redraw` repaints after every key. */
export function createInput(state, redraw) {
  function onKeyDown(event) {
    if (state.screen === SCREEN_OVER) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    if (event.key === 'Escape') {
      if (state.howtoOpen) {
        state.howtoOpen = false;
        redraw();
      }
      return;
    }
    if (state.howtoOpen || state.screen !== SCREEN_PLAY) return;

    if (event.key === 'Enter') {
      event.preventDefault();
      sellTray(state);
      redraw();
      return;
    }
    if (event.key === 'Backspace') {
      event.preventDefault();
      if (removeFromTray(state)) redraw();
      return;
    }
    if (/^[a-zA-Z]$/.test(event.key)) {
      const letter = event.key.toUpperCase();
      // The first satchel letter of that kind not already in the tray.
      const index = state.satchel.findIndex((tile, i) => tile.letter === letter && !state.tray.includes(i));
      if (index !== -1) {
        addToTray(state, index);
        redraw();
      } else {
        state.message = `No ${letter} in your satchel — buy one first.`;
        state.messageKind = 'bad';
        redraw();
      }
    }
  }

  document.addEventListener('keydown', onKeyDown);
  return { onKeyDown };
}
