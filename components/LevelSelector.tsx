"use client";

import React from "react";
import { ALL_LEVELS, Level } from "@/config/levels";
import { useAuth } from "./AuthContext";

interface LevelSelectorProps {
  unlockedLevels: number[];
  completedLevels: number[];
  categoryProgress: { easy: number; medium: number; advanced: number };
  onSelectLevel: (levelId: number) => void;
}

export default function LevelSelector({
  unlockedLevels = [1],
  completedLevels = [],
  categoryProgress = { easy: 0, medium: 0, advanced: 0 },
  onSelectLevel,
}: LevelSelectorProps) {
  const { user } = useAuth();

  const easyLevels = ALL_LEVELS.filter((lvl) => lvl.category === "easy");
  const mediumLevels = ALL_LEVELS.filter((lvl) => lvl.category === "medium");
  const advancedLevels = ALL_LEVELS.filter((lvl) => lvl.category === "advanced");

  const renderCategory = (
    title: string,
    levels: Level[],
    colorClass: string,
    badgeClass: string,
    progress: number
  ) => {
    return (
      <div className="space-y-6">
        {/* Category Header */}
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-3">
            <h3 className={`text-xl font-bold ${colorClass} tracking-wide`}>{title}</h3>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${badgeClass} uppercase tracking-wider`}>
              Levels {levels[0].id}–{levels[levels.length - 1].id}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Progress:</span>
            <span className="text-sm font-extrabold text-slate-200">{progress}%</span>
            {/* Progress bar mini */}
            <div className="w-20 h-1.5 bg-slate-900 border border-slate-800 rounded-full overflow-hidden hidden sm:block">
              <div
                className={`h-full bg-linear-to-r ${
                  title.toLowerCase().startsWith("easy")
                    ? "from-emerald-400 to-teal-400"
                    : title.toLowerCase().startsWith("medium")
                    ? "from-amber-400 to-orange-400"
                    : "from-rose-400 to-purple-400"
                }`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Level Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
          {levels.map((lvl) => {
            const isCompleted = completedLevels.includes(lvl.id);
            const isUnlocked = unlockedLevels.includes(lvl.id);

            return (
              <button
                key={lvl.id}
                disabled={!isUnlocked}
                onClick={() => onSelectLevel(lvl.id)}
                className={`group relative text-left p-5 rounded-2xl border transition-all duration-300 flex flex-col justify-between min-h-[170px] cursor-pointer ${
                  isCompleted
                    ? "bg-emerald-950/20 border-emerald-500/30 hover:border-emerald-500 shadow-md shadow-emerald-950/10"
                    : isUnlocked
                    ? "bg-slate-900/60 border-slate-800 hover:border-cyan-500/80 hover:bg-slate-900 hover:shadow-lg hover:shadow-cyan-950/10"
                    : "bg-slate-950/40 border-slate-900/80 opacity-50 cursor-not-allowed"
                }`}
              >
                {/* Background glow for unlocked */}
                {isUnlocked && !isCompleted && (
                  <div className="absolute inset-0 bg-linear-to-tr from-cyan-500/0 to-cyan-500/5 opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity duration-300 pointer-events-none" />
                )}

                {/* Level Title and Status Icon */}
                <div className="flex items-start justify-between w-full gap-2">
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-bold text-slate-500 tracking-wider uppercase">
                      Quest {String(lvl.id).padStart(2, "0")}
                    </span>
                    <h4 className="text-sm font-black text-slate-100 tracking-tight truncate mt-0.5" title={lvl.name}>
                      {lvl.name}
                    </h4>
                    {isUnlocked ? (
                      <p className="text-[10px] font-semibold text-slate-400 mt-1 line-clamp-3 leading-snug">
                        {lvl.description}
                      </p>
                    ) : (
                      <p className="text-[10px] font-semibold text-slate-500 italic mt-1 leading-snug">
                        Locked by campaign progress.
                      </p>
                    )}
                  </div>

                  {/* Status Indicator */}
                  <div className="shrink-0">
                    {isCompleted ? (
                      <div className="w-6 h-6 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                        </svg>
                      </div>
                    ) : isUnlocked ? (
                      <div className="w-6 h-6 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z" />
                        </svg>
                      </div>
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-slate-950/80 border border-slate-905 flex items-center justify-center text-slate-600">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
                        </svg>
                      </div>
                    )}
                  </div>
                </div>

                {/* Level Detail Label */}
                <div className="w-full mt-4 flex items-center justify-between text-slate-400">
                  <span className="text-[9px] font-bold tracking-wider uppercase opacity-75">
                    {lvl.rules.enemies || lvl.rules.traps
                      ? "Danger Zone"
                      : lvl.rules.collectibleKeys
                      ? "Keys & Doors"
                      : lvl.rules.pushableRocks
                      ? "Rocks & Push"
                      : "Navigation"}
                  </span>
                  {isUnlocked && !isCompleted && (
                    <span className="text-[9px] font-extrabold text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300 uppercase tracking-widest">
                      Quest →
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-12 px-4 py-8">
      {/* Header and Summary stats */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 bg-slate-900/30 p-6 md:p-8 rounded-3xl border border-slate-800/80 backdrop-blur-md">
        <div>
          <h2 className="text-3xl font-black text-white tracking-tight">Quest Directory</h2>
          <p className="text-slate-400 text-sm mt-1 font-medium">
            Welcome, <span className="text-emerald-400 font-bold">{user?.name}</span>! Select an unlocked level to write logic and navigate the maze.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <div className="px-5 py-3 rounded-2xl bg-slate-950/80 border border-slate-900 text-center min-w-[100px]">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Completed</span>
            <span className="text-2xl font-black text-emerald-400">{completedLevels.length}</span>
          </div>
          <div className="px-5 py-3 rounded-2xl bg-slate-950/80 border border-slate-900 text-center min-w-[100px]">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Unlocked</span>
            <span className="text-2xl font-black text-cyan-400">{unlockedLevels.length}</span>
          </div>
          <div className="px-5 py-3 rounded-2xl bg-slate-950/80 border border-slate-900 text-center min-w-[100px]">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Total Levels</span>
            <span className="text-2xl font-black text-white">{ALL_LEVELS.length}</span>
          </div>
        </div>
      </div>

      {/* Group categories */}
      <div className="space-y-12">
        {renderCategory(
          "Easy Mode",
          easyLevels,
          "text-emerald-400",
          "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
          categoryProgress.easy
        )}

        {renderCategory(
          "Medium Mode",
          mediumLevels,
          "text-amber-400",
          "bg-amber-500/10 text-amber-400 border border-amber-500/20",
          categoryProgress.medium
        )}

        {renderCategory(
          "Advanced Mode",
          advancedLevels,
          "text-rose-400",
          "bg-rose-500/10 text-rose-400 border border-rose-500/20",
          categoryProgress.advanced
        )}
      </div>
    </div>
  );
}
