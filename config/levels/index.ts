import { Objective, ValidationRules } from "@/lib/types";

export interface Level {
  id: number;
  category: string;
  name: string;
  description: string;
  grid: number[][];
  primaryObjectives: Objective[];
  secondaryObjectives: Objective[];
  rules: {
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
  };
}

export const level001: Level = {
  id: 1,
  category: "adventure",
  name: "Winding Caves of Odyssey",
  description: "Your journey begins in the Horizontally Winding Caves! Collect the golden key to unlock the iron door, push the boulder, stand on the red switch to open the blue gate, heal from spike damage using potions, defeat the sentinel enemy, rescue the wizard NPC, grab the hammer tool to shatter unpushable rocks, and reach the emerald portal exit.",
  grid: [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 7, 1, 1, 1, 1, 1, 1, 1, 1, 17, 1, 1, 1, 1, 1, 1, 20, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 5, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 2, 0, 10, 0, 8, 0, 4, 0, 0, 0, 13, 0, 0, 0, 9, 0, 0, 0, 0, 0, 4, 0, 0, 10, 10, 11, 0, 0, 0, 0, 0, 3, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 12, 1, 1, 1, 1, 1, 1, 1, 1, 14, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 11, 1, 1, 1, 1, 1, 1, 1, 1, 15, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
  ],
  primaryObjectives: [
    { type: "collect_keys", target: 1, description: "Collect the golden key" },
    { type: "activate_switches", target: 1, description: "Activate the switch to open the gate" },
    { type: "defeat_enemies", target: 1, description: "Defeat the sentinel guard" },
    { type: "rescue_npcs", target: 1, description: "Rescue the trapped wizard NPC" }
  ],
  secondaryObjectives: [
    { type: "collect_coins", target: 3, description: "Gather at least 3 gold coins" },
    { type: "open_chests", target: 2, description: "Open all treasure chests" }
  ],
  rules: {
    pushableRocks: true,
    collectibleKeys: true,
    lockedDoors: true,
    enemies: true,
    traps: true,
    coins: true,
    crystals: true,
    switches: true,
    chests: true,
    npcs: true,
    food: true
  }
};

export const level002: Level = {
  id: 2,
  category: "adventure",
  name: "The Chamber of Echoes",
  description: "Navigate deeper into the temple's horizontally shifting chamber! Beware of spike traps, use potions to restore health, push boulders, active pressure plate switches to open energy gates, defeat sentinels, collect keys, smash unpushable stone using the hammer tool, and collect diamonds and gold coins along the way.",
  grid: [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 7, 1, 1, 1, 1, 1, 17, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 20, 1, 1, 1, 1, 1, 1, 14, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1],
    [1, 2, 10, 0, 0, 0, 8, 0, 4, 0, 5, 0, 0, 0, 13, 0, 9, 0, 0, 0, 8, 0, 0, 0, 4, 0, 0, 0, 0, 0, 15, 10, 10, 3, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 12, 1, 1, 1, 1, 1, 7, 1, 1, 1, 1, 1, 1, 1, 11, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
  ],
  primaryObjectives: [
    { type: "collect_keys", target: 2, description: "Collect all golden keys" },
    { type: "activate_switches", target: 1, description: "Activate the chamber switch" },
    { type: "defeat_enemies", target: 1, description: "Defeat the sentinel robot" },
    { type: "rescue_npcs", target: 1, description: "Rescue the hostage wizard" }
  ],
  secondaryObjectives: [
    { type: "collect_coins", target: 3, description: "Collect 3 gold coins" },
    { type: "collect_crystals", target: 1, description: "Collect 1 crystal fragment" }
  ],
  rules: {
    pushableRocks: true,
    collectibleKeys: true,
    lockedDoors: true,
    enemies: true,
    traps: true,
    coins: true,
    crystals: true,
    switches: true,
    chests: true,
    npcs: true,
    food: true
  }
};

export const level003: Level = {
  id: 3,
  category: "adventure",
  name: "The Sentinel Fortress",
  description: "DANGER! Sentinel guards heavily patrol this long corridor of ruins. Use sensors like isSentinelAhead() to dynamically check for and defeat the sentinels ahead of you, disarm spikes, use health potions, collect crystals, and open the treasure chest to escape.",
  grid: [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 7, 1, 1, 1, 1, 1, 1, 1, 12, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 11, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 2, 10, 0, 0, 8, 0, 4, 0, 5, 0, 0, 0, 13, 0, 9, 0, 0, 0, 8, 0, 0, 0, 4, 0, 0, 0, 0, 0, 15, 10, 10, 3, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 17, 1, 1, 1, 1, 1, 1, 1, 7, 1, 1, 1, 20, 1, 1, 1, 1, 1, 14, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
  ],
  primaryObjectives: [
    { type: "collect_keys", target: 2, description: "Collect the fortress keys" },
    { type: "defeat_enemies", target: 1, description: "Defeat the fortress guard sentinel" },
    { type: "rescue_npcs", target: 1, description: "Rescue the trapped mage NPC" }
  ],
  secondaryObjectives: [
    { type: "collect_coins", target: 3, description: "Collect all 3 gold coins" },
    { type: "open_chests", target: 1, description: "Loot the secret chest" }
  ],
  rules: {
    pushableRocks: true,
    collectibleKeys: true,
    lockedDoors: true,
    enemies: true,
    traps: true,
    coins: true,
    crystals: true,
    switches: true,
    chests: true,
    npcs: true,
    food: true
  }
};

export const level004: Level = {
  id: 4,
  category: "adventure",
  name: "The Gatekeeper's Vault",
  description: "A double-locked layout! Two switches are hidden inside separate corridors. Both must be activated to open both energy gates. Sneak past the sentinel guard, survive the spike plates, break down stone barriers with the hammer, collect keys, loot chests, and reach the wizard to complete the mission.",
  grid: [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 12, 1, 1, 1, 1, 1, 1, 20, 1, 1, 1, 1, 1, 7, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 2, 10, 0, 0, 0, 0, 0, 0, 0, 13, 0, 0, 0, 4, 0, 0, 0, 0, 0, 13, 0, 8, 0, 0, 0, 15, 10, 10, 0, 0, 0, 3, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 9, 0, 5, 0, 10, 10, 0, 12, 1, 1, 1, 1, 1, 1, 1, 1, 14, 1, 11, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
  ],
  primaryObjectives: [
    { type: "collect_keys", target: 1, description: "Retrieve the vault door key" },
    { type: "activate_switches", target: 2, description: "Activate both security switches" },
    { type: "rescue_npcs", target: 1, description: "Rescue the trapped citizen NPC" }
  ],
  secondaryObjectives: [
    { type: "collect_coins", target: 5, description: "Collect 5 or more gold coins" },
    { type: "open_chests", target: 1, description: "Unlock the vault treasure chest" }
  ],
  rules: {
    pushableRocks: true,
    collectibleKeys: true,
    lockedDoors: true,
    enemies: true,
    traps: true,
    coins: true,
    crystals: true,
    switches: true,
    chests: true,
    npcs: true,
    food: true
  }
};

export const level005: Level = {
  id: 5,
  category: "adventure",
  name: "The Grand Escape",
  description: "The ultimate campaign challenge! A massive horizontally scrolling labyrinth with every obstacle, trap, key, door, sentinel, and coin. Write a comprehensive code block to solve this puzzle, recover all elements, and guide the hero safely into the portal.",
  grid: [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 7, 1, 1, 1, 1, 1, 17, 1, 1, 1, 1, 1, 1, 20, 1, 1, 1, 1, 1, 14, 1, 1, 1, 1, 1, 11, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1],
    [1, 2, 10, 0, 0, 8, 0, 4, 0, 5, 0, 0, 0, 13, 0, 9, 0, 0, 0, 4, 0, 0, 0, 8, 0, 0, 0, 0, 0, 15, 10, 10, 3, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 12, 1, 1, 1, 1, 1, 1, 1, 1, 1, 7, 1, 1, 1, 1, 1, 15, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
  ],
  primaryObjectives: [
    { type: "collect_keys", target: 2, description: "Collect all golden keys" },
    { type: "activate_switches", target: 1, description: "Activate the pressure switch" },
    { type: "rescue_npcs", target: 1, description: "Rescue the final wizard NPC" }
  ],
  secondaryObjectives: [
    { type: "collect_coins", target: 3, description: "Gather 3 gold coins" },
    { type: "collect_crystals", target: 2, description: "Harvest all crystal fragments" }
  ],
  rules: {
    pushableRocks: true,
    collectibleKeys: true,
    lockedDoors: true,
    enemies: true,
    traps: true,
    coins: true,
    crystals: true,
    switches: true,
    chests: true,
    npcs: true,
    food: true
  }
};

export const ALL_LEVELS: Level[] = [
  level001,
  level002,
  level003,
  level004,
  level005
];

export function getLevelById(id: number): Level | undefined {
  return ALL_LEVELS.find((lvl) => lvl.id === id);
}
