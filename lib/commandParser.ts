import { Command } from "./types";

export const parseCommands = (code: string): Command[] => {
  const lines = code
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  const commands: Command[] = [];

  for (const line of lines) {
    if (line === "moveRight();") commands.push("moveRight");
    else if (line === "moveLeft();") commands.push("moveLeft");
    else if (line === "moveUp();") commands.push("moveUp");
    else if (line === "moveDown();") commands.push("moveDown");
    // Invalid commands are ignored
  }

  return commands;
};
