import { Level } from "../index";

export const level001: Level = {
  id: 1,
  category: "easy",
  name: "The Green Glen",
  description: "Welcome to Code Quest! Navigate the winding forest path to reach the emerald portal. No obstacles here, just warm up your coding joints.",
  grid: [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 2, 0, 0, 0, 1, 1, 1, 0, 0, 0, 1],
    [1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1],
    [1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1],
    [1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1],
    [1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 0, 1],
    [1, 0, 0, 0, 1, 1, 1, 1, 0, 1, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1],
    [1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 3, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ],
  primaryObjectives: [
    { type: "collect_coins", target: 0, description: "Reach the portal exit." },
  ],
  secondaryObjectives: [
    { type: "collect_coins", target: 0, description: "Clear path without hitting any walls." },
  ],
  rules: {
    pushableRocks: false,
    collectibleKeys: false,
    lockedDoors: false,
    enemies: false,
    traps: false,
  },
};

export const level002: Level = {
  id: 2,
  category: "easy",
  name: "Gatekeeper's Pass",
  description: "A heavy iron door blocks the valley entrance! Sidetrack into the eastern cavern to retrieve the golden key, then stand adjacent to the door and use openDoor() to pass.",
  grid: [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 2, 0, 0, 1, 1, 1, 0, 0, 0, 7, 1],
    [1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1],
    [1, 1, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 8, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1],
    [1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1],
    [1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1],
    [1, 1, 0, 1, 1, 1, 1, 1, 0, 0, 0, 1],
    [1, 1, 3, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ],
  primaryObjectives: [
    { type: "collect_keys", target: 1, description: "Collect the Golden Key" },
    { type: "open_chests", target: 0, description: "Unlock and open the locked iron gate" },
  ],
  secondaryObjectives: [
    { type: "collect_coins", target: 0, description: "Complete the level in under 25 moves." },
  ],
  rules: {
    pushableRocks: false,
    collectibleKeys: true,
    lockedDoors: true,
    enemies: false,
    traps: false,
  },
};

export const level003: Level = {
  id: 3,
  category: "easy",
  name: "Lost Pouch Creek",
  description: "A clumsy traveler dropped their gold coins along the winding riverside paths. Gather all 5 coins using collectCoin() before stepping into the portal exit.",
  grid: [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 2, 0, 0, 0, 1, 1, 0, 0, 0, 10, 1],
    [1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1],
    [1, 0, 10, 0, 0, 0, 0, 0, 1, 1, 1, 1],
    [1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 10, 1],
    [1, 0, 1, 1, 0, 0, 0, 0, 1, 0, 1, 1],
    [1, 0, 0, 0, 0, 10, 1, 0, 0, 0, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1],
    [1, 1, 0, 0, 0, 0, 0, 10, 1, 0, 1, 1],
    [1, 1, 0, 1, 1, 1, 0, 0, 0, 0, 1, 1],
    [1, 1, 3, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ],
  primaryObjectives: [
    { type: "collect_coins", target: 5, description: "Collect all 5 lost Gold Coins" },
  ],
  secondaryObjectives: [
    { type: "collect_coins", target: 5, description: "Find the optimal route and finish under 40 moves." },
  ],
  rules: {
    pushableRocks: false,
    collectibleKeys: false,
    lockedDoors: false,
    enemies: false,
    traps: false,
    coins: true,
  },
};

export const level004: Level = {
  id: 4,
  category: "easy",
  name: "Sentinel Border",
  description: "DANGER! Cyber Sentinels patrol this ruins corridor. Write a conditional block 'if (isSentinelAhead()) { fightSentinel(); }' to dynamically check for and defeat the guard ahead of you.",
  grid: [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 2, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 1],
    [1, 0, 1, 1, 1, 9, 0, 0, 1, 1, 0, 1],
    [1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1],
    [1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 3, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ],
  primaryObjectives: [
    { type: "defeat_enemies", target: 1, description: "Defeat the Sentinel Guard" },
  ],
  secondaryObjectives: [
    { type: "collect_coins", target: 0, description: "Defeat the guard and exit with full health (100 HP)." },
  ],
  rules: {
    pushableRocks: false,
    collectibleKeys: false,
    lockedDoors: false,
    enemies: true,
    traps: false,
    validation: {
      requireConditional: true,
      requireSensor: true,
    },
  },
};

export const level005: Level = {
  id: 5,
  category: "easy",
  name: "Trapwood Forest",
  description: "These deep woods are filled with spike traps. Write conditional code checking 'if (isTrapAhead())' to dynamically adapt your route or drink potions to heal yourself.",
  grid: [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 2, 0, 5, 0, 1, 1, 1, 0, 0, 0, 1],
    [1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 5, 0, 0, 1, 1, 1],
    [1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 17, 1, 0, 0, 0, 0, 0, 0, 1, 1, 1],
    [1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1],
    [1, 0, 0, 0, 1, 1, 1, 1, 0, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1],
    [1, 0, 0, 0, 5, 0, 0, 0, 0, 1, 1, 1],
    [1, 17, 1, 1, 1, 1, 1, 1, 1, 1, 3, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ],
  primaryObjectives: [
    { type: "collect_coins", target: 0, description: "Reach the portal exit." },
  ],
  secondaryObjectives: [
    { type: "collect_coins", target: 0, description: "Finish the level with more than 60 HP." },
  ],
  rules: {
    pushableRocks: false,
    collectibleKeys: false,
    lockedDoors: false,
    enemies: false,
    traps: true,
    food: true,
    validation: {
      requireConditional: true,
      requireSensor: true,
    },
  },
};
