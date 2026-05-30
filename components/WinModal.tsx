'use client';

import React from 'react';

interface WinModalProps {
  isOpen: boolean;
  onPlayAgain: () => void;
}

export default function WinModal({ isOpen, onPlayAgain }: WinModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-700 p-8 rounded-3xl shadow-2xl max-w-sm w-full text-center animate-in fade-in zoom-in duration-300">
        <div className="text-6xl mb-4">🎉</div>
        <h2 className="text-3xl font-bold text-white mb-2">Level Complete</h2>
        <p className="text-slate-400 mb-8">You reached the destination.</p>
        
        <button
          onClick={onPlayAgain}
          className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold py-4 px-6 rounded-xl shadow-lg shadow-emerald-500/25 transition-all active:scale-95"
        >
          Play Again
        </button>
      </div>
    </div>
  );
}
