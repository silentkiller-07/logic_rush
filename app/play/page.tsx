"use client";

import React, { useState, useEffect, useRef } from "react";
import GameCanvas from "@/components/GameCanvas";
import CodeEditor from "@/components/CodeEditor";
import Controls from "@/components/Controls";
import WinModal from "@/components/WinModal";
import { Position } from "@/lib/types";
import { INITIAL_MAP, GRID_SIZE } from "@/lib/map";
import executeCode from "@/lib/codeExecutor";
import { useToast } from "@/components/Toast";

const findStart = (): Position => {
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      if (INITIAL_MAP[y][x] === 2) return { x, y };
    }
  }
  return { x: 0, y: 0 };
};

const START_POS = findStart();
const MOVEMENT_DELAY = 400;

export default function PlayPage() {
  const [position, setPosition] = useState<Position>(START_POS);
  const [code, setCode] = useState<string>("");
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isWin, setIsWin] = useState<boolean>(false);
  const { showToast } = useToast();

  const isRunningRef = useRef(isRunning);
  useEffect(() => {
    isRunningRef.current = isRunning;
  }, [isRunning]);

  const handleRun = async () => {
    if (isRunning) return;
    setIsRunning(true);
    setIsWin(false);

    // Always start from initial position when run is clicked
    setPosition(START_POS);
    await new Promise((resolve) => setTimeout(resolve, MOVEMENT_DELAY / 2));

    let currentPos = { ...START_POS };

    const { actions, error } = executeCode(code, START_POS);

    for (const cmd of actions) {
      if (!isRunningRef.current) break;

      const newPos = { ...currentPos };
      if (cmd === "moveRight") newPos.x += 1;
      else if (cmd === "moveLeft") newPos.x -= 1;
      else if (cmd === "moveUp") newPos.y -= 1;
      else if (cmd === "moveDown") newPos.y += 1;

      // Check bounds
      if (
        newPos.x >= 0 &&
        newPos.x < GRID_SIZE &&
        newPos.y >= 0 &&
        newPos.y < GRID_SIZE
      ) {
        // Check walls
        const tile = INITIAL_MAP[newPos.y][newPos.x];
        if (tile !== 1) {
          currentPos = newPos;
          setPosition(currentPos);

          if (tile === 3) {
            await new Promise((resolve) => setTimeout(resolve, MOVEMENT_DELAY));
            setIsWin(true);
            setIsRunning(false);
            return;
          }
        }
      }

      await new Promise((resolve) => setTimeout(resolve, MOVEMENT_DELAY));
    }

    if (isRunningRef.current && error) {
      showToast(error);
    }

    setIsRunning(false);
  };


  const handleReset = () => {
    setIsRunning(false);
    setPosition(START_POS);
    setIsWin(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col font-sans selection:bg-emerald-500/30">
      <header className="py-6 px-8 border-b border-slate-800/60 bg-slate-900/50 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-linear-to-r from-emerald-400 to-cyan-400 tracking-tight">
            Code Quest
          </h1>
          <p className="text-slate-400 text-sm mt-1 font-medium">
            Learn Programming Through Play
          </p>
        </div>
      </header>

      <main className="grow p-4 sm:p-8 flex flex-col lg:flex-row gap-8 max-w-7xl mx-auto w-full items-start">
        <div className="w-full lg:w-auto shrink-0 flex items-center justify-center">
          <GameCanvas position={position} />
        </div>

        <div className="w-full grow flex flex-col gap-6 min-h-[500px] lg:h-[600px]">
          <div className="grow">
            <CodeEditor code={code} onChange={setCode} disabled={isRunning} />
          </div>
          <div className="shrink-0">
            <Controls
              onRun={handleRun}
              onReset={handleReset}
              isRunning={isRunning}
            />
          </div>
        </div>
      </main>

      <WinModal isOpen={isWin} onPlayAgain={handleReset} />
    </div>
  );
}
