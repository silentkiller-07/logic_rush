"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = executeCode;
const ErrorHandler_1 = require("@/utils/ErrorHandler");
function validateCodeStructure(code, validation) {
    // Strip comments to prevent false positives in static keyword checks
    const cleanCode = code.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
    if (validation.requireLoop) {
        const hasWhile = /\bwhile\s*\(/.test(cleanCode);
        const hasFor = /\bfor\s*\(/.test(cleanCode);
        const hasForEach = /\.forEach\s*\(/.test(cleanCode);
        const hasMap = /\.map\s*\(/.test(cleanCode);
        if (!hasWhile && !hasFor && !hasForEach && !hasMap) {
            return "Quest Requirement: A loop ('while', 'for', or iterator) is required to solve this level dynamically.";
        }
    }
    if (validation.requireConditional) {
        const hasIf = /\bif\s*\(/.test(cleanCode);
        const hasElse = /\belse\b/.test(cleanCode);
        const hasSwitch = /\bswitch\s*\(/.test(cleanCode);
        const hasTernary = /\?[\s\S]*?:/.test(cleanCode);
        if (!hasIf && !hasElse && !hasSwitch && !hasTernary) {
            return "Quest Requirement: Conditional logic ('if', 'else', or 'switch') is required to branch decisions.";
        }
    }
    if (validation.requireFunction) {
        const hasFunctionWord = /\bfunction\b/.test(cleanCode);
        const hasArrow = /=>/.test(cleanCode);
        if (!hasFunctionWord && !hasArrow) {
            return "Quest Requirement: A reusable function ('function' or arrow '=>') is required to modularize your code.";
        }
    }
    if (validation.requireSensor) {
        const sensors = [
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
        ];
        const hasSensor = sensors.some((sensor) => new RegExp(`\\b${sensor}\\b`).test(cleanCode));
        if (!hasSensor) {
            return "Quest Requirement: You must query the environment using a sensor (e.g., 'isWallAhead()', 'getHP()') to navigate.";
        }
    }
    if (validation.minLines) {
        const linesCount = cleanCode.split("\n").filter((l) => l.trim().length > 0).length;
        if (linesCount < validation.minLines) {
            return `Quest Requirement: Your solution must contain at least ${validation.minLines} lines of logic (found ${linesCount}).`;
        }
    }
    return null;
}
function executeCode(code, startPos, initialGrid, rules = {
    pushableRocks: true,
    collectibleKeys: true,
    lockedDoors: true,
    enemies: true,
    traps: true,
}, primaryObjectives = [], secondaryObjectives = []) {
    const actions = [];
    const frames = [];
    // Clone grid to simulate interactive states
    const virtualGrid = initialGrid.map((row) => [...row]);
    const virtualPos = { ...startPos };
    const gridHeight = virtualGrid.length;
    const gridWidth = virtualGrid[0]?.length ?? 0;
    // Running stats
    let hp = 100;
    let coins = 0;
    let crystals = 0;
    let keysCollected = 0;
    let npcsRescued = 0;
    let chestsOpened = 0;
    let switchesActivated = 0;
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
        });
    };
    // Push initial frame
    pushFrame();
    // Helper to resolve string directions into grid coordinate offsets
    const resolveDirection = (dir) => {
        const d = dir?.toLowerCase();
        if (d === "up")
            return { dx: 0, dy: -1 };
        if (d === "down")
            return { dx: 0, dy: 1 };
        if (d === "left")
            return { dx: -1, dy: 0 };
        return { dx: 1, dy: 0 }; // Default: right
    };
    const getTileAhead = (dir) => {
        const { dx, dy } = resolveDirection(dir);
        const nextX = virtualPos.x + dx;
        const nextY = virtualPos.y + dy;
        if (nextX < 0 || nextX >= gridWidth || nextY < 0 || nextY >= gridHeight) {
            return 1; // Out of bounds acts like a wall
        }
        return virtualGrid[nextY][nextX];
    };
    // SENSORS
    const isWallAhead = (dir) => getTileAhead(dir) === 1;
    const isKeyAhead = (dir) => getTileAhead(dir) === 7;
    const isDoorAhead = (dir) => getTileAhead(dir) === 8;
    const isRockAhead = (dir) => getTileAhead(dir) === 4;
    const isSentinelAhead = (dir) => getTileAhead(dir) === 9;
    const isEnemyAhead = (dir) => getTileAhead(dir) === 9;
    const isTrapAhead = (dir) => getTileAhead(dir) === 5;
    const isCoinAhead = (dir) => getTileAhead(dir) === 10;
    const isChestAhead = (dir) => getTileAhead(dir) === 11;
    const isSwitchAhead = (dir) => getTileAhead(dir) === 12;
    const isGateAhead = (dir) => getTileAhead(dir) === 13;
    const isNPCAhead = (dir) => getTileAhead(dir) === 14;
    const isCrystalAhead = (dir) => getTileAhead(dir) === 15;
    const isFoodAhead = (dir) => getTileAhead(dir) === 17;
    // GETTERS FOR PLAYER CODE DECISION MAKING
    const getHP = () => hp;
    const getCoins = () => coins;
    const getCrystals = () => crystals;
    const getKeys = () => keysCollected;
    const getNPCsRescued = () => npcsRescued;
    const getSwitchesActivated = () => switchesActivated;
    const getChestsOpened = () => chestsOpened;
    const getObjectiveCount = (type) => {
        switch (type) {
            case "collect_keys": return keysCollected;
            case "collect_coins": return coins;
            case "collect_crystals": return crystals;
            case "defeat_enemies": {
                let initialSentinels = 0;
                let currentSentinels = 0;
                for (let y = 0; y < gridHeight; y++) {
                    for (let x = 0; x < gridWidth; x++) {
                        if (initialGrid[y][x] === 9)
                            initialSentinels++;
                        if (virtualGrid[y][x] === 9)
                            currentSentinels++;
                    }
                }
                return initialSentinels - currentSentinels;
            }
            case "push_rocks": {
                return actions.filter(a => a === "pushRock").length;
            }
            case "rescue_npcs": return npcsRescued;
            case "activate_switches": return switchesActivated;
            case "open_chests": return chestsOpened;
            default: return 0;
        }
    };
    const validatePrimaryObjectives = () => {
        for (const obj of primaryObjectives) {
            const currentVal = getObjectiveCount(obj.type);
            if (currentVal < obj.target) {
                throw new Error(`The exit is sealed! You must complete primary objective: "${obj.description}" (${currentVal}/${obj.target}) first.`);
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
                    throw new Error("Hero has fallen! Triggered a spiked trap and ran out of HP.");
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
                    throw new Error("Hero has fallen! Attacked by a Sentinel and ran out of HP.");
                }
            }
        }
        pushFrame();
    };
    const tryMove = (dx, dy, actionName) => {
        const nextX = virtualPos.x + dx;
        const nextY = virtualPos.y + dy;
        // Check bounds
        if (nextX < 0 || nextX >= gridWidth || nextY < 0 || nextY >= gridHeight) {
            throw new Error("Out of bounds! You cannot move outside the grid.");
        }
        const tile = virtualGrid[nextY][nextX];
        // 1. Wall (1)
        if (tile === 1) {
            throw new Error(`Hit a wall at coordinates [${nextX + 1}, ${nextY + 1}]!`);
        }
        // 2. Rock (4)
        if (tile === 4) {
            if (rules.pushableRocks) {
                throw new Error(`Hit a rock at coordinates [${nextX + 1}, ${nextY + 1}]! You must push it out of the way first using pushRock().`);
            }
            else {
                throw new Error("Blocked by a rock! Rock pushing is disabled on this level.");
            }
        }
        // 3. Key (7)
        if (tile === 7) {
            throw new Error(`Blocked by a key at [${nextX + 1}, ${nextY + 1}]! You must collect it first using collectKey().`);
        }
        // 4. Door (8)
        if (tile === 8) {
            if (rules.lockedDoors) {
                throw new Error(`Blocked by a locked door at coordinates [${nextX + 1}, ${nextY + 1}]! You must open it first using openDoor().`);
            }
            else {
                throw new Error("Blocked! This door is locked permanently by level constraints.");
            }
        }
        // 5. Enemy (9)
        if (tile === 9) {
            throw new Error(`Danger! You tried to step onto a sentinel enemy at [${nextX + 1}, ${nextY + 1}]. You must attack them first!`);
        }
        // 6. Coin (10)
        if (tile === 10) {
            throw new Error(`Blocked by a coin at [${nextX + 1}, ${nextY + 1}]! You must collect it first using collectCoin().`);
        }
        // 7. Chest (11)
        if (tile === 11) {
            throw new Error(`Blocked by a treasure chest at [${nextX + 1}, ${nextY + 1}]! You must open it first using openChest().`);
        }
        // 8. Gate (13)
        if (tile === 13) {
            throw new Error(`Blocked by a locked gate at [${nextX + 1}, ${nextY + 1}]! You must activate switches to open it.`);
        }
        // 9. NPC (14)
        if (tile === 14) {
            throw new Error(`Blocked by an NPC at [${nextX + 1}, ${nextY + 1}]! Interact with them using rescueNPC() or talkToNPC().`);
        }
        // 10. Crystal (15)
        if (tile === 15) {
            throw new Error(`Blocked by a crystal at [${nextX + 1}, ${nextY + 1}]! You must collect it first using collectCrystal().`);
        }
        // 11. Food (17)
        if (tile === 17) {
            throw new Error(`Blocked by food at [${nextX + 1}, ${nextY + 1}]! You must consume it first using consumeFood().`);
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
    const collectKey = () => {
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
            if (kx >= 0 && kx < gridWidth && ky >= 0 && ky < gridHeight && virtualGrid[ky][kx] === 7) {
                keysCollected += 1;
                virtualGrid[ky][kx] = 0;
                actions.push("collectKey");
                postActionChecks();
                return;
            }
        }
        throw new Error("No key found nearby to collect!");
    };
    const collectCoin = () => {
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
            if (cx >= 0 && cx < gridWidth && cy >= 0 && cy < gridHeight && virtualGrid[cy][cx] === 10) {
                coins += 1;
                virtualGrid[cy][cx] = 0;
                actions.push("collectCoin");
                postActionChecks();
                return;
            }
        }
        throw new Error("No coin found nearby to collect!");
    };
    const collectCrystal = () => {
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
            if (cx >= 0 && cx < gridWidth && cy >= 0 && cy < gridHeight && virtualGrid[cy][cx] === 15) {
                crystals += 1;
                virtualGrid[cy][cx] = 0;
                actions.push("collectCrystal");
                postActionChecks();
                return;
            }
        }
        throw new Error("No crystal found nearby to collect!");
    };
    const consumeFood = () => {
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
            if (fx >= 0 && fx < gridWidth && fy >= 0 && fy < gridHeight && virtualGrid[fy][fx] === 17) {
                hp = Math.min(100, hp + 30);
                virtualGrid[fy][fx] = 0;
                actions.push("consumeFood");
                postActionChecks();
                return;
            }
        }
        throw new Error("No food or potion found nearby to consume!");
    };
    const activateSwitch = () => {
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
            if (sx >= 0 && sx < gridWidth && sy >= 0 && sy < gridHeight && virtualGrid[sy][sx] === 12) {
                switchesActivated += 1;
                virtualGrid[sy][sx] = 19; // mark switch as activated (19)
                // Check if all switches (12) are activated
                let switchesRemaining = 0;
                for (let y = 0; y < gridHeight; y++) {
                    for (let x = 0; x < gridWidth; x++) {
                        if (virtualGrid[y][x] === 12)
                            switchesRemaining++;
                    }
                }
                if (switchesRemaining === 0) {
                    // Open all gates (13)
                    for (let y = 0; y < gridHeight; y++) {
                        for (let x = 0; x < gridWidth; x++) {
                            if (virtualGrid[y][x] === 13)
                                virtualGrid[y][x] = 0;
                        }
                    }
                }
                actions.push("activateSwitch");
                postActionChecks();
                return;
            }
        }
        throw new Error("No switch found nearby to activate!");
    };
    const rescueNPC = () => {
        const dirs = [
            { dx: 1, dy: 0 },
            { dx: -1, dy: 0 },
            { dx: 0, dy: 1 },
            { dx: 0, dy: -1 },
        ];
        for (const d of dirs) {
            const nx = virtualPos.x + d.dx;
            const ny = virtualPos.y + d.dy;
            if (nx >= 0 && nx < gridWidth && ny >= 0 && ny < gridHeight && virtualGrid[ny][nx] === 14) {
                npcsRescued += 1;
                virtualGrid[ny][nx] = 0; // free NPC
                actions.push("rescueNPC");
                postActionChecks();
                return;
            }
        }
        throw new Error("No NPC found nearby to rescue!");
    };
    const openChest = () => {
        const dirs = [
            { dx: 1, dy: 0 },
            { dx: -1, dy: 0 },
            { dx: 0, dy: 1 },
            { dx: 0, dy: -1 },
        ];
        for (const d of dirs) {
            const cx = virtualPos.x + d.dx;
            const cy = virtualPos.y + d.dy;
            if (cx >= 0 && cx < gridWidth && cy >= 0 && cy < gridHeight && virtualGrid[cy][cx] === 11) {
                chestsOpened += 1;
                coins += 10; // opening chest yields 10 coins
                virtualGrid[cy][cx] = 0;
                actions.push("openChest");
                postActionChecks();
                return;
            }
        }
        throw new Error("No chest found nearby to open!");
    };
    const openDoor = (dir) => {
        let dx = 0, dy = 0;
        let found = false;
        if (dir) {
            const offset = resolveDirection(dir);
            dx = offset.dx;
            dy = offset.dy;
            const nextX = virtualPos.x + dx;
            const nextY = virtualPos.y + dy;
            if (nextX >= 0 && nextX < gridWidth && nextY >= 0 && nextY < gridHeight && virtualGrid[nextY][nextX] === 8) {
                found = true;
            }
        }
        else {
            const dirs = [
                { dx: 1, dy: 0 },
                { dx: -1, dy: 0 },
                { dx: 0, dy: -1 },
                { dx: 0, dy: 1 },
            ];
            for (const d of dirs) {
                const nextX = virtualPos.x + d.dx;
                const nextY = virtualPos.y + d.dy;
                if (nextX >= 0 && nextX < gridWidth && nextY >= 0 && nextY < gridHeight && virtualGrid[nextY][nextX] === 8) {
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
            postActionChecks();
        }
        else {
            throw new Error("Cannot open door! You have no keys.");
        }
    };
    const pushRock = (dir) => {
        let dx = 0, dy = 0;
        let found = false;
        if (dir) {
            const offset = resolveDirection(dir);
            dx = offset.dx;
            dy = offset.dy;
            const nextX = virtualPos.x + dx;
            const nextY = virtualPos.y + dy;
            if (nextX >= 0 && nextX < gridWidth && nextY >= 0 && nextY < gridHeight && virtualGrid[nextY][nextX] === 4) {
                found = true;
            }
        }
        else {
            const dirs = [
                { dx: 1, dy: 0 },
                { dx: -1, dy: 0 },
                { dx: 0, dy: -1 },
                { dx: 0, dy: 1 },
            ];
            for (const d of dirs) {
                const nextX = virtualPos.x + d.dx;
                const nextY = virtualPos.y + d.dy;
                if (nextX >= 0 && nextX < gridWidth && nextY >= 0 && nextY < gridHeight && virtualGrid[nextY][nextX] === 4) {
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
            if (rockNextX >= 0 &&
                rockNextX < gridWidth &&
                rockNextY >= 0 &&
                rockNextY < gridHeight) {
                const behindTile = virtualGrid[rockNextY][rockNextX];
                if (behindTile === 0 || behindTile === 2 || behindTile === 5 || behindTile === 3) {
                    virtualGrid[rockNextY][rockNextX] = 4;
                    virtualGrid[nextY][nextX] = 0;
                    actions.push("pushRock");
                    postActionChecks();
                }
                else {
                    throw new Error("Cannot push rock! The space behind it is blocked.");
                }
            }
            else {
                throw new Error("Cannot push rock! It is blocked by the grid boundary.");
            }
        }
        else {
            throw new Error("Rock pushing is disabled on this level.");
        }
    };
    const fightSentinel = (dir) => {
        let dx = 0, dy = 0;
        let found = false;
        if (dir) {
            const offset = resolveDirection(dir);
            dx = offset.dx;
            dy = offset.dy;
            const nextX = virtualPos.x + dx;
            const nextY = virtualPos.y + dy;
            if (nextX >= 0 && nextX < gridWidth && nextY >= 0 && nextY < gridHeight && virtualGrid[nextY][nextX] === 9) {
                found = true;
            }
        }
        else {
            const dirs = [
                { dx: 1, dy: 0 },
                { dx: -1, dy: 0 },
                { dx: 0, dy: -1 },
                { dx: 0, dy: 1 },
            ];
            for (const d of dirs) {
                const nextX = virtualPos.x + d.dx;
                const nextY = virtualPos.y + d.dy;
                if (nextX >= 0 && nextX < gridWidth && nextY >= 0 && nextY < gridHeight && virtualGrid[nextY][nextX] === 9) {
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
        postActionChecks();
    };
    let executionError = null;
    try {
        const fn = new Function("moveRight", "moveLeft", "moveUp", "moveDown", "isWallAhead", "isKeyAhead", "isDoorAhead", "isRockAhead", "isSentinelAhead", "isEnemyAhead", "isTrapAhead", "isCoinAhead", "isCrystalAhead", "isChestAhead", "isSwitchAhead", "isGateAhead", "isNPCAhead", "isFoodAhead", "collectKey", "openDoor", "unlockDoor", "pushRock", "fightSentinel", "attack", "collectCoin", "collectCrystal", "activateSwitch", "rescueNPC", "talkToNPC", "openChest", "consumeFood", "usePotion", "getHP", "getCoins", "getCrystals", "getKeys", "getNPCsRescued", "getSwitchesActivated", "getChestsOpened", code);
        fn(moveRight, moveLeft, moveUp, moveDown, isWallAhead, isKeyAhead, isDoorAhead, isRockAhead, isSentinelAhead, isSentinelAhead, // isEnemyAhead
        isTrapAhead, isCoinAhead, isCrystalAhead, isChestAhead, isSwitchAhead, isGateAhead, isNPCAhead, isFoodAhead, collectKey, openDoor, openDoor, // unlockDoor
        pushRock, fightSentinel, fightSentinel, // attack
        collectCoin, collectCrystal, activateSwitch, rescueNPC, rescueNPC, // talkToNPC
        openChest, consumeFood, consumeFood, // usePotion
        getHP, getCoins, getCrystals, getKeys, getNPCsRescued, getSwitchesActivated, getChestsOpened);
    }
    catch (error) {
        executionError = (0, ErrorHandler_1.getErrorMessage)(error);
    }
    // If execution succeeded, run the static validation checks
    if (!executionError && rules.validation) {
        const valError = validateCodeStructure(code, rules.validation);
        if (valError) {
            executionError = valError;
        }
    }
    return {
        actions,
        error: executionError,
        frames,
    };
}
