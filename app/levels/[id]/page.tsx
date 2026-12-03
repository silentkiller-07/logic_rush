"use client";

import React, { useState, useEffect, useRef, use } from "react";
import GameCanvas from "@/components/GameCanvas";
import CodeEditor from "@/components/CodeEditor";
import WinModal from "@/components/WinModal";
import { Position } from "@/lib/types";
import executeCode from "@/lib/codeExecutor";
import { useToast } from "@/components/Toast";
import { useAuth } from "@/components/AuthContext";
import { ALL_LEVELS, getLevelById, Level } from "@/config/levels";
import { useRouter } from "next/navigation";
import { useGameStore } from "@/store/useGameStore";
import { sound } from "@/lib/sound";

const MOVEMENT_DELAY = 400;

const DEFAULT_CODE_TEMPLATES: Record<number, string> = {
  1: `function solveQuest() {\n  // Quest 01: Winding Caves of Odyssey\n  // Move along the main corridor, go up/down to collect keys and toggle switches, then exit!\n  \n}\n\nsolveQuest();\n`,
  2: `function solveQuest() {\n  // Quest 02: The Chamber of Echoes\n  // Navigate the winding paths, collect the keys, activate switches, and defeat sentinel guards!\n  \n}\n\nsolveQuest();\n`,
  3: `function solveQuest() {\n  // Quest 03: The Sentinel Fortress\n  // Sneak past or defeat sentinel cores, collect keys, and open chest chambers!\n  \n}\n\nsolveQuest();\n`,
  4: `function solveQuest() {\n  // Quest 04: The Gatekeeper's Vault\n  // Activate both switches to open the energy gates, collect the hammer, and smash through rocks!\n  \n}\n\nsolveQuest();\n`,
  5: `function solveQuest() {\n  // Quest 05: The Grand Escape\n  // The ultimate test! Combine loops, conditionals, sensors, and actions to clear the temple.\n  \n}\n\nsolveQuest();\n`,
};

const COMMAND_GROUPS = [
  {
    category: "Movement",
    color: "text-cyan-400 border-cyan-500/20 bg-cyan-500/5",
    commands: [
      { name: "moveRight()", desc: "Moves the hero 1 step right." },
      { name: "moveLeft()", desc: "Moves the hero 1 step left." },
      { name: "moveUp()", desc: "Moves the hero 1 step up." },
      { name: "moveDown()", desc: "Moves the hero 1 step down." }
    ]
  },
  {
    category: "Interactions",
    color: "text-amber-400 border-amber-500/20 bg-amber-500/5",
    commands: [
      { name: "collectKey()", desc: "Collects adjacent key." },
      { name: "openDoor()", desc: "Unlocks adjacent door using key." },
      { name: "pushRock()", desc: "Pushes adjacent rock forward." },
      { name: "collectHammer()", desc: "Collects adjacent hammer tool." },
      { name: "breakRock()", desc: "Smashes adjacent rock using hammer." },
      { name: "fightSentinel()", desc: "Attacks and defeats adjacent enemy." },
      { name: "collectCoin()", desc: "Collects adjacent gold coin." },
      { name: "openChest()", desc: "Opens adjacent treasure chest (+10 Gold)." },
      { name: "activateSwitch()", desc: "Toggles adjacent or current switch." },
      { name: "collectCrystal()", desc: "Harvests adjacent crystal fragment." }
    ]
  },
  {
    category: "Sensors",
    color: "text-rose-400 border-rose-500/20 bg-rose-500/5",
    commands: [
      { name: "isWallAhead()", desc: "Checks if a wall block is ahead." },
      { name: "isTrapAhead()", desc: "Checks if an active trap is ahead." },
      { name: "isSentinelAhead()", desc: "Checks if an enemy sentinel is ahead." },
      { name: "isKeyAhead()", desc: "Checks if a key is ahead." },
      { name: "isDoorAhead()", desc: "Checks if a locked door is ahead." },
      { name: "isRockAhead()", desc: "Checks if a rock is ahead." },
      { name: "isChestAhead()", desc: "Checks if a chest is ahead." },
      { name: "isSwitchAhead()", desc: "Checks if a switch plate is ahead." },
      { name: "isCrystalAhead()", desc: "Checks if a crystal is ahead." },
      { name: "isHammerAhead()", desc: "Checks if a hammer is ahead." }
    ]
  },
  {
    category: "Status",
    color: "text-indigo-400 border-indigo-500/20 bg-indigo-500/5",
    commands: [
      { name: "getHP()", desc: "Returns health points integer (0-100)." },
      { name: "getCoins()", desc: "Returns collected gold count." },
      { name: "getKeys()", desc: "Returns keys count in inventory." },
      { name: "getHammersCount()", desc: "Returns hammers count in inventory." }
    ]
  }
];

const SNIPPETS = [
  {
    trigger: "if",
    label: "if (isRockAhead()) { pushRock(); }",
    desc: "Checks for rock and pushes it",
    code: "if (isRockAhead()) {\n  pushRock();\n}"
  },
  {
    trigger: "if",
    label: "if (isHammerAhead()) { collectHammer(); }",
    desc: "Collect hammer if it is ahead",
    code: "if (isHammerAhead()) {\n  collectHammer();\n}"
  },
  {
    trigger: "if",
    label: "if (isRockAhead() && getHammersCount() > 0) { breakRock(); }",
    desc: "Break rock if we have a hammer",
    code: "if (isRockAhead() && getHammersCount() > 0) {\n  breakRock();\n}"
  },
  {
    trigger: "if",
    label: "if (isWallAhead()) { ... } else { ... }",
    desc: "Branching path wall check",
    code: "if (isWallAhead()) {\n  \n} else {\n  moveRight();\n}"
  },
  {
    trigger: "for",
    label: "for (let i = 0; i < 6; i++) { ... }",
    desc: "Repeat steps 6 times",
    code: "for (let i = 0; i < 6; i++) {\n  moveRight();\n}"
  },
  {
    trigger: "while",
    label: "while (!isWallAhead()) { ... }",
    desc: "Move forward until hitting a wall",
    code: "while (!isWallAhead()) {\n  moveRight();\n}"
  }
];

export default function LevelPlayPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = params ? use(params) : { id: "1" };
  const levelId = Number(resolvedParams?.id ?? 1);

  const { user, loading } = useAuth();
  const router = useRouter();
  const { showToast } = useToast();

  // Progress States connected to Zustand Store
  const progress = useGameStore((state) => state.progress);
  const progressLoading = useGameStore((state) => state.progressLoading);
  const fetchProgress = useGameStore((state) => state.fetchProgress);
  const completeLevel = useGameStore((state) => state.completeLevel);

  // Active Game State
  const [position, setPosition] = useState<Position>({ x: 0, y: 0 });
  const [liveGrid, setLiveGrid] = useState<number[][]>([]);
  const [tabs, setTabs] = useState<{ id: string; name: string; content: string }[]>([
    { id: "main", name: "main.js", content: "" }
  ]);
  const [activeTabId, setActiveTabId] = useState<string>("main");
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isWin, setIsWin] = useState<boolean>(false);
  const [shakeTrigger, setShakeTrigger] = useState<number | undefined>(
    undefined,
  );

  // Checkpoint System
  interface CheckpointSnapshot {
    position: Position;
    grid: number[][];
    hp: number;
    coins: number;
    crystals: number;
    keys: number;
    chestsOpened: number;
    switchesActivated: number;
    pushesCount: number;
    hammersCount: number;
  }
  const [activeCheckpoint, setActiveCheckpoint] =
    useState<CheckpointSnapshot | null>(null);
  const [checkpointNotif, setCheckpointNotif] = useState<boolean>(false);
  const checkpointNotifTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  // Modals
  const [showHelpModal, setShowHelpModal] = useState<boolean>(false);
  const [helpModalTab, setHelpModalTab] = useState<"blocks" | "commands">("blocks");
  const [helpModalSearch, setHelpModalSearch] = useState<string>("");
  const [showObjectivesModal, setShowObjectivesModal] =
    useState<boolean>(false);
  const [showDiscardModal, setShowDiscardModal] = useState<boolean>(false);
  const [pendingNavigation, setPendingNavigation] = useState<string | null>(
    null,
  );

  // Game Stats
  const [hp, setHp] = useState<number>(100);
  const [coins, setCoins] = useState<number>(0);
  const [crystals, setCrystals] = useState<number>(0);
  const [keysCollected, setKeysCollected] = useState<number>(0);
  const [chestsOpened, setChestsOpened] = useState<number>(0);
  const [switchesActivated, setSwitchesActivated] = useState<number>(0);
  const [pushesCount, setPushesCount] = useState<number>(0);
  const [hammersCount, setHammersCount] = useState<number>(0);

  // Modal Stats
  const [stars, setStars] = useState<number>(1);
  const [winStats, setWinStats] = useState<{
    hp: number;
    coins: number;
    crystals: number;
    moves: number;
    lines: number;
  }>({ hp: 100, coins: 0, crystals: 0, moves: 0, lines: 0 });

  const isRunningRef = useRef(isRunning);
  useEffect(() => {
    isRunningRef.current = isRunning;
  }, [isRunning]);

  const playIncrementedRef = useRef<string | null>(null);
  const completedIncrementedRef = useRef<string | null>(null);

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

  // Resolve active level details (either campaign level or community level)
  const [communityLevel, setCommunityLevel] = useState<Level | null>(null);
  const [communityLevelLoading, setCommunityLevelLoading] = useState<boolean>(false);
  const activeLevel = getLevelById(levelId) || communityLevel;

  useEffect(() => {
    const isOfficial = !isNaN(Number(resolvedParams?.id)) && getLevelById(Number(resolvedParams?.id));
    if (!isOfficial && resolvedParams?.id) {
      let cancelled = false;
      queueMicrotask(() => {
        if (cancelled) return;
        setCommunityLevelLoading(true);
        fetch(`/api/community-levels/${resolvedParams.id}`)
          .then((res) => {
            if (!res.ok) throw new Error("Failed to fetch community level");
            return res.json();
          })
          .then((data) => {
            if (cancelled) return;
            const cl = data.level;
            const mappedLevel: Level = {
              id: cl.id,
              category: "community",
              name: cl.name,
              description: cl.description,
              grid: cl.mapData.grid,
              primaryObjectives: cl.mapData.primaryObjectives || [],
              secondaryObjectives: cl.mapData.secondaryObjectives || [],
              rules: cl.mapData.rules || {
                pushableRocks: true,
                collectibleKeys: true,
                lockedDoors: true,
                enemies: true,
                traps: true,
                coins: true,
                crystals: true,
                switches: true,
                chests: true,
              }
            };
            setCommunityLevel(mappedLevel);
            // Increment play count (only once per level ID per mount)
            if (playIncrementedRef.current !== cl.id) {
              playIncrementedRef.current = cl.id;
              fetch(`/api/community-levels/${cl.id}/play`, { method: "POST" }).catch((err) =>
                console.error("Error incrementing play count:", err)
              );
            }
          })
          .catch((err) => {
            if (cancelled) return;
            console.error("Error loading community level:", err);
            showToast("Error loading community level", "error");
          })
          .finally(() => {
            if (!cancelled) {
              setCommunityLevelLoading(false);
            }
          });
      });
      return () => {
        cancelled = true;
      };
    }
  }, [resolvedParams?.id, showToast]);

  // Helper to dynamically find the starting tile (2) inside any level grid
  const findLevelStart = (grid: number[][]): Position => {
    for (let y = 0; y < grid.length; y++) {
      for (let x = 0; x < grid[y].length; x++) {
        if (grid[y][x] === 2) return { x, y };
      }
    }
    return { x: 0, y: 0 };
  };

  // 1. Authorization check: redirect if level is locked (only for campaign levels)
  useEffect(() => {
    if (
      activeLevel &&
      !isNaN(levelId) &&
      progress?.unlockedLevels &&
      progress.unlockedLevels.length > 0 &&
      !progress.unlockedLevels.includes(levelId)
    ) {
      showToast("Access Denied! Complete preceding quests to unlock.", "error");
      router.push("/levels");
    }
  }, [levelId, activeLevel, progress?.unlockedLevels, router, showToast]);

  // 2. Set up level state on levelId load/change
  useEffect(() => {
    if (activeLevel) {
      let cancelled = false;
      queueMicrotask(() => {
        if (cancelled) return;
        const start = findLevelStart(activeLevel.grid);
        setPosition(start);
        setLiveGrid(activeLevel.grid.map((row) => [...row]));
        setTabs([
          {
            id: "main",
            name: "main.js",
            content: activeLevel.category === "community"
              ? `// Community Level: ${activeLevel.name}\nfunction solveQuest() {\n  // Write your code here to solve this quest!\n  \n}\n\nsolveQuest();\n`
              : DEFAULT_CODE_TEMPLATES[levelId] || "// Write your code here...\n"
          }
        ]);
        setActiveTabId("main");
        setIsWin(false);
        setIsRunning(false);
        setActiveCheckpoint(null);

        // Reset stats
        setHp(100);
        setCoins(0);
        setCrystals(0);
        setKeysCollected(0);
        setChestsOpened(0);
        setSwitchesActivated(0);
        setPushesCount(0);
        setHammersCount(0);
      });
      return () => {
        cancelled = true;
      };
    }
  }, [levelId, activeLevel]);

  const isNavigatingRef = useRef(false);

  // Beforeunload & Popstate warning handlers
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isNavigatingRef.current) return;
      e.preventDefault();
      e.returnValue = "Are you sure you want to discard your quest progress?";
      return e.returnValue;
    };
    window.addEventListener("beforeunload", handleBeforeUnload);

    // Push dummy state to capture back button
    window.history.pushState(null, "", window.location.href);
    const handlePopState = () => {
      if (isNavigatingRef.current) return;
      window.history.pushState(null, "", window.location.href);
      setPendingNavigation("back");
      setShowDiscardModal(true);
    };
    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  const confirmDiscardAndLeave = () => {
    isNavigatingRef.current = true;
    setShowDiscardModal(false);
    if (pendingNavigation === "back") {
      router.push("/levels");
    } else if (pendingNavigation) {
      router.push(pendingNavigation);
    }
  };

  if (communityLevelLoading) {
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
        <span className="text-sm font-semibold tracking-wider uppercase text-emerald-400/85 animate-pulse">
          Loading Community Quest...
        </span>
      </div>
    );
  }

  if (!activeLevel) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center flex-col gap-4 font-sans">
        <span className="text-sm font-semibold tracking-wider text-rose-400">
          Quest Not Found
        </span>
        <button
          onClick={() => router.push("/levels")}
          className="text-xs text-slate-300 underline"
        >
          Back to Directory
        </button>
      </div>
    );
  }

  const calculateStars = (
    lvl: Level,
    finalHP: number,
    finalCoins: number,
    finalCrystals: number,
    movesCount: number,
    linesOfCode: number,
  ): number => {
    let starsCount = 1;

    // Check if secondary objectives are cleared
    let secondaryCleared = true;
    for (const obj of lvl.secondaryObjectives) {
      if (obj.type === "collect_coins" && finalCoins < obj.target)
        secondaryCleared = false;
      if (obj.type === "collect_crystals" && finalCrystals < obj.target)
        secondaryCleared = false;
    }
    if (lvl.secondaryObjectives.length > 0 && secondaryCleared) {
      starsCount++;
    }

    // 3rd star criteria: high efficiency
    const isHPHeuristicMet = finalHP >= 75;
    const isLinesHeuristicMet = linesOfCode <= 25;
    if (isHPHeuristicMet && isLinesHeuristicMet) {
      starsCount = Math.min(3, starsCount + 1);
    } else if (
      lvl.secondaryObjectives.length === 0 &&
      (isHPHeuristicMet || isLinesHeuristicMet)
    ) {
      starsCount = 3;
    }

    return starsCount;
  };

  const getObjectiveProgress = (type: string): number => {
    switch (type) {
      case "collect_keys":
        return keysCollected;
      case "collect_coins":
        return coins;
      case "collect_crystals":
        return crystals;
      case "defeat_enemies": {
        let initialSentinels = 0;
        let currentSentinels = 0;
        for (let y = 0; y < activeLevel.grid.length; y++) {
          for (let x = 0; x < activeLevel.grid[y].length; x++) {
            if (activeLevel.grid[y][x] === 9) initialSentinels++;
            if (liveGrid[y]?.[x] === 9) currentSentinels++;
          }
        }
        return initialSentinels - currentSentinels;
      }
      case "push_rocks":
        return pushesCount;
      case "activate_switches":
        return switchesActivated;
      case "open_chests":
        return chestsOpened;
      default:
        return 0;
    }
  };

  // Helper: show checkpoint notification briefly
  const triggerCheckpointNotif = () => {
    setCheckpointNotif(true);
    if (checkpointNotifTimerRef.current)
      clearTimeout(checkpointNotifTimerRef.current);
    checkpointNotifTimerRef.current = setTimeout(
      () => setCheckpointNotif(false),
      2500,
    );
  };

  // Helper: restore state to a checkpoint snapshot
  const restoreCheckpoint = (cp: CheckpointSnapshot) => {
    setPosition(cp.position);
    setLiveGrid(cp.grid.map((row) => [...row]));
    setHp(cp.hp);
    setCoins(cp.coins);
    setCrystals(cp.crystals);
    setKeysCollected(cp.keys);
    setChestsOpened(cp.chestsOpened);
    setSwitchesActivated(cp.switchesActivated);
    setPushesCount(cp.pushesCount);
    setHammersCount(cp.hammersCount);
  };

  const handleRun = async () => {
    if (isRunning) return;
    setIsRunning(true);
    isRunningRef.current = true;
    setIsWin(false);

    // Concatenate all tabs' content
    const concatenatedCode = tabs
      .map((tab) => `// File: ${tab.name}\n${tab.content}`)
      .join("\n\n");

    const startPos = findLevelStart(activeLevel.grid);
    const startGrid = activeLevel.grid.map((row) => [...row]);

    // Simulate via Sandboxed Executor starting from level start ALWAYS
    const { actions, error, frames, reachedGoal } = executeCode(
      concatenatedCode,
      startPos,
      startGrid,
      activeLevel.rules,
      activeLevel.primaryObjectives,
      {
        hp: 100,
        coins: 0,
        crystals: 0,
        keys: 0,
        chestsOpened: 0,
        switchesActivated: 0,
        hammersCount: 0,
      },
    );

    if (!frames || frames.length === 0) {
      if (error) showToast(error, "error");
      setIsRunning(false);
      return;
    }

    let startIndex = 0;
    if (activeCheckpoint && frames) {
      // Find the frame that matches the active checkpoint position
      const matchIndex = frames.findIndex(
        (f) =>
          f.position.x === activeCheckpoint.position.x &&
          f.position.y === activeCheckpoint.position.y
      );

      if (matchIndex !== -1) {
        startIndex = matchIndex;
        // Instantly restore visual states to this checkpoint frame
        const startFrame = frames[startIndex];
        setPosition(startFrame.position);
        setLiveGrid(startFrame.grid.map((row) => [...row]));
        setHp(startFrame.hp);
        setCoins(startFrame.coins);
        setCrystals(startFrame.crystals);
        setKeysCollected(startFrame.keys);
        setChestsOpened(startFrame.chestsOpened);
        setSwitchesActivated(startFrame.switchesActivated);
        setHammersCount(startFrame.hammers ?? 0);
      } else {
        // If the edited code no longer passes through the checkpoint, clear it
        setActiveCheckpoint(null);
      }
    }

    if (!activeCheckpoint) {
      // Restore visual states to level start
      const start = findLevelStart(activeLevel.grid);
      setPosition(start);
      setLiveGrid(activeLevel.grid.map((row) => [...row]));
      setHp(100);
      setCoins(0);
      setCrystals(0);
      setKeysCollected(0);
      setChestsOpened(0);
      setSwitchesActivated(0);
      setHammersCount(0);
    }

    // Count pushes before startIndex
    let localPushes = 0;
    for (let j = 0; j < startIndex; j++) {
      if (actions[j] === "pushRock") {
        localPushes++;
      }
    }
    setPushesCount(localPushes);

    // Playback loop for animation starting from startIndex
    for (let i = startIndex + 1; i < frames.length; i++) {
      if (!isRunningRef.current) break;

      const frame = frames[i];
      const prevFrame = frames[i - 1];

      // Detect checkpoint activation: player stepped onto tile 15
      const prevTileAtNewPos =
        prevFrame.grid[frame.position.y]?.[frame.position.x];
      if (prevTileAtNewPos === 15) {
        // Player reached a checkpoint tile — activate it
        const activatedGrid = frame.grid.map((row) => [...row]);
        activatedGrid[frame.position.y][frame.position.x] = 20; // Activated checkpoint visual

        const newCheckpoint: CheckpointSnapshot = {
          position: { ...frame.position },
          grid: activatedGrid.map((row) => [...row]),
          hp: frame.hp,
          coins: frame.coins,
          crystals: frame.crystals,
          keys: frame.keys,
          chestsOpened: frame.chestsOpened,
          switchesActivated: frame.switchesActivated,
          pushesCount: localPushes,
          hammersCount: frame.hammers ?? 0,
        };
        setActiveCheckpoint(newCheckpoint);
        triggerCheckpointNotif();
        sound.play("checkpoint");

        setPosition(frame.position);
        setLiveGrid(activatedGrid);
        setHp(frame.hp);
        setCoins(frame.coins);
        setCrystals(frame.crystals);
        setKeysCollected(frame.keys);
        setChestsOpened(frame.chestsOpened);
        setSwitchesActivated(frame.switchesActivated);
        setHammersCount(frame.hammers ?? 0);
      } else {
        // Play appropriate sound effects when items collected or interactives change
        if (frame.coins > prevFrame.coins) {
          sound.play("coin");
        } else if (frame.crystals > prevFrame.crystals) {
          sound.play("crystal");
        } else if (frame.chestsOpened > prevFrame.chestsOpened) {
          sound.play("chest");
        } else if (frame.keys > prevFrame.keys) {
          sound.play("coin");
        } else if (frame.switchesActivated > prevFrame.switchesActivated) {
          sound.play("checkpoint");
        } else if (frame.hp < prevFrame.hp) {
          sound.play("hit");
        }

        // Defeat sound if sentinel count decreases
        let prevSentinels = 0;
        let currentSentinels = 0;
        for (let y = 0; y < frame.grid.length; y++) {
          for (let x = 0; x < frame.grid[y].length; x++) {
            if (prevFrame.grid[y]?.[x] === 9) prevSentinels++;
            if (frame.grid[y]?.[x] === 9) currentSentinels++;
          }
        }
        if (currentSentinels < prevSentinels) {
          sound.play("defeat");
        }

        setPosition(frame.position);
        setLiveGrid(frame.grid);
        setHp(frame.hp);
        setCoins(frame.coins);
        setCrystals(frame.crystals);
        setKeysCollected(frame.keys);
        setChestsOpened(frame.chestsOpened);
        setSwitchesActivated(frame.switchesActivated);
        setHammersCount(frame.hammers ?? 0);
      }

      // Increment pushes locally if action was a push rock
      if (actions[i - 1] === "pushRock") {
        localPushes += 1;
        setPushesCount(localPushes);
        sound.play("hit");
      }

      await new Promise((resolve) => setTimeout(resolve, MOVEMENT_DELAY));
    }

    if (!isRunningRef.current) {
      setIsRunning(false);
      return;
    }

    if (error) {
      showToast(error, "error");
      sound.play("defeat");
      setShakeTrigger(Date.now());
      // On failure: return player to the latest checkpoint (or level start)
      await new Promise((resolve) => setTimeout(resolve, 300));
      if (activeCheckpoint) {
        restoreCheckpoint(activeCheckpoint);
      } else {
        const start = findLevelStart(activeLevel.grid);
        setPosition(start);
        setLiveGrid(activeLevel.grid.map((row) => [...row]));
        setHp(100);
        setCoins(0);
        setCrystals(0);
        setKeysCollected(0);
        setChestsOpened(0);
        setSwitchesActivated(0);
        setPushesCount(0);
        setHammersCount(0);
      }
    } else if (reachedGoal) {
      // Calculate achievements and stars
      const finalHP = frames[frames.length - 1].hp;
      const finalCoins = frames[frames.length - 1].coins;
      const finalCrystals = frames[frames.length - 1].crystals;
      const movesCount = actions.filter((a) =>
        ["moveRight", "moveLeft", "moveUp", "moveDown", "move"].includes(a),
      ).length;

      // Count total lines of code across all tabs
      const totalLinesCount = tabs
        .map((tab) =>
          tab.content.split("\n").filter((line) => line.trim().length > 0).length
        )
        .reduce((sum, curr) => sum + curr, 0);

      const starsEarned = calculateStars(
        activeLevel,
        finalHP,
        finalCoins,
        finalCrystals,
        movesCount,
        totalLinesCount,
      );

      setStars(starsEarned);
      setWinStats({
        hp: finalHP,
        coins: finalCoins,
        crystals: finalCrystals,
        moves: movesCount,
        lines: totalLinesCount,
      });

      sound.play("win");
      await new Promise((resolve) => setTimeout(resolve, MOVEMENT_DELAY));
      setIsWin(true);
      setIsRunning(false);
      if (typeof activeLevel.id === "number") {
        await completeLevel(activeLevel.id);
      } else {
        if (completedIncrementedRef.current !== activeLevel.id) {
          completedIncrementedRef.current = activeLevel.id;
          fetch(`/api/community-levels/${activeLevel.id}/complete`, { method: "POST" }).catch((err) =>
            console.error("Error submitting level completion:", err)
          );
        }
      }
      return;
    }

    setIsRunning(false);
  };

  const handleReset = () => {
    setIsRunning(false);
    isRunningRef.current = false;
    sound.play("reset");
    // Full reset: clear checkpoint and return to level start
    setActiveCheckpoint(null);
    const start = findLevelStart(activeLevel.grid);
    setPosition(start);
    setLiveGrid(activeLevel.grid.map((row) => [...row]));
    setIsWin(false);
    setHp(100);
    setCoins(0);
    setCrystals(0);
    setKeysCollected(0);
    setChestsOpened(0);
    setSwitchesActivated(0);
    setPushesCount(0);
    setHammersCount(0);
  };

  const handleNextLevel = () => {
    if (!activeLevel) return;
    if (typeof activeLevel.id === "number") {
      const nextId = activeLevel.id + 1;
      if (nextId <= ALL_LEVELS.length) {
        isNavigatingRef.current = true;
        router.push(`/levels/${nextId}`);
      }
    }
  };

  const handleBackToSelector = () => {
    setIsRunning(false);
    const dest = activeLevel?.category === "community" ? "/community" : "/levels";
    if (isWin) {
      isNavigatingRef.current = true;
      router.push(dest);
    } else {
      setPendingNavigation(dest);
      setShowDiscardModal(true);
    }
  };

  if (loading || !user || progressLoading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center flex-col gap-4 font-sans">
        <div className="animate-spin h-8 w-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
        <span className="text-sm font-semibold tracking-wider uppercase text-emerald-400/85 animate-pulse">
          Syncing Engine...
        </span>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen bg-slate-950 text-slate-200 flex flex-col font-sans overflow-hidden select-none">
      {/* Immersive Top Control Panel */}
      <header className="h-14 bg-slate-900/60 border-b border-slate-900 flex items-center justify-between px-6 shrink-0 z-30">
        <div className="flex items-center gap-4">
          <button
            onClick={handleBackToSelector}
            className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-slate-200 bg-slate-950/80 border border-slate-800/80 px-3.5 py-1.5 rounded-xl transition-all cursor-pointer"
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
            Quests
          </button>
          <div className="h-4 w-px bg-slate-800" />
          <div className="flex items-center gap-2">
            <span
              className={`text-[9px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider ${
                activeLevel.category === "easy"
                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                  : activeLevel.category === "medium"
                    ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                    : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
              }`}
            >
              {activeLevel.category}
            </span>
            <span className="text-xs font-extrabold text-slate-400 tracking-wide">
              Quest {String(activeLevel.id).padStart(3, "0")}:
            </span>
            <span className="text-sm font-black text-slate-100 tracking-tight">
              {activeLevel.name}
            </span>
          </div>
        </div>

        {/* Header action buttons */}
        <div className="flex items-center gap-2">
          {/* RUN Button */}
          <button
            onClick={handleRun}
            disabled={isRunning}
            className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-black px-4 py-2 rounded-xl shadow-md transition-all active:scale-95 disabled:active:scale-100 cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="5 3 19 12 5 21 5 3"></polygon>
            </svg>
            RUN
          </button>

          {/* RESET Button */}
          <button
            onClick={handleReset}
            disabled={isRunning}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 disabled:bg-slate-900/55 disabled:text-slate-600 text-white text-xs font-black px-4 py-2 rounded-xl shadow-md transition-all active:scale-95 disabled:active:scale-100 cursor-pointer border border-slate-700/30"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
              <path d="M3 3v5h5"></path>
            </svg>
            RESET
          </button>

          <div className="h-6 w-px bg-slate-800 mx-1" />

          {/* Note / Quest Objectives Icon button */}
          <button
            onClick={() => setShowObjectivesModal(true)}
            className="w-9 h-9 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-100 hover:border-slate-700 hover:bg-slate-900 flex items-center justify-center transition-all focus:outline-none cursor-pointer"
            title="Quest Intel & Objectives"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2.5}
              stroke="currentColor"
              className="w-5 h-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.03 0 1.9.693 2.166 1.638m-7.377 0A48.536 48.536 0 0 1 12 3m0 0c-1.135.07-2.233.222-3.268.452m-1.123.08A2.25 2.25 0 0 0 5.625 5.86v12.89a2.25 2.25 0 0 0 2.25 2.25h9.184M8.25 8.25h.008v.008H8.25V8.25Z"
              />
            </svg>
          </button>

          {/* Info / Help button */}
          <button
            onClick={() => setShowHelpModal(true)}
            className="w-9 h-9 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-100 hover:border-slate-700 hover:bg-slate-900 flex items-center justify-center transition-all focus:outline-none cursor-pointer"
            title="Commands Catalog"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2.5}
              stroke="currentColor"
              className="w-5 h-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z"
              />
            </svg>
          </button>
        </div>
      </header>

      {/* Taller Top Status HUD Bar */}
      <div className="bg-slate-950 border-b border-slate-900/60 flex flex-wrap items-center justify-between px-6 py-2.5 shrink-0 z-20 gap-4 text-xs font-semibold">
        {/* HP & Core Inventory */}
        <div className="flex items-center gap-4 flex-wrap">
          {/* Health Gauge */}
          <div className="flex items-center gap-2 border-r border-slate-900/80 pr-4">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
              Health:
            </span>
            <span
              className={`font-black ${hp > 50 ? "text-emerald-450" : hp > 25 ? "text-amber-450" : "text-rose-500 animate-pulse"}`}
            >
              {hp}/100
            </span>
            <div className="w-20 h-2 bg-slate-900 border border-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full bg-linear-to-r transition-all duration-300 ${
                  hp > 50
                    ? "from-emerald-500 to-teal-450"
                    : hp > 25
                      ? "from-amber-500 to-orange-400"
                      : "from-rose-600 to-rose-455 animate-pulse"
                }`}
                style={{ width: `${hp}%` }}
              />
            </div>
          </div>

          {/* Gold */}
          <div className="flex items-center gap-1.5 border-r border-slate-900/80 pr-4">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
              Gold:
            </span>
            <span className="font-extrabold text-amber-400 flex items-center gap-1">
              🪙 {coins}
            </span>
          </div>

          {/* Crystals */}
          <div className="flex items-center gap-1.5 border-r border-slate-900/80 pr-4">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
              Crystals:
            </span>
            <span className="font-extrabold text-cyan-400 flex items-center gap-1">
              💎 {crystals}
            </span>
          </div>

          {/* Keys */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
              Keys:
            </span>
            <span className="font-extrabold text-indigo-400 flex items-center gap-1">
              🔑 {keysCollected}
            </span>
          </div>
        </div>

        {/* Quest Interactions */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 bg-slate-900/40 px-2.5 py-1 rounded-lg border border-slate-900">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Chests:
            </span>
            <span className="font-extrabold text-yellow-500">
              📦 {chestsOpened}
            </span>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-900/40 px-2.5 py-1 rounded-lg border border-slate-900">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Switches:
            </span>
            <span className="font-extrabold text-pink-400">
              ⚙️ {switchesActivated}
            </span>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-900/40 px-2.5 py-1 rounded-lg border border-slate-900">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Pushes:
            </span>
            <span className="font-extrabold text-slate-350">
              🪨 {pushesCount}
            </span>
          </div>
          {/* Checkpoint Status */}
          {activeCheckpoint && (
            <div className="flex items-center gap-1.5 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/30">
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                Checkpoint:
              </span>
              <span className="font-extrabold text-emerald-400">🚩 Active</span>
            </div>
          )}
        </div>
      </div>

      {/* Workspace Area: Full-screen Game Canvas with Floating Code Editor */}
      <div className="grow relative min-h-0 overflow-hidden bg-slate-950 flex flex-col">
        {/* Full Screen/Bleed Game Canvas container */}
        <div className="flex-1 w-full h-full relative select-none">
          <GameCanvas
            position={position}
            grid={liveGrid}
            levelId={levelId}
            isRunning={isRunning}
            shakeTrigger={shakeTrigger}
            themeOverride={activeLevel.rules?.theme}
          />

          {/* Checkpoint Activated Notification */}
          {checkpointNotif && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-500/90 backdrop-blur-sm border border-emerald-400/60 shadow-2xl shadow-emerald-500/30 animate-in slide-in-from-top duration-300">
              <span className="text-lg">🚩</span>
              <div>
                <p className="text-xs font-black text-white tracking-wide">
                  CHECKPOINT ACTIVATED
                </p>
                <p className="text-[10px] text-emerald-100/80 font-medium">
                  You&apos;ll respawn here on next Run
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Floating/Draggable/Resizable Code Editor */}
        <CodeEditor
          tabs={tabs}
          activeTabId={activeTabId}
          onChangeTabs={setTabs}
          onChangeActiveTabId={setActiveTabId}
          disabled={isRunning}
          activeLevel={activeLevel}
          getObjectiveProgress={getObjectiveProgress}
        />
      </div>

      {/* Campaign win notification modal */}
      <WinModal
        isOpen={isWin}
        onPlayAgain={handleReset}
        onNextLevel={handleNextLevel}
        onBackToSelector={handleBackToSelector}
        hasNextLevel={typeof activeLevel.id === "number" && activeLevel.id < ALL_LEVELS.length}
        stars={stars}
        stats={winStats}
      />

      {/* Quest Intel & Objectives Checklist Modal */}
      {showObjectivesModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div
            className="absolute inset-0"
            onClick={() => setShowObjectivesModal(false)}
          />
          <div className="relative w-full max-w-lg rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl p-6 md:p-8 animate-in zoom-in-95 duration-200 z-10 flex flex-col max-h-[80vh]">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div>
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  Quest {String(activeLevel.id).padStart(3, "0")}
                </span>
                <h3 className="text-lg font-black text-slate-100 tracking-tight mt-1.5 uppercase">
                  {activeLevel.name}
                </h3>
              </div>
              <button
                onClick={() => setShowObjectivesModal(false)}
                className="w-8 h-8 rounded-full bg-slate-850 hover:bg-slate-855 text-slate-400 hover:text-slate-100 flex items-center justify-center transition-colors focus:outline-none cursor-pointer"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2.5}
                  stroke="currentColor"
                  className="w-4 h-4"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18 18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Scrollable Objectives list */}
            <div className="grow overflow-y-auto py-6 space-y-6">
              <div className="bg-slate-950/50 p-4 rounded-2xl border border-slate-850">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                  Quest Story Description
                </h4>
                <p className="text-xs text-slate-300 font-medium leading-relaxed">
                  {activeLevel.description}
                </p>
              </div>

              {/* Primary list */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-widest">
                  Primary Objectives
                </h4>
                <div className="space-y-2">
                  {activeLevel.primaryObjectives.map((obj, index) => {
                    const current = getObjectiveProgress(obj.type);
                    const isCompleted = current >= obj.target;
                    return (
                      <div
                        key={index}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-950/30 border border-slate-850 font-medium"
                      >
                        <span
                          className={`text-base shrink-0 ${isCompleted ? "text-emerald-400" : "text-slate-600 animate-pulse"}`}
                        >
                          {isCompleted ? "✓" : "○"}
                        </span>
                        <span
                          className={`text-xs ${isCompleted ? "line-through text-slate-500 font-normal" : "text-slate-200"}`}
                        >
                          {obj.description}{" "}
                          {obj.target > 0 && `(${current}/${obj.target})`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Secondary list */}
              {activeLevel.secondaryObjectives.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-amber-400 uppercase tracking-widest">
                    Secondary Objectives
                  </h4>
                  <div className="space-y-2">
                    {activeLevel.secondaryObjectives.map((obj, index) => {
                      const current = getObjectiveProgress(obj.type);
                      const isCompleted = current >= obj.target;
                      return (
                        <div
                          key={index}
                          className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-950/30 border border-slate-850 font-medium"
                        >
                          <span
                            className={`text-base shrink-0 ${isCompleted ? "text-amber-400" : "text-slate-700"}`}
                          >
                            {isCompleted ? "★" : "☆"}
                          </span>
                          <span
                            className={`text-xs ${isCompleted ? "line-through text-slate-500 font-normal" : "text-slate-350"}`}
                          >
                            {obj.description}{" "}
                            {obj.target > 0 && `(${current}/${obj.target})`}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex justify-end pt-4 border-t border-slate-800">
              <button
                onClick={() => setShowObjectivesModal(false)}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all duration-200 cursor-pointer"
              >
                Close Intel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Commands / Reference Help Modal */}
      {/* Commands / Reference Help Modal */}
      {showHelpModal && (() => {
        const filteredSnippets = SNIPPETS.filter((s) =>
          s.label.toLowerCase().includes(helpModalSearch.toLowerCase()) ||
          s.desc.toLowerCase().includes(helpModalSearch.toLowerCase())
        );

        const filteredGroups = COMMAND_GROUPS.map((group) => {
          const commands = group.commands.filter((c) =>
            c.name.toLowerCase().includes(helpModalSearch.toLowerCase()) ||
            c.desc.toLowerCase().includes(helpModalSearch.toLowerCase())
          );
          return { ...group, commands };
        }).filter((group) => group.commands.length > 0);

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
            <div
              className="absolute inset-0"
              onClick={() => {
                setShowHelpModal(false);
                setHelpModalSearch("");
              }}
            />
            <div className="relative w-full max-w-2xl rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl p-6 md:p-8 animate-in zoom-in-95 duration-200 z-10 flex flex-col max-h-[85vh]">
              {/* Modal Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div>
                  <h3 className="text-lg font-black text-slate-100 uppercase tracking-wide">
                    Toolbox Catalog
                  </h3>
                  <p className="text-slate-400 text-xs mt-0.5">
                    Search and copy code snippets or API commands.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setShowHelpModal(false);
                    setHelpModalSearch("");
                  }}
                  className="w-8 h-8 rounded-full bg-slate-850 hover:bg-slate-800 text-slate-400 hover:text-slate-100 flex items-center justify-center transition-colors focus:outline-none cursor-pointer"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2.5}
                    stroke="currentColor"
                    className="w-4 h-4"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18 18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              {/* Search Bar */}
              <div className="mt-4 relative shrink-0">
                <input
                  type="text"
                  placeholder="Search APIs & Blocks..."
                  value={helpModalSearch}
                  onChange={(e) => setHelpModalSearch(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 placeholder-slate-500 outline-none focus:border-emerald-500/30 transition-all pl-10"
                />
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2.5}
                  stroke="currentColor"
                  className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.608 10.608Z" />
                </svg>
                {helpModalSearch && (
                  <button
                    onClick={() => setHelpModalSearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 hover:text-slate-350 font-bold"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Tabs Section */}
              <div className="flex border-b border-slate-800 mt-4 text-sm font-bold shrink-0">
                <button
                  onClick={() => setHelpModalTab("blocks")}
                  className={`flex-1 py-2.5 text-center transition-all border-b-2 ${
                    helpModalTab === "blocks"
                      ? "text-emerald-450 border-emerald-500 bg-emerald-500/5"
                      : "text-slate-400 border-transparent hover:text-slate-200 hover:bg-slate-800/20"
                  }`}
                >
                  Blocks
                </button>
                <button
                  onClick={() => setHelpModalTab("commands")}
                  className={`flex-1 py-2.5 text-center transition-all border-b-2 ${
                    helpModalTab === "commands"
                      ? "text-cyan-400 border-cyan-500 bg-cyan-500/5"
                      : "text-slate-400 border-transparent hover:text-slate-200 hover:bg-slate-800/20"
                  }`}
                >
                  APIs
                </button>
              </div>

              {/* Scrollable Catalog Content */}
              <div className="grow overflow-y-auto mt-4 p-1 space-y-4 pr-1 font-sans">
                {helpModalTab === "blocks" && (
                  filteredSnippets.length === 0 ? (
                    <div className="text-center text-slate-500 text-sm py-12">No matching blocks found</div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {filteredSnippets.map((snip, idx) => (
                        <div key={idx} className="bg-slate-950/45 border border-slate-800 rounded-2xl p-4 flex flex-col gap-3 hover:border-slate-700 transition-all group relative">
                          <div className="flex justify-between items-start gap-2">
                            <div className="min-w-0">
                              <span className="text-xs font-bold text-slate-200 group-hover:text-emerald-400 transition-colors block truncate">
                                {snip.label.split(" {")[0]}
                              </span>
                              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{snip.desc}</p>
                            </div>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(snip.code);
                                showToast("Copied block snippet to clipboard!", "success");
                              }}
                              className="text-[10px] bg-emerald-500/10 hover:bg-emerald-500/25 border border-emerald-500/20 text-emerald-400 font-bold px-2.5 py-1 rounded-lg transition-all shrink-0 cursor-pointer"
                            >
                              Copy
                            </button>
                          </div>
                          <pre className="bg-slate-950 p-2.5 rounded-xl text-[10px] font-mono text-emerald-450 border border-slate-900/60 overflow-x-auto max-w-full leading-normal">
                            {snip.code}
                          </pre>
                        </div>
                      ))}
                    </div>
                  )
                )}

                {helpModalTab === "commands" && (
                  filteredGroups.length === 0 ? (
                    <div className="text-center text-slate-500 text-sm py-12">No matching APIs found</div>
                  ) : (
                    <div className="space-y-6">
                      {filteredGroups.map((group, groupIdx) => (
                        <div key={groupIdx} className="space-y-2.5">
                          <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-500 pl-1">{group.category}</h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {group.commands.map((cmd, cmdIdx) => (
                              <div key={cmdIdx} className="bg-slate-950/45 border border-slate-850/70 rounded-2xl p-3.5 flex justify-between items-center gap-3 hover:border-slate-700 transition-all">
                                <div className="min-w-0">
                                  <span className={`text-xs font-mono font-bold ${group.color}`}>{cmd.name}</span>
                                  <p className="text-[10px] text-slate-400 mt-1 leading-normal" title={cmd.desc}>{cmd.desc}</p>
                                </div>
                                <button
                                  onClick={() => {
                                    navigator.clipboard.writeText(cmd.name);
                                    showToast(`Copied ${cmd.name} to clipboard!`, "success");
                                  }}
                                  className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-305 font-bold px-2.5 py-1 rounded-lg transition-all shrink-0 border border-slate-700 cursor-pointer"
                                >
                                  Copy
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                )}
              </div>

              {/* Modal Footer */}
              <div className="flex justify-end pt-4 border-t border-slate-800 shrink-0">
                <button
                  onClick={() => {
                    setShowHelpModal(false);
                    setHelpModalSearch("");
                  }}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all duration-200 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {showDiscardModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
          <div
            className="absolute inset-0"
            onClick={() => setShowDiscardModal(false)}
          />
          <div className="relative w-full max-w-md rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl p-6 md:p-8 animate-in zoom-in-95 duration-200 z-10 flex flex-col gap-5 text-center">
            <div className="w-16 h-16 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-full flex items-center justify-center mx-auto">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="w-8 h-8 animate-pulse"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-100 uppercase tracking-tight">
                Discard Game Progress?
              </h3>
              <p className="text-xs text-slate-400 mt-2 font-medium leading-relaxed">
                You are currently in the middle of a Quest. Leaving now will
                discard your current live position, inventory, and stats.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowDiscardModal(false)}
                className="flex-1 py-3 text-xs font-bold text-slate-400 hover:text-slate-200 bg-slate-950/80 border border-slate-850 hover:border-slate-800 rounded-xl transition-all cursor-pointer"
              >
                Cancel & Stay
              </button>
              <button
                onClick={confirmDiscardAndLeave}
                className="flex-1 py-3 text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 rounded-xl transition-all cursor-pointer shadow-lg shadow-rose-900/20"
              >
                Discard & Leave
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
