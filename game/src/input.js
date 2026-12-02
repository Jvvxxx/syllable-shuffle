// Keyboard and mouse input: tray tiles are buttons (click, or keys 1–9),
// Enter checks, Backspace undoes, H hints, P pauses, ? opens the help panel,
// and Space/Enter starts a game from the title or game-over screen.
// The handlers only call the game's actions and ask main.js to re-render.

import { SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './game.js';

export const ACTION_NONE = 0;
export const ACTION_START = 1;
export const ACTION_CHECK = 2;
export const ACTION_UNDO = 4;
export const ACTION_HINT = 8;
export const ACTION_PAUSE = 16;
export const ACTION_HELP = 32;
export const ACTION_RESUME = 64;

/** Attach the listeners; `onAction` gets a bitmask of what the player did. */
export function createInput(onAction) {
  function emit(action) {
    if (action !== ACTION_NONE) onAction(action);
  }

  document.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key;
    if (key >= '1' && key <= '9') {
      const tile = document.querySelector(`.tile[data-tray-index="${Number(key) - 1}"]`);
      if (tile && !tile.classList.contains('used')) {
        tile.click();
        event.preventDefault();
      }
      return;
    }
    switch (key) {
      case 'Enter':
      case ' ':
        emit(ACTION_START | ACTION_CHECK | ACTION_RESUME);
        event.preventDefault();
        break;
      case 'Backspace':
        emit(ACTION_UNDO);
        event.preventDefault();
        break;
      case 'h':
      case 'H':
        emit(ACTION_HINT);
        break;
      case 'p':
      case 'P':
      case 'Escape':
        emit(ACTION_PAUSE);
        break;
      case '?':
        emit(ACTION_HELP);
        break;
      case 'r':
      case 'R':
        emit(ACTION_START);
        break;
      default:
        break;
    }
  });

  document.getElementById('tray').addEventListener('click', (event) => {
    const tile = event.target.closest('.tile');
    if (!tile || tile.classList.contains('used')) return;
    const index = Number(tile.dataset.trayIndex);
    onAction(ACTION_NONE, { placeTile: index });
  });

  document.getElementById('btn-check').addEventListener('click', () => emit(ACTION_CHECK));
  document.getElementById('btn-undo').addEventListener('click', () => emit(ACTION_UNDO));
  document.getElementById('btn-hint').addEventListener('click', () => emit(ACTION_HINT));
  document.getElementById('btn-pause').addEventListener('click', () => emit(ACTION_PAUSE));
  document.getElementById('btn-help').addEventListener('click', () => emit(ACTION_HELP));
  document.getElementById('overlay').addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.id === 'overlay-start' || button.id === 'overlay-again') emit(ACTION_START);
    else if (button.id === 'overlay-resume') emit(ACTION_RESUME);
  });
}
