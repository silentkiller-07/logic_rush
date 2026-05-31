import { level001, level002, level003, level004, level005 } from "./easy/levels";
import { level006, level007, level008, level009, level010 } from "./medium/levels";
import { level011, level012, level013, level014, level015 } from "./advanced/levels";

export interface Level {
  id: number;
  category: string;
  grid: number[][];
  rules: {
    pushableRocks: boolean;
    collectibleKeys: boolean;
    lockedDoors: boolean;
    enemies: boolean;
    traps: boolean;
  };
}

export const ALL_LEVELS: Level[] = [
  { ...level001, rules: { pushableRocks: false, collectibleKeys: false, lockedDoors: false, enemies: false, traps: false } },
  { ...level002, rules: { pushableRocks: false, collectibleKeys: false, lockedDoors: false, enemies: false, traps: false } },
  { ...level003, rules: { pushableRocks: false, collectibleKeys: false, lockedDoors: false, enemies: false, traps: false } },
  { ...level004, rules: { pushableRocks: false, collectibleKeys: false, lockedDoors: false, enemies: false, traps: false } },
  { ...level005, rules: { pushableRocks: false, collectibleKeys: false, lockedDoors: false, enemies: false, traps: false } },
  
  { ...level006, rules: { pushableRocks: true, collectibleKeys: false, lockedDoors: false, enemies: false, traps: false } },
  { ...level007, rules: { pushableRocks: true, collectibleKeys: false, lockedDoors: false, enemies: false, traps: false } },
  { ...level008, rules: { pushableRocks: true, collectibleKeys: true, lockedDoors: false, enemies: false, traps: false } },
  { ...level009, rules: { pushableRocks: true, collectibleKeys: true, lockedDoors: true, enemies: false, traps: false } },
  { ...level010, rules: { pushableRocks: true, collectibleKeys: true, lockedDoors: true, enemies: false, traps: false } },
  
  { ...level011, rules: { pushableRocks: true, collectibleKeys: false, lockedDoors: false, enemies: true, traps: false } },
  { ...level012, rules: { pushableRocks: true, collectibleKeys: true, lockedDoors: true, enemies: true, traps: false } },
  { ...level013, rules: { pushableRocks: true, collectibleKeys: true, lockedDoors: true, enemies: false, traps: true } },
  { ...level014, rules: { pushableRocks: true, collectibleKeys: true, lockedDoors: true, enemies: true, traps: true } },
  { ...level015, rules: { pushableRocks: true, collectibleKeys: true, lockedDoors: true, enemies: true, traps: true } },
];

export function getLevelById(id: number): Level | undefined {
  return ALL_LEVELS.find((lvl) => lvl.id === id);
}
