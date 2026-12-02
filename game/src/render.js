// Paints the game state into the page: the board (clue, answer slots, tiles,
// hearts, score, timer) and the overlays (how to play, pause, game over).
// Every re-render is a full refresh of the small dynamic areas, so the page
// can never drift out of step with the rules in game.js.

import { ROUND_SECONDS, ROUNDS_PER_GAME } from './config.js';
import { SCREEN_HELP, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './game.js';

const $ = (id) => document.getElementById(id);

function heartString(hearts) {
  return '♥'.repeat(Math.max(0, hearts)) + '♡'.repeat(Math.max(0, 3 - hearts));
}

/** The how-to-play panel: the rules, the controls and the twist, on one screen.
 * `button` is the call to action at the bottom: start on the title screen,
 * keep playing when opened mid-game. */
export function howToPlayHtml(button) {
  return `
    <h2>Syllable <span class="shuffle">Shuffle</span></h2>
    <p class="tagline">Every word has been chopped up. Put it back together.</p>
    <div class="twist"><b>The twist:</b> you never see the word — only its
    syllables, shuffled, and a one-line clue. Rebuild it by ear and by spelling:
    say the pieces out loud in order until the word clicks.</div>
    <h3>How to play</h3>
    <ul>
      <li>Click the syllable tiles (or press <kbd>1</kbd>–<kbd>9</kbd>) in the
      right order to rebuild the word in the answer row.</li>
      <li>Press <kbd>Enter</kbd> or <b>Check</b> when the row looks right.
      A right word scores 100 points, plus 2 per second left, plus 10 per word
      in your streak.</li>
      <li>A wrong word costs a heart and the tiles go back to the tray,
      reshuffled. You have 3 hearts and 45 seconds per word.</li>
      <li><b>Hint</b> (<kbd>H</kbd>) places the next syllable for you, for 25 points.</li>
      <li>8 rounds a game. Words grow from 2 syllables to 4 as you go.</li>
    </ul>
    <h3>Controls</h3>
    <p>Mouse: click tiles and buttons. &nbsp;Keyboard: <kbd>1</kbd>–<kbd>9</kbd> pick a
    tile · <kbd>Enter</kbd> check · <kbd>Backspace</kbd> undo · <kbd>H</kbd> hint ·
    <kbd>P</kbd> pause · <kbd>?</kbd> this panel.</p>
    <p class="big"><button class="btn primary" id="${button.id}">${button.label}</button></p>`;
}

function gameOverHtml(state, best) {
  const accuracy = state.submits === 0 ? 0 : Math.round((100 * state.firstTry) / state.submits);
  const solvedWord = state.solved === ROUNDS_PER_GAME ? 'Every word rebuilt!' : `${state.solved} of ${ROUNDS_PER_GAME} words rebuilt.`;
  return `
    <h2>Game over</h2>
    <p class="tagline">${solvedWord}</p>
    <div class="stats">
      <span>Final score <b>${state.score}</b></span>
      <span>Best score <b>${Math.max(best, state.score)}</b></span>
      <span>Words solved <b>${state.solved} / ${ROUNDS_PER_GAME}</b></span>
      <span>Best streak <b>${state.bestStreak}</b></span>
      <span>Solved first try <b>${state.firstTry} / ${state.submits} tries</b></span>
      <span>First-try rate <b>${accuracy}%</b></span>
    </div>
    <p class="big"><button class="btn primary" id="overlay-again">↻ &nbsp;Play again</button></p>`;
}

function pauseHtml() {
  return `
    <h2>Paused</h2>
    <p class="tagline">The clock is stopped. Take a breath — the syllables will wait.</p>
    <p class="big"><button class="btn primary" id="overlay-resume">▶ &nbsp;Keep playing</button></p>`;
}

/** Draw the board and the overlay for `state`; `best` is the saved best score. */
export function createRenderer() {
  const els = {
    round: $('hud-round'),
    score: $('hud-score'),
    hearts: $('hud-hearts'),
    streak: $('hud-streak'),
    fill: $('timerfill'),
    timerText: $('timertext'),
    clueText: $('clue-text'),
    answer: $('answer'),
    tray: $('tray'),
    feedback: $('feedback'),
    overlay: $('overlay'),
    status: $('status'),
  };

  function drawBoard(state) {
    els.round.textContent = `Round ${Math.min(state.roundIndex + 1, ROUNDS_PER_GAME)} / ${ROUNDS_PER_GAME}`;
    els.score.textContent = `Score ${state.score}`;
    els.hearts.textContent = heartString(state.hearts);
    els.streak.textContent = `🔥 ${state.streak}`;
    const seconds = Math.max(0, Math.ceil(state.timeLeft));
    els.timerText.textContent = state.screen === SCREEN_PLAY ? `${seconds} s left` : '';
    const fraction = Math.max(0, Math.min(1, state.timeLeft / ROUND_SECONDS));
    els.fill.style.width = `${fraction * 100}%`;
    els.fill.classList.toggle('low', state.timeLeft <= 10 && state.screen === SCREEN_PLAY);

    if (!state.word) {
      els.clueText.textContent = '';
      els.answer.innerHTML = '';
      els.tray.innerHTML = '';
      return;
    }
    els.clueText.textContent = state.word.clue;

    // Answer slots: one per syllable; filled ones show the placed piece.
    els.answer.innerHTML = '';
    for (let index = 0; index < state.word.parts.length; index += 1) {
      const slot = document.createElement('div');
      slot.className = 'slot';
      const origin = state.placed[index];
      if (origin !== undefined) {
        slot.textContent = state.word.parts[origin];
        slot.classList.add('filled');
        if (state.feedbackTone === 'wrong') slot.classList.add('wrong');
        else if (state.feedbackTone === 'good') slot.classList.add('right');
      } else {
        slot.textContent = '·';
      }
      els.answer.appendChild(slot);
    }

    // Tray tiles: used ones stay as invisible gaps, so the row never jumps.
    els.tray.innerHTML = '';
    state.tray.forEach((tile, trayIndex) => {
      const button = document.createElement('button');
      button.className = 'tile';
      button.dataset.trayIndex = String(trayIndex);
      button.innerHTML = `<span class="key">${trayIndex + 1}</span>${tile.text}`;
      if (state.placed.includes(tile.origin)) button.classList.add('used');
      els.tray.appendChild(button);
    });
  }

  function drawFeedback(state) {
    els.feedback.textContent = state.feedback;
    els.feedback.className = state.feedbackTone || 'info';
    els.feedback.id = 'feedback';
  }

  function drawOverlay(state, best) {
    if (state.screen === SCREEN_TITLE) {
      els.overlay.innerHTML = `<div class="panel">${howToPlayHtml({ id: 'overlay-start', label: '▶ &nbsp;Start playing' })}</div>`;
      els.overlay.classList.add('show');
    } else if (state.screen === SCREEN_HELP) {
      els.overlay.innerHTML = `<div class="panel">${howToPlayHtml({ id: 'overlay-resume', label: '▶ &nbsp;Keep playing' })}</div>`;
      els.overlay.classList.add('show');
    } else if (state.screen === SCREEN_PAUSED) {
      els.overlay.innerHTML = `<div class="panel">${pauseHtml()}</div>`;
      els.overlay.classList.add('show');
    } else if (state.screen === SCREEN_OVER) {
      els.overlay.innerHTML = `<div class="panel">${gameOverHtml(state, best)}</div>`;
      els.overlay.classList.add('show');
    } else {
      els.overlay.innerHTML = '';
      els.overlay.classList.remove('show');
    }
  }

  return {
    draw(state, best) {
      drawBoard(state);
      drawFeedback(state);
      drawOverlay(state, best);
    },
    announce(message) {
      els.status.textContent = message;
    },
    elements: els,
  };
}
