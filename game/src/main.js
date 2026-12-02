// Boot and the one loop: the game advances its clock in fixed 1/60 s steps
// while a round is running, and the renderer paints what is there. The game
// moves between four screens: title (with how to play), play, paused and over.
//
// ?seed=N fixes the dealt words and shuffles. ?shot=start|play|end (with
// &seed=N) stages that scene instead of running the loop, paints it twice and
// sets window.__shotReady for a screenshot.

import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import {
  createGame,
  EVENT_OVER,
  EVENT_SOLVED,
  EVENT_TIMEOUT,
  EVENT_WRONG,
  SCREEN_HELP,
  SCREEN_OVER,
  SCREEN_PAUSED,
  SCREEN_PLAY,
  SCREEN_TITLE,
} from './game.js';
import { createRenderer } from './render.js';
import {
  ACTION_CHECK,
  ACTION_HELP,
  ACTION_HINT,
  ACTION_PAUSE,
  ACTION_RESUME,
  ACTION_START,
  ACTION_UNDO,
  createInput,
} from './input.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const game = createGame(createRandom(seed));
const renderer = createRenderer();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts one visit.
  }
}

function runShot(name) {
  const best = stageShot(name, game);
  // DOM paints are synchronous: draw twice (the second catches any layout
  // the first settled) and flag ready at once, so a headless screenshot
  // taken right after load already holds the finished frame.
  renderer.draw(game.state, best);
  renderer.draw(game.state, best);
  window.__shotReady = true;
}

function runGame() {
  const { state } = game;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function startGame() {
    game.startGame();
    accumulator = 0;
    renderer.announce(`Playing. Round 1 of 8. ${state.word.clue}.`);
  }

  function endGame() {
    if (state.score > best) {
      best = state.score;
      saveBest(best);
    }
    renderer.announce(`Game over. Score ${state.score}. Best ${best}.`);
  }

  function handleAction(action, extra) {
    if (extra && typeof extra.placeTile === 'number') {
      if (state.screen === SCREEN_PLAY && game.placeTile(extra.placeTile)) renderer.draw(state, best);
      return;
    }
    if (action & ACTION_START && (state.screen === SCREEN_TITLE || state.screen === SCREEN_OVER)) {
      startGame();
    } else if (action & ACTION_RESUME && (state.screen === SCREEN_PAUSED || state.screen === SCREEN_HELP)) {
      game.resume();
      renderer.announce('Playing.');
    } else if (action & ACTION_PAUSE && state.screen === SCREEN_PLAY) {
      game.pause();
      renderer.announce('Paused.');
    } else if (action & ACTION_PAUSE && (state.screen === SCREEN_PAUSED || state.screen === SCREEN_HELP)) {
      game.resume();
      renderer.announce('Playing.');
    } else if (action & ACTION_HELP && state.screen === SCREEN_PLAY) {
      game.showHelp();
      renderer.announce('Paused. How to play is open.');
    } else if (action & ACTION_CHECK && state.screen === SCREEN_PLAY) {
      const events = game.submit();
      if (events & EVENT_SOLVED) renderer.announce(state.feedback);
      else if (events & EVENT_WRONG) renderer.announce(`Wrong. ${state.hearts} hearts left.`);
      if (events & EVENT_OVER) endGame();
    } else if (action & ACTION_UNDO && state.screen === SCREEN_PLAY) {
      game.undo();
    } else if (action & ACTION_HINT && state.screen === SCREEN_PLAY) {
      game.hint();
    }
    renderer.draw(state, best);
  }

  createInput(handleAction);

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    if (state.screen === SCREEN_PLAY) {
      while (accumulator >= STEP) {
        const events = game.tick(STEP);
        accumulator -= STEP;
        if (events & EVENT_TIMEOUT) renderer.announce(state.feedback);
        if (events & EVENT_OVER) {
          endGame();
          break;
        }
      }
      renderer.draw(state, best);
    } else {
      accumulator = 0;
    }
  }

  // Leaving the tab pauses a running game rather than letting the clock run unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.screen === SCREEN_PLAY) {
      game.pause();
      renderer.draw(state, best);
      renderer.announce('Paused.');
    }
  });

  renderer.draw(state, best);
  renderer.announce('Syllable Shuffle. Press Space or click Start to play.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
