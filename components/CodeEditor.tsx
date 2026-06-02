"use client";

import React, { useState, useEffect, useRef } from "react";

interface CodeEditorProps {
  code: string;
  onChange: (code: string) => void;
  disabled?: boolean;
}

const ALL_COMMANDS = [
  { name: "moveRight()", desc: "Move right" },
  { name: "moveLeft()", desc: "Move left" },
  { name: "moveUp()", desc: "Move up" },
  { name: "moveDown()", desc: "Move down" },
  { name: "collectKey()", desc: "Collect key" },
  { name: "openDoor()", desc: "Unlock door" },
  { name: "fightSentinel()", desc: "Defeat sentinel" },
  { name: "collectCoin()", desc: "Collect coin" },
  { name: "openChest()", desc: "Open chest" },
  { name: "activateSwitch()", desc: "Trigger switch" },
  { name: "rescueNPC()", desc: "Rescue NPC" },
  { name: "collectCrystal()", desc: "Harvest crystal" },
  { name: "consumeFood()", desc: "Consume food (+30 HP)" },
  { name: "pushRock()", desc: "Push rock" },
  { name: "isWallAhead()", desc: "Check wall ahead" },
  { name: "isTrapAhead()", desc: "Check trap ahead" },
  { name: "isSentinelAhead()", desc: "Check sentinel ahead" },
  { name: "isKeyAhead()", desc: "Check key ahead" },
  { name: "isDoorAhead()", desc: "Check door ahead" },
  { name: "isRockAhead()", desc: "Check rock ahead" },
  { name: "isChestAhead()", desc: "Check chest ahead" },
  { name: "isSwitchAhead()", desc: "Check switch ahead" },
  { name: "isNPCAhead()", desc: "Check NPC ahead" },
  { name: "isCrystalAhead()", desc: "Check crystal ahead" },
  { name: "isFoodAhead()", desc: "Check food ahead" },
  { name: "getHP()", desc: "Get health (0-100)" },
  { name: "getCoinsCount()", desc: "Get coins count" },
  { name: "getKeysCount()", desc: "Get keys count" }
];

export default function CodeEditor({
  code,
  onChange,
  disabled,
}: CodeEditorProps) {
  const [suggestions, setSuggestions] = useState<typeof ALL_COMMANDS>([]);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const [caretCoords, setCaretCoords] = useState<{ top: number; left: number }>({ top: 0, left: 0 });

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  const updateSuggestions = () => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const caret = textarea.selectionStart;
    const textUpToCaret = code.slice(0, caret);

    // Extract the word being typed before caret (must be a prefix of alphabetical characters)
    const currentWordMatch = textUpToCaret.match(/[a-zA-Z_]+$/);
    const currentWord = currentWordMatch ? currentWordMatch[0] : "";

    if (currentWord.length > 0) {
      const filtered = ALL_COMMANDS.filter((cmd) =>
        cmd.name.toLowerCase().startsWith(currentWord.toLowerCase())
      );

      if (filtered.length > 0) {
        setSuggestions(filtered);
        setShowSuggestions(true);
        setActiveIndex(0);

        // Calculate cursor grid index in textarea
        const lines = textUpToCaret.split("\n");
        const row = lines.length - 1;
        const col = lines[lines.length - 1].length;

        // Monospace caret estimation: character width ~8.4px, line height ~22px
        const scrollTop = textarea.scrollTop;
        const scrollLeft = textarea.scrollLeft;

        // Position suggestions box slightly below caret (24px line offset)
        const estimatedTop = row * 22 + 24 - scrollTop;
        const estimatedLeft = (col - currentWord.length) * 8.4 + 16 - scrollLeft;

        setCaretCoords({
          top: Math.max(16, Math.min(estimatedTop, textarea.clientHeight - 180)),
          left: Math.max(16, Math.min(estimatedLeft, textarea.clientWidth - 260)),
        });
      } else {
        setShowSuggestions(false);
      }
    } else {
      setShowSuggestions(false);
    }
  };

  // Close suggestion list on clicking outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(e.target as Node) &&
        textareaRef.current &&
        !textareaRef.current.contains(e.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleSelectSuggestion = (suggestionName: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const caret = textarea.selectionStart;
    const textUpToCaret = code.slice(0, caret);
    const currentWordMatch = textUpToCaret.match(/[a-zA-Z_]+$/);
    if (!currentWordMatch) return;

    const wordLength = currentWordMatch[0].length;
    const start = caret - wordLength;
    const end = caret;

    const newCode = code.slice(0, start) + suggestionName + code.slice(end);
    onChange(newCode);

    const newCaretPos = start + suggestionName.length;
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(newCaretPos, newCaretPos);
      setShowSuggestions(false);
    }, 0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (showSuggestions && suggestions.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % suggestions.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length);
      } else if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        handleSelectSuggestion(suggestions[activeIndex].name);
      } else if (e.key === "Escape") {
        e.preventDefault();
        setShowSuggestions(false);
      }
    }
  };

  const handleSelectionOrEvent = () => {
    setTimeout(updateSuggestions, 10);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 shadow-2xl overflow-hidden relative">
      <div className="bg-slate-800/80 px-4 py-3 border-b border-slate-700/50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
          </div>
          <span className="text-slate-400 text-xs font-mono ml-2">script.js</span>
        </div>
        <span className="text-[10px] text-slate-500 font-mono">Press Esc to dismiss autocomplete</span>
      </div>

      <div className="relative grow p-4">
        <textarea
          ref={textareaRef}
          value={code}
          onChange={(e) => {
            onChange(e.target.value);
            handleSelectionOrEvent();
          }}
          onKeyDown={handleKeyDown}
          onKeyUp={handleSelectionOrEvent}
          onSelect={handleSelectionOrEvent}
          onScroll={handleSelectionOrEvent}
          disabled={disabled}
          placeholder="function solveQuest() {&#10;  moveRight();&#10;}"
          className="w-full h-full bg-transparent text-emerald-400 font-mono text-sm sm:text-base outline-none resize-none placeholder-slate-650 disabled:opacity-50 transition-opacity leading-relaxed"
          spellCheck={false}
        />

        {/* Suggestion list popover */}
        {showSuggestions && suggestions.length > 0 && (
          <div
            ref={suggestionsRef}
            className="absolute bg-slate-950/95 border border-slate-800 rounded-xl shadow-2xl p-1.5 z-50 min-w-[240px] max-w-[320px] backdrop-blur-md max-h-[160px] overflow-y-auto select-none"
            style={{
              top: caretCoords.top,
              left: caretCoords.left,
            }}
          >
            {suggestions.map((s, idx) => (
              <div
                key={s.name}
                onClick={() => handleSelectSuggestion(s.name)}
                className={`flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer transition-colors ${
                  idx === activeIndex
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/25"
                    : "text-slate-400 hover:bg-slate-900/60 hover:text-slate-200"
                }`}
              >
                <span>{s.name}</span>
                <span className="text-[9px] text-slate-500 italic ml-2">{s.desc}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
