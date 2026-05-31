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

const MOVEMENT_DELAY = 400;

export default function PlayPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { showToast } = useToast();

  // Progress States
  const [progress, setProgress] = useState<{
    currentLevel: number;
    unlockedLevels: number[];
    completedLevels: number[];
    categoryProgress: { easy: number; medium: number; advanced: number };
  }>({
    currentLevel: 1,
    unlockedLevels: [1],
    completedLevels: [],
    categoryProgress: { easy: 0, medium: 0, advanced: 0 },
  });
  const [progressLoading, setProgressLoading] = useState<boolean>(true);

  // Active Game State
  const [selectedLevelId, setSelectedLevelId] = useState<number | null>(null);
  const [position, setPosition] = useState<Position>({ x: 0, y: 0 });
  const [liveGrid, setLiveGrid] = useState<number[][]>([]);
  const [code, setCode] = useState<string>("");
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isWin, setIsWin] = useState<boolean>(false);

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

  // Fetch Progress on startup
  const fetchProgress = async () => {
    try {
      const res = await fetch("/api/progress");
      if (res.ok) {
        const data = await res.json();
        if (data.progress) {
          setProgress(data.progress);
        }
      }
    } catch (err) {
      console.error("Error loading progress:", err);
    } finally {
      setProgressLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchProgress();
    }
  }, [user]);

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
  };

  const handleRun = async () => {
    if (isRunning || !activeLevel) return;
    setIsRunning(true);
    setIsWin(false);

    const startPos = findLevelStart(activeLevel.grid);
    setPosition(startPos);

    // Reset grid locally for execution simulation animation
    const currentGrid = activeLevel.grid.map((row) => [...row]);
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

      // Interact with active tiles in live grid
      const tile = currentGrid[newPos.y]?.[newPos.x];

      if (tile === 4) {
        // Push Rock
        const rockNextX = newPos.x + dx;
        const rockNextY = newPos.y + dy;
        currentGrid[rockNextY][rockNextX] = 4;
        currentGrid[newPos.y][newPos.x] = 0;
      } else if (tile === 7) {
        // Collect Key
        currentGrid[newPos.y][newPos.x] = 0;
      } else if (tile === 8) {
        // Unlock Door
        currentGrid[newPos.y][newPos.x] = 0;
      }

      currentPos = newPos;
      setPosition(currentPos);
      setLiveGrid(currentGrid.map((row) => [...row]));

      // Check win tile (3)
      if (tile === 3) {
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
  };

  const handleLevelComplete = async (levelId: number) => {
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completedLevelId: levelId }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.progress) {
          setProgress(data.progress);
        }
      }
    } catch (err) {
      console.error("Error updating player progress:", err);
    }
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
