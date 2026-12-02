// The numbers that tune a game of Syllable Shuffle: rounds, the clock, the
// hearts and the points. One place, so a balance change is a one-line edit.
export const ROUNDS_PER_GAME = 8;
export const ROUND_SECONDS = 45;
export const HEARTS = 3;
export const BASE_POINTS = 100;
export const TIME_BONUS_PER_SECOND = 2;
export const STREAK_BONUS_PER_STREAK = 10;
export const HINT_COST = 25;
export const STEP = 1 / 60;

/** Syllable counts the game reaches for as the rounds go on: easy, then longer. */
export const SYLLABLES_BY_ROUND = [2, 2, 3, 3, 3, 4, 4, 4];

export const BEST_KEY = 'syllable-shuffle-best';
