// The rules of Syllable Shuffle, as pure state: no DOM here, so the same
// logic drives the live game and the screenshot scenes. A round deals a word
// chopped into syllables and shuffled; the player puts the tiles back in order.
//
// Scoring: 100 points for a solved word, +2 per second left on the clock,
// +10 per word in the current streak. A wrong word costs a heart and the tiles
// go back to the tray, reshuffled. A hint places the next correct syllable
// and costs 25 points. Three hearts, eight rounds, then the game is over.

import {
  BASE_POINTS,
  HEARTS,
  HINT_COST,
  ROUND_SECONDS,
  ROUNDS_PER_GAME,
  STREAK_BONUS_PER_STREAK,
  SYLLABLES_BY_ROUND,
  TIME_BONUS_PER_SECOND,
} from './config.js';
import { shuffledCopy } from './random.js';
import { wordsWithSyllables } from './words.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_HELP = 'help';
export const SCREEN_OVER = 'over';

export const EVENT_NONE = 0;
export const EVENT_SOLVED = 1;
export const EVENT_WRONG = 2;
export const EVENT_TIMEOUT = 4;
export const EVENT_OVER = 8;

/** A fresh, empty state: the title screen, no game in progress. */
export function createState() {
  return {
    screen: SCREEN_TITLE,
    roundIndex: 0,
    word: null,
    /** Tray tiles: { text, origin } where origin is the syllable's true index. */
    tray: [],
    /** Origins placed into the answer row, in the order the player picked them. */
    placed: [],
    hearts: HEARTS,
    score: 0,
    streak: 0,
    bestStreak: 0,
    solved: 0,
    firstTry: 0,
    submits: 0,
    timeLeft: ROUND_SECONDS,
    feedback: '',
    feedbackTone: '',
    hintUsed: false,
    wrongThisRound: false,
    /** The words already dealt this game, so none repeats. */
    dealt: [],
    justSolvedWord: '',
    lastPoints: 0,
  };
}

/** Pick the next word for `roundIndex`: the round's syllable count, not yet dealt. */
function dealWord(state, rand) {
  const count = SYLLABLES_BY_ROUND[state.roundIndex] ?? 4;
  const pool = wordsWithSyllables(count).filter((entry) => !state.dealt.includes(entry.word));
  const word = pool[Math.floor(rand() * pool.length)];
  state.dealt.push(word.word);
  return word;
}

/** Start `state`'s round: deal the word, shuffle its syllables, reset the clock. */
function beginRound(state, rand) {
  state.word = dealWord(state, rand);
  state.tray = shuffledCopy(
    state.word.parts.map((text, origin) => ({ text, origin })),
    rand,
  );
  state.placed = [];
  state.timeLeft = ROUND_SECONDS;
  state.hintUsed = false;
  state.wrongThisRound = false;
  state.justSolvedWord = '';
  state.lastPoints = 0;
  // Fresh feedback for the new round: the previous round's "Yes! …" praise
  // must not linger while the player works on a different word.
  state.feedback = 'Rebuild the word — click the tiles in order!';
  state.feedbackTone = 'info';
}

/** The game: a state plus the actions a player (or a screenshot scene) takes. */
export function createGame(rand) {
  const state = createState();

  function startGame() {
    Object.assign(state, createState());
    state.screen = SCREEN_PLAY;
    state.feedback = 'Rebuild the word — click the tiles in order!';
    state.feedbackTone = 'info';
    beginRound(state, rand);
  }

  function nextRoundOrEnd() {
    state.roundIndex += 1;
    if (state.roundIndex >= ROUNDS_PER_GAME) {
      state.screen = SCREEN_OVER;
      return;
    }
    beginRound(state, rand);
  }

  function loseHeart() {
    state.hearts -= 1;
    state.streak = 0;
    if (state.hearts <= 0) state.screen = SCREEN_OVER;
  }

  /** Put tray tile `trayIndex` into the answer row; ignored when the row is full. */
  function placeTile(trayIndex) {
    if (state.screen !== SCREEN_PLAY) return false;
    if (state.placed.length >= state.word.parts.length) return false;
    const tile = state.tray[trayIndex];
    if (!tile || state.placed.includes(tile.origin)) return false;
    state.placed.push(tile.origin);
    return true;
  }

  /** Take the last placed syllable back off the answer row. */
  function undo() {
    if (state.screen !== SCREEN_PLAY) return false;
    if (state.placed.length === 0) return false;
    state.placed.pop();
    return true;
  }

  /** Check the answer row: right means points and the next round, wrong means a heart. */
  function submit() {
    if (state.screen !== SCREEN_PLAY) return EVENT_NONE;
    if (state.placed.length !== state.word.parts.length) {
      state.feedback = 'Place every syllable first — the word is not finished yet.';
      state.feedbackTone = 'info';
      return EVENT_NONE;
    }
    state.submits += 1;
    const correct = state.placed.every((origin, index) => origin === index);
    if (!correct) {
      state.feedback = `Not quite — "${state.placed.map((origin) => state.word.parts[origin]).join('')}" is not the word. The tiles went back to the tray.`;
      state.feedbackTone = 'wrong';
      state.wrongThisRound = true;
      loseHeart();
      if (state.screen === SCREEN_PLAY) {
        state.placed = [];
        state.tray = shuffledCopy(state.tray, rand);
      }
      return EVENT_WRONG | (state.screen === SCREEN_OVER ? EVENT_OVER : EVENT_NONE);
    }
    const points =
      BASE_POINTS +
      Math.round(state.timeLeft) * TIME_BONUS_PER_SECOND +
      state.streak * STREAK_BONUS_PER_STREAK;
    state.score += points;
    state.lastPoints = points;
    state.justSolvedWord = state.word.word;
    state.solved += 1;
    if (!state.wrongThisRound) state.firstTry += 1;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.feedback = `Yes! ${state.word.word.toUpperCase()} — +${points} points.`;
    state.feedbackTone = 'good';
    nextRoundOrEnd();
    return EVENT_SOLVED | (state.screen === SCREEN_OVER ? EVENT_OVER : EVENT_NONE);
  }

  /** Place the next correct syllable for the player, for 25 points. Once a round. */
  function hint() {
    if (state.screen !== SCREEN_PLAY || state.hintUsed) return false;
    const nextOrigin = state.placed.length;
    const trayIndex = state.tray.findIndex((tile) => tile.origin === nextOrigin);
    if (trayIndex < 0) return false;
    state.hintUsed = true;
    state.score = Math.max(0, state.score - HINT_COST);
    state.placed.push(nextOrigin);
    state.feedback = `Hint: the next syllable is "${state.word.parts[nextOrigin]}" (−${HINT_COST} points).`;
    state.feedbackTone = 'info';
    return true;
  }

  /** Advance the round clock by `dt` seconds; a timeout costs a heart. */
  function tick(dt) {
    if (state.screen !== SCREEN_PLAY) return EVENT_NONE;
    state.timeLeft -= dt;
    if (state.timeLeft > 0) return EVENT_NONE;
    state.timeLeft = 0;
    state.feedback = `Time's up! The word was ${state.word.word.toUpperCase()}.`;
    state.feedbackTone = 'wrong';
    loseHeart();
    if (state.screen === SCREEN_PLAY) nextRoundOrEnd();
    return EVENT_TIMEOUT | (state.screen === SCREEN_OVER ? EVENT_OVER : EVENT_NONE);
  }

  function pause() {
    if (state.screen === SCREEN_PLAY) state.screen = SCREEN_PAUSED;
  }

  /** Open the how-to-play panel mid-game; the clock stops while it is open. */
  function showHelp() {
    if (state.screen === SCREEN_PLAY) state.screen = SCREEN_HELP;
  }

  function resume() {
    if (state.screen === SCREEN_PAUSED || state.screen === SCREEN_HELP) state.screen = SCREEN_PLAY;
  }

  return { state, startGame, placeTile, undo, submit, hint, tick, pause, showHelp, resume };
}
