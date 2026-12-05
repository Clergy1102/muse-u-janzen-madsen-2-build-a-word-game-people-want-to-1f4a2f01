// WORD ECHO — wiring.
// Buttons, keyboard, and the staged states used for the entry's screenshots
// (?shot=play and ?shot=end render the exact states a real run reaches;
// the game itself builds them, nothing is drawn by hand).

function startPlaying() {
  gameState.screen = "play";
  gameState.message = "Round one: any word. Pick one, then pass a letter on.";
  render();
}

function wireButtons() {
  el("btn-start").addEventListener("click", startPlaying);
  el("btn-end-run").addEventListener("click", () => {
    endRun();
    render();
  });
  el("btn-again").addEventListener("click", () => {
    resetGame();
    startPlaying();
  });
  el("btn-rules").addEventListener("click", () => {
    gameState.screen = "title";
    render();
  });
  document.addEventListener("keydown", (event) => {
    if (gameState.screen !== "play") return;
    const key = event.key.toUpperCase();
    if (key >= "1" && key <= "3") {
      const word = gameState.candidates[Number(key) - 1];
      if (word && selectWord(word)) renderPlay();
    } else if (/^[A-Z]$/.test(key) && gameState.selectedWord !== null) {
      if (selectEcho(key)) {
        if (gameState.screen === "end") renderEnd();
        else renderPlay();
      } else {
        renderPlay();
      }
    }
  });
}

// The example run from the design: FLAME -> GRAPE -> PAPER -> SHELL ->
// CLOUD -> STONE, echoes A P E L O N, the highest possible score. Used
// only to stage the screenshots, through the same state the game builds.
function stagePlayShot() {
  resetGame();
  gameState.chain = {
    words: ["FLAME", "GRAPE", "PAPER", "SHELL", "CLOUD", "STONE"],
    echoes: ["A", "P", "E", "L", "O", "N"],
  };
  gameState.trail = [
    { word: "FLAME", echo: "A" },
    { word: "GRAPE", echo: "P" },
  ];
  gameState.usedWords = new Set(["FLAME", "GRAPE"]);
  gameState.usedEchoes = new Set(["A", "P"]);
  gameState.score = 2 * (POINTS_WORD + POINTS_ECHO + POINTS_NEW_ECHO);
  gameState.scoreLines = [
    { label: "Word FLAME", points: POINTS_WORD },
    { label: "Echo passed: A", points: POINTS_ECHO },
    { label: "New echo letter A", points: POINTS_NEW_ECHO },
    { label: "Word GRAPE", points: POINTS_WORD },
    { label: "Echo passed: P", points: POINTS_ECHO },
    { label: "New echo letter P", points: POINTS_NEW_ECHO },
  ];
  gameState.round = 3;
  gameState.echo = "P";
  gameState.screen = "play";
  gameState.candidates = ["PAPER", "PLANT", "SPEAR"];
  gameState.selectedWord = "PAPER";
  gameState.playable = playableEchoes("PAPER", 3, "P", gameState.usedWords, gameState.usedEchoes);
  gameState.message = "Word accepted. Now choose a letter to pass forward.";
  render();
}

function stageEndShot() {
  resetGame();
  gameState.chain = {
    words: ["FLAME", "GRAPE", "PAPER", "SHELL", "CLOUD", "STONE"],
    echoes: ["A", "P", "E", "L", "O", "N"],
  };
  const steps = [
    ["FLAME", "A"],
    ["GRAPE", "P"],
    ["PAPER", "E"],
    ["SHELL", "L"],
    ["CLOUD", "O"],
    ["STONE", "N"],
  ];
  for (const [word, echo] of steps) {
    gameState.trail.push({ word, echo });
    gameState.usedWords.add(word);
    gameState.usedEchoes.add(echo);
    gameState.scoreLines.push({ label: "Word " + word, points: POINTS_WORD });
    gameState.scoreLines.push({ label: "Echo passed: " + echo, points: POINTS_ECHO });
    gameState.scoreLines.push({ label: "New echo letter " + echo, points: POINTS_NEW_ECHO });
  }
  gameState.round = 6;
  gameState.echo = "N";
  gameState.score = 6 * (POINTS_WORD + POINTS_ECHO + POINTS_NEW_ECHO);
  finishGame(false);
  render();
}

function main() {
  wireButtons();
  const shot = new URLSearchParams(window.location.search).get("shot");
  if (shot === "play") {
    stagePlayShot();
  } else if (shot === "end") {
    stageEndShot();
  } else {
    resetGame();
    render();
  }
}

main();
