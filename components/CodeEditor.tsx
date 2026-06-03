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
  { name: "getKeysCount()", desc: "Get keys count" },
  { name: "collectHammer()", desc: "Collect hammer" },
  { name: "breakRock()", desc: "Smash adjacent rock" },
  { name: "isHammerAhead()", desc: "Check hammer ahead" },
  { name: "getHammersCount()", desc: "Get hammers count" }
];

export default function CodeEditor({
  code,
  onChange,
  disabled,
}: CodeEditorProps) {
  const [suggestions, setSuggestions] = useState<typeof ALL_COMMANDS>([]);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const [currentTypedWord, setCurrentTypedWord] = useState<string>("");
  const [caretCoords, setCaretCoords] = useState<{ top: number; left: number }>({ top: 0, left: 0 });

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  // Exact Caret Coordinate Calculator using a Mirror Div
  const getCaretCoordinates = (textarea: HTMLTextAreaElement, caretPos: number) => {
    const text = textarea.value;
    const properties = [
      'direction',
      'boxSizing',
      'width',
      'height',
      'overflowX',
      'overflowY',
      'borderTopWidth',
      'borderRightWidth',
      'borderBottomWidth',
      'borderLeftWidth',
      'borderStyle',
      'paddingTop',
      'paddingRight',
      'paddingBottom',
      'paddingLeft',
      'fontStyle',
      'fontVariant',
      'fontWeight',
      'fontStretch',
      'fontSize',
      'fontSizeAdjust',
      'lineHeight',
      'fontFamily',
      'textAlign',
      'textTransform',
      'textIndent',
      'textDecoration',
      'letterSpacing',
      'wordSpacing',
      'tabSize',
      'MozTabSize'
    ];

    const div = document.createElement('div');
    div.id = 'input-textarea-caret-position-mirror-div';
    document.body.appendChild(div);

    const style = div.style;
    const computed = window.getComputedStyle(textarea);

    style.position = 'absolute';
    style.visibility = 'hidden';
    style.whiteSpace = 'pre-wrap';
    style.wordWrap = 'break-word';

    properties.forEach(prop => {
      style[prop as any] = computed[prop as any];
    });

    div.textContent = text.substring(0, caretPos);

    const span = document.createElement('span');
    span.textContent = text.substring(caretPos) || '.';
    div.appendChild(span);

    // Calculate coordinates factoring scroll offsets
    const top = span.offsetTop + parseInt(computed.borderTopWidth) - textarea.scrollTop;
    const left = span.offsetLeft + parseInt(computed.borderLeftWidth) - textarea.scrollLeft;

    document.body.removeChild(div);

    return { top, left };
  };

  const updateSuggestions = () => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const caret = textarea.selectionStart;
    const textUpToCaret = code.slice(0, caret);

    const currentWordMatch = textUpToCaret.match(/[a-zA-Z_]+$/);
    const currentWord = currentWordMatch ? currentWordMatch[0] : "";
    setCurrentTypedWord(currentWord);

    if (currentWord.length > 0) {
      const filtered = ALL_COMMANDS.filter((cmd) =>
        cmd.name.toLowerCase().startsWith(currentWord.toLowerCase())
      );

      if (filtered.length > 0) {
        setSuggestions(filtered);
        setShowSuggestions(true);
        setActiveIndex((prev) => (prev < filtered.length ? prev : 0));

        // Get exact pixel location of cursor
        const { top, left } = getCaretCoordinates(textarea, caret);
        setCaretCoords({ top, left });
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
        <span className="text-[10px] text-slate-500 font-mono">Press Tab / Enter to autocomplete</span>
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
          className="w-full h-full bg-transparent text-emerald-400 font-mono text-sm sm:text-base outline-none resize-none placeholder-slate-650 disabled:opacity-50 transition-opacity leading-relaxed relative z-20"
          spellCheck={false}
        />

        {/* Suggestive Inline Ghost Suffix (like GitHub Copilot) */}
        {showSuggestions && suggestions.length > 0 && currentTypedWord && (
          <span
            className="absolute text-slate-550 font-mono text-sm sm:text-base pointer-events-none select-none z-10 animate-pulse"
            style={{
              top: caretCoords.top + 16, // Factor padding offset
              left: caretCoords.left + 16,
            }}
          >
            {suggestions[activeIndex].name.slice(currentTypedWord.length)}
          </span>
        )}

        {/* Suggestion list popover (VS Code Dropdown Style) */}
        {showSuggestions && suggestions.length > 0 && (
          <div
            ref={suggestionsRef}
            className="absolute bg-slate-950 border border-slate-800 rounded-xl shadow-2xl p-1 z-30 min-w-[240px] max-w-[320px] backdrop-blur-md max-h-[160px] overflow-y-auto select-none"
            style={{
              top: caretCoords.top + 38, // Positioned exactly below the active line
              left: caretCoords.left + 16,
            }}
          >
            {suggestions.map((s, idx) => (
              <div
                key={s.name}
                onClick={() => handleSelectSuggestion(s.name)}
                className={`flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer transition-colors ${
                  idx === activeIndex
                    ? "bg-emerald-500/20 text-emerald-350 border border-emerald-500/20"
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
