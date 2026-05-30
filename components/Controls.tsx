"use client";

import React from "react";

interface ControlsProps {
  onRun: () => void;
  onReset: () => void;
  isRunning: boolean;
}

export default function Controls({ onRun, onReset, isRunning }: ControlsProps) {
  return (
    <div className="flex gap-4 w-full">
      <button
        onClick={onRun}
        disabled={isRunning}
        className="flex-1 bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-600 disabled:text-slate-400 text-white font-bold py-3 px-6 rounded-xl shadow-lg hover:shadow-emerald-500/25 transition-all active:scale-95 disabled:active:scale-100 flex items-center justify-center gap-2"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polygon points="5 3 19 12 5 21 5 3"></polygon>
        </svg>
        RUN
      </button>
      <button
        onClick={onReset}
        disabled={isRunning}
        className="flex-1 bg-slate-700 hover:bg-slate-600 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold py-3 px-6 rounded-xl shadow-lg transition-all active:scale-95 disabled:active:scale-100 flex items-center justify-center gap-2"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
          <path d="M3 3v5h5"></path>
        </svg>
        RESET
      </button>
    </div>
  );
}
