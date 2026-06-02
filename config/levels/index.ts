import { level001, level002, level003, level004, level005 } from "./easy/levels";
import { level006, level007, level008, level009, level010 } from "./medium/levels";
import { level011, level012, level013, level014, level015 } from "./advanced/levels";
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

export const ALL_LEVELS: Level[] = [
  level001,
  level002,
  level003,
  level004,
  level005,
  level006,
  level007,
  level008,
  level009,
  level010,
  level011,
  level012,
  level013,
  level014,
  level015,
];

export function getLevelById(id: number): Level | undefined {
  return ALL_LEVELS.find((lvl) => lvl.id === id);
}
