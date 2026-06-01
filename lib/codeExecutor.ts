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

  // Helper to resolve string directions into grid coordinate offsets
  const resolveDirection = (dir?: string): { dx: number; dy: number } => {
    if (dir === "up") return { dx: 0, dy: -1 };
    if (dir === "down") return { dx: 0, dy: 1 };
    if (dir === "left") return { dx: -1, dy: 0 };
    return { dx: 1, dy: 0 }; // Default: right
  };

  const tryMove = (dx: number, dy: number, actionName: Command) => {
    const nextX = virtualPos.x + dx;
    const nextY = virtualPos.y + dy;

    // Check bounds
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
        throw new Error(`Hit a rock at coordinates [${nextX + 1}, ${nextY + 1}]! You must push it out of the way first using pushRock().`);
      } else {
        throw new Error("Blocked by a rock! Rock pushing is disabled on this level.");
      }
    }

    // 3. Key (7) - Walkable without auto-collection.

    // 4. Door (8)
    if (tile === 8) {
      if (rules.lockedDoors) {
        throw new Error(`Blocked by a locked door at coordinates [${nextX + 1}, ${nextY + 1}]! You must open it first using openDoor().`);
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

  // Expose moves
  const moveRight = () => tryMove(1, 0, "moveRight");
  const moveLeft = () => tryMove(-1, 0, "moveLeft");
  const moveUp = () => tryMove(0, -1, "moveUp");
  const moveDown = () => tryMove(0, 1, "moveDown");

  // EXPOSE SENSORS
  const isWallAhead = (dir?: string) => {
    const { dx, dy } = resolveDirection(dir);
    const nextX = virtualPos.x + dx;
    const nextY = virtualPos.y + dy;

    if (nextX < 0 || nextX >= GRID_SIZE || nextY < 0 || nextY >= GRID_SIZE) {
      return true;
    }

    const tile = virtualGrid[nextY][nextX];
    return tile === 1;
  };

  const isKeyAhead = (dir?: string) => {
    const { dx, dy } = resolveDirection(dir);
    const nextX = virtualPos.x + dx;
    const nextY = virtualPos.y + dy;

    if (nextX < 0 || nextX >= GRID_SIZE || nextY < 0 || nextY >= GRID_SIZE) return false;
    return virtualGrid[nextY][nextX] === 7;
  };

  const isDoorAhead = (dir?: string) => {
    const { dx, dy } = resolveDirection(dir);
    const nextX = virtualPos.x + dx;
    const nextY = virtualPos.y + dy;

    if (nextX < 0 || nextX >= GRID_SIZE || nextY < 0 || nextY >= GRID_SIZE) return false;
    return virtualGrid[nextY][nextX] === 8;
  };

  const isRockAhead = (dir?: string) => {
    const { dx, dy } = resolveDirection(dir);
    const nextX = virtualPos.x + dx;
    const nextY = virtualPos.y + dy;

    if (nextX < 0 || nextX >= GRID_SIZE || nextY < 0 || nextY >= GRID_SIZE) return false;
    return virtualGrid[nextY][nextX] === 4;
  };

  const isSentinelAhead = (dir?: string) => {
    const { dx, dy } = resolveDirection(dir);
    const nextX = virtualPos.x + dx;
    const nextY = virtualPos.y + dy;

    if (nextX < 0 || nextX >= GRID_SIZE || nextY < 0 || nextY >= GRID_SIZE) return false;
    return virtualGrid[nextY][nextX] === 9;
  };

  const isTrapAhead = (dir?: string) => {
    const { dx, dy } = resolveDirection(dir);
    const nextX = virtualPos.x + dx;
    const nextY = virtualPos.y + dy;

    if (nextX < 0 || nextX >= GRID_SIZE || nextY < 0 || nextY >= GRID_SIZE) return false;
    return virtualGrid[nextY][nextX] === 5;
  };

  // EXPOSE INTERACTIONS
  const collectKey = () => {
    // Check if player is currently standing on a key or adjacent to a key
    if (virtualGrid[virtualPos.y][virtualPos.x] === 7) {
      keysCollected += 1;
      virtualGrid[virtualPos.y][virtualPos.x] = 0;
      actions.push("collectKey");
      return;
    }

    // Check adjacent directions
    const dirs = [
      { dx: 1, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 },
    ];
    for (const d of dirs) {
      const nextX = virtualPos.x + d.dx;
      const nextY = virtualPos.y + d.dy;
      if (nextX >= 0 && nextX < GRID_SIZE && nextY >= 0 && nextY < GRID_SIZE) {
        if (virtualGrid[nextY][nextX] === 7) {
          keysCollected += 1;
          virtualGrid[nextY][nextX] = 0;
          actions.push("collectKey");
          return;
        }
      }
    }

    throw new Error("No key found nearby to collect!");
  };

  const openDoor = (dir?: string) => {
    let dx = 0, dy = 0;
    let found = false;

    if (dir) {
      const offset = resolveDirection(dir);
      dx = offset.dx;
      dy = offset.dy;
      const nextX = virtualPos.x + dx;
      const nextY = virtualPos.y + dy;
      if (nextX >= 0 && nextX < GRID_SIZE && nextY >= 0 && nextY < GRID_SIZE && virtualGrid[nextY][nextX] === 8) {
        found = true;
      }
    } else {
      // Search adjacent
      const dirs = [
        { dx: 1, dy: 0 },
        { dx: -1, dy: 0 },
        { dx: 0, dy: -1 },
        { dx: 0, dy: 1 },
      ];
      for (const d of dirs) {
        const nextX = virtualPos.x + d.dx;
        const nextY = virtualPos.y + d.dy;
        if (nextX >= 0 && nextX < GRID_SIZE && nextY >= 0 && nextY < GRID_SIZE && virtualGrid[nextY][nextX] === 8) {
          dx = d.dx;
          dy = d.dy;
          found = true;
          break;
        }
      }
    }

    if (!found) {
      throw new Error(dir ? `No door found in direction: ${dir}` : "No door found nearby to open!");
    }

    const nextX = virtualPos.x + dx;
    const nextY = virtualPos.y + dy;

    if (keysCollected > 0) {
      keysCollected -= 1;
      virtualGrid[nextY][nextX] = 0;
      actions.push("unlockDoor");
    } else {
      throw new Error("Cannot open door! You have no keys.");
    }
  };

  const pushRock = (dir?: string) => {
    let dx = 0, dy = 0;
    let found = false;

    if (dir) {
      const offset = resolveDirection(dir);
      dx = offset.dx;
      dy = offset.dy;
      const nextX = virtualPos.x + dx;
      const nextY = virtualPos.y + dy;
      if (nextX >= 0 && nextX < GRID_SIZE && nextY >= 0 && nextY < GRID_SIZE && virtualGrid[nextY][nextX] === 4) {
        found = true;
      }
    } else {
      // Search adjacent
      const dirs = [
        { dx: 1, dy: 0 },
        { dx: -1, dy: 0 },
        { dx: 0, dy: -1 },
        { dx: 0, dy: 1 },
      ];
      for (const d of dirs) {
        const nextX = virtualPos.x + d.dx;
        const nextY = virtualPos.y + d.dy;
        if (nextX >= 0 && nextX < GRID_SIZE && nextY >= 0 && nextY < GRID_SIZE && virtualGrid[nextY][nextX] === 4) {
          dx = d.dx;
          dy = d.dy;
          found = true;
          break;
        }
      }
    }

    if (!found) {
      throw new Error(dir ? `No rock found in direction: ${dir}` : "No rock found nearby to push!");
    }

    const nextX = virtualPos.x + dx;
    const nextY = virtualPos.y + dy;

    if (rules.pushableRocks) {
      const rockNextX = nextX + dx;
      const rockNextY = nextY + dy;
      if (
        rockNextX >= 0 &&
        rockNextX < GRID_SIZE &&
        rockNextY >= 0 &&
        rockNextY < GRID_SIZE
      ) {
        const behindTile = virtualGrid[rockNextY][rockNextX];
        if (behindTile === 0 || behindTile === 2 || behindTile === 5 || behindTile === 3) {
          virtualGrid[rockNextY][rockNextX] = 4;
          virtualGrid[nextY][nextX] = 0;
          actions.push("pushRock");
        } else {
          throw new Error("Cannot push rock! The space behind it is blocked.");
        }
      } else {
        throw new Error("Cannot push rock! It is blocked by the grid boundary.");
      }
    } else {
      throw new Error("Rock pushing is disabled on this level.");
    }
  };

  const fightSentinel = (dir?: string) => {
    let dx = 0, dy = 0;
    let found = false;

    if (dir) {
      const offset = resolveDirection(dir);
      dx = offset.dx;
      dy = offset.dy;
      const nextX = virtualPos.x + dx;
      const nextY = virtualPos.y + dy;
      if (nextX >= 0 && nextX < GRID_SIZE && nextY >= 0 && nextY < GRID_SIZE && virtualGrid[nextY][nextX] === 9) {
        found = true;
      }
    } else {
      // Search adjacent
      const dirs = [
        { dx: 1, dy: 0 },
        { dx: -1, dy: 0 },
        { dx: 0, dy: -1 },
        { dx: 0, dy: 1 },
      ];
      for (const d of dirs) {
        const nextX = virtualPos.x + d.dx;
        const nextY = virtualPos.y + d.dy;
        if (nextX >= 0 && nextX < GRID_SIZE && nextY >= 0 && nextY < GRID_SIZE && virtualGrid[nextY][nextX] === 9) {
          dx = d.dx;
          dy = d.dy;
          found = true;
          break;
        }
      }
    }

    if (!found) {
      throw new Error(dir ? `No sentinel enemy found in direction: ${dir}` : "No sentinel enemy found nearby to attack!");
    }

    const nextX = virtualPos.x + dx;
    const nextY = virtualPos.y + dy;

    virtualGrid[nextY][nextX] = 0; // Sentinel defeated!
    actions.push("fightSentinel");
  };

  let executionError: string | null = null;

  try {
    const fn = new Function(
      "moveRight",
      "moveLeft",
      "moveUp",
      "moveDown",
      "isWallAhead",
      "isKeyAhead",
      "isDoorAhead",
      "isRockAhead",
      "isSentinelAhead",
      "isEnemyAhead",
      "isTrapAhead",
      "collectKey",
      "openDoor",
      "unlockDoor",
      "pushRock",
      "fightSentinel",
      "attack",
      code
    );

    fn(
      moveRight,
      moveLeft,
      moveUp,
      moveDown,
      isWallAhead,
      isKeyAhead,
      isDoorAhead,
      isRockAhead,
      isSentinelAhead,
      isSentinelAhead, // maps to isEnemyAhead
      isTrapAhead,
      collectKey,
      openDoor,
      openDoor, // maps to unlockDoor
      pushRock,
      fightSentinel,
      fightSentinel // maps to attack
    );
  } catch (error) {
    executionError = getErrorMessage(error);
  }

  return {
    actions,
    error: executionError,
  };
}
