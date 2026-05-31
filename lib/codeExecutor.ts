import { Command } from "./types";
import { INITIAL_MAP, GRID_SIZE } from "./map";
import { Position } from "./types";

export default function executeCode(
  code: string,
  startPos: Position,
): Command[] {
  const actions: Command[] = [];

  // virtual player position used while code executes
  const virtualPos = { ...startPos };

  const moveRight = () => {
    actions.push("moveRight");
    virtualPos.x += 1;
  };

  const moveLeft = () => {
    actions.push("moveLeft");
    virtualPos.x -= 1;
  };

  const moveUp = () => {
    actions.push("moveUp");
    virtualPos.y -= 1;
  };

  const moveDown = () => {
    actions.push("moveDown");
    virtualPos.y += 1;
  };

  const isWallAhead = () => {
    const nextX = virtualPos.x + 1;
    const nextY = virtualPos.y;

    if (nextX < 0 || nextX >= GRID_SIZE || nextY < 0 || nextY >= GRID_SIZE) {
      return true;
    }

    return INITIAL_MAP[nextY][nextX] === 1;
  };

  try {
    const fn = new Function(
      "moveRight",
      "moveLeft",
      "moveUp",
      "moveDown",
      "isWallAhead",
      code,
    );

    fn(moveRight, moveLeft, moveUp, moveDown, isWallAhead);
  } catch (error) {
    console.error(error);
  }

  return actions;
}
