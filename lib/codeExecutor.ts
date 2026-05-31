import { Command } from "./types";
import { GRID_SIZE } from "./map";
import { Position } from "./types";
import { getErrorMessage } from "@/utils/ErrorHandler";

export interface ExecutionResult {
  actions: Command[];
  error: string | null;
}

export interface LevelRules {
  pushableRocks: boolean;
  collectibleKeys: boolean;
  lockedDoors: boolean;
  enemies: boolean;
  traps: boolean;
}

export default function executeCode(
  code: string,
  startPos: Position,
  initialGrid: number[][],
  rules: LevelRules = {
    pushableRocks: true,
    collectibleKeys: true,
    lockedDoors: true,
    enemies: true,
    traps: true,
  }
): ExecutionResult {
  const actions: Command[] = [];

  // Clone grid to simulate interactive states like key collection and pushed rocks
  const virtualGrid = initialGrid.map((row) => [...row]);
  const virtualPos = { ...startPos };
  let keysCollected = 0;

  const tryMove = (dx: number, dy: number, actionName: Command) => {
    const nextX = virtualPos.x + dx;
    const nextY = virtualPos.y + dy;

    // Check grid bounds
    if (nextX < 0 || nextX >= GRID_SIZE || nextY < 0 || nextY >= GRID_SIZE) {
      throw new Error("Out of bounds! You cannot move outside the grid.");
    }

    const tile = virtualGrid[nextY][nextX];

    // 1. Wall (1)
    if (tile === 1) {
      throw new Error(`Hit a wall at coordinates [${nextX + 1}, ${nextY + 1}]!`);
    }

    // 2. Rock (4) - Pushable boulder
    if (tile === 4) {
      if (rules.pushableRocks) {
        const rockNextX = nextX + dx;
        const rockNextY = nextY + dy;

        // Check if the space behind the rock is within bounds and pushable (floor 0, start 2, trap 5, or goal 3)
        if (
          rockNextX >= 0 &&
          rockNextX < GRID_SIZE &&
          rockNextY >= 0 &&
          rockNextY < GRID_SIZE
        ) {
          const behindTile = virtualGrid[rockNextY][rockNextX];
          if (behindTile === 0 || behindTile === 2 || behindTile === 5 || behindTile === 3) {
            // Push rock
            virtualGrid[rockNextY][rockNextX] = 4;
            virtualGrid[nextY][nextX] = 0;
          } else {
            throw new Error(`Cannot push rock! The space behind it [${rockNextX + 1}, ${rockNextY + 1}] is blocked.`);
          }
        } else {
          throw new Error("Cannot push rock! It is blocked by the grid boundary.");
        }
      } else {
        throw new Error("Blocked by a rock! Rock pushing is disabled on this level.");
      }
    }

    // 3. Key (7)
    if (tile === 7) {
      if (rules.collectibleKeys) {
        keysCollected += 1;
        virtualGrid[nextY][nextX] = 0; // Key collected, clear the tile
      }
    }

    // 4. Door (8)
    if (tile === 8) {
      if (rules.lockedDoors) {
        if (keysCollected > 0) {
          keysCollected -= 1;
          virtualGrid[nextY][nextX] = 0; // Door unlocked
        } else {
          throw new Error("Blocked by a locked door! You must find a Key (Gold Icon) first.");
        }
      } else {
        throw new Error("Blocked! This door is locked permanently by level constraints.");
      }
    }

    // 5. Enemy (9)
    if (tile === 9) {
      if (rules.enemies) {
        throw new Error("Danger! You stepped into a sentinel danger zone. Level failed!");
      }
    }

    // 6. Trap (5)
    if (tile === 5) {
      if (rules.traps) {
        throw new Error("Triggered! You stepped on a spiked pressure plate trap. Level failed!");
      }
    }

    // Action successfully registered
    actions.push(actionName);
    virtualPos.x = nextX;
    virtualPos.y = nextY;
  };

  const moveRight = () => tryMove(1, 0, "moveRight");
  const moveLeft = () => tryMove(-1, 0, "moveLeft");
  const moveUp = () => tryMove(0, -1, "moveUp");
  const moveDown = () => tryMove(0, 1, "moveDown");

  const isWallAhead = () => {
    // Check right relative direction by default
    const nextX = virtualPos.x + 1;
    const nextY = virtualPos.y;

    if (nextX < 0 || nextX >= GRID_SIZE || nextY < 0 || nextY >= GRID_SIZE) {
      return true;
    }

    const tile = virtualGrid[nextY][nextX];
    return tile === 1 || tile === 8 || (tile === 4 && !rules.pushableRocks);
  };

  let executionError: string | null = null;

  try {
    const fn = new Function(
      "moveRight",
      "moveLeft",
      "moveUp",
      "moveDown",
      "isWallAhead",
      code
    );

    fn(moveRight, moveLeft, moveUp, moveDown, isWallAhead);
  } catch (error) {
    executionError = getErrorMessage(error);
  }

  return {
    actions,
    error: executionError,
  };
}
