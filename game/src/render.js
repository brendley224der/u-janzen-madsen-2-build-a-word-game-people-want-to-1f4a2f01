// The renderer: it paints the market state into the page's DOM and nothing else.
// Every control is a real button, so the game plays with mouse and keyboard alike.

import { DAYS, MIN_WORD, TARGET_COINS } from './config.js';
import { rankFor, trayValue, trayWord, won } from './market.js';

const $ = (id) => document.getElementById(id);

/** One letter tile button: a big letter, its price, and hot / bargain badges. */
function tileButton(tile, { disabled = false, inTray = false, onClick = null } = {}) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'tile' + (inTray ? ' in-tray' : '');
  button.disabled = disabled;
  const letter = document.createElement('span');
  letter.className = 'letter';
  letter.textContent = tile.letter;
  // A market tile carries its price; a satchel tile carries what was paid for it.
  const priceValue = tile.price ?? tile.paid;
  const price = document.createElement('span');
  price.className = 'price';
  price.textContent = `${priceValue}¢`;
  button.append(letter, price);
  if (tile.hot) {
    const badge = document.createElement('span');
    badge.className = 'badge hot';
    badge.textContent = 'HOT ×2';
    button.append(badge);
  }
  if (tile.bargain) {
    const badge = document.createElement('span');
    badge.className = 'badge bargain';
    badge.textContent = '½ PRICE';
    button.append(badge);
  }
  button.setAttribute('aria-label', `${tile.letter}, ${priceValue} coins${tile.hot ? ', hot, sells for double' : ''}${tile.bargain ? ', bargain' : ''}`);
  if (onClick) button.addEventListener('click', (event) => onClick(event));
  return button;
}

function emptyNote(text) {
  const note = document.createElement('div');
  note.className = 'tile empty-note';
  note.textContent = text;
  return note;
}

export function createRenderer(handlers) {
  const marketEl = $('market');
  const satchelEl = $('satchel');
  const trayEl = $('tray');
  const ledgerEl = $('ledger');

  $('howto-btn').addEventListener('click', handlers.openHowto);
  $('start-btn').addEventListener('click', handlers.start);
  $('howto-close-btn').addEventListener('click', handlers.closeHowto);
  $('sell-btn').addEventListener('click', handlers.sell);
  $('clear-btn').addEventListener('click', handlers.clearTray);
  $('close-day-btn').addEventListener('click', handlers.closeDay);
  $('again-btn').addEventListener('click', handlers.again);

  function draw(state) {
    $('stat-day').textContent = state.day === 0 ? '–' : `${state.day}/${DAYS}`;
    $('stat-coins').textContent = String(state.coins);
    $('stat-score').textContent = String(state.score);
    $('stat-target').textContent = String(TARGET_COINS);

    const messageEl = $('message');
    messageEl.textContent = state.message;
    messageEl.className = state.messageKind;
    $('status').textContent = state.message;

    // The market: each tile buys on click; a tile the player cannot afford is dimmed.
    $('hot-note').textContent = state.hotLetter ? `Hot letter today: ${state.hotLetter} sells double` : '';
    marketEl.replaceChildren();
    if (state.market.length === 0) {
      marketEl.append(emptyNote(state.day === 0 ? 'The market opens when you start.' : 'Sold out — close the day for a fresh market.'));
    } else {
      state.market.forEach((tile, index) => {
        marketEl.append(tileButton(tile, {
          disabled: state.coins < tile.price || state.screen !== 'play',
          onClick: () => handlers.buy(index),
        }));
      });
    }

    // The satchel: click a letter to spell with it, or return it; letters already in
    // the tray are marked so the player sees what is spelled.
    satchelEl.replaceChildren();
    if (state.satchel.length === 0) {
      satchelEl.append(emptyNote('Nothing bought yet — pick a letter from the market.'));
    } else {
      state.satchel.forEach((tile, index) => {
        const inTray = state.tray.includes(index);
        const button = tileButton(tile, {
          inTray,
          onClick: (event) => handlers.satchel(index, event),
        });
        button.setAttribute('aria-label', `${tile.letter}, ${tile.price} coins — click to ${inTray ? 'take back from the tray' : 'add to the tray'}; shift-click to return it`);
        satchelEl.append(button);
      });
    }

    // The word tray: the spelled word in order, with its live sale value.
    trayEl.replaceChildren();
    const word = trayWord(state);
    if (word.length === 0) {
      trayEl.append(emptyNote('Click satchel letters, or type, to spell a word.'));
      $('tray-value').textContent = '';
    } else {
      state.tray.forEach((satchelIndex, position) => {
        const tile = state.satchel[satchelIndex];
        trayEl.append(tileButton(tile, { onClick: () => handlers.tray(position) }));
      });
      $('tray-value').textContent = `Sells for ${trayValue(state)} coins`;
    }
    $('sell-btn').disabled = word.length < MIN_WORD || state.screen !== 'play';
    $('clear-btn').disabled = word.length === 0;
    $('close-day-btn').disabled = state.screen !== 'play';

    // The ledger: every word sold so far, newest last, with what it paid.
    ledgerEl.replaceChildren();
    if (state.sold.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'empty';
      empty.textContent = 'No sales yet.';
      ledgerEl.append(empty);
    } else {
      for (const sale of state.sold) {
        const item = document.createElement('li');
        const wordEl = document.createElement('span');
        wordEl.className = 'word';
        wordEl.textContent = sale.word;
        const valueEl = document.createElement('span');
        valueEl.className = 'value';
        valueEl.textContent = `+${sale.value} coins · day ${sale.day}`;
        item.append(wordEl, valueEl);
        ledgerEl.append(item);
      }
    }

    // Overlays: the how-to sheet on the title screen and whenever the player asks for
    // it; the end sheet when the last day closes.
    const howto = $('howto-overlay');
    const end = $('end-overlay');
    if (state.screen === 'over') {
      howto.hidden = true;
      end.hidden = false;
      const rank = rankFor(state.coins);
      $('end-title').textContent = won(state) ? 'You take the market crown!' : 'The market closes';
      $('end-rank').textContent = rank.title;
      $('end-line').textContent = rank.line;
      $('end-coins').textContent = String(state.coins);
      $('end-score').textContent = String(state.score);
      $('end-words').textContent = String(state.sold.length);
      $('end-best').innerHTML = '';
      if (state.bestWord) {
        $('end-best').append('Best sale: ');
        const best = document.createElement('b');
        best.textContent = state.bestWord.word;
        $('end-best').append(best, ` for ${state.bestWord.value} coins.`);
      } else {
        $('end-best').textContent = 'No words sold — the stalls stay empty.';
      }
    } else {
      end.hidden = true;
      howto.hidden = !state.howtoOpen;
      $('start-btn').hidden = state.screen !== 'title';
      $('howto-close-btn').hidden = state.screen === 'title';
    }
  }

  return { draw };
}
