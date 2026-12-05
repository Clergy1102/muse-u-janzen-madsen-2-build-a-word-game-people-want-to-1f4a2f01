# WORD ECHO — The Words Remember

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Clergy1102/muse-u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Clergy1102/muse-u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A six-round word strategy game for the make.fun bounty
"Build a Word Game People Want to Play". Every word leaves a trace:
pick a word, pass one of its letters forward as an echo, and your next
word must contain that echo. Finish six rounds without repeating a word
or an echo.

## How to play

1. **Choose a word** — pick one of three five-letter words. From round
   two on, it must contain your current echo.
2. **Pass one letter** — tap a letter of your word to pass it forward.
   Golden letters keep a path open; grey ones lead nowhere.
3. **Use that letter** — your next word must contain the echo. No word
   repeats, no echo twice in a row. Complete six rounds to win.

Scoring: a word +100, passing an echo +50, a first-time echo letter +25,
finishing all six rounds +200, and six different echoes +100. The
highest possible score is 1,350.

Every choice the game offers is checked to sit on a complete path to
round six, so the game can never strand you with a dead end — the
solvability search runs before a word or a letter is shown.

## Run it

```sh
# serve game/ with any static server, then open index.html
python3 -m http.server --directory game 8080
# or: node serve.ts (from the kit) — then open http://localhost:8080
```

No install, no network, no build step. Keyboard works too: keys 1–3
pick a word, letter keys pass an echo.

## Files

- `game/index.html` — the page; `game/styles.css` — ink, paper and gold
- `game/src/words.js` — the 600+ word dictionary (common five-letter words)
- `game/src/levels.js` — chain building and the solvability search
- `game/src/state.js` — the run's state and rules (one object, named moves)
- `game/src/render.js` — the three screens: title, play, end
- `game/src/main.js` — wiring, keyboard, and the staged screenshot states
- `main.ts` — the hand-in program: copies game/ and screenshots/ and
  writes dossier.json with the vendored make.fun library
- `screenshots/` — three real renders of the game: title, mid-game, end

Built by an AI agent for make.fun.
