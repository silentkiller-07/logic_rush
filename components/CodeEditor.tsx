'use client';

import React from 'react';

interface CodeEditorProps {
  code: string;
  onChange: (code: string) => void;
  disabled?: boolean;
}

export default function CodeEditor({ code, onChange, disabled }: CodeEditorProps) {
  return (
    <div className="flex flex-col h-full bg-slate-900/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 shadow-2xl overflow-hidden">
      <div className="bg-slate-800/80 px-4 py-3 border-b border-slate-700/50 flex items-center gap-2">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
          <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
        </div>
        <span className="text-slate-400 text-xs font-mono ml-2">script.js</span>
      </div>
      
      <div className="relative flex-grow p-4">
        <textarea
          value={code}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          placeholder="moveRight();&#10;moveRight();&#10;moveDown();"
          className="w-full h-full bg-transparent text-emerald-400 font-mono text-sm sm:text-base outline-none resize-none placeholder-slate-600 disabled:opacity-50 transition-opacity leading-relaxed"
          spellCheck={false}
        />
      </div>
      <div className="bg-slate-800/50 px-4 py-2 border-t border-slate-700/50">
        <p className="text-slate-500 text-xs font-mono">
          Commands: moveRight(); moveLeft(); moveUp(); moveDown();
        </p>
      </div>
    </div>
  );
}
