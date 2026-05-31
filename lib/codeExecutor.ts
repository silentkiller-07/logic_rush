import { Command } from "./types";
import { INITIAL_MAP, GRID_SIZE } from "./map";
import { Position } from "./types";
import { getErrorMessage } from "@/utils/ErrorHandler";

export interface ExecutionResult {
  actions: Command[];
  error: string | null;
}

export default function executeCode(
  code: string,
  startPos: Position,
): ExecutionResult {
  const actions: Command[] = [];

  // virtual player position used while code executes
  const virtualPos = { ...startPos };

  const moveRight = () => {
    const nextX = virtualPos.x + 1;
    const nextY = virtualPos.y;

    if (
      nextX < 0 ||
      nextX >= GRID_SIZE ||
      nextY < 0 ||
      nextY >= GRID_SIZE ||
      INITIAL_MAP[nextY][nextX] === 1
    ) {
      throw new Error("wrong move");
    }

    actions.push("moveRight");
    virtualPos.x += 1;
  };

  const moveLeft = () => {
    const nextX = virtualPos.x - 1;
    const nextY = virtualPos.y;

    if (
      nextX < 0 ||
      nextX >= GRID_SIZE ||
      nextY < 0 ||
      nextY >= GRID_SIZE ||
      INITIAL_MAP[nextY][nextX] === 1
    ) {
      throw new Error("wrong move");
    }

    actions.push("moveLeft");
    virtualPos.x -= 1;
  };

  const moveUp = () => {
    const nextX = virtualPos.x;
    const nextY = virtualPos.y - 1;

    if (
      nextX < 0 ||
      nextX >= GRID_SIZE ||
      nextY < 0 ||
      nextY >= GRID_SIZE ||
      INITIAL_MAP[nextY][nextX] === 1
    ) {
      throw new Error("wrong move");
    }

    actions.push("moveUp");
    virtualPos.y -= 1;
  };

  const moveDown = () => {
    const nextX = virtualPos.x;
    const nextY = virtualPos.y + 1;

    if (
      nextX < 0 ||
      nextX >= GRID_SIZE ||
      nextY < 0 ||
      nextY >= GRID_SIZE ||
      INITIAL_MAP[nextY][nextX] === 1
    ) {
      throw new Error("wrong move");
    }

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

  let executionError: string | null = null;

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
    executionError = getErrorMessage(error);
  }

  return {
    actions,
    error: executionError,
  };
}
