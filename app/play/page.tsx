"use client";

import React, { useState, useEffect, useRef } from "react";
import GameCanvas from "@/components/GameCanvas";
import CodeEditor from "@/components/CodeEditor";
import Controls from "@/components/Controls";
import WinModal from "@/components/WinModal";
import { Position } from "@/lib/types";
import executeCode from "@/lib/codeExecutor";
import { useToast } from "@/components/Toast";
import { useAuth } from "@/components/AuthContext";
import Navbar from "@/components/Navbar";
import LevelSelector from "@/components/LevelSelector";
import { ALL_LEVELS, getLevelById } from "@/config/levels";
import { useRouter } from "next/navigation";
import { useGameStore } from "@/store/useGameStore";

const MOVEMENT_DELAY = 400;

export default function PlayPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { showToast } = useToast();

  // Progress States connected to Zustand Store
  const progress = useGameStore((state) => state.progress);
  const progressLoading = useGameStore((state) => state.progressLoading);
  const fetchProgress = useGameStore((state) => state.fetchProgress);
  const completeLevel = useGameStore((state) => state.completeLevel);

  // Active Game State
  const [selectedLevelId, setSelectedLevelId] = useState<number | null>(null);
  const [position, setPosition] = useState<Position>({ x: 0, y: 0 });
  const [liveGrid, setLiveGrid] = useState<number[][]>([]);
  const [code, setCode] = useState<string>("");
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isWin, setIsWin] = useState<boolean>(false);
  const [keysCollected, setKeysCollected] = useState<number>(0);

  const isRunningRef = useRef(isRunning);
  useEffect(() => {
    isRunningRef.current = isRunning;
  }, [isRunning]);

  // Auth Protection Redirect
  useEffect(() => {
    if (!loading && !user) {
      router.replace("/?auth=login");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      fetchProgress();
    }
  }, [user, fetchProgress]);

  // Resolve active level details
  const activeLevel = selectedLevelId ? getLevelById(selectedLevelId) : null;

  // Helper to dynamically find the starting tile (2) inside any level grid
  const findLevelStart = (grid: number[][]): Position => {
    for (let y = 0; y < grid.length; y++) {
      for (let x = 0; x < grid[y].length; x++) {
        if (grid[y][x] === 2) return { x, y };
      }
    }
    return { x: 0, y: 0 };
  };

  const handleSelectLevel = (levelId: number) => {
    if (!progress.unlockedLevels.includes(levelId)) {
      showToast(
        "Access Denied! Complete preceding quests to unlock this quest.",
      );
      return;
    }

    const lvl = getLevelById(levelId);
    if (!lvl) return;

    setSelectedLevelId(levelId);
    const start = findLevelStart(lvl.grid);
    setPosition(start);
    setLiveGrid(lvl.grid.map((row) => [...row]));
    setCode("");
    setIsWin(false);
    setIsRunning(false);
    setKeysCollected(0);
  };

  const handleRun = async () => {
    if (isRunning || !activeLevel) return;
    setIsRunning(true);
    setIsWin(false);
    setKeysCollected(0);

    const startPos = findLevelStart(activeLevel.grid);
    setPosition(startPos);

    // Reset grid locally for execution simulation animation - Declared as let to allow reassignment
    let currentGrid = activeLevel.grid.map((row) => [...row]);
    setLiveGrid(currentGrid);
    await new Promise((resolve) => setTimeout(resolve, MOVEMENT_DELAY / 2));

    let currentPos = { ...startPos };

    // Execute code through virtual simulator first to validate mechanics
    const { actions, error } = executeCode(
      code,
      startPos,
      activeLevel.grid,
      activeLevel.rules,
    );

    if (error) {
      showToast(error);
      setIsRunning(false);
      return;
    }

    for (const cmd of actions) {
      if (!isRunningRef.current) break;

      if (cmd === "collectKey") {
        setKeysCollected((prev) => prev + 1);
        // Clear any adjacent key (7) or player's current tile key
        currentGrid = currentGrid.map((row, y) => {
          return row.map((tileVal, x) => {
            const isSelfOrAdjacent = Math.abs(x - currentPos.x) + Math.abs(y - currentPos.y) <= 1;
            return (isSelfOrAdjacent && tileVal === 7) ? 0 : tileVal;
          });
        });
      } else if (cmd === "unlockDoor" || cmd === "openDoor") {
        setKeysCollected((prev) => Math.max(0, prev - 1));
        // Clear adjacent locked doors (8)
        currentGrid = currentGrid.map((row, y) => {
          return row.map((tileVal, x) => {
            const isAdjacent = Math.abs(x - currentPos.x) + Math.abs(y - currentPos.y) === 1;
            return (isAdjacent && tileVal === 8) ? 0 : tileVal;
          });
        });
      } else if (cmd === "fightSentinel" || cmd === "attack") {
        // Clear adjacent sentinel enemies (9)
        currentGrid = currentGrid.map((row, y) => {
          return row.map((tileVal, x) => {
            const isAdjacent = Math.abs(x - currentPos.x) + Math.abs(y - currentPos.y) === 1;
            return (isAdjacent && tileVal === 9) ? 0 : tileVal;
          });
        });
      } else if (cmd === "pushRock") {
        // Find which adjacent tile has a rock (4) and push it one step further in that direction!
        const dirs = [
          { dx: 1, dy: 0 },
          { dx: -1, dy: 0 },
          { dx: 0, dy: 1 },
          { dx: 0, dy: -1 },
        ];
        for (const d of dirs) {
          const rx = currentPos.x + d.dx;
          const ry = currentPos.y + d.dy;
          if (currentGrid[ry]?.[rx] === 4) {
            const bx = rx + d.dx;
            const by = ry + d.dy;
            const behindTile = currentGrid[by]?.[bx];
            if (behindTile === 0 || behindTile === 2 || behindTile === 5 || behindTile === 3) {
              // Perform pure functional map update for rock push
              currentGrid = currentGrid.map((row, y) => {
                return row.map((tileVal, x) => {
                  if (y === by && x === bx) return 4;
                  if (y === ry && x === rx) return 0;
                  return tileVal;
                });
              });
              break;
            }
          }
        }
      } else if (cmd === "moveRight" || cmd === "moveLeft" || cmd === "moveUp" || cmd === "moveDown") {
        const newPos = { ...currentPos };
        let dx = 0,
          dy = 0;
        if (cmd === "moveRight") {
          newPos.x += 1;
          dx = 1;
        } else if (cmd === "moveLeft") {
          newPos.x -= 1;
          dx = -1;
        } else if (cmd === "moveUp") {
          newPos.y -= 1;
          dy = -1;
        } else if (cmd === "moveDown") {
          newPos.y += 1;
          dy = 1;
        }

        currentPos = newPos;
        setPosition(currentPos);
      }

      setLiveGrid(currentGrid.map((row) => [...row]));

      // Check win tile (3)
      if (currentGrid[currentPos.y]?.[currentPos.x] === 3) {
        await new Promise((resolve) => setTimeout(resolve, MOVEMENT_DELAY));
        setIsWin(true);
        setIsRunning(false);
        await handleLevelComplete(activeLevel.id);
        return;
      }

      await new Promise((resolve) => setTimeout(resolve, MOVEMENT_DELAY));
    }

    setIsRunning(false);
  };

  const handleReset = () => {
    if (!activeLevel) return;
    setIsRunning(false);
    const start = findLevelStart(activeLevel.grid);
    setPosition(start);
    setLiveGrid(activeLevel.grid.map((row) => [...row]));
    setIsWin(false);
    setKeysCollected(0);
  };

  const handleLevelComplete = async (levelId: number) => {
    await completeLevel(levelId);
  };

  const handleNextLevel = () => {
    if (!activeLevel) return;
    const nextId = activeLevel.id + 1;
    if (nextId <= ALL_LEVELS.length) {
      handleSelectLevel(nextId);
    }
  };

  const handleBackToSelector = async () => {
    setIsRunning(false);
    setIsWin(false);
    setSelectedLevelId(null);
    await fetchProgress(); // Refetch progress when returning
  };

  // Prevent flash of page content before auth check redirects
  if (loading || !user) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center flex-col gap-4 font-sans">
        <svg
          className="animate-spin h-8 w-8 text-emerald-400"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
        <span className="text-sm font-semibold tracking-wider uppercase text-emerald-400/80 animate-pulse">
          Authenticating Identity...
        </span>
      </div>
    );
  }

  // Loading progress screen
  if (progressLoading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center flex-col gap-4 font-sans">
        <svg
          className="animate-spin h-8 w-8 text-cyan-400"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
        <span className="text-sm font-semibold tracking-wider uppercase text-cyan-400/80 animate-pulse">
          Loading Player Data...
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col font-sans selection:bg-emerald-500/30">
      <Navbar />

      {/* Render Level Selector when no active level is loaded */}
      {!selectedLevelId || !activeLevel ? (
        <main className="grow py-8">
          <LevelSelector
            unlockedLevels={progress.unlockedLevels}
            completedLevels={progress.completedLevels}
            categoryProgress={progress.categoryProgress}
            onSelectLevel={handleSelectLevel}
          />
        </main>
      ) : (
        /* Render Level Game Board when a level is active */
        <div className="flex flex-col grow">
          {/* Level Header Control Bar */}
          <div className="bg-slate-900/40 border-b border-slate-900 py-3 px-6 md:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <button
                onClick={handleBackToSelector}
                className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-slate-200 bg-slate-950/80 border border-slate-850 px-3.5 py-2 rounded-xl transition-all"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2.5}
                  stroke="currentColor"
                  className="w-3.5 h-3.5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18"
                  />
                </svg>
                Quest Directory
              </button>
              <div className="h-6 w-px bg-slate-800 hidden sm:block" />
              <div>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider ${
                    activeLevel.category === "easy"
                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                      : activeLevel.category === "medium"
                        ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                  }`}
                >
                  {activeLevel.category}
                </span>
                <span className="text-sm font-extrabold text-slate-100 ml-2">
                  Quest {String(activeLevel.id).padStart(3, "0")}
                </span>
              </div>
              {activeLevel.rules.collectibleKeys && (
                <>
                  <div className="h-6 w-px bg-slate-800 hidden sm:block" />
                  <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs font-bold text-amber-400 shadow-sm animate-pulse">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="w-4 h-4 text-amber-400 shrink-0"
                    >
                      <path fillRule="evenodd" d="M15.75 1.5a6.75 6.75 0 00-6.651 7.906L2.342 16.162a.75.75 0 00-.22.53v3.808c0 .414.336.75.75.75h3.75a.75.75 0 00.75-.75v-1.5h1.5a.75.75 0 00.75-.75v-1.5h1.5a.75.75 0 00.53-.22l2.358-2.358A6.75 6.75 0 1015.75 1.5zm0 3a1.5 1.5 0 100 3 1.5 1.5 0 000-3z" clipRule="evenodd" />
                    </svg>
                    <span>Keys: {keysCollected}</span>
                  </div>
                </>
              )}
            </div>

            {/* Rules active badge bar */}
            <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-500 font-bold uppercase tracking-wider">
              <span>Mechanics:</span>
              <span
                className={`px-2 py-0.5 rounded-full border ${activeLevel.rules.pushableRocks ? "border-slate-700 text-slate-300" : "border-slate-900 opacity-40 text-slate-600"}`}
              >
                Rocks
              </span>
              <span
                className={`px-2 py-0.5 rounded-full border ${activeLevel.rules.collectibleKeys ? "border-slate-700 text-slate-300" : "border-slate-900 opacity-40 text-slate-600"}`}
              >
                Keys
              </span>
              <span
                className={`px-2 py-0.5 rounded-full border ${activeLevel.rules.lockedDoors ? "border-slate-700 text-slate-300" : "border-slate-900 opacity-40 text-slate-600"}`}
              >
                Doors
              </span>
              <span
                className={`px-2 py-0.5 rounded-full border ${activeLevel.rules.enemies ? "border-slate-700 text-slate-300" : "border-slate-900 opacity-40 text-slate-600"}`}
              >
                Sentinels
              </span>
              <span
                className={`px-2 py-0.5 rounded-full border ${activeLevel.rules.traps ? "border-slate-700 text-slate-300" : "border-slate-900 opacity-40 text-slate-600"}`}
              >
                Traps
              </span>
            </div>
          </div>

          {/* Gameplay grid container */}
          <main className="grow p-4 sm:p-8 flex flex-col lg:flex-row gap-8 max-w-7xl mx-auto w-full items-start">
            <div className="w-full lg:w-auto shrink-0 flex items-center justify-center">
              <GameCanvas position={position} grid={liveGrid} />
            </div>

            <div className="w-full grow flex flex-col gap-6 min-h-[500px] lg:h-[600px]">
              <div className="grow">
                <CodeEditor
                  code={code}
                  onChange={setCode}
                  disabled={isRunning}
                />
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
        </div>
      )}

      {/* Level win overlay modal */}
      {activeLevel && (
        <WinModal
          isOpen={isWin}
          onPlayAgain={handleReset}
          onNextLevel={handleNextLevel}
          onBackToSelector={handleBackToSelector}
          hasNextLevel={activeLevel.id < ALL_LEVELS.length}
        />
      )}
    </div>
  );
}
