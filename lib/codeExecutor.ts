import {
  Command,
  ExecutionFrame,
  Objective,
  Position,
  ValidationRules,
} from "./types";
import { getErrorMessage } from "@/utils/ErrorHandler";

export interface ExecutionResult {
  actions: Command[];
  error: string | null;
  frames?: ExecutionFrame[];
  reachedGoal: boolean;
}

export interface LevelRules {
  pushableRocks: boolean;
  collectibleKeys: boolean;
  lockedDoors: boolean;
  enemies: boolean;
  traps: boolean;
  coins?: boolean;
  crystals?: boolean;
  switches?: boolean;
  chests?: boolean;
  npcs?: boolean;
  food?: boolean;
  validation?: ValidationRules;
}

export interface InitialStats {
  hp?: number;
  coins?: number;
  crystals?: number;
  keys?: number;
  npcsRescued?: number;
  chestsOpened?: number;
  switchesActivated?: number;
  hammersCount?: number;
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
  },
  primaryObjectives: Objective[] = [],
  initialStats?: InitialStats,
): ExecutionResult {
  // Enforce function-based coding style by preventing game commands from being called outside functions
  const cleanCode = code.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
  const stripBlocks = (src: string) => {
    let result = "";
    let depth = 0;
    for (let i = 0; i < src.length; i++) {
      const char = src[i];
      if (char === "{") {
        depth++;
      } else if (char === "}") {
        depth--;
      } else if (depth === 0) {
        result += char;
      }
    }
    return result;
  };
  const topLevelCode = stripBlocks(cleanCode);
  const GAME_COMMANDS = [
    "move",
    "collect",
    "open",
    "use",
    "useItem",
    "fight",
    "attack",
    "push",
    "smash",
    "destroy",
    "inspectAhead",
    "isAhead",
    "get",
    "moveRight",
    "moveLeft",
    "moveUp",
    "moveDown",
    "collectKey",
    "openDoor",
    "unlockDoor",
    "pushRock",
    "fightSentinel",
    "collectCoin",
    "collectCrystal",
    "activateSwitch",
    "rescueNPC",
    "talkToNPC",
    "openChest",
    "consumeFood",
    "usePotion",
    "isWallAhead",
    "isKeyAhead",
    "isDoorAhead",
    "isRockAhead",
    "isSentinelAhead",
    "isEnemyAhead",
    "isTrapAhead",
    "isCoinAhead",
    "isChestAhead",
    "isSwitchAhead",
    "isGateAhead",
    "isNPCAhead",
    "isCrystalAhead",
    "isFoodAhead",
    "getHP",
    "getCoins",
    "getCrystals",
    "getKeys",
    "getNPCsRescued",
    "getSwitchesActivated",
    "getChestsOpened",
    "collectHammer",
    "breakRock",
    "isHammerAhead",
    "getHammersCount",
  ];
  const forbiddenCommandsInTopLevel = GAME_COMMANDS.filter((cmd) =>
    new RegExp(`\\b${cmd}\\b`).test(topLevelCode),
  );

  if (forbiddenCommandsInTopLevel.length > 0) {
    return {
      actions: [],
      error: `Syntax Error: Game command '${forbiddenCommandsInTopLevel[0]}()' cannot be called outside of a function declaration. Please wrap your gameplay commands inside a function block, for example:\n\nfunction solveQuest() {\n  ${forbiddenCommandsInTopLevel[0]}();\n}\nsolveQuest();`,
      frames: [],
      reachedGoal: false,
    };
  }

  const actions: Command[] = [];
  const frames: ExecutionFrame[] = [];

  // Clone grid to simulate interactive states
  const virtualGrid = initialGrid.map((row) => [...row]);
  const virtualPos = { ...startPos };
  const gridHeight = virtualGrid.length;
  const gridWidth = virtualGrid[0]?.length ?? 0;

  // Running stats
  let hp = initialStats?.hp ?? 100;
  let coins = initialStats?.coins ?? 0;
  let crystals = initialStats?.crystals ?? 0;
  let keysCollected = initialStats?.keys ?? 0;
  let npcsRescued = initialStats?.npcsRescued ?? 0;
  let chestsOpened = initialStats?.chestsOpened ?? 0;
  let switchesActivated = initialStats?.switchesActivated ?? 0;
  let hammersCount = initialStats?.hammersCount ?? 0;

  // Helper to push a state frame
  const pushFrame = () => {
    frames.push({
      position: { ...virtualPos },
      grid: virtualGrid.map((row) => [...row]),
      hp,
      coins,
      crystals,
      keys: keysCollected,
      npcsRescued,
      chestsOpened,
      switchesActivated,
      hammers: hammersCount,
    });
  };

  // Push initial frame
  pushFrame();

  // Helper to resolve string directions into grid coordinate offsets
  const resolveDirection = (dir?: string): { dx: number; dy: number } => {
    const d = dir?.toLowerCase();
    if (d === "up") return { dx: 0, dy: -1 };
    if (d === "down") return { dx: 0, dy: 1 };
    if (d === "left") return { dx: -1, dy: 0 };
    return { dx: 1, dy: 0 }; // Default: right
  };

  const getTileAhead = (dir?: string): number => {
    const { dx, dy } = resolveDirection(dir);
    const nextX = virtualPos.x + dx;
    const nextY = virtualPos.y + dy;
    if (nextX < 0 || nextX >= gridWidth || nextY < 0 || nextY >= gridHeight) {
      return 1; // Out of bounds acts like a wall
    }
    return virtualGrid[nextY][nextX];
  };

  // SENSORS
  const isWallAhead = (dir?: string) => getTileAhead(dir) === 1;
  const isKeyAhead = (dir?: string) => getTileAhead(dir) === 7;
  const isDoorAhead = (dir?: string) => getTileAhead(dir) === 8;
  const isRockAhead = (dir?: string) => getTileAhead(dir) === 4;
  const isSentinelAhead = (dir?: string) => getTileAhead(dir) === 9;
  const isEnemyAhead = (dir?: string) => getTileAhead(dir) === 9;
  const isTrapAhead = (dir?: string) => getTileAhead(dir) === 5;
  const isCoinAhead = (dir?: string) => getTileAhead(dir) === 10;
  const isChestAhead = (dir?: string) => getTileAhead(dir) === 11;
  const isSwitchAhead = (dir?: string) => getTileAhead(dir) === 12;
  const isGateAhead = (dir?: string) => getTileAhead(dir) === 13;
  const isNPCAhead = (dir?: string) => getTileAhead(dir) === 14;
  const isCrystalAhead = (dir?: string) => getTileAhead(dir) === 15;
  const isFoodAhead = (dir?: string) => getTileAhead(dir) === 17;
  const isHammerAhead = (dir?: string) => getTileAhead(dir) === 20;

  // GETTERS FOR PLAYER CODE DECISION MAKING
  const getHP = () => hp;
  const getCoins = () => coins;
  const getCrystals = () => crystals;
  const getKeys = () => keysCollected;
  const getNPCsRescued = () => npcsRescued;
  const getSwitchesActivated = () => switchesActivated;
  const getChestsOpened = () => chestsOpened;
  const getHammersCount = () => hammersCount;

  const getObjectiveCount = (type: string): number => {
    switch (type) {
      case "collect_keys":
        return keysCollected;
      case "collect_coins":
        return coins;
      case "collect_crystals":
        return crystals;
      case "defeat_enemies": {
        let initialSentinels = 0;
        let currentSentinels = 0;
        for (let y = 0; y < gridHeight; y++) {
          for (let x = 0; x < gridWidth; x++) {
            if (initialGrid[y][x] === 9) initialSentinels++;
            if (virtualGrid[y][x] === 9) currentSentinels++;
          }
        }
        return initialSentinels - currentSentinels;
      }
      case "push_rocks": {
        return actions.filter((a) => a === "pushRock").length;
      }
      case "rescue_npcs":
        return npcsRescued;
      case "activate_switches":
        return switchesActivated;
      case "open_chests":
        return chestsOpened;
      default:
        return 0;
    }
  };

  const validatePrimaryObjectives = () => {
    for (const obj of primaryObjectives) {
      const currentVal = getObjectiveCount(obj.type);
      if (currentVal < obj.target) {
        throw new Error(
          `The exit is sealed! You must complete primary objective: "${obj.description}" (${currentVal}/${obj.target}) first.`,
        );
      }
    }
  };

  const postActionChecks = () => {
    // 1. Trap check (stepping onto active trap tile 5)
    if (virtualGrid[virtualPos.y][virtualPos.x] === 5) {
      if (rules.traps) {
        hp -= 25;
        virtualGrid[virtualPos.y][virtualPos.x] = 6; // Mark as disarmed / triggered (6)
        if (hp <= 0) {
          pushFrame();
          throw new Error(
            "Hero has fallen! Triggered a spiked trap and ran out of HP.",
          );
        }
      }
    }

    // 2. Sentinel Enemy proximity check (adjacent tile is 9)
    if (rules.enemies) {
      const dirs = [
        { dx: 1, dy: 0 },
        { dx: -1, dy: 0 },
        { dx: 0, dy: 1 },
        { dx: 0, dy: -1 },
      ];
      let adjacentToSentinel = false;
      for (const d of dirs) {
        const sx = virtualPos.x + d.dx;
        const sy = virtualPos.y + d.dy;
        if (sx >= 0 && sx < gridWidth && sy >= 0 && sy < gridHeight) {
          if (virtualGrid[sy][sx] === 9) {
            adjacentToSentinel = true;
          }
        }
      }

      if (adjacentToSentinel) {
        hp -= 15;
        if (hp <= 0) {
          pushFrame();
          throw new Error(
            "Hero has fallen! Attacked by a Sentinel and ran out of HP.",
          );
        }
      }
    }

    pushFrame();
  };

  const tryMove = (dx: number, dy: number, actionName: Command) => {
    const nextX = virtualPos.x + dx;
    const nextY = virtualPos.y + dy;

    // Check bounds
    if (nextX < 0 || nextX >= gridWidth || nextY < 0 || nextY >= gridHeight) {
      throw new Error("Out of bounds! You cannot move outside the grid.");
    }

    const tile = virtualGrid[nextY][nextX];

    // 1. Wall (1)
    if (tile === 1) {
      throw new Error(
        `Hit a wall at coordinates [${nextX + 1}, ${nextY + 1}]!`,
      );
    }

    // 2. Rock (4)
    if (tile === 4) {
      if (rules.pushableRocks) {
        throw new Error(
          `Hit a rock at coordinates [${nextX + 1}, ${nextY + 1}]! You must push it out of the way first using pushRock().`,
        );
      } else {
        throw new Error(
          "Blocked by a rock! Rock pushing is disabled on this level.",
        );
      }
    }

    // 4. Door (8)
    if (tile === 8) {
      if (rules.lockedDoors) {
        throw new Error(
          `Blocked by a locked door at coordinates [${nextX + 1}, ${nextY + 1}]! You must open it first using openDoor().`,
        );
      } else {
        throw new Error(
          "Blocked! This door is locked permanently by level constraints.",
        );
      }
    }

    // 5. Enemy (9)
    if (tile === 9) {
      throw new Error(
        `Danger! You tried to step onto a sentinel enemy at [${nextX + 1}, ${nextY + 1}]. You must attack them first!`,
      );
    }

    // 8. Gate (13)
    if (tile === 13) {
      throw new Error(
        `Blocked by a locked gate at [${nextX + 1}, ${nextY + 1}]! You must activate switches to open it.`,
      );
    }

    // Goal Portal (3)
    if (tile === 3) {
      validatePrimaryObjectives();
    }

    // Action successfully registered
    actions.push(actionName);
    virtualPos.x = nextX;
    virtualPos.y = nextY;

    postActionChecks();
  };

  // Expose moves
  const moveRight = () => tryMove(1, 0, "moveRight");
  const moveLeft = () => tryMove(-1, 0, "moveLeft");
  const moveUp = () => tryMove(0, -1, "moveUp");
  const moveDown = () => tryMove(0, 1, "moveDown");

  // INTERACTION COMMANDS
  const collectKey = (): boolean => {
    const targets = [
      { dx: 0, dy: 0 },
      { dx: 1, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 },
    ];
    for (const t of targets) {
      const kx = virtualPos.x + t.dx;
      const ky = virtualPos.y + t.dy;
      if (
        kx >= 0 &&
        kx < gridWidth &&
        ky >= 0 &&
        ky < gridHeight &&
        virtualGrid[ky][kx] === 7
      ) {
        keysCollected += 1;
        virtualGrid[ky][kx] = 0;
        actions.push("collectKey");
        postActionChecks();
        return true;
      }
    }
    return false;
  };

  const collectCoin = (): boolean => {
    const targets = [
      { dx: 0, dy: 0 },
      { dx: 1, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 },
    ];
    for (const t of targets) {
      const cx = virtualPos.x + t.dx;
      const cy = virtualPos.y + t.dy;
      if (
        cx >= 0 &&
        cx < gridWidth &&
        cy >= 0 &&
        cy < gridHeight &&
        virtualGrid[cy][cx] === 10
      ) {
        coins += 1;
        virtualGrid[cy][cx] = 0;
        actions.push("collectCoin");
        postActionChecks();
        return true;
      }
    }
    return false;
  };

  const collectCrystal = (): boolean => {
    const targets = [
      { dx: 0, dy: 0 },
      { dx: 1, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 },
    ];
    for (const t of targets) {
      const cx = virtualPos.x + t.dx;
      const cy = virtualPos.y + t.dy;
      if (
        cx >= 0 &&
        cx < gridWidth &&
        cy >= 0 &&
        cy < gridHeight &&
        virtualGrid[cy][cx] === 15
      ) {
        crystals += 1;
        virtualGrid[cy][cx] = 0;
        actions.push("collectCrystal");
        postActionChecks();
        return true;
      }
    }
    return false;
  };

  const consumeFood = (): boolean => {
    const targets = [
      { dx: 0, dy: 0 },
      { dx: 1, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 },
    ];
    for (const t of targets) {
      const fx = virtualPos.x + t.dx;
      const fy = virtualPos.y + t.dy;
      if (
        fx >= 0 &&
        fx < gridWidth &&
        fy >= 0 &&
        fy < gridHeight &&
        virtualGrid[fy][fx] === 17
      ) {
        hp = Math.min(100, hp + 30);
        virtualGrid[fy][fx] = 0;
        actions.push("consumeFood");
        postActionChecks();
        return true;
      }
    }
    return false;
  };

  const activateSwitch = (): boolean => {
    const targets = [
      { dx: 0, dy: 0 },
      { dx: 1, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 },
    ];
    for (const t of targets) {
      const sx = virtualPos.x + t.dx;
      const sy = virtualPos.y + t.dy;
      if (
        sx >= 0 &&
        sx < gridWidth &&
        sy >= 0 &&
        sy < gridHeight &&
        virtualGrid[sy][sx] === 12
      ) {
        switchesActivated += 1;
        virtualGrid[sy][sx] = 19; // mark switch as activated (19)

        // Check if all switches (12) are activated
        let switchesRemaining = 0;
        for (let y = 0; y < gridHeight; y++) {
          for (let x = 0; x < gridWidth; x++) {
            if (virtualGrid[y][x] === 12) switchesRemaining++;
          }
        }

        if (switchesRemaining === 0) {
          // Open all gates (13)
          for (let y = 0; y < gridHeight; y++) {
            for (let x = 0; x < gridWidth; x++) {
              if (virtualGrid[y][x] === 13) virtualGrid[y][x] = 0;
            }
          }
        }

        actions.push("activateSwitch");
        postActionChecks();
        return true;
      }
    }
    return false;
  };

  const rescueNPC = (): boolean => {
    const dirs = [
      { dx: 1, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 },
    ];
    for (const d of dirs) {
      const nx = virtualPos.x + d.dx;
      const ny = virtualPos.y + d.dy;
      if (
        nx >= 0 &&
        nx < gridWidth &&
        ny >= 0 &&
        ny < gridHeight &&
        virtualGrid[ny][nx] === 14
      ) {
        npcsRescued += 1;
        virtualGrid[ny][nx] = 0; // free NPC
        actions.push("rescueNPC");
        postActionChecks();
        return true;
      }
    }
    return false;
  };

  const openChest = (): boolean => {
    const dirs = [
      { dx: 1, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 },
    ];
    for (const d of dirs) {
      const cx = virtualPos.x + d.dx;
      const cy = virtualPos.y + d.dy;
      if (
        cx >= 0 &&
        cx < gridWidth &&
        cy >= 0 &&
        cy < gridHeight &&
        virtualGrid[cy][cx] === 11
      ) {
        chestsOpened += 1;
        coins += 10; // opening chest yields 10 coins
        virtualGrid[cy][cx] = 0;
        actions.push("openChest");
        postActionChecks();
        return true;
      }
    }
    return false;
  };

  const openDoor = (dir?: string): boolean => {
    let dx = 0,
      dy = 0;
    let found = false;

    if (dir) {
      const offset = resolveDirection(dir);
      dx = offset.dx;
      dy = offset.dy;
      const nextX = virtualPos.x + dx;
      const nextY = virtualPos.y + dy;
      if (
        nextX >= 0 &&
        nextX < gridWidth &&
        nextY >= 0 &&
        nextY < gridHeight &&
        virtualGrid[nextY][nextX] === 8
      ) {
        found = true;
      }
    } else {
      const dirs = [
        { dx: 1, dy: 0 },
        { dx: -1, dy: 0 },
        { dx: 0, dy: -1 },
        { dx: 0, dy: 1 },
      ];
      for (const d of dirs) {
        const nextX = virtualPos.x + d.dx;
        const nextY = virtualPos.y + d.dy;
        if (
          nextX >= 0 &&
          nextX < gridWidth &&
          nextY >= 0 &&
          nextY < gridHeight &&
          virtualGrid[nextY][nextX] === 8
        ) {
          dx = d.dx;
          dy = d.dy;
          found = true;
          break;
        }
      }
    }

    if (!found) {
      return false;
    }

    const nextX = virtualPos.x + dx;
    const nextY = virtualPos.y + dy;

    if (keysCollected > 0) {
      keysCollected -= 1;
      virtualGrid[nextY][nextX] = 0;
      actions.push("unlockDoor");
      postActionChecks();
      return true;
    } else {
      throw new Error("Cannot open door! You have no keys.");
    }
  };

  const pushRock = (dir?: string): boolean => {
    let dx = 0,
      dy = 0;
    let found = false;

    if (dir) {
      const offset = resolveDirection(dir);
      dx = offset.dx;
      dy = offset.dy;
      const nextX = virtualPos.x + dx;
      const nextY = virtualPos.y + dy;
      if (
        nextX >= 0 &&
        nextX < gridWidth &&
        nextY >= 0 &&
        nextY < gridHeight &&
        virtualGrid[nextY][nextX] === 4
      ) {
        found = true;
      }
    } else {
      const dirs = [
        { dx: 1, dy: 0 },
        { dx: -1, dy: 0 },
        { dx: 0, dy: -1 },
        { dx: 0, dy: 1 },
      ];
      for (const d of dirs) {
        const nextX = virtualPos.x + d.dx;
        const nextY = virtualPos.y + d.dy;
        if (
          nextX >= 0 &&
          nextX < gridWidth &&
          nextY >= 0 &&
          nextY < gridHeight &&
          virtualGrid[nextY][nextX] === 4
        ) {
          dx = d.dx;
          dy = d.dy;
          found = true;
          break;
        }
      }
    }

    if (!found) {
      return false;
    }

    const nextX = virtualPos.x + dx;
    const nextY = virtualPos.y + dy;

    if (rules.pushableRocks) {
      const rockNextX = nextX + dx;
      const rockNextY = nextY + dy;
      if (
        rockNextX >= 0 &&
        rockNextX < gridWidth &&
        rockNextY >= 0 &&
        rockNextY < gridHeight
      ) {
        const behindTile = virtualGrid[rockNextY][rockNextX];
        if (
          behindTile === 0 ||
          behindTile === 2 ||
          behindTile === 5 ||
          behindTile === 3
        ) {
          virtualGrid[rockNextY][rockNextX] = 4;
          virtualGrid[nextY][nextX] = 0;
          actions.push("pushRock");
          postActionChecks();
          return true;
        } else {
          throw new Error("Cannot push rock! The space behind it is blocked.");
        }
      } else {
        throw new Error(
          "Cannot push rock! It is blocked by the grid boundary.",
        );
      }
    } else {
      throw new Error("Rock pushing is disabled on this level.");
    }
  };

  const fightSentinel = (dir?: string): boolean => {
    let dx = 0,
      dy = 0;
    let found = false;

    if (dir) {
      const offset = resolveDirection(dir);
      dx = offset.dx;
      dy = offset.dy;
      const nextX = virtualPos.x + dx;
      const nextY = virtualPos.y + dy;
      if (
        nextX >= 0 &&
        nextX < gridWidth &&
        nextY >= 0 &&
        nextY < gridHeight &&
        virtualGrid[nextY][nextX] === 9
      ) {
        found = true;
      }
    } else {
      const dirs = [
        { dx: 1, dy: 0 },
        { dx: -1, dy: 0 },
        { dx: 0, dy: -1 },
        { dx: 0, dy: 1 },
      ];
      for (const d of dirs) {
        const nextX = virtualPos.x + d.dx;
        const nextY = virtualPos.y + d.dy;
        if (
          nextX >= 0 &&
          nextX < gridWidth &&
          nextY >= 0 &&
          nextY < gridHeight &&
          virtualGrid[nextY][nextX] === 9
        ) {
          dx = d.dx;
          dy = d.dy;
          found = true;
          break;
        }
      }
    }

    if (!found) {
      return false;
    }

    const nextX = virtualPos.x + dx;
    const nextY = virtualPos.y + dy;

    virtualGrid[nextY][nextX] = 0; // Sentinel defeated!
    actions.push("fightSentinel");
    postActionChecks();
    return true;
  };

  const collectHammer = (): boolean => {
    const targets = [
      { dx: 0, dy: 0 },
      { dx: 1, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 },
    ];
    for (const t of targets) {
      const hx = virtualPos.x + t.dx;
      const hy = virtualPos.y + t.dy;
      if (
        hx >= 0 &&
        hx < gridWidth &&
        hy >= 0 &&
        hy < gridHeight &&
        virtualGrid[hy][hx] === 20
      ) {
        hammersCount += 1;
        virtualGrid[hy][hx] = 0;
        actions.push("collectHammer");
        postActionChecks();
        return true;
      }
    }
    return false;
  };

  const breakRock = (dir?: string): boolean => {
    if (hammersCount <= 0) {
      throw new Error(
        "You cannot break the rock! You must collect a hammer first.",
      );
    }
    let dx = 0,
      dy = 0;
    let found = false;

    if (dir) {
      const offset = resolveDirection(dir);
      dx = offset.dx;
      dy = offset.dy;
      const nextX = virtualPos.x + dx;
      const nextY = virtualPos.y + dy;
      if (
        nextX >= 0 &&
        nextX < gridWidth &&
        nextY >= 0 &&
        nextY < gridHeight &&
        virtualGrid[nextY][nextX] === 4
      ) {
        found = true;
      }
    } else {
      const dirs = [
        { dx: 1, dy: 0 },
        { dx: -1, dy: 0 },
        { dx: 0, dy: -1 },
        { dx: 0, dy: 1 },
      ];
      for (const d of dirs) {
        const nextX = virtualPos.x + d.dx;
        const nextY = virtualPos.y + d.dy;
        if (
          nextX >= 0 &&
          nextX < gridWidth &&
          nextY >= 0 &&
          nextY < gridHeight &&
          virtualGrid[nextY][nextX] === 4
        ) {
          dx = d.dx;
          dy = d.dy;
          found = true;
          break;
        }
      }
    }

    if (!found) {
      return false;
    }

    const nextX = virtualPos.x + dx;
    const nextY = virtualPos.y + dy;

    // Rock broken! Set to 0 (walkable pathway)
    virtualGrid[nextY][nextX] = 0;
    actions.push("breakRock");
    postActionChecks();
    return true;
  };

  // GENERALIZED PROGRAMMING APIs (Farmer Was Replaced style)
  const move = (direction: string) => {
    const dir = direction?.toLowerCase();
    if (dir === "up" || dir === "north") return moveUp();
    if (dir === "down" || dir === "south") return moveDown();
    if (dir === "left" || dir === "west") return moveLeft();
    if (dir === "right" || dir === "east") return moveRight();
    throw new Error(
      `Invalid direction: ${direction}. Use North, South, East, West, Up, Down, Left, or Right.`,
    );
  };

  const collect = (itemName?: string): boolean => {
    const item = itemName?.toLowerCase();
    if (!item) {
      if (collectKey()) return true;
      if (collectCoin()) return true;
      if (collectCrystal()) return true;
      if (collectHammer()) return true;
      return false;
    }
    if (item === "key") return collectKey();
    if (item === "coin") return collectCoin();
    if (item === "crystal") return collectCrystal();
    if (item === "hammer") return collectHammer();
    if (item === "food" || item === "potion") return consumeFood();
    throw new Error(
      `Unknown item to collect: ${itemName}. Try "key", "coin", "crystal", "hammer", or "food".`,
    );
  };

  const open = (itemName: string, direction?: string): boolean => {
    const item = itemName?.toLowerCase();
    if (item === "door" || item === "gate") return openDoor(direction);
    if (item === "chest") return openChest();
    throw new Error(
      `Unknown item to open: ${itemName}. Try "door" or "chest".`,
    );
  };

  const use = (itemName: string): boolean => {
    const item = itemName?.toLowerCase();
    if (item === "food" || item === "potion") return consumeFood();
    throw new Error(`Unknown item to use: ${itemName}. Try "food".`);
  };

  const fight = (targetName?: string, direction?: string): boolean => {
    return fightSentinel(direction);
  };

  const push = (itemName: string, direction?: string): boolean => {
    const item = itemName?.toLowerCase();
    if (item === "rock" || item === "boulder") return pushRock(direction);
    throw new Error(`Unknown item to push: ${itemName}. Try "rock".`);
  };

  const smash = (itemName: string, direction?: string): boolean => {
    const item = itemName?.toLowerCase();
    if (item === "rock" || item === "boulder") return breakRock(direction);
    throw new Error(`Unknown item to smash: ${itemName}. Try "rock".`);
  };

  const inspectAhead = (direction?: string): string => {
    const tile = getTileAhead(direction);
    if (tile === 0) return "empty";
    if (tile === 1) return "wall";
    if (tile === 2) return "start";
    if (tile === 3) return "portal";
    if (tile === 4) return "rock";
    if (tile === 5) return "trap";
    if (tile === 6) return "disarmed_trap";
    if (tile === 7) return "key";
    if (tile === 8) return "door";
    if (tile === 9) return "sentinel";
    if (tile === 10) return "coin";
    if (tile === 11) return "chest";
    if (tile === 12) return "switch";
    if (tile === 13) return "gate";
    if (tile === 14) return "npc";
    if (tile === 15) return "crystal";
    if (tile === 17) return "food";
    if (tile === 20) return "hammer";
    return "unknown";
  };

  const isAhead = (itemName: string, direction?: string): boolean => {
    const item = itemName?.toLowerCase();
    const type = inspectAhead(direction);
    if (item === "enemy" && type === "sentinel") return true;
    if (item === "boulder" && type === "rock") return true;
    return type === item;
  };

  const get = (statName: string): number => {
    const name = statName?.toLowerCase();
    if (name === "hp" || name === "health") return hp;
    if (name === "coins" || name === "coin") return coins;
    if (name === "crystals" || name === "crystal") return crystals;
    if (name === "keys" || name === "key") return keysCollected;
    if (name === "hammers" || name === "hammer") return hammersCount;
    if (name === "npcs" || name === "npc") return npcsRescued;
    if (name === "switches" || name === "switch") return switchesActivated;
    if (name === "chests" || name === "chest") return chestsOpened;
    throw new Error(`Unknown stat to get: ${statName}.`);
  };

  let executionError: string | null = null;

  const sandbox = {
    // Dynamic Stats Getters
    get hp() {
      return hp;
    },
    get coins() {
      return coins;
    },
    get crystals() {
      return crystals;
    },
    get keys() {
      return keysCollected;
    },
    get hammers() {
      return hammersCount;
    },
    get npcs() {
      return npcsRescued;
    },
    get switches() {
      return switchesActivated;
    },
    get chests() {
      return chestsOpened;
    },

    // Expose all functions
    moveRight,
    moveLeft,
    moveUp,
    moveDown,
    isWallAhead,
    isKeyAhead,
    isDoorAhead,
    isRockAhead,
    isSentinelAhead,
    isEnemyAhead: isSentinelAhead,
    isTrapAhead,
    isCoinAhead,
    isCrystalAhead,
    isChestAhead,
    isSwitchAhead,
    isGateAhead,
    isNPCAhead,
    isFoodAhead,
    isHammerAhead,
    collectKey,
    openDoor,
    unlockDoor: openDoor,
    pushRock,
    fightSentinel,
    attack: fightSentinel,
    collectCoin,
    collectCrystal,
    activateSwitch,
    rescueNPC,
    talkToNPC: rescueNPC,
    openChest,
    consumeFood,
    usePotion: consumeFood,
    collectHammer,
    breakRock,
    getHP,
    getCoins,
    getCrystals,
    getKeys,
    getNPCsRescued,
    getSwitchesActivated,
    getChestsOpened,
    getHammersCount,
    move,
    collect,
    open,
    use,
    useItem: use,
    fight,
    push,
    smash,
    destroy: smash,
    inspectAhead,
    isAhead,
    get,

    // Constant parameters
    North: "up",
    South: "down",
    East: "right",
    West: "left",
    Up: "up",
    Down: "down",
    Left: "left",
    Right: "right",
    Key: "key",
    Coin: "coin",
    Crystal: "crystal",
    Hammer: "hammer",
    Food: "food",
    Potion: "food",
    Door: "door",
    Chest: "chest",
    Rock: "rock",
    Sentinel: "sentinel",
    Enemy: "sentinel",
    Switch: "switch",
    Gate: "gate",
    NPC: "npc",
    Wall: "wall",
    Trap: "trap",
  };

  try {
    const fn = new Function("sandbox", `with(sandbox) { ${code} }`);
    fn(sandbox);
  } catch (error) {
    executionError = getErrorMessage(error);
  }

  // If execution succeeded, verify if the hero actually reached the exit portal (tile 3)
  let reachedGoal = false;
  if (!executionError) {
    const finalTile = initialGrid[virtualPos.y]?.[virtualPos.x];
    if (finalTile === 3) {
      reachedGoal = true;
      try {
        validatePrimaryObjectives();
      } catch (err: any) {
        executionError = err.message;
        reachedGoal = false;
      }
    }
  }

  return {
    actions,
    error: executionError,
    frames,
    reachedGoal,
  };
}
