"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/AuthContext";
import { useToast } from "@/components/Toast";
import Navbar from "@/components/Navbar";
import GameCanvas from "@/components/GameCanvas";
import CodeEditor, { CodeTab } from "@/components/CodeEditor";
import executeCode from "@/lib/codeExecutor";
import { Position, Objective } from "@/lib/types";

// Tile definitions matching lib/map.ts
interface TileDefinition {
  id: number;
  name: string;
  emoji: string;
  color: string;
  description: string;
}

const TILE_PALETTE: TileDefinition[] = [
  {
    id: 0,
    name: "Route",
    emoji: "⬛",
    color: "bg-[#090d16]",
    description: "Walkable path for the hero",
  },
  {
    id: 1,
    name: "Wall",
    emoji: "🧱",
    color: "bg-[#272d3d] border-slate-700",
    description: "Impassable obstacle",
  },
  {
    id: 2,
    name: "Start Position",
    emoji: "🏁",
    color: "bg-emerald-950 border-emerald-500",
    description: "Hero spawn location (exactly 1)",
  },
  {
    id: 3,
    name: "Exit Goal",
    emoji: "🚪",
    color: "bg-purple-950 border-purple-500",
    description: "Escape door to clear level (exactly 1)",
  },
  {
    id: 4,
    name: "Rock",
    emoji: "📦",
    color: "bg-[#7c2d12]/30 border-orange-500",
    description: "Pushable boulder",
  },
  {
    id: 16,
    name: "Hammer",
    emoji: "🔨",
    color: "bg-cyan-950 border-cyan-500",
    description: "Collect to break rocks",
  },
  {
    id: 5,
    name: "Trap",
    emoji: "⚠️",
    color: "bg-rose-950 border-rose-500",
    description: "Spiked pressure plate hazard",
  },
  {
    id: 7,
    name: "Key",
    emoji: "🔑",
    color: "bg-yellow-950 border-yellow-500",
    description: "Collect to unlock doors",
  },
  {
    id: 8,
    name: "Locked Door",
    emoji: "🔒",
    color: "bg-[#451a03]/80 border-amber-600",
    description: "Open using a key",
  },
  {
    id: 9,
    name: "Sentinel Enemy",
    emoji: "🤖",
    color: "bg-red-950 border-red-500",
    description: "Defeatable automated drone",
  },
  {
    id: 10,
    name: "Coin",
    emoji: "🪙",
    color: "bg-amber-950 border-amber-400",
    description: "Collectible bonus gold",
  },
  {
    id: 11,
    name: "Treasure Chest",
    emoji: "🎁",
    color: "bg-[#3f2001] border-yellow-600",
    description: "Open for major points",
  },
  {
    id: 12,
    name: "Switch",
    emoji: "🟢",
    color: "bg-lime-950 border-lime-500",
    description: "Triggers energy gates",
  },
  {
    id: 13,
    name: "Gate",
    emoji: "🔏",
    color: "bg-teal-950 border-teal-500",
    description: "Blocks path until switch is toggled",
  },
  {
    id: 14,
    name: "Crystal",
    emoji: "💎",
    color: "bg-fuchsia-950 border-fuchsia-500",
    description: "Energy crystal harvest objective",
  },
  {
    id: 15,
    name: "Checkpoint",
    emoji: "🚩",
    color: "bg-blue-950 border-blue-500",
    description: "Saves position mid-run",
  },
];

const THEMES = [
  {
    id: 1,
    name: "Cave Ruins",
    desc: "Dark stone corridors",
    color: "from-slate-800 to-slate-950",
  },
  {
    id: 2,
    name: "Coral Temple",
    desc: "Sunken aquatic chambers",
    color: "from-cyan-950 to-emerald-950",
  },
  {
    id: 3,
    name: "Forgotten Mines",
    desc: "Volcanic magma caves",
    color: "from-orange-950 to-stone-950",
  },
  {
    id: 4,
    name: "Sentinel Vault",
    desc: "Futuristic high-tech prison",
    color: "from-indigo-950 to-slate-900",
  },
  {
    id: 5,
    name: "Grand Escape",
    desc: "Overgrown forest ruins",
    color: "from-emerald-900 to-stone-900",
  },
];

function LevelBuilderContent() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const editId = searchParams.get("id");

  // Level Metadata
  const [levelName, setLevelName] = useState("");
  const [levelDesc, setLevelDesc] = useState("");
  const [selectedTheme, setSelectedTheme] = useState(1);
  const [gridWidth, setGridWidth] = useState(10);
  const [gridHeight, setGridHeight] = useState(10);
  const [grid, setGrid] = useState<number[][]>([]);
  const [isPublished, setIsPublished] = useState(false);

  // Builder Status
  const [activePaintTile, setActivePaintTile] = useState(1); // Default Wall
  const [isMouseDown, setIsMouseDown] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingDraft, setIsLoadingDraft] = useState(false);

  // Playtest System States
  const [isPlaytesting, setIsPlaytesting] = useState(false);
  const [isPlaytestSolved, setIsPlaytestSolved] = useState(false);

  // Playtest runtime states
  const [playtestGrid, setPlaytestGrid] = useState<number[][]>([]);
  const [playtestPosition, setPlaytestPosition] = useState<Position>({
    x: 0,
    y: 0,
  });
  const [playtestCodeTabs, setPlaytestCodeTabs] = useState<CodeTab[]>([
    {
      id: "main",
      name: "main.js",
      content:
        "// Playtest Code\nfunction solveQuest() {\n  // Write code to test your custom level!\n  \n}\n\nsolveQuest();\n",
    },
  ]);
  const [playtestActiveTabId, setPlaytestActiveTabId] = useState("main");
  const [playtestIsRunning, setPlaytestIsRunning] = useState(false);
  const [playtestWin, setPlaytestWin] = useState(false);
  const [playtestHp, setPlaytestHp] = useState(100);
  const [playtestCoins, setPlaytestCoins] = useState(0);
  const [playtestCrystals, setPlaytestCrystals] = useState(0);
  const [playtestKeys, setPlaytestKeys] = useState(0);
  const [playtestChests, setPlaytestChests] = useState(0);
  const [playtestSwitches, setPlaytestSwitches] = useState(0);
  const [playtestHammers, setPlaytestHammers] = useState(0);
  const [playtestPushes, setPlaytestPushes] = useState(0);
  const [playtestError, setPlaytestError] = useState<string | null>(null);
  const [shakeTrigger, setShakeTrigger] = useState<number | undefined>(
    undefined,
  );

  // Protect route
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/?auth=login");
    }
  }, [user, authLoading, router]);

  // Load level if in edit mode
  useEffect(() => {
    let cancelled = false;
    if (editId && user) {
      queueMicrotask(() => {
        if (cancelled) return;
        setIsLoadingDraft(true);
        fetch(`/api/community-levels/${editId}`)
          .then((res) => {
            if (!res.ok) throw new Error("Draft not found or access denied");
            return res.json();
          })
          .then((data) => {
            if (cancelled) return;
            const cl = data.level;
            setLevelName(cl.name);
            setLevelDesc(cl.description);
            setIsPublished(cl.isPublished);
            setSelectedTheme(cl.mapData.rules?.theme || 1);

            const loadedGrid = cl.mapData.grid;
            setGrid(loadedGrid);
            setGridHeight(loadedGrid.length);
            setGridWidth(loadedGrid[0]?.length || 10);
          })
          .catch((err) => {
            if (cancelled) return;
            console.error(err);
            showToast("Failed to load level draft", "error");
            router.push("/community");
          })
          .finally(() => {
            if (!cancelled) {
              setIsLoadingDraft(false);
            }
          });
      });
    } else {
      // Initialize fresh grid
      queueMicrotask(() => {
        if (!cancelled) {
          resetGrid(gridWidth, gridHeight);
        }
      });
    }
    return () => {
      cancelled = true;
    };
  }, [editId, user]);

  // Handle grid size changes
  useEffect(() => {
    if (!editId) {
      resetGrid(gridWidth, gridHeight);
    }
  }, [gridWidth, gridHeight]);

  function resetGrid(w: number, h: number) {
    const newGrid: number[][] = [];
    for (let y = 0; y < h; y++) {
      const row: number[] = [];
      for (let x = 0; x < w; x++) {
        // Surround borders with walls (1) by default, route (0) inside
        if (x === 0 || y === 0 || x === w - 1 || y === h - 1) {
          row.push(1);
        } else {
          row.push(0);
        }
      }
      newGrid.push(row);
    }

    // Place initial start/exit default markers inside if size fits
    if (w > 2 && h > 2) {
      newGrid[1][1] = 2; // Start position
      newGrid[h - 2][w - 2] = 3; // Exit portal
    }
    setGrid(newGrid);
    setIsPlaytestSolved(false);
  }

  const handleTileDraw = (x: number, y: number) => {
    if (isPlaytesting) return;

    const nextGrid = grid.map((row) => [...row]);

    // Rule: Only 1 start position allowed. Clear any existing 2
    if (activePaintTile === 2) {
      for (let r = 0; r < nextGrid.length; r++) {
        for (let c = 0; c < nextGrid[r].length; c++) {
          if (nextGrid[r][c] === 2) nextGrid[r][c] = 0;
        }
      }
    }

    // Rule: Only 1 exit portal required. Clear any existing 3
    if (activePaintTile === 3) {
      for (let r = 0; r < nextGrid.length; r++) {
        for (let c = 0; c < nextGrid[r].length; c++) {
          if (nextGrid[r][c] === 3) nextGrid[r][c] = 0;
        }
      }
    }

    nextGrid[y][x] = activePaintTile;
    setGrid(nextGrid);
    setIsPlaytestSolved(false); // Reset solvability proof on changes
  };

  // Drag-to-draw mouse handlers
  const handleCellMouseDown = (x: number, y: number) => {
    setIsMouseDown(true);
    handleTileDraw(x, y);
  };

  const handleCellMouseEnter = (x: number, y: number) => {
    if (isMouseDown) {
      handleTileDraw(x, y);
    }
  };

  useEffect(() => {
    const handleGlobalMouseUp = () => setIsMouseDown(false);
    window.addEventListener("mouseup", handleGlobalMouseUp);
    return () => window.removeEventListener("mouseup", handleGlobalMouseUp);
  }, []);

  // Validation functions
  const countTile = (tileId: number): number => {
    let count = 0;
    for (let y = 0; y < grid.length; y++) {
      for (let x = 0; x < grid[y].length; x++) {
        if (grid[y][x] === tileId) count++;
      }
    }
    return count;
  };

  const findTileCoords = (tileId: number): Position | null => {
    for (let y = 0; y < grid.length; y++) {
      for (let x = 0; x < grid[y].length; x++) {
        if (grid[y][x] === tileId) return { x, y };
      }
    }
    return null;
  };

  // Basic BFS to see if Start and Exit are connected
  const checkPathExists = (): boolean => {
    const start = findTileCoords(2);
    const exit = findTileCoords(3);
    if (!start || !exit) return false;

    const queue: Position[] = [start];
    const visited = new Set<string>();
    visited.add(`${start.x},${start.y}`);

    const directions = [
      { x: 0, y: 1 },
      { x: 0, y: -1 },
      { x: 1, y: 0 },
      { x: -1, y: 0 },
    ];

    while (queue.length > 0) {
      const curr = queue.shift()!;
      if (curr.x === exit.x && curr.y === exit.y) return true;

      for (const dir of directions) {
        const nx = curr.x + dir.x;
        const ny = curr.y + dir.y;
        const key = `${nx},${ny}`;

        if (
          ny >= 0 &&
          ny < grid.length &&
          nx >= 0 &&
          nx < grid[ny].length &&
          !visited.has(key)
        ) {
          const tile = grid[ny][nx];
          // Wall (1) is impassable; anything else is passable for connectivity (doors, enemies can be cleared)
          if (tile !== 1) {
            visited.add(key);
            queue.push({ x: nx, y: ny });
          }
        }
      }
    }
    return false;
  };

  const validateMap = (): { valid: boolean; errors: string[] } => {
    const errors: string[] = [];

    // 1. One Start Position check
    const startCount = countTile(2);
    if (startCount !== 1) {
      errors.push(
        startCount === 0
          ? "Spawn point (🏁) is missing."
          : `Only 1 Spawn point is allowed (found ${startCount}).`,
      );
    }

    // 2. One Exit check
    const exitCount = countTile(3);
    if (exitCount !== 1) {
      errors.push(
        exitCount === 0
          ? "Exit door (🚪) is missing."
          : `Only 1 Exit door is allowed (found ${exitCount}).`,
      );
    }

    // 3. Empty map prevention
    let nonRouteOrWallCount = 0;
    for (let y = 0; y < grid.length; y++) {
      for (let x = 0; x < grid[y].length; x++) {
        if (
          grid[y][x] !== 0 &&
          grid[y][x] !== 1 &&
          grid[y][x] !== 2 &&
          grid[y][x] !== 3
        ) {
          nonRouteOrWallCount++;
        }
      }
    }
    if (nonRouteOrWallCount === 0) {
      errors.push(
        "The quest grid is empty! Place some challenges like keys, enemies, switches, or crystals.",
      );
    }

    // 4. Reachability path check
    if (startCount === 1 && exitCount === 1) {
      if (!checkPathExists()) {
        errors.push(
          "There is no path from the Start Position to the Exit. Break wall blockages!",
        );
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  };

  // Generate objectives dynamically based on placed tiles
  const buildMapData = () => {
    let keys = 0;
    let coins = 0;
    let crystals = 0;
    let enemies = 0;
    let switches = 0;
    let chests = 0;

    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        const tile = grid[r][c];
        if (tile === 7) keys++;
        if (tile === 10) coins++;
        if (tile === 14) crystals++;
        if (tile === 9) enemies++;
        if (tile === 12) switches++;
        if (tile === 11) chests++;
      }
    }

    const primaryObjectives: Objective[] = [];
    const secondaryObjectives: Objective[] = [];

    if (keys > 0) {
      primaryObjectives.push({
        type: "collect_keys",
        target: keys,
        description: `Collect all keys (${keys})`,
      });
    }
    if (switches > 0) {
      primaryObjectives.push({
        type: "activate_switches",
        target: switches,
        description: `Activate all energy switches (${switches})`,
      });
    }
    if (enemies > 0) {
      primaryObjectives.push({
        type: "defeat_enemies",
        target: enemies,
        description: `Defeat all patrol sentinels (${enemies})`,
      });
    }
    if (crystals > 0) {
      primaryObjectives.push({
        type: "collect_crystals",
        target: crystals,
        description: `Harvest all crystal shards (${crystals})`,
      });
    }

    if (coins > 0) {
      secondaryObjectives.push({
        type: "collect_coins",
        target: coins,
        description: `Gather gold coins (${coins})`,
      });
    }
    if (chests > 0) {
      secondaryObjectives.push({
        type: "open_chests",
        target: chests,
        description: `Open secret treasure chests (${chests})`,
      });
    }

    return {
      grid,
      primaryObjectives,
      secondaryObjectives,
      rules: {
        pushableRocks: true,
        collectibleKeys: true,
        lockedDoors: true,
        enemies: true,
        traps: true,
        coins: true,
        crystals: true,
        switches: true,
        chests: true,
        theme: selectedTheme,
      },
    };
  };

  // Save Draft (Only checks start/exit exist, does not check reachability or solvability)
  const handleSaveDraft = async () => {
    if (!levelName.trim()) {
      showToast("Please enter a name for your custom quest.", "error");
      return;
    }

    const startCount = countTile(2);
    const exitCount = countTile(3);

    if (startCount === 0 || exitCount === 0) {
      showToast(
        "Draft needs at least 1 Start Position and 1 Exit Goal.",
        "error",
      );
      return;
    }

    setIsSaving(true);
    const mapData = buildMapData();

    try {
      const url = editId
        ? `/api/community-levels/${editId}`
        : "/api/community-levels";
      const method = editId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: levelName,
          description: levelDesc,
          mapData,
          isPublished: false, // Save as draft
        }),
      });

      if (!res.ok) throw new Error("Failed to save level");

      const data = await res.json();
      showToast("Quest draft saved successfully!", "success");

      if (!editId && data.level?.id) {
        router.push(`/builder?id=${data.level.id}`);
      }
    } catch (err) {
      console.error(err);
      showToast("Failed to save level draft.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  // Publish Level (Requires complete validation and solvability playtest solve)
  const handlePublishLevel = async () => {
    const { valid, errors } = validateMap();
    if (!valid) {
      errors.forEach((err) => showToast(err, "error"));
      return;
    }

    if (!levelName.trim()) {
      showToast("Please enter a name for your custom quest.", "error");
      return;
    }

    if (!isPlaytestSolved) {
      showToast(
        "Level must be tested and successfully solved in Playtest Mode before publishing!",
        "error",
      );
      return;
    }

    setIsSaving(true);
    const mapData = buildMapData();

    try {
      const url = editId
        ? `/api/community-levels/${editId}`
        : "/api/community-levels";
      const method = editId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: levelName,
          description: levelDesc,
          mapData,
          isPublished: true, // Publish
        }),
      });

      if (!res.ok) throw new Error("Failed to publish level");

      showToast(
        "Your Quest has been published to the community board!",
        "success",
      );
      router.push("/community");
    } catch (err) {
      console.error(err);
      showToast("Failed to publish quest.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  // Unpublish level (make it draft again)
  const handleUnpublish = async () => {
    if (!editId) return;
    setIsSaving(true);
    try {
      const res = await fetch(`/api/community-levels/${editId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isPublished: false,
        }),
      });

      if (!res.ok) throw new Error("Failed to unpublish");

      setIsPublished(false);
      showToast("Level unpublished. Returned to drafts.", "success");
    } catch (err) {
      console.error(err);
      showToast("Error unpublishing level.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  // Playtest Console logic
  const handleStartPlaytest = () => {
    const { valid, errors } = validateMap();
    if (!valid) {
      errors.forEach((err) => showToast(err, "error"));
      return;
    }

    const start = findTileCoords(2);
    if (!start) return;

    setPlaytestGrid(grid.map((row) => [...row]));
    setPlaytestPosition(start);
    setPlaytestWin(false);
    setPlaytestHp(100);
    setPlaytestCoins(0);
    setPlaytestCrystals(0);
    setPlaytestKeys(0);
    setPlaytestChests(0);
    setPlaytestSwitches(0);
    setPlaytestHammers(0);
    setPlaytestPushes(0);
    setPlaytestError(null);
    setPlaytestIsRunning(false);

    setIsPlaytesting(true);
    showToast("Playtest Mode entered. Program your solution!", "info");
  };

  const isRunningRef = useRef(playtestIsRunning);
  useEffect(() => {
    isRunningRef.current = playtestIsRunning;
  }, [playtestIsRunning]);

  const handleRunPlaytest = async () => {
    if (playtestIsRunning) return;
    setPlaytestIsRunning(true);
    isRunningRef.current = true;
    setPlaytestWin(false);
    setPlaytestError(null);

    const startPos = findTileCoords(2);
    if (!startPos) return;

    // Build temporary map rules for simulation
    const mapData = buildMapData();
    const concatenatedCode = playtestCodeTabs
      .map((tab) => `// File: ${tab.name}\n${tab.content}`)
      .join("\n\n");

    const { actions, error, frames, reachedGoal } = executeCode(
      concatenatedCode,
      startPos,
      grid.map((row) => [...row]),
      mapData.rules,
      mapData.primaryObjectives,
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
      if (error) setPlaytestError(error);
      setPlaytestIsRunning(false);
      isRunningRef.current = false;
      return;
    }

    // Instantly reset visual state before playing frames
    setPlaytestPosition(startPos);
    setPlaytestGrid(grid.map((row) => [...row]));
    setPlaytestHp(100);
    setPlaytestCoins(0);
    setPlaytestCrystals(0);
    setPlaytestKeys(0);
    setPlaytestChests(0);
    setPlaytestSwitches(0);
    setPlaytestHammers(0);
    setPlaytestPushes(0);

    const MOVEMENT_DELAY = 300;
    let localPushes = 0;

    for (let i = 1; i < frames.length; i++) {
      if (!isRunningRef.current) break;

      const frame = frames[i];

      setPlaytestPosition(frame.position);
      setPlaytestGrid(frame.grid);
      setPlaytestHp(frame.hp);
      setPlaytestCoins(frame.coins);
      setPlaytestCrystals(frame.crystals);
      setPlaytestKeys(frame.keys);
      setPlaytestChests(frame.chestsOpened);
      setPlaytestSwitches(frame.switchesActivated);
      setPlaytestHammers(frame.hammers ?? 0);

      if (actions[i - 1] === "pushRock") {
        localPushes++;
        setPlaytestPushes(localPushes);
      }

      await new Promise((resolve) => setTimeout(resolve, MOVEMENT_DELAY));
    }

    if (!isRunningRef.current) {
      setPlaytestIsRunning(false);
      return;
    }

    if (error) {
      setPlaytestError(error);
      setShakeTrigger(Date.now());
      // Return player to start
      setPlaytestPosition(startPos);
      setPlaytestGrid(grid.map((row) => [...row]));
    } else if (reachedGoal) {
      setPlaytestWin(true);
      setIsPlaytestSolved(true);
      showToast("Playtest Solved! Level is now verified solvable.", "success");
    }

    setPlaytestIsRunning(false);
    isRunningRef.current = false;
  };

  const handleResetPlaytest = () => {
    setPlaytestIsRunning(false);
    isRunningRef.current = false;
    const start = findTileCoords(2);
    if (start) {
      setPlaytestPosition(start);
      setPlaytestGrid(grid.map((row) => [...row]));
    }
    setPlaytestWin(false);
    setPlaytestHp(100);
    setPlaytestCoins(0);
    setPlaytestCrystals(0);
    setPlaytestKeys(0);
    setPlaytestChests(0);
    setPlaytestSwitches(0);
    setPlaytestHammers(0);
    setPlaytestPushes(0);
    setPlaytestError(null);
  };

  const handleExitPlaytest = () => {
    handleResetPlaytest();
    setIsPlaytesting(false);
  };

  const getPlaytestObjectiveProgress = (type: string): number => {
    switch (type) {
      case "collect_keys":
        return playtestKeys;
      case "collect_coins":
        return playtestCoins;
      case "collect_crystals":
        return playtestCrystals;
      case "defeat_enemies": {
        let initialSentinels = 0;
        let currentSentinels = 0;
        for (let y = 0; y < grid.length; y++) {
          for (let x = 0; x < grid[y].length; x++) {
            if (grid[y][x] === 9) initialSentinels++;
            if (playtestGrid[y]?.[x] === 9) currentSentinels++;
          }
        }
        return initialSentinels - currentSentinels;
      }
      case "push_rocks":
        return playtestPushes;
      case "activate_switches":
        return playtestSwitches;
      case "open_chests":
        return playtestChests;
      default:
        return 0;
    }
  };

  if (authLoading || isLoadingDraft) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center flex-col gap-4 font-sans">
        <svg
          className="animate-spin h-8 w-8 text-emerald-450"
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
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
        <span className="text-sm font-semibold tracking-wider uppercase text-emerald-400 animate-pulse">
          Loading Architect Sanctum...
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0c1220] text-slate-200 flex flex-col font-sans selection:bg-yellow-500/30">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 flex flex-col lg:flex-row gap-6 relative z-10">
        {/* Left Panel: Level Settings */}
        <section className="w-full lg:w-80 shrink-0 flex flex-col gap-5">
          <div className="pixel-box bg-[#0a0f1d] p-5 border-4 border-black flex flex-col gap-4">
            <h2 className="font-retro text-xs text-yellow-400 tracking-wider uppercase border-b-2 border-black pb-2">
              Quest Blueprints
            </h2>

            {/* Title Input */}
            <div className="space-y-1">
              <label className="font-retro text-[8px] text-slate-400 uppercase tracking-widest block">
                Quest Name
              </label>
              <input
                type="text"
                placeholder="Enter quest title..."
                value={levelName}
                onChange={(e) => setLevelName(e.target.value)}
                maxLength={32}
                disabled={isPlaytesting}
                className="w-full px-3 py-2 bg-slate-950 border-2 border-black outline-none font-sans text-xs focus:border-yellow-400 transition-colors"
              />
            </div>

            {/* Description Input */}
            <div className="space-y-1">
              <label className="font-retro text-[8px] text-slate-400 uppercase tracking-widest block">
                Scroll Description
              </label>
              <textarea
                placeholder="Give a short story or programming hints..."
                value={levelDesc}
                onChange={(e) => setLevelDesc(e.target.value)}
                maxLength={140}
                disabled={isPlaytesting}
                rows={3}
                className="w-full px-3 py-2 bg-slate-950 border-2 border-black outline-none font-sans text-xs focus:border-yellow-400 transition-colors resize-none"
              />
            </div>

            {/* Grid Dimension Selectors */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-retro text-[8px] text-slate-400 uppercase tracking-widest block">
                  Grid Width
                </label>
                <select
                  value={gridWidth}
                  disabled={!!editId || isPlaytesting}
                  onChange={(e) => setGridWidth(Number(e.target.value))}
                  className="w-full px-2 py-1.5 bg-slate-950 border-2 border-black outline-none font-sans text-xs focus:border-yellow-400 cursor-pointer"
                >
                  {[14, 16, 18, 24, 26, 28, 30].map((sz) => (
                    <option key={sz} value={sz}>
                      {sz} Tiles
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="font-retro text-[8px] text-slate-400 uppercase tracking-widest block">
                  Grid Height
                </label>
                <select
                  value={gridHeight}
                  disabled={!!editId || isPlaytesting}
                  onChange={(e) => setGridHeight(Number(e.target.value))}
                  className="w-full px-2 py-1.5 bg-slate-950 border-2 border-black outline-none font-sans text-xs focus:border-yellow-400 cursor-pointer"
                >
                  {[8, 10, 12].map((sz) => (
                    <option key={sz} value={sz}>
                      {sz} Tiles
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Theme selector */}
            <div className="space-y-1">
              <label className="font-retro text-[8px] text-slate-400 uppercase tracking-widest block">
                Visual Theme
              </label>
              <div className="flex flex-col gap-1.5">
                {THEMES.map((th) => (
                  <button
                    key={th.id}
                    onClick={() => setSelectedTheme(th.id)}
                    disabled={isPlaytesting}
                    className={`w-full flex flex-col p-2 border-2 text-left transition-all ${
                      selectedTheme === th.id
                        ? "border-yellow-400 bg-yellow-950/20"
                        : "border-black bg-slate-900/60 hover:bg-slate-900"
                    }`}
                  >
                    <span className="font-retro text-[9px] text-white uppercase">
                      {th.name}
                    </span>
                    <span className="text-[8px] text-slate-450 italic mt-0.5">
                      {th.desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Controls */}
            <div className="flex flex-col gap-2 pt-2 border-t border-black/40">
              <button
                onClick={() => resetGrid(gridWidth, gridHeight)}
                disabled={isPlaytesting}
                className="pixel-btn bg-slate-900 border-2 border-black text-slate-300 hover:text-white py-1.5 text-[9px]"
              >
                Clear Board
              </button>

              <button
                onClick={handleStartPlaytest}
                disabled={isPlaytesting}
                className={`pixel-btn py-2 text-[9px] ${
                  isPlaytestSolved
                    ? "pixel-btn-emerald"
                    : "bg-blue-600 hover:bg-blue-500 text-white"
                }`}
              >
                {isPlaytestSolved ? "⚡ SOLVED! RETEST" : "▶️ PLAYTEST QUEST"}
              </button>
            </div>
          </div>

          {/* Builder Publishing States Card */}
          <div className="pixel-box bg-[#0a0f1d] p-5 border-4 border-black flex flex-col gap-3">
            <h3 className="font-retro text-[9px] text-slate-400 uppercase tracking-widest block mb-1">
              Publishing Options
            </h3>

            {editId && (
              <div className="px-3 py-1.5 border-2 border-black bg-slate-950 text-center mb-1">
                <span className="font-retro text-[8px] text-slate-500 block uppercase">
                  Status
                </span>
                <span
                  className={`font-retro text-[10px] uppercase block mt-0.5 ${isPublished ? "text-emerald-450" : "text-amber-500"}`}
                >
                  {isPublished ? "Published Board" : "Local Draft"}
                </span>
              </div>
            )}

            <button
              onClick={handleSaveDraft}
              disabled={isSaving || isPlaytesting}
              className="pixel-btn bg-slate-950 border-2 border-black hover:bg-slate-900 text-yellow-400 text-[9px] py-2"
            >
              {isSaving ? "Saving..." : editId ? "Update Draft" : "Save Draft"}
            </button>

            {isPublished && editId ? (
              <button
                onClick={handleUnpublish}
                disabled={isSaving || isPlaytesting}
                className="pixel-btn bg-red-950/40 hover:bg-red-950/70 border-2 border-black text-red-400 text-[9px] py-2"
              >
                {isSaving ? "Processing..." : "Unpublish Level"}
              </button>
            ) : (
              <button
                onClick={handlePublishLevel}
                disabled={isSaving || isPlaytesting || !isPlaytestSolved}
                className={`pixel-btn text-[9px] py-2 ${
                  isPlaytestSolved && !isPlaytesting
                    ? "pixel-btn-emerald"
                    : "opacity-40 cursor-not-allowed bg-slate-900 text-slate-500"
                }`}
              >
                {isSaving ? "Publishing..." : "Publish Level"}
              </button>
            )}

            {!isPlaytestSolved && (
              <p className="text-[9px] text-amber-500/80 font-retro uppercase tracking-widest text-center mt-1">
                ⚠️ Playtest Solved required to Publish!
              </p>
            )}
          </div>
        </section>

        {/* Center Panel: Grid Editor canvas */}
        <section className="flex-1 flex flex-col items-center justify-center bg-slate-950/80 border-4 border-black p-4 md:p-8 pixel-box relative min-h-[480px]">
          <div className="absolute top-3 left-4 font-retro text-[8px] text-slate-500 uppercase tracking-widest">
            {isPlaytesting
              ? "PLAYTEST ACTIVE (SIMULATION)"
              : "DESIGN DECK: CLICK AND DRAG TO PAINT"}
          </div>

          <div
            className="grid border-4 border-black bg-slate-950 p-1 select-none"
            style={{
              gridTemplateColumns: `repeat(${gridWidth}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${gridHeight}, minmax(0, 1fr))`,
              width: "100%",
              maxWidth: "500px",
              maxHeight: "55vh",
              aspectRatio: `${gridWidth} / ${gridHeight}`,
              margin: "0 auto",
            }}
          >
            {grid.map((row, y) =>
              row.map((tile, x) => {
                const isBorder =
                  x === 0 ||
                  y === 0 ||
                  x === gridWidth - 1 ||
                  y === gridHeight - 1;
                const def =
                  TILE_PALETTE.find((t) => t.id === tile) || TILE_PALETTE[0];

                return (
                  <button
                    key={`${x}-${y}`}
                    onMouseDown={() => handleCellMouseDown(x, y)}
                    onMouseEnter={() => handleCellMouseEnter(x, y)}
                    className={`aspect-square flex items-center justify-center text-xs md:text-sm border transition-all relative ${def.color} ${
                      isBorder
                        ? "opacity-75"
                        : "hover:scale-105 active:scale-95 z-10"
                    }`}
                    title={def.name}
                    type="button"
                  >
                    {/* Visual representative icon */}
                    <span className="image-rendering-pixelated select-none pointer-events-none">
                      {def.emoji}
                    </span>

                    {/* Cell coordinates tooltips in design deck */}
                    <span className="absolute bottom-0 right-0.5 text-[5px] text-slate-550/40 pointer-events-none select-none font-mono">
                      {x},{y}
                    </span>
                  </button>
                );
              }),
            )}
          </div>
        </section>

        {/* Right Panel: Tile Palette */}
        <section className="w-full lg:w-72 shrink-0 flex flex-col gap-4">
          <div className="pixel-box bg-[#0a0f1d] p-5 border-4 border-black flex flex-col gap-3 h-full">
            <h2 className="font-retro text-xs text-yellow-400 tracking-wider uppercase border-b-2 border-black pb-2">
              Tile Palette
            </h2>

            <div className="grid grid-cols-4 lg:grid-cols-2 gap-2 max-h-[300px] lg:max-h-none overflow-y-auto pr-1">
              {TILE_PALETTE.map((tile) => {
                const isActive = activePaintTile === tile.id;
                return (
                  <button
                    key={tile.id}
                    onClick={() => setActivePaintTile(tile.id)}
                    disabled={isPlaytesting}
                    className={`flex items-center gap-2 p-1.5 border-2 text-left select-none transition-all ${
                      isActive
                        ? "border-yellow-400 bg-yellow-950/20 shadow-inner"
                        : "border-black bg-slate-900/60 hover:bg-slate-900"
                    } ${isPlaytesting ? "opacity-30 cursor-not-allowed" : "cursor-pointer"}`}
                  >
                    <span className="text-sm select-none">{tile.emoji}</span>
                    <span className="font-retro text-[8px] text-slate-200 uppercase tracking-wide truncate">
                      {tile.name}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Display Active Tile Details */}
            <div className="border-t border-black/40 pt-3 mt-1 flex flex-col gap-1 bg-slate-950/50 p-2.5 border border-slate-900 rounded-lg">
              <span className="font-retro text-[8px] text-yellow-500 uppercase tracking-widest">
                Selected Tool
              </span>
              <span className="text-[10px] font-black text-white flex items-center gap-1.5 uppercase mt-0.5">
                {TILE_PALETTE.find((t) => t.id === activePaintTile)?.emoji}{" "}
                {TILE_PALETTE.find((t) => t.id === activePaintTile)?.name}
              </span>
              <p className="text-[9px] text-slate-450 leading-relaxed font-medium mt-1">
                {
                  TILE_PALETTE.find((t) => t.id === activePaintTile)
                    ?.description
                }
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Playtest Overlay/Console drawer */}
      {isPlaytesting && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex flex-col animate-in fade-in duration-200">
          {/* Top Panel controls */}
          <div className="h-14 bg-slate-900 border-b border-black flex items-center justify-between px-6 shrink-0">
            <div className="flex items-center gap-3">
              <span className="font-retro text-xs text-yellow-400 uppercase tracking-widest">
                🧪 PLAYTEST RUNTIME
              </span>
              <div className="h-4 w-px bg-slate-800" />
              <span className="text-[10px] font-bold text-slate-400 uppercase">
                Quest Name:{" "}
                <span className="text-white">
                  {levelName || "Untethered Blueprint"}
                </span>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleRunPlaytest}
                disabled={playtestIsRunning}
                className="flex items-center gap-1 bg-emerald-500 hover:bg-emerald-400 text-white font-retro text-[9px] px-3.5 py-1.5 shadow-md active:scale-95 cursor-pointer disabled:opacity-40"
              >
                ▶️ RUN CODE
              </button>

              <button
                onClick={handleResetPlaytest}
                disabled={playtestIsRunning}
                className="flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-retro text-[9px] px-3.5 py-1.5 shadow-md active:scale-95 cursor-pointer disabled:opacity-40"
              >
                🔄 RESET
              </button>

              <button
                onClick={handleExitPlaytest}
                className="flex items-center gap-1 bg-red-600 hover:bg-red-500 text-white font-retro text-[9px] px-3.5 py-1.5 shadow-md active:scale-95 cursor-pointer"
              >
                🚪 EXIT PLAYTEST
              </button>
            </div>
          </div>

          {/* Workspace Area: Full-screen Game Canvas with Floating Code Editor */}
          <div className="flex-1 w-full h-full relative select-none bg-slate-950 overflow-hidden">
            <GameCanvas
              position={playtestPosition}
              grid={playtestGrid}
              levelId="playtest"
              isRunning={playtestIsRunning}
              themeOverride={selectedTheme}
              shakeTrigger={shakeTrigger}
            />

            {/* Stats panel overlays */}
            <div className="absolute top-4 left-4 bg-slate-900/95 border-2 border-black p-3 flex flex-col gap-1 font-mono text-[9px] z-20 min-w-[120px]">
              <div className="flex items-center gap-1.5 text-rose-400">
                <span>❤️</span> HP:{" "}
                <span className="font-bold ml-auto">{playtestHp}%</span>
              </div>
              <div className="flex items-center gap-1.5 text-yellow-400">
                <span>🪙</span> Coins:{" "}
                <span className="font-bold ml-auto">{playtestCoins}</span>
              </div>
              <div className="flex items-center gap-1.5 text-fuchsia-400">
                <span>💎</span> Gems:{" "}
                <span className="font-bold ml-auto">{playtestCrystals}</span>
              </div>
              <div className="flex items-center gap-1.5 text-cyan-400">
                <span>🔑</span> Keys:{" "}
                <span className="font-bold ml-auto">{playtestKeys}</span>
              </div>
              <div className="flex items-center gap-1.5 text-teal-400 border-t border-slate-800 mt-1 pt-1">
                <span>🔨</span> Hammers:{" "}
                <span className="font-bold ml-auto">{playtestHammers}</span>
              </div>
              <div className="flex items-center gap-1.5 text-orange-400">
                <span>📦</span> Pushes:{" "}
                <span className="font-bold ml-auto">{playtestPushes}</span>
              </div>
            </div>

            {/* Floating Code Editor */}
            <CodeEditor
              tabs={playtestCodeTabs}
              activeTabId={playtestActiveTabId}
              onChangeTabs={setPlaytestCodeTabs}
              onChangeActiveTabId={setPlaytestActiveTabId}
              disabled={playtestIsRunning || playtestWin}
              activeLevel={{
                id: "playtest",
                name: levelName || "Untethered Blueprint",
                description: levelDesc || "Custom Quest Chamber",
                category: "community",
                primaryObjectives: buildMapData().primaryObjectives,
                secondaryObjectives: buildMapData().secondaryObjectives,
              }}
              getObjectiveProgress={getPlaytestObjectiveProgress}
            />

            {/* Success win overlay inside playtest */}
            {playtestWin && (
              <div className="absolute inset-0 bg-emerald-950/80 flex flex-col items-center justify-center p-6 text-center z-30 animate-in fade-in duration-300">
                <span className="text-4xl animate-bounce">🏆</span>
                <h3 className="font-retro text-lg text-emerald-400 uppercase tracking-widest mt-4">
                  Quest Solved!
                </h3>
                <p className="text-[11px] text-slate-300 max-w-sm mt-2 font-medium">
                  Congratulations! Your solution code successfully completed all
                  objectives. You are now authorized to publish this level.
                </p>
                <button
                  onClick={handleExitPlaytest}
                  className="pixel-btn pixel-btn-emerald py-2 px-6 mt-6 text-[10px]"
                >
                  Save & Exit Playtest
                </button>
              </div>
            )}

            {/* Runtime compiler error display */}
            {playtestError && (
              <div className="absolute bottom-4 left-4 right-4 bg-red-950/90 border-2 border-red-500/60 p-3.5 z-30 font-mono text-[10px] text-red-350 rounded-xl max-w-md animate-in slide-in-from-bottom duration-250">
                <p className="font-black uppercase tracking-wider text-red-400">
                  Compiler/Runtime Error:
                </p>
                <p className="mt-1 font-medium">{playtestError}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function LevelBuilder() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center flex-col gap-4 font-sans">
          <svg
            className="animate-spin h-8 w-8 text-emerald-450"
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
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
          <span className="text-sm font-semibold tracking-wider uppercase text-emerald-400 animate-pulse">
            Loading Architect Sanctum...
          </span>
        </div>
      }
    >
      <LevelBuilderContent />
    </Suspense>
  );
}
