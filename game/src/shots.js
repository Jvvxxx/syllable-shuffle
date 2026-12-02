// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh game, steered by the same actions a player takes
// (place tiles in order, submit, hint), so the frame is what a short game
// really looks like — and the same seed always gives the same frame.

/** Place the first `count` syllables of the current word, in the right order. */
function placeCorrect(game, count) {
  const { state } = game;
  const n = Math.min(count, state.word.parts.length);
  for (let origin = 0; origin < n; origin += 1) {
    const trayIndex = state.tray.findIndex((tile) => tile.origin === origin);
    game.placeTile(trayIndex);
  }
}

/** Solve the current word outright: every syllable in order, then Check. */
function solveRound(game) {
  const { state } = game;
  placeCorrect(game, state.word.parts.length);
  return game.submit();
}

/** Submit the current word backwards, so it is certainly wrong. */
function submitWrong(game) {
  const { state } = game;
  for (let origin = state.word.parts.length - 1; origin >= 0; origin -= 1) {
    const trayIndex = state.tray.findIndex((tile) => tile.origin === origin);
    game.placeTile(trayIndex);
  }
  return game.submit();
}

/**
 * Set `game` to the named scene (start, play or end; any other name is start)
 * and return the best score to show.
 */
export function stageShot(name, game) {
  const { state } = game;
  if (name !== 'play' && name !== 'end') {
    // Title screen over a freshly dealt board: the how-to-play panel is the
    // picture, the shuffled tiles behind it show the game underneath.
    game.startGame();
    state.screen = 'title';
    state.feedback = '';
    return 0;
  }

  game.startGame();
  if (name === 'play') {
    // Rounds 1 and 2 solved cleanly; round 3 (a 3-syllable word) two-thirds
    // rebuilt, clock running, the "solved" feedback still on screen — a
    // round in progress, with more tiles to show than a 2-syllable round.
    solveRound(game);
    solveRound(game);
    placeCorrect(game, state.word.parts.length - 1);
    state.timeLeft = 31.4;
    return 0;
  }

  // End: a full game — one wrong word, one timeout, the rest solved — so the
  // game-over panel shows a real score, streak and first-try rate.
  solveRound(game); // round 1
  solveRound(game); // round 2
  submitWrong(game); // round 3, first try wrong
  solveRound(game); // round 3, second try right
  solveRound(game); // round 4
  game.tick(46); // round 5: time runs out
  solveRound(game); // round 6
  solveRound(game); // round 7
  solveRound(game); // round 8
  if (state.screen !== 'over') {
    // Safety net: never leave the end scene mid-game.
    while (state.screen !== 'over') solveRound(game);
  }
  return 0;
}
