"use client";

import React from "react";
import Image from "next/image";
import { ALL_LEVELS } from "@/config/levels";
import { useAuth } from "./AuthContext";

interface LevelSelectorProps {
  unlockedLevels: number[];
  completedLevels: number[];
  onSelectLevel: (levelId: number) => void;
}

export default function LevelSelector({
  unlockedLevels = [1],
  completedLevels = [],
  onSelectLevel,
}: LevelSelectorProps) {
  const { user } = useAuth();

  const progressPercent =
    ALL_LEVELS.length > 0
      ? Math.round((completedLevels.length / ALL_LEVELS.length) * 100)
      : 0;

  // Determine the current playable level (lowest unlocked level that is not completed)
  const activeLevelId = 
    ALL_LEVELS.find((lvl) => unlockedLevels.includes(lvl.id as number) && !completedLevels.includes(lvl.id as number))?.id ||
    Math.max(...unlockedLevels, 1);

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 px-4 py-6 font-sans relative z-10 selection:bg-yellow-500/30">
      
      {/* Header and Summary stats in a stone/dark pixel box */}
      <div className="pixel-box p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 bg-[#0a0f1d] border-4 border-black">
        <div className="text-center md:text-left space-y-1">
          <h2 className="font-retro text-base sm:text-lg text-yellow-400 text-pixel-shadow-gold tracking-wider uppercase">
            Adventure Campaign
          </h2>
          <p className="font-retro text-[8px] sm:text-[9px] text-emerald-450 uppercase tracking-widest mt-1">
            Welcome, <span className="text-white font-bold">{user?.name || "Explorer"}</span>! Program your escape path.
          </p>
        </div>

        {/* Stats Blocks */}
        <div className="flex flex-wrap justify-center items-center gap-4">
          <div className="px-4 py-2 border-2 border-black bg-[#081a11] text-center min-w-[90px] shadow-[2px_2px_0px_#000]">
            <span className="font-retro text-[7px] text-slate-500 uppercase tracking-wider block">
              Completed
            </span>
            <span className="font-retro text-xs text-emerald-400 block mt-1">
              {completedLevels.length}
            </span>
          </div>
          <div className="px-4 py-2 border-2 border-black bg-[#0f243a] text-center min-w-[90px] shadow-[2px_2px_0px_#000]">
            <span className="font-retro text-[7px] text-slate-500 uppercase tracking-wider block">
              Unlocked
            </span>
            <span className="font-retro text-xs text-cyan-400 block mt-1">
              {unlockedLevels.length}
            </span>
          </div>
          <div className="px-4 py-2 border-2 border-black bg-[#1f2937] text-center min-w-[90px] shadow-[2px_2px_0px_#000]">
            <span className="font-retro text-[7px] text-slate-500 uppercase tracking-wider block">
              Quests
            </span>
            <span className="font-retro text-xs text-white block mt-1">
              {ALL_LEVELS.length}
            </span>
          </div>
        </div>
      </div>

      {/* Progress XP Bar */}
      <div className="pixel-box bg-[#0a0f1d] p-4 flex flex-col gap-2 border-4 border-black w-full overflow-hidden">
        <div className="flex flex-col sm:flex-row gap-2 sm:items-center justify-between font-retro text-[9px] uppercase tracking-widest text-slate-400">
          <span>Campaign Progression (XP)</span>
          <span className="text-emerald-450">{progressPercent}% Completed</span>
        </div>
        
        {/* Retro XP container */}
        <div className="w-full h-6 bg-slate-950 border-2 border-black p-0.5">
          <div
            className="h-full bg-linear-to-r from-emerald-600 to-emerald-400 border-r-2 border-emerald-300 transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Level Selection Cards Grid */}
      <div className="space-y-4">
        <h3 className="font-retro text-xs text-slate-350 tracking-wider uppercase">
          Select Quest Chamber
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ALL_LEVELS.map((lvl) => {
            const isCompleted = completedLevels.includes(lvl.id as number);
            const isUnlocked = unlockedLevels.includes(lvl.id as number);
            const isActive = lvl.id === activeLevelId;

            // Box class styling
            let boxClass = "bg-[#080d1a] border-slate-900 opacity-40 cursor-not-allowed";
            if (isCompleted) {
              boxClass = "bg-[#091f15] border-emerald-950 hover:bg-[#0b2b1d] cursor-pointer";
            } else if (isActive) {
              boxClass = "bg-[#1f1a09] border-yellow-600 hover:bg-[#2b240d] cursor-pointer shadow-[0_0_12px_rgba(250,204,21,0.15)] animate-in fade-in duration-200";
            } else if (isUnlocked) {
              boxClass = "bg-[#0a1424] border-slate-800 hover:bg-[#0f1d35] cursor-pointer";
            }

            return (
              <button
                key={lvl.id}
                disabled={!isUnlocked}
                onClick={() => onSelectLevel(lvl.id as number)}
                className={`group relative text-left p-5 border-4 flex flex-col justify-between min-h-[260px] transition-all shadow-[4px_4px_0px_#000000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_#000000] active:translate-x-[4px] active:translate-y-[4px] active:shadow-[0px_0px_0px_#000000] ${boxClass}`}
              >
                <div className="w-full">
                  {/* Sample Level Placeholder Image */}
                  <div className="w-full h-24 bg-slate-950 border-2 border-black relative overflow-hidden mb-3.5 flex items-center justify-center">
                    <div className="absolute inset-0 pixel-grid-bg opacity-15" />
                    <Image
                      src="/buddy.png"
                      alt="Quest Preview"
                      width={168}
                      height={190}
                      className={`h-11 w-auto object-contain image-rendering-pixelated transition-transform duration-300 group-hover:scale-110 ${
                        !isUnlocked ? "brightness-[0.25] contrast-150" : ""
                      }`}
                    />
                    {/* Grid texture inside image box */}
                    <div className="absolute top-1 left-1 font-retro text-[6px] text-slate-500 uppercase tracking-widest">
                      PREVIEW
                    </div>
                  </div>

                  {/* Badge: Locked/Completed/Active */}
                  <div className="flex items-center justify-between w-full">
                    <span className="font-retro text-[8px] text-slate-500 uppercase tracking-widest">
                      Quest {String(lvl.id).padStart(2, "0")}
                    </span>

                    {/* Status Badge */}
                    <div>
                      {isCompleted ? (
                        <span className="font-retro text-[7px] bg-emerald-500/20 text-emerald-400 border border-emerald-500 py-0.5 px-1.5 uppercase">
                          COMPLETED
                        </span>
                      ) : isActive ? (
                        <span className="font-retro text-[7px] bg-yellow-500/25 text-yellow-400 border border-yellow-500 py-0.5 px-1.5 uppercase tracking-widest animate-pulse">
                          ACTIVE
                        </span>
                      ) : isUnlocked ? (
                        <span className="font-retro text-[7px] bg-cyan-500/20 text-cyan-400 border border-cyan-500 py-0.5 px-1.5 uppercase">
                          UNLOCKED
                        </span>
                      ) : (
                        <span className="font-retro text-[7px] bg-slate-900 text-slate-500 border border-slate-700 py-0.5 px-1.5 uppercase">
                          LOCKED
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & Description */}
                  <h4 className="font-retro text-xs text-white uppercase tracking-wider mt-3">
                    {lvl.name}
                  </h4>
                  
                  {isUnlocked ? (
                    <p className="text-[11px] text-slate-400 mt-2 font-medium leading-relaxed line-clamp-3">
                      {lvl.description}
                    </p>
                  ) : (
                    <p className="text-[11px] text-slate-600 mt-2 font-medium italic">
                      This level is locked. Uncover preceding scrolls.
                    </p>
                  )}
                </div>

                {/* Level Footer Details */}
                <div className="w-full mt-4 flex items-center justify-between border-t border-black/40 pt-3 text-[8px] font-retro uppercase tracking-widest text-slate-500">
                  <span>
                    {lvl.rules.enemies || lvl.rules.traps
                      ? "⚡ HAZARDS"
                      : lvl.rules.collectibleKeys
                        ? "🔑 KEYS"
                        : lvl.rules.pushableRocks
                          ? "📦 ROCKS"
                          : "🗺️ MAZE"}
                  </span>
                  
                  {isUnlocked && (
                    <span className="text-yellow-400 group-hover:underline">
                      PLAY →
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
