import test from "node:test";
import assert from "node:assert/strict";

import {
  DEFAULT_CONFIG,
  createInitialState,
  placeFood,
  setDirection,
  stepState
} from "../src/gameLogic.js";

test("snake moves one cell in the active direction", () => {
  const initial = {
    ...createInitialState(DEFAULT_CONFIG, () => 0),
    status: "running"
  };

  const next = stepState(initial, () => 0);

  assert.deepEqual(next.snake[0], { x: 9, y: 8 });
  assert.equal(next.score, 0);
});

test("snake grows and score increments after eating food", () => {
  const initial = {
    ...createInitialState(DEFAULT_CONFIG, () => 0),
    status: "running",
    food: { x: 9, y: 8 }
  };

  const next = stepState(initial, () => 0);

  assert.equal(next.snake.length, initial.snake.length + 1);
  assert.equal(next.score, 1);
  assert.notDeepEqual(next.food, { x: 9, y: 8 });
});

test("snake hits the wall and ends the game", () => {
  const initial = {
    ...createInitialState(DEFAULT_CONFIG, () => 0),
    status: "running",
    snake: [{ x: 15, y: 4 }],
    direction: { x: 1, y: 0 },
    pendingDirection: { x: 1, y: 0 }
  };

  const next = stepState(initial, () => 0);

  assert.equal(next.status, "game-over");
});

test("snake cannot reverse directly into itself", () => {
  const initial = createInitialState(DEFAULT_CONFIG, () => 0);
  const next = setDirection(initial, "left");

  assert.deepEqual(next.pendingDirection, initial.pendingDirection);
});

test("food placement skips occupied cells", () => {
  const snake = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 2, y: 0 }
  ];

  const food = placeFood(snake, { width: 3, height: 2 }, () => 0);

  assert.deepEqual(food, { x: 0, y: 1 });
});
