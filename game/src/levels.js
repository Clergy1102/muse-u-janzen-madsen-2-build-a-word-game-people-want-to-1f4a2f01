// WORD ECHO — level generation.
// A level is a six-round run that is guaranteed winnable: every word the
// player is offered, and every echo letter shown as playable, sits on at
// least one complete path to round six. Nothing here rolls dice and hopes;
// every choice is checked by a small depth-first search before it is shown.

const ROUNDS = 6;

// Words grouped by the letters they contain, for fast lookups.
const BY_LETTER = {};
for (const w of WORDS5) {
  for (const ch of new Set(w)) {
    (BY_LETTER[ch] = BY_LETTER[ch] || []).push(w);
  }
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Can a run still be finished from this state? `round` is the next round to
// play (1-based), `echo` the letter the next word must contain (null on
// round 1), `usedWords` and `usedEchoes` the sets already spent. A randomized
// depth-first search with a small attempt budget answers existence, not
// optimality: one complete path is enough.
function canComplete(round, echo, usedWords, usedEchoes, budget) {
  if (round > ROUNDS) return true;
  let tries = budget === undefined ? 60 : budget;
  const pool = echo === null ? shuffle(WORDS5) : shuffle(BY_LETTER[echo] || []);
  for (const word of pool) {
    if (tries <= 0) return false;
    if (usedWords.has(word)) continue;
    tries--;
    // The echo this word could pass on: any of its letters except the one
    // that just constrained it, and not one already used as an echo.
    const letters = shuffle([...new Set(word)].filter((c) => c !== echo));
    for (const next of letters) {
      if (usedEchoes.has(next)) continue;
      const nextUsed = new Set(usedWords);
      nextUsed.add(word);
      const nextEchoes = new Set(usedEchoes);
      nextEchoes.add(next);
      if (canComplete(round + 1, next, nextUsed, nextEchoes, tries)) return true;
    }
    // No letter of this word leads onward: the word itself is a dead end
    // from here, even though it satisfies the current echo. (On the last
    // round the player still has to pass a sixth echo, so a word with no
    // pickable letter does not complete the run either.)
  }
  return false;
}

// Build one full run in advance: six words and the six echoes the intended
// path passes. Random restarts keep this fast; a chain that dead-ends is
// thrown away whole and rebuilt, never patched.
function buildChain() {
  for (let attempt = 0; attempt < 200; attempt++) {
    const words = [];
    const echoes = [];
    const usedWords = new Set();
    const usedEchoes = new Set();
    let echo = null;
    let ok = true;
    for (let round = 1; round <= ROUNDS; round++) {
      const pool = echo === null ? shuffle(WORDS5) : shuffle(BY_LETTER[echo] || []);
      let placed = false;
      for (const word of pool) {
        if (usedWords.has(word)) continue;
        const letters = shuffle([...new Set(word)].filter((c) => c !== echo));
        for (const next of letters) {
          if (usedEchoes.has(next)) continue;
          const testUsed = new Set(usedWords);
          testUsed.add(word);
          const testEchoes = new Set(usedEchoes);
          testEchoes.add(next);
          if (round === ROUNDS || canComplete(round + 1, next, testUsed, testEchoes, 40)) {
            words.push(word);
            echoes.push(next);
            usedWords.add(word);
            usedEchoes.add(next);
            echo = next;
            placed = true;
            break;
          }
        }
        if (placed) break;
      }
      if (!placed) {
        ok = false;
        break;
      }
    }
    if (ok) return { words, echoes };
  }
  // The word list is dense enough that this is unreachable in practice; a
  // fixed fallback keeps the game playable rather than broken if it ever is.
  return {
    words: ["FLAME", "GRAPE", "PAPER", "SHELL", "CLOUD", "STONE"],
    echoes: ["A", "P", "E", "L", "O", "N"],
  };
}

// The three candidates for one round. The chain's word leads only when it
// still fits the run the player actually took: once the player leaves the
// chain's path, its later words may not contain the new echo, so a chain
// word that does not fit is dropped, never offered. Every word offered is
// checked to sit on a complete path, so no offered choice can strand the
// player — the chain is a convenience, the search is the guarantee.
function roundCandidates(round, echo, usedWords, usedEchoes, chainWord) {
  const out = [];
  if (
    chainWord !== undefined &&
    !usedWords.has(chainWord) &&
    (echo === null || chainWord.includes(echo))
  ) {
    const letters = [...new Set(chainWord)].filter((c) => c !== echo && !usedEchoes.has(c));
    if (round === ROUNDS ? letters.length > 0 : letters.some((next) => {
      const testUsed = new Set(usedWords);
      testUsed.add(chainWord);
      const testEchoes = new Set(usedEchoes);
      testEchoes.add(next);
      return canComplete(round + 1, next, testUsed, testEchoes, 40);
    })) {
      out.push(chainWord);
    }
  }
  const pool = shuffle((echo === null ? WORDS5 : BY_LETTER[echo] || []).filter(
    (w) => w !== chainWord && !usedWords.has(w),
  ));
  for (const word of pool) {
    if (out.length >= 3) break;
    const letters = [...new Set(word)].filter((c) => c !== echo && !usedEchoes.has(c));
    let viable = false;
    if (round === ROUNDS) {
      // Last round: the word is viable when the player can still pass a
      // sixth echo from it; no onward path is needed after that.
      viable = letters.length > 0;
    } else {
      for (const next of letters) {
        const testUsed = new Set(usedWords);
        testUsed.add(word);
        const testEchoes = new Set(usedEchoes);
        testEchoes.add(next);
        if (canComplete(round + 1, next, testUsed, testEchoes, 40)) {
          viable = true;
          break;
        }
      }
    }
    if (viable) out.push(word);
  }
  return shuffle(out);
}

// Which letters of a chosen word may be passed on as the next echo: a
// letter is playable only when choosing it still leaves a complete path.
// The previous echo is never playable twice in a row.
function playableEchoes(word, round, echo, usedWords, usedEchoes) {
  const result = {};
  for (const ch of new Set(word)) {
    if (ch === echo) {
      result[ch] = false;
      continue;
    }
    if (usedEchoes.has(ch)) {
      result[ch] = false;
      continue;
    }
    if (round === ROUNDS) {
      result[ch] = true; // the last echo needs no onward path
      continue;
    }
    const testUsed = new Set(usedWords);
    testUsed.add(word);
    const testEchoes = new Set(usedEchoes);
    testEchoes.add(ch);
    result[ch] = canComplete(round + 1, ch, testUsed, testEchoes, 40);
  }
  return result;
}
