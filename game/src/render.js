// WORD ECHO — the screens.
// The UI only reads gameState and calls the state functions; it never
// changes a rule itself. Three screens: title, play, end.

function el(id) {
  return document.getElementById(id);
}

function showScreen(name) {
  for (const screen of ["title", "play", "end"]) {
    el("screen-" + screen).classList.toggle("hidden", screen !== name);
  }
}

function renderTitle() {
  showScreen("title");
  el("title-message").textContent = gameState.message;
}

function renderPlay() {
  const s = gameState;
  showScreen("play");
  el("round-label").textContent = "ROUND " + String(s.round).padStart(2, "0") + " / 06";
  el("score-label").textContent = "SCORE " + s.score;
  el("echo-big").textContent = s.echo === null ? "—" : s.echo;
  el("echo-rule").textContent =
    s.echo === null
      ? "First round: any word. Pick one, then pass a letter on."
      : "Your next word must contain " + s.echo + ".";
  el("play-message").textContent = s.message;

  // The three candidate words.
  const box = el("candidates");
  box.innerHTML = "";
  for (const word of s.candidates) {
    const card = document.createElement("button");
    card.className = "candidate" + (s.selectedWord === word ? " selected" : "");
    card.type = "button";
    const tag = s.echo === null ? "FREE PICK" : s.echo + " INCLUDED";
    card.innerHTML =
      "<span class='candidate-word'>" + word + "</span>" +
      "<span class='candidate-tag'>" + tag + "</span>";
    card.addEventListener("click", () => {
      selectWord(word);
      renderPlay();
    });
    box.appendChild(card);
  }

  // The selected word, letter by letter: click one to pass it on.
  const tiles = el("letter-tiles");
  tiles.innerHTML = "";
  if (s.selectedWord !== null) {
    el("tiles-hint").textContent = "Choose a letter to pass forward. Golden letters keep a path open; grey ones lead nowhere.";
    const letters = s.selectedWord.split("");
    letters.forEach((ch, i) => {
      const tile = document.createElement("button");
      const playable = s.playable[ch] === true;
      tile.className = "tile" + (playable ? " playable" : " blocked");
      tile.type = "button";
      tile.textContent = ch;
      tile.addEventListener("click", () => {
        if (selectEcho(ch)) {
          if (gameState.screen === "end") renderEnd();
          else renderPlay();
        } else {
          renderPlay();
        }
      });
      tiles.appendChild(tile);
      void i;
    });
    const preview = el("echo-preview");
    const golden = letters.filter((ch, i) => s.playable[ch] === true && letters.indexOf(ch) === i);
    preview.textContent = golden.length > 0 ? "Playable echoes: " + golden.join(" · ") : "No letter can be passed from this word.";
  } else {
    el("tiles-hint").textContent = "Pick a word above to reveal its letters.";
    el("echo-preview").textContent = "";
  }

  // The trail so far: every finished word and the echo it passed.
  const trail = el("trail");
  trail.innerHTML = "";
  if (s.trail.length === 0) {
    trail.innerHTML = "<li class='trail-empty'>No words yet — your trail starts here.</li>";
  } else {
    for (const step of s.trail) {
      const li = document.createElement("li");
      li.innerHTML =
        "<span class='trail-word'>" + step.word + "</span>" +
        "<span class='trail-arrow'>passed</span>" +
        "<span class='trail-echo'>" + step.echo + "</span>";
      trail.appendChild(li);
    }
  }
}

function renderEnd() {
  const s = gameState;
  showScreen("end");
  el("end-title").textContent = s.gaveUp ? "THE TRAIL STOPS HERE." : "THE WORDS REMEMBER.";
  el("end-rounds").textContent = s.trail.length + " / 6 ROUNDS COMPLETED";
  el("end-score").textContent = String(calculateScore());
  el("end-message").textContent = s.message;

  // The score breakdown, grouped one line per round: each round is always
  // word +100, echo +50 and a first-time echo letter +25 (echoes can never
  // repeat in a run), then the finish and variety bonuses.
  const lines = el("score-lines");
  lines.innerHTML = "";
  s.trail.forEach((step, i) => {
    const li = document.createElement("li");
    li.innerHTML =
      "<span>" + String(i + 1).padStart(2, "0") + " · " + step.word + " passed " + step.echo + "</span>" +
      "<span class='points'>+175</span>";
    lines.appendChild(li);
  });
  if (!s.gaveUp) {
    const fin = document.createElement("li");
    fin.innerHTML = "<span>Six rounds completed</span><span class='points'>+200</span>";
    lines.appendChild(fin);
    if (s.usedEchoes.size === ROUNDS) {
      const variety = document.createElement("li");
      variety.innerHTML = "<span>Echo variety bonus · 6 different echoes</span><span class='points'>+100</span>";
      lines.appendChild(variety);
    }
  }
  if (s.scoreLines.length === 0) {
    lines.innerHTML = "<li><span>No points yet</span><span class='points'>+0</span></li>";
  }

  el("echo-sequence").textContent =
    s.trail.length > 0
      ? s.trail.map((step) => step.echo).join(" · ")
      : "—";
  el("echo-unique").textContent =
    "UNIQUE ECHOES " + s.usedEchoes.size + " / 6";
}

// Draw whichever screen the state names.
function render() {
  if (gameState.screen === "title") renderTitle();
  else if (gameState.screen === "play") renderPlay();
  else renderEnd();
}
