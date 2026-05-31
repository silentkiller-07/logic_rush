"use client";

import React from "react";

interface WinModalProps {
  isOpen: boolean;
  onPlayAgain: () => void;
  onNextLevel?: () => void;
  onBackToSelector: () => void;
  hasNextLevel: boolean;
}

export default function WinModal({
  isOpen,
  onPlayAgain,
  onNextLevel,
  onBackToSelector,
  hasNextLevel,
}: WinModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
      {/* Container */}
      <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-2xl max-w-md w-full text-center relative overflow-hidden animate-in zoom-in-95 duration-300">
        {/* Glow behind */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-48 h-48 bg-emerald-500/20 blur-[60px] rounded-full pointer-events-none" />

        {/* Big celebration emoji / trophy icon */}
        <div className="w-20 h-20 mx-auto mb-6 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center justify-center text-4xl shadow-lg shadow-emerald-500/10 animate-bounce">
          🏆
        </div>

        <h2 className="text-3xl font-black text-white tracking-tight">Quest Cleared!</h2>
        <p className="text-slate-400 text-sm mt-2 mb-8 font-medium">
          Congratulations! Your code compiled successfully and navigated the logic maze flawlessly.
        </p>

        {/* Action Buttons */}
        <div className="space-y-3">
          {hasNextLevel && onNextLevel && (
            <button
              onClick={onNextLevel}
              className="w-full bg-linear-to-r from-emerald-400 to-cyan-400 text-slate-950 font-black py-4 px-6 rounded-xl shadow-lg shadow-emerald-500/15 hover:shadow-emerald-500/25 transition-all duration-200 active:scale-98 cursor-pointer text-sm tracking-wide"
            >
              Advance to Next Quest
            </button>
          )}

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={onPlayAgain}
              className="bg-slate-800 hover:bg-slate-700/80 border border-slate-700/50 text-slate-200 font-bold py-3.5 px-4 rounded-xl transition-all active:scale-95 text-xs"
            >
              Replay Level
            </button>
            <button
              onClick={onBackToSelector}
              className="bg-slate-950/80 hover:bg-slate-900 border border-slate-850 text-slate-300 hover:text-slate-100 font-bold py-3.5 px-4 rounded-xl transition-all active:scale-95 text-xs"
            >
              Quest Selector
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
