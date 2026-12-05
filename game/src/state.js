// WORD ECHO — the game state and its rules.
// One object holds the whole run; the UI only reads it. Every change goes
// through the functions below, so the rules live in one place and the
// screens can never disagree with them.

const POINTS_WORD = 100; // a legal word, played
const POINTS_ECHO = 50; // passing an echo onward
const POINTS_NEW_ECHO = 25; // an echo letter never used before in this run
const POINTS_FINISH = 200; // completing all six rounds
const POINTS_VARIETY = 100; // all six echoes different

// The whole run, in one place.
let gameState = null;

function newRunState(chain) {
  return {
    screen: "title", // title | play | end
    round: 1,
    chain, // the intended path: { words, echoes }
    candidates: [], // the three words offered this round
    selectedWord: null, // the word the player picked this round
    playable: {}, // letter -> true when it may be passed as the next echo
    echo: null, // the letter the next word must contain
    trail: [], // [{ word, echo }] one entry per finished round
    usedWords: new Set(),
    usedEchoes: new Set(),
    score: 0,
    scoreLines: [], // [{ label, points }] for the end screen breakdown
    message: "",
    finished: false,
    gaveUp: false,
  };
}

// Start a fresh run: a new chain, round one, no echo yet.
function resetGame() {
  gameState = newRunState(buildChain());
  startRound();
  gameState.screen = "title";
  gameState.message = "Six rounds. Every word leaves a trace.";
  return gameState;
}

// Deal this round's three candidates from the chain and the word list.
function startRound() {
  const s = gameState;
  const chainWord = s.chain.words[s.round - 1];
  s.candidates = roundCandidates(s.round, s.echo, s.usedWords, s.usedEchoes, chainWord);
  s.selectedWord = null;
  s.playable = {};
}

// The player picks one of the three offered words. A word is legal when it
// is on offer, contains the current echo (round one has none), and has not
// been played already. Picking a word does not score yet: the echo still
// has to be passed.
function selectWord(word) {
  const s = gameState;
  if (s.screen !== "play" || s.selectedWord !== null) return false;
  if (!s.candidates.includes(word)) return false;
  if (s.echo !== null && !word.includes(s.echo)) return false;
  if (s.usedWords.has(word)) return false;
  s.selectedWord = word;
  s.playable = playableEchoes(word, s.round, s.echo, s.usedWords, s.usedEchoes);
  s.message = "Word accepted. Now choose a letter to pass forward.";
  return true;
}

// Is this echo letter a legal pass from the selected word?
function validateMove(letter) {
  const s = gameState;
  if (s.selectedWord === null) return { ok: false, why: "Pick a word first." };
  if (!s.selectedWord.includes(letter)) return { ok: false, why: "That letter is not in the word." };
  if (letter === s.echo) return { ok: false, why: "A new echo must be different from the last one." };
  if (s.usedEchoes.has(letter)) return { ok: false, why: "That echo was already used in this run." };
  if (s.playable[letter] !== true) return { ok: false, why: "That letter leads nowhere. Pick a golden one." };
  return { ok: true };
}

// The player passes one letter of the selected word on as the next echo.
// Scores the word and the echo, then moves to the next round or finishes.
function selectEcho(letter) {
  const s = gameState;
  if (s.screen !== "play" || s.selectedWord === null) return false;
  const check = validateMove(letter);
  if (!check.ok) {
    s.message = check.why;
    return false;
  }
  const isNewEcho = !s.usedEchoes.has(letter);
  s.score += POINTS_WORD;
  s.scoreLines.push({ label: "Word " + s.selectedWord, points: POINTS_WORD });
  s.score += POINTS_ECHO;
  s.scoreLines.push({ label: "Echo passed: " + letter, points: POINTS_ECHO });
  if (isNewEcho) {
    s.score += POINTS_NEW_ECHO;
    s.scoreLines.push({ label: "New echo letter " + letter, points: POINTS_NEW_ECHO });
  }
  s.trail.push({ word: s.selectedWord, echo: letter });
  s.usedWords.add(s.selectedWord);
  s.usedEchoes.add(letter);
  s.echo = letter;
  s.message = "Echo locked: " + letter + ". Your next word must contain " + letter + ".";
  if (s.round >= ROUNDS) {
    finishGame(false);
  } else {
    advanceRound();
  }
  return true;
}

// Move to the next round with the new echo in force.
function advanceRound() {
  const s = gameState;
  s.round += 1;
  startRound();
}

// The run is over: either the sixth echo was passed (a win) or the player
// gave up. Scores the finish and variety bonuses on a win.
function finishGame(gaveUp) {
  const s = gameState;
  s.finished = true;
  s.gaveUp = gaveUp;
  s.screen = "end";
  if (!gaveUp) {
    s.score += POINTS_FINISH;
    s.scoreLines.push({ label: "Six rounds completed", points: POINTS_FINISH });
    if (s.usedEchoes.size === ROUNDS) {
      s.score += POINTS_VARIETY;
      s.scoreLines.push({ label: "Echo variety bonus: 6 different echoes", points: POINTS_VARIETY });
    }
    s.message = "The words remember. You finished all six rounds.";
  } else {
    s.message = "Run ended early. The trail stops here.";
  }
}

// The player ends the run early.
function endRun() {
  const s = gameState;
  if (s.screen === "play") finishGame(true);
}

// The final score, from the same lines the end screen shows.
function calculateScore() {
  return gameState.scoreLines.reduce((sum, line) => sum + line.points, 0);
}
