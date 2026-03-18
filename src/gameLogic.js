export const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 }
};

export const DEFAULT_CONFIG = {
  width: 16,
  height: 16,
  tickMs: 140
};

function positionsEqual(a, b) {
  return a.x === b.x && a.y === b.y;
}

function isOppositeDirection(currentDirection, nextDirection) {
  return (
    currentDirection.x + nextDirection.x === 0 &&
    currentDirection.y + nextDirection.y === 0
  );
}

export function randomInt(max, rng = Math.random) {
  return Math.floor(rng() * max);
}

export function createInitialState(config = DEFAULT_CONFIG, rng = Math.random) {
  const middleX = Math.floor(config.width / 2);
  const middleY = Math.floor(config.height / 2);
  const snake = [
    { x: middleX, y: middleY },
    { x: middleX - 1, y: middleY },
    { x: middleX - 2, y: middleY }
  ];

  return {
    config,
    snake,
    direction: DIRECTIONS.right,
    pendingDirection: DIRECTIONS.right,
    food: placeFood(snake, config, rng),
    score: 0,
    status: "idle",
    isPaused: false
  };
}

export function placeFood(snake, config, rng = Math.random) {
  const occupied = new Set(snake.map((segment) => `${segment.x},${segment.y}`));
  const openCells = [];

  for (let y = 0; y < config.height; y += 1) {
    for (let x = 0; x < config.width; x += 1) {
      const key = `${x},${y}`;
      if (!occupied.has(key)) {
        openCells.push({ x, y });
      }
    }
  }

  if (openCells.length === 0) {
    return null;
  }

  return openCells[randomInt(openCells.length, rng)];
}

export function setDirection(state, directionName) {
  const nextDirection = DIRECTIONS[directionName];
  if (!nextDirection) {
    return state;
  }

  if (isOppositeDirection(state.direction, nextDirection) && state.snake.length > 1) {
    return state;
  }

  return {
    ...state,
    pendingDirection: nextDirection,
    status: state.status === "idle" ? "running" : state.status
  };
}

export function togglePause(state) {
  if (state.status === "idle" || state.status === "game-over" || state.status === "won") {
    return state;
  }

  return {
    ...state,
    isPaused: !state.isPaused
  };
}

export function stepState(state, rng = Math.random) {
  if (
    state.status === "idle" ||
    state.status === "game-over" ||
    state.status === "won" ||
    state.isPaused
  ) {
    return state;
  }

  const direction = state.pendingDirection;
  const currentHead = state.snake[0];
  const nextHead = {
    x: currentHead.x + direction.x,
    y: currentHead.y + direction.y
  };

  const hitWall =
    nextHead.x < 0 ||
    nextHead.x >= state.config.width ||
    nextHead.y < 0 ||
    nextHead.y >= state.config.height;

  const willEat = state.food && positionsEqual(nextHead, state.food);
  const bodyToCheck = willEat ? state.snake : state.snake.slice(0, -1);
  const hitSelf = bodyToCheck.some((segment) => positionsEqual(segment, nextHead));

  if (hitWall || hitSelf) {
    return {
      ...state,
      direction,
      status: "game-over"
    };
  }

  const nextSnake = [nextHead, ...state.snake];
  if (!willEat) {
    nextSnake.pop();
  }

  const nextFood = willEat ? placeFood(nextSnake, state.config, rng) : state.food;

  return {
    ...state,
    snake: nextSnake,
    direction,
    food: nextFood,
    score: state.score + (willEat ? 1 : 0),
    status: nextFood ? "running" : "won"
  };
}
