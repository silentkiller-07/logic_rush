"use client";

import React from "react";

interface WinModalProps {
  isOpen: boolean;
  onPlayAgain: () => void;
  onNextLevel?: () => void;
  onBackToSelector: () => void;
  hasNextLevel: boolean;
  stars?: number;
  stats?: {
    hp: number;
    coins: number;
    crystals: number;
    moves: number;
    lines: number;
  };
}

export default function WinModal({
  isOpen,
  onPlayAgain,
  onNextLevel,
  onBackToSelector,
  hasNextLevel,
  stars = 1,
  stats,
}: WinModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center z-50 p-4">
      {/* Container */}
      <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-2xl max-w-md w-full text-center relative overflow-hidden animate-in zoom-in-95 duration-300">
        {/* Glow behind */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-48 h-48 bg-emerald-500/20 blur-[60px] rounded-full pointer-events-none" />

        {/* Big celebration emoji / trophy icon */}
        <div className="w-16 h-16 mx-auto mb-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center justify-center text-3xl shadow-lg shadow-emerald-500/10">
          🏆
        </div>

        <h2 className="text-3xl font-black text-white tracking-tight">Quest Cleared!</h2>
        
        {/* Stars Display */}
        <div className="flex justify-center gap-2 my-4">
          {[1, 2, 3].map((star) => (
            <span
              key={star}
              className={`text-3xl transition-transform duration-500 ${
                star <= stars
                  ? "text-amber-400 scale-110 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)] animate-pulse"
                  : "text-slate-700 scale-90"
              }`}
            >
              ★
            </span>
          ))}
        </div>

        {stats && (
          <div className="grid grid-cols-2 gap-3 my-6 p-4 bg-slate-950/60 rounded-2xl border border-slate-800 text-left text-xs font-semibold text-slate-400">
            <div className="flex items-center gap-1.5">
              <span className="text-sm">❤️</span> HP Remaining:
              <span className="text-slate-200 ml-auto font-bold">{stats.hp}%</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm">🪙</span> Coins:
              <span className="text-slate-200 ml-auto font-bold">{stats.coins}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm">💎</span> Crystals:
              <span className="text-slate-200 ml-auto font-bold">{stats.crystals}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm">👣</span> Moves:
              <span className="text-slate-200 ml-auto font-bold">{stats.moves}</span>
            </div>
            <div className="flex items-center gap-1.5 col-span-2 border-t border-slate-800/80 pt-2 mt-1">
              <span className="text-sm">💻</span> Lines of Code:
              <span className="text-slate-200 ml-auto font-bold">{stats.lines} lines</span>
            </div>
          </div>
        )}

        <p className="text-slate-400 text-xs mb-6 font-medium leading-relaxed">
          Your code compiled successfully and cleared the environment objectives!
        </p>

        {/* Action Buttons */}
        <div className="space-y-3">
          {hasNextLevel && onNextLevel && (
            <button
              onClick={onNextLevel}
              className="w-full bg-linear-to-r from-emerald-400 to-cyan-400 text-slate-950 font-black py-3.5 px-6 rounded-xl shadow-lg shadow-emerald-500/15 hover:shadow-emerald-500/25 transition-all duration-200 active:scale-98 cursor-pointer text-sm tracking-wide"
            >
              Advance to Next Quest
            </button>
          )}

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={onPlayAgain}
              className="bg-slate-800 hover:bg-slate-700/80 border border-slate-700/50 text-slate-200 font-bold py-3 px-4 rounded-xl transition-all active:scale-95 text-xs cursor-pointer"
            >
              Replay Level
            </button>
            <button
              onClick={onBackToSelector}
              className="bg-slate-950/80 hover:bg-slate-900 border border-slate-850 text-slate-300 hover:text-slate-100 font-bold py-3 px-4 rounded-xl transition-all active:scale-95 text-xs cursor-pointer"
            >
              Quest Selector
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
