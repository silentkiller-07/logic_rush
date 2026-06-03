import { Level } from "../index";

export const level006: Level = {
  id: 6,
  category: "medium",
  name: "Switchback Mines",
  description: "Pressure plates control the electric gates. Use conditional logic to check if a switch is ahead before calling activateSwitch().",
  grid: [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 2, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 12, 1],
    [1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1],
    [1, 10, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 12, 0, 0, 0, 0, 13, 0, 0, 0, 0, 0, 10, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 13, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ],
  primaryObjectives: [
    { type: "activate_switches", target: 2, description: "Activate both energy switches." },
  ],
  secondaryObjectives: [
    { type: "collect_coins", target: 3, description: "Collect all 3 hidden gold coins." },
  ],
  rules: {
    pushableRocks: false,
    collectibleKeys: false,
    lockedDoors: false,
    enemies: false,
    traps: false,
    coins: true,
    switches: true,
    validation: {
      requireConditional: true,
      requireSensor: true,
    },
  },
};

export const level007: Level = {
  id: 7,
  category: "medium",
  name: "Echoing Caves",
  description: "Giant boulders block the cavern exits. Push the first boulder, then navigate to find the stone-shattering Hammer tool to smash the unpushable boulders blockading your way.",
  grid: [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 2, 0, 0, 4, 0, 0, 0, 1, 1, 1, 1, 20, 1], // Hammer (20) placed in the upper chamber
    [1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 0, 1],
    [1, 1, 1, 1, 0, 1, 1, 0, 0, 0, 0, 10, 0, 1],
    [1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 0, 0, 1], // Path opened to Col 11 & 12
    [1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 4, 1, 1, 1], // Unpushable rock 1
    [1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1],
    [1, 4, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1], // Unpushable rock 2
    [1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 3, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ],
  primaryObjectives: [
    { type: "push_rocks", target: 1, description: "Push the first blocking boulder to navigate forward." },
  ],
  secondaryObjectives: [
    { type: "collect_coins", target: 1, description: "Retrieve the gold coin hidden in the upper crevice." },
  ],
  rules: {
    pushableRocks: true,
    collectibleKeys: false,
    lockedDoors: false,
    enemies: false,
    traps: false,
    coins: true,
    validation: {
      requireConditional: true,
      requireSensor: true,
    },
  },
};

export const level008: Level = {
  id: 8,
  category: "medium",
  name: "The Forgotten Vault",
  description: "Loot chest rooms. Write logic checking if a door is locked (isDoorAhead()) or if a chest is ahead (isChestAhead()) using conditionals.",
  grid: [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 2, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1],
    [1, 7, 0, 0, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1],
    [1, 10, 0, 1, 0, 1, 8, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1],
    [1, 10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 11, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1],
    [1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 11, 1],
    [1, 1, 1, 1, 1, 1, 10, 1, 1, 1, 1, 1, 0, 1],
    [1, 1, 1, 1, 1, 1, 10, 1, 1, 1, 1, 1, 3, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ],
  primaryObjectives: [
    { type: "open_chests", target: 2, description: "Unlock and open both treasure chests." },
    { type: "collect_keys", target: 1, description: "Retrieve the library key." },
  ],
  secondaryObjectives: [
    { type: "collect_coins", target: 4, description: "Collect all 4 coins inside the study rooms." },
  ],
  rules: {
    pushableRocks: false,
    collectibleKeys: true,
    lockedDoors: true,
    enemies: false,
    traps: false,
    coins: true,
    chests: true,
    validation: {
      requireConditional: true,
      requireSensor: true,
    },
  },
};

export const level009: Level = {
  id: 9,
  category: "medium",
  name: "River of Riches",
  description: "A path of spiked traps. You MUST check your health using getHP() inside a conditional statement to dynamically navigate or consume healing food.",
  grid: [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1],
    [1, 10, 5, 10, 5, 10, 5, 10, 1, 1, 1, 1, 0, 1],
    [1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1],
    [1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 17, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 3, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ],
  primaryObjectives: [
    { type: "collect_coins", target: 4, description: "Collect all 4 coins along the path." },
  ],
  secondaryObjectives: [
    { type: "collect_coins", target: 4, description: "Survive and exit with more than 70 HP." },
  ],
  rules: {
    pushableRocks: false,
    collectibleKeys: false,
    lockedDoors: false,
    enemies: false,
    traps: true,
    coins: true,
    food: true,
    validation: {
      requireConditional: true,
      requireSensor: true,
    },
  },
};

export const level010: Level = {
  id: 10,
  category: "medium",
  name: "Guardian Fortress",
  description: "The fortress gates are blockaded. Defeat the sentinels using fightSentinel() while collecting keys and unlocking doors dynamically.",
  grid: [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 2, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 7, 0, 9, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 9, 1, 1, 1, 1, 1, 1],
    [1, 14, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 3, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ],
  primaryObjectives: [
    { type: "defeat_enemies", target: 2, description: "Defeat both sentinel gatekeepers." },
    { type: "rescue_npcs", target: 1, description: "Rescue the trapped villager NPC." },
  ],
  secondaryObjectives: [
    { type: "collect_keys", target: 1, description: "Unlock the library door using the key." },
  ],
  rules: {
    pushableRocks: false,
    collectibleKeys: true,
    lockedDoors: true,
    enemies: true,
    traps: false,
    npcs: true,
    validation: {
      requireConditional: true,
      requireSensor: true,
    },
  },
};
