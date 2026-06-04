export type Position = { x: number; y: number };
export type Command = 
  | "moveRight" 
  | "moveLeft" 
  | "moveUp" 
  | "moveDown" 
  | "collectKey" 
  | "openDoor" 
  | "unlockDoor" 
  | "pushRock" 
  | "fightSentinel" 
  | "attack"
  | "collectCoin"
  | "collectCrystal"
  | "activateSwitch"
  | "openChest"
  | "collectHammer"
  | "breakRock"
  | "move"
  | "collect"
  | "open"
  | "use"
  | "fight"
  | "push"
  | "smash";

export interface Objective {
  type: "collect_keys" | "collect_coins" | "collect_crystals" | "defeat_enemies" | "push_rocks" | "activate_switches" | "open_chests";
  target: number;
  description: string;
}

export interface ValidationRules {
  requireLoop?: boolean;
  requireConditional?: boolean;
  requireFunction?: boolean;
  requireSensor?: boolean;
  minLines?: number;
}

export interface ExecutionFrame {
  position: Position;
  grid: number[][];
  hp: number;
  coins: number;
  crystals: number;
  keys: number;
  chestsOpened: number;
  switchesActivated: number;
  hammers?: number;
}
