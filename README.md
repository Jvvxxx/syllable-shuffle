# syllable-shuffle

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/jvvxxx/syllable-shuffle/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/jvvxxx/syllable-shuffle/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Syllable Shuffle is a word game with a twist: you never see the word — only its syllables, shuffled, plus a one-line clue. Rebuild the word by ear and by spelling: click the syllable tiles (or press 1–9) in the right order. 8 rounds, 45 seconds per round, 3 hearts. A solved word scores 100 points plus 2 per second left plus 10 per word in your streak; a wrong word costs a heart and the tiles return to the tray, reshuffled. Words grow from 2 syllables to 4 as the game goes on. All 61 words, syllable splits and clues were written fresh for this game, and the game runs entirely from static files with no network.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome and play with keyboard and mouse. To build the hand-in dossier exactly as the grader does:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=8amr5f82&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
