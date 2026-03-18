import {
  DEFAULT_CONFIG,
  createInitialState,
  setDirection,
  stepState,
  togglePause
} from "./gameLogic.js";

const boardElement = document.querySelector("#board");
const scoreElement = document.querySelector("#score");
const bestScoreElement = document.querySelector("#best-score");
const statusElement = document.querySelector("#status");
const pauseButton = document.querySelector("#pause-button");
const restartButton = document.querySelector("#restart-button");
const controlButtons = document.querySelectorAll("[data-direction]");

const BEST_SCORE_KEY = "snake-best-score";

let state = createInitialState(DEFAULT_CONFIG);
let bestScore = Number(window.localStorage.getItem(BEST_SCORE_KEY) || 0);
let tickHandle = null;

function updateBestScore() {
  if (state.score > bestScore) {
    bestScore = state.score;
    window.localStorage.setItem(BEST_SCORE_KEY, String(bestScore));
  }
}

function getStatusText() {
  if (state.status === "idle") {
    return "Press any arrow key or WASD to start.";
  }

  if (state.status === "game-over") {
    return "Game over. Restart and try again.";
  }

  if (state.status === "won") {
    return "You filled the board. Restart to play again.";
  }

  return state.isPaused ? "Paused." : "Collect food and avoid the walls and yourself.";
}

function renderBoard() {
  const snakeCells = new Map(
    state.snake.map((segment, index) => [`${segment.x},${segment.y}`, index === 0 ? "head" : "body"])
  );

  const cells = [];

  for (let y = 0; y < state.config.height; y += 1) {
    for (let x = 0; x < state.config.width; x += 1) {
      const key = `${x},${y}`;
      const cellType = snakeCells.get(key);
      const isFood = state.food && state.food.x === x && state.food.y === y;
      const className = [
        "cell",
        cellType === "body" ? "cell--snake" : "",
        cellType === "head" ? "cell--head" : "",
        isFood ? "cell--food" : ""
      ]
        .filter(Boolean)
        .join(" ");

      cells.push(`<div class="${className}" role="gridcell" aria-label="cell ${x},${y}"></div>`);
    }
  }

  boardElement.innerHTML = cells.join("");
}

function render() {
  updateBestScore();
  renderBoard();
  scoreElement.textContent = String(state.score);
  bestScoreElement.textContent = String(bestScore);
  statusElement.textContent = getStatusText();
  pauseButton.textContent = state.isPaused ? "Resume" : "Pause";
}

function restart() {
  state = createInitialState(DEFAULT_CONFIG);
  render();
}

function advanceGame() {
  state = stepState(state);
  render();
}

function beginLoop() {
  if (tickHandle !== null) {
    return;
  }

  tickHandle = window.setInterval(() => {
    advanceGame();
  }, DEFAULT_CONFIG.tickMs);
}

function handleDirection(directionName) {
  state = setDirection(state, directionName);
  render();
}

function handleKeydown(event) {
  const keyMap = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
    w: "up",
    W: "up",
    s: "down",
    S: "down",
    a: "left",
    A: "left",
    d: "right",
    D: "right"
  };

  if (event.key === " " || event.key === "p" || event.key === "P") {
    event.preventDefault();
    state = togglePause(state);
    render();
    return;
  }

  const nextDirection = keyMap[event.key];
  if (!nextDirection) {
    return;
  }

  event.preventDefault();
  handleDirection(nextDirection);
}

document.addEventListener("keydown", handleKeydown);
pauseButton.addEventListener("click", () => {
  state = togglePause(state);
  render();
});
restartButton.addEventListener("click", restart);

controlButtons.forEach((button) => {
  button.addEventListener("click", () => {
    handleDirection(button.dataset.direction);
  });
});

beginLoop();
render();
