// [ignoring loop detection
import { Objective, ValidationRules } from "@/lib/types";

export interface Level {
  id: number | string;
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
    validation?: ValidationRules;
    theme?: number;
  };
}

export const level001: Level = {
  id: 1,
  category: "adventure",
  name: "The Ruined Outpost",
  description:
    "Explore the ancient ruins! Collect the golden key, stand on the pressure switch, disarm spike traps, defeat the sentinel, collect crystal fragments, and reach the portal exit.",
  grid: [
    [
      1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
      1, 1, 1, 1, 1,
    ],
    [
      1, 2, 0, 0, 0, 1, 7, 0, 0, 1, 10, 10, 10, 1, 14, 14, 14, 1, 11, 0, 0, 0,
      1, 16, 0, 0, 0, 14, 14, 1,
    ],
    [
      1, 0, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 0, 1, 1, 1,
      1, 1, 1, 0, 1,
    ],
    [
      1, 0, 1, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 10, 0, 8, 0,
      0, 0, 15, 0, 0, 1,
    ],
    [
      1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1,
      1, 0, 1, 0, 1,
    ],
    [
      1, 11, 0, 5, 0, 4, 0, 0, 0, 0, 0, 12, 0, 0, 0, 13, 0, 0, 0, 0, 0, 0, 4, 0,
      0, 0, 0, 0, 3, 1,
    ],
    [
      1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1,
      1, 0, 1, 1, 1,
    ],
    [
      1, 10, 10, 10, 10, 1, 0, 1, 14, 1, 0, 1, 11, 1, 0, 1, 14, 1, 0, 1, 10, 0,
      0, 0, 1, 14, 0, 1, 1, 1,
    ],
    [
      1, 0, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1,
      1, 0, 1, 1, 1,
    ],
    [
      1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 9, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 11, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
      1, 1, 1, 1, 1, 1,
    ],
    [
      1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
      1, 1, 1, 1, 1,
    ],
  ],
  primaryObjectives: [
    { type: "collect_keys", target: 1, description: "Collect the golden key" },
    {
      type: "activate_switches",
      target: 1,
      description: "Activate the switch to open the gate",
    },
    {
      type: "defeat_enemies",
      target: 1,
      description: "Defeat the sentinel guard",
    },
    {
      type: "collect_crystals",
      target: 2,
      description: "Harvest crystal fragments",
    },
  ],
  secondaryObjectives: [
    {
      type: "collect_coins",
      target: 3,
      description: "Gather at least 3 gold coins",
    },
    { type: "open_chests", target: 1, description: "Open a treasure chest" },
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
  },
};

export const level002: Level = {
  id: 2,
  category: "adventure",
  name: "The Coral Temple",
  description:
    "Navigate deeper into the temple's horizontally shifting chamber! Beware of spike traps, push boulders, activate pressure plate switches to open energy gates, defeat sentinels, collect keys, smash unpushable stone using the hammer tool, and collect all crystals and gold coins.",
  grid: [
    [
      1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
      1, 1, 1, 1, 1,
    ],
    [
      1, 2, 0, 0, 0, 0, 0, 0, 8, 0, 10, 10, 1, 15, 0, 0, 0, 0, 13, 0, 14, 14, 1,
      0, 0, 4, 0, 16, 0, 1,
    ],
    [
      1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 0, 1, 1, 0, 0, 1, 0, 1,
      1, 1, 1, 0, 1,
    ],
    [
      1, 7, 0, 0, 0, 1, 0, 1, 10, 10, 0, 0, 10, 10, 1, 10, 0, 0, 0, 1, 0, 0, 1,
      0, 1, 11, 0, 1, 0, 1,
    ],
    [
      1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1,
      0, 0, 1, 0, 1,
    ],
    [
      1, 10, 1, 0, 1, 0, 0, 0, 0, 0, 0, 12, 1, 0, 1, 0, 9, 1, 0, 1, 1, 0, 0, 0,
      1, 0, 0, 1, 0, 1,
    ],
    [
      1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 1, 1, 8, 1,
      1, 0, 1, 0, 1,
    ],
    [
      1, 0, 1, 0, 1, 0, 1, 11, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 0, 0, 0, 1, 0,
      1, 14, 0, 1, 0, 1,
    ],
    [
      1, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 1, 1, 1, 0, 1, 0, 1,
      1, 4, 1, 0, 1,
    ],
    [
      1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0,
      0, 0, 0, 0, 1,
    ],
    [
      1, 1, 1, 5, 1, 1, 1, 1, 9, 1, 11, 14, 14, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1,
      0, 0, 0, 3, 1, 1,
    ],
    [
      1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
      1, 1, 1, 1, 1,
    ],
  ],
  primaryObjectives: [
    { type: "collect_keys", target: 1, description: "Collect the temple key" },
    {
      type: "activate_switches",
      target: 1,
      description: "Activate the chamber switch",
    },
    {
      type: "defeat_enemies",
      target: 1,
      description: "Defeat the sentinel robot",
    },
    {
      type: "collect_crystals",
      target: 2,
      description: "Harvest crystal fragments",
    },
  ],
  secondaryObjectives: [
    { type: "collect_coins", target: 1, description: "Collect gold coins" },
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
  },
};

export const level003: Level = {
  id: 3,
  category: "adventure",
  name: "The Forgotten Mines",
  description:
    "DANGER! Sentinel guards heavily patrol this long corridor of ruins. Use sensors to dynamically check for and defeat the sentinels ahead of you, disarm spikes, collect crystals, and open the treasure chest to escape.",
  grid: [
    [
      1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
      1, 1, 1, 1, 1,
    ],
    [
      1, 2, 0, 0, 0, 0, 1, 7, 0, 1, 10, 10, 10, 1, 0, 0, 0, 0, 8, 1, 15, 0, 0,
      0, 0, 1, 11, 14, 14, 1,
    ],
    [
      1, 1, 1, 1, 1, 0, 1, 0, 0, 1, 0, 9, 0, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1,
      1, 0, 1, 1, 1,
    ],
    [
      1, 10, 10, 10, 1, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 1, 11, 0, 1, 10, 10, 10,
      1, 0, 1, 16, 0, 1, 10, 1,
    ],
    [
      1, 5, 5, 0, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 0, 0, 1, 0, 1,
      1, 0, 1, 0, 1,
    ],
    [
      1, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 12, 1, 0, 0, 0, 0, 13, 0, 4, 0, 1, 0,
      0, 0, 0, 1, 3, 1,
    ],
    [
      1, 14, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1,
      1, 1, 1, 1, 0, 1,
    ],
    [
      1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 10, 10, 1, 0, 1, 0, 0, 0, 0, 0,
      0, 0, 0, 1, 0, 1,
    ],
    [
      1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 0, 1, 0, 1, 0, 9, 0, 1, 1, 1,
      1, 0, 1, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 10, 10, 10, 1,
      14, 14, 1, 0, 0, 0, 1,
    ],
    [
      1, 11, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
      1, 1, 1, 1, 1, 1,
    ],
    [
      1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
      1, 1, 1, 1, 1,
    ],
  ],
  primaryObjectives: [
    {
      type: "collect_keys",
      target: 1,
      description: "Collect the fortress keys",
    },
    {
      type: "defeat_enemies",
      target: 1,
      description: "Defeat the fortress guard sentinel",
    },
    {
      type: "collect_crystals",
      target: 2,
      description: "Collect both crystal fragments",
    },
  ],
  secondaryObjectives: [
    { type: "collect_coins", target: 1, description: "Collect all gold coins" },
    { type: "open_chests", target: 1, description: "Loot the secret chest" },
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
  },
};

export const level004: Level = {
  id: 4,
  category: "adventure",
  name: "The Gatekeeper's Vault",
  description:
    "A double-locked layout! Two switches are hidden inside separate corridors. Both must be activated to open both energy gates. Sneak past the sentinel guard, survive the spike plates, break down stone barriers with the hammer, collect keys, loot chests, and collect all crystals to complete the mission.",
  grid: [
    [
      1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
      1, 1, 1, 1, 1,
    ],
    [
      1, 2, 0, 0, 0, 1, 12, 0, 0, 1, 7, 0, 1, 16, 0, 0, 1, 10, 10, 10, 1, 11, 0,
      0, 1, 14, 0, 14, 14, 1,
    ],
    [
      1, 1, 1, 4, 0, 1, 0, 9, 0, 1, 1, 0, 1, 0, 0, 0, 1, 0, 9, 0, 1, 1, 8, 1, 1,
      1, 0, 1, 1, 1,
    ],
    [
      1, 10, 0, 0, 0, 8, 0, 0, 0, 0, 0, 0, 13, 0, 4, 0, 13, 0, 0, 0, 15, 0, 0,
      0, 4, 0, 0, 0, 0, 1,
    ],
    [
      1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0,
      1, 1, 1, 0, 1,
    ],
    [
      1, 11, 0, 5, 0, 4, 0, 0, 12, 1, 14, 0, 1, 1, 1, 1, 1, 10, 10, 10, 1, 0, 0,
      0, 0, 1, 3, 1, 0, 1,
    ],
    [
      1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 0, 1, 12, 0, 0, 1, 0, 1, 0, 1, 0, 9, 0,
      0, 1, 0, 1, 0, 1,
    ],
    [
      1, 10, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0,
      0, 1, 0, 1, 0, 1,
    ],
    [
      1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1,
      1, 0, 1, 0, 1,
    ],
    [
      1, 0, 0, 10, 10, 10, 14, 14, 1, 10, 10, 10, 1, 1, 1, 1, 1, 0, 0, 0, 0, 4,
      0, 0, 0, 0, 0, 0, 0, 1,
    ],
    [
      1, 11, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1,
      1, 1, 1, 1, 1, 1,
    ],
    [
      1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
      1, 1, 1, 1, 1,
    ],
  ],
  primaryObjectives: [
    {
      type: "collect_keys",
      target: 1,
      description: "Retrieve the vault door key",
    },
    {
      type: "activate_switches",
      target: 2,
      description: "Activate both security switches",
    },
    {
      type: "collect_crystals",
      target: 1,
      description: "Harvest crystal fragments",
    },
  ],
  secondaryObjectives: [
    { type: "collect_coins", target: 1, description: "Collect gold coins" },
    {
      type: "open_chests",
      target: 1,
      description: "Unlock the vault treasure chest",
    },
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
  },
};

export const level005: Level = {
  id: 5,
  category: "adventure",
  name: "The Grand Escape",
  description:
    "The ultimate campaign challenge! A massive horizontally scrolling labyrinth with every obstacle, trap, key, door, sentinel, and coin. Write a comprehensive code block to solve this puzzle, recover all elements, and guide the hero safely into the portal.",
  grid: [
    [
      1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
      1, 1, 1, 1, 1,
    ],
    [
      1, 2, 0, 0, 0, 1, 10, 10, 1, 7, 0, 0, 1, 15, 0, 0, 1, 10, 10, 10, 1, 11,
      0, 0, 1, 14, 0, 14, 14, 1,
    ],
    [
      1, 1, 1, 4, 0, 1, 0, 1, 1, 1, 1, 0, 1, 0, 9, 0, 1, 0, 9, 0, 1, 1, 8, 1, 1,
      1, 0, 1, 1, 1,
    ],
    [
      1, 10, 0, 0, 0, 8, 0, 0, 0, 0, 0, 0, 13, 0, 0, 0, 13, 0, 0, 0, 15, 0, 0,
      0, 4, 0, 0, 0, 0, 1,
    ],
    [
      1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0,
      1, 1, 1, 0, 1,
    ],
    [
      1, 11, 0, 5, 0, 4, 0, 0, 12, 1, 14, 0, 1, 1, 1, 1, 1, 10, 10, 10, 1, 0, 0,
      0, 0, 1, 16, 1, 0, 1,
    ],
    [
      1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 0, 1, 12, 0, 0, 1, 0, 1, 0, 1, 0, 9, 0,
      0, 1, 0, 1, 0, 1,
    ],
    [
      1, 10, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0,
      0, 1, 0, 1, 0, 1,
    ],
    [
      1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1,
      1, 8, 1, 0, 1,
    ],
    [
      1, 0, 0, 10, 10, 10, 14, 14, 1, 10, 10, 10, 1, 1, 1, 1, 1, 0, 0, 0, 0, 4,
      0, 0, 0, 0, 0, 0, 0, 1,
    ],
    [
      1, 11, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1,
      1, 1, 1, 1, 3, 1,
    ],
    [
      1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
      1, 1, 1, 1, 1,
    ],
  ],
  primaryObjectives: [
    { type: "collect_keys", target: 1, description: "Collect all golden keys" },
    {
      type: "activate_switches",
      target: 1,
      description: "Activate the pressure switch",
    },
    {
      type: "collect_crystals",
      target: 1,
      description: "Harvest crystal fragments",
    },
  ],
  secondaryObjectives: [
    { type: "collect_coins", target: 1, description: "Gather gold coins" },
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
  },
};

export const ALL_LEVELS: Level[] = [
  level001,
  level002,
  level003,
  level004,
  level005,
];

export function getLevelById(id: number): Level | undefined {
  return ALL_LEVELS.find((lvl) => lvl.id === id);
}
