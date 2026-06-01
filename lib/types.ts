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
  | "attack";
