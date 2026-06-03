"use client";

import React, { useState, useEffect, useRef } from "react";

interface CodeEditorProps {
  code: string;
  onChange: (code: string) => void;
  disabled?: boolean;
  activeLevel?: {
    id: number;
    name: string;
    description: string;
    category?: string;
    primaryObjectives: { type: string; description: string; target: number }[];
    secondaryObjectives: { type: string; description: string; target: number }[];
  };
  getObjectiveProgress?: (type: string) => number;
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
  { name: "getCoins()", desc: "Get coins count" },
  { name: "getKeys()", desc: "Get keys count" },
  { name: "collectHammer()", desc: "Collect hammer" },
  { name: "breakRock()", desc: "Smash adjacent rock" },
  { name: "isHammerAhead()", desc: "Check hammer ahead" },
  { name: "getHammersCount()", desc: "Get hammers count" }
];

const SNIPPETS = [
  {
    trigger: "if",
    label: "if (isRockAhead()) { pushRock(); }",
    desc: "Checks for rock and pushes it",
    code: "if (isRockAhead()) {\n  pushRock();\n}"
  },
  {
    trigger: "if",
    label: "if (isHammerAhead()) { collectHammer(); }",
    desc: "Collect hammer if it is ahead",
    code: "if (isHammerAhead()) {\n  collectHammer();\n}"
  },
  {
    trigger: "if",
    label: "if (isRockAhead() && getHammersCount() > 0) { breakRock(); }",
    desc: "Break rock if we have a hammer",
    code: "if (isRockAhead() && getHammersCount() > 0) {\n  breakRock();\n}"
  },
  {
    trigger: "if",
    label: "if (isWallAhead()) { ... } else { ... }",
    desc: "Branching path wall check",
    code: "if (isWallAhead()) {\n  \n} else {\n  moveRight();\n}"
  },
  {
    trigger: "if",
    label: "if (getHP() < 50 && isFoodAhead()) { consumeFood(); }",
    desc: "Eat food when HP falls below 50",
    code: "if (getHP() < 50 && isFoodAhead()) {\n  consumeFood();\n}"
  },
  {
    trigger: "for",
    label: "for (let i = 0; i < 6; i++) { ... }",
    desc: "Repeat steps 6 times",
    code: "for (let i = 0; i < 6; i++) {\n  moveRight();\n}"
  },
  {
    trigger: "while",
    label: "while (!isWallAhead()) { ... }",
    desc: "Move forward until hitting a wall",
    code: "while (!isWallAhead()) {\n  moveRight();\n}"
  }
];

const COMMAND_GROUPS = [
  {
    category: "Movement",
    color: "text-cyan-450 border-cyan-500/20 bg-cyan-500/5",
    commands: [
      { name: "moveRight()", desc: "Moves the hero 1 step right." },
      { name: "moveLeft()", desc: "Moves the hero 1 step left." },
      { name: "moveUp()", desc: "Moves the hero 1 step up." },
      { name: "moveDown()", desc: "Moves the hero 1 step down." }
    ]
  },
  {
    category: "Interactions",
    color: "text-amber-450 border-amber-500/20 bg-amber-500/5",
    commands: [
      { name: "collectKey()", desc: "Collects adjacent key." },
      { name: "openDoor()", desc: "Unlocks adjacent door using key." },
      { name: "pushRock()", desc: "Pushes adjacent rock forward." },
      { name: "collectHammer()", desc: "Collects adjacent hammer tool." },
      { name: "breakRock()", desc: "Smashes adjacent rock using hammer." },
      { name: "fightSentinel()", desc: "Attacks and defeats adjacent enemy." },
      { name: "collectCoin()", desc: "Collects adjacent gold coin." },
      { name: "openChest()", desc: "Opens adjacent treasure chest (+10 Gold)." },
      { name: "activateSwitch()", desc: "Toggles adjacent or current switch." },
      { name: "rescueNPC()", desc: "Rescues adjacent NPC / wizard." },
      { name: "collectCrystal()", desc: "Harvests adjacent crystal fragment." },
      { name: "consumeFood()", desc: "Eats adjacent food / potion (+30 HP)." }
    ]
  },
  {
    category: "Sensors",
    color: "text-rose-450 border-rose-500/20 bg-rose-500/5",
    commands: [
      { name: "isWallAhead()", desc: "Checks if a wall block is ahead." },
      { name: "isTrapAhead()", desc: "Checks if an active trap is ahead." },
      { name: "isSentinelAhead()", desc: "Checks if an enemy sentinel is ahead." },
      { name: "isKeyAhead()", desc: "Checks if a key is ahead." },
      { name: "isDoorAhead()", desc: "Checks if a locked door is ahead." },
      { name: "isRockAhead()", desc: "Checks if a rock is ahead." },
      { name: "isChestAhead()", desc: "Checks if a chest is ahead." },
      { name: "isSwitchAhead()", desc: "Checks if a switch plate is ahead." },
      { name: "isNPCAhead()", desc: "Checks if an NPC is ahead." },
      { name: "isCrystalAhead()", desc: "Checks if a crystal is ahead." },
      { name: "isFoodAhead()", desc: "Checks if healing food is ahead." },
      { name: "isHammerAhead()", desc: "Checks if a hammer is ahead." }
    ]
  },
  {
    category: "Status",
    color: "text-indigo-400 border-indigo-500/20 bg-indigo-500/5",
    commands: [
      { name: "getHP()", desc: "Returns health points integer (0-100)." },
      { name: "getCoins()", desc: "Returns collected gold count." },
      { name: "getKeys()", desc: "Returns keys count in inventory." },
      { name: "getHammersCount()", desc: "Returns hammers count in inventory." }
    ]
  }
];

interface SuggestionItem {
  name: string;
  label: string;
  desc: string;
}

export default function CodeEditor({
  code,
  onChange,
  disabled,
  activeLevel,
  getObjectiveProgress
}: CodeEditorProps) {
  const [suggestions, setSuggestions] = useState<SuggestionItem[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const [currentTypedWord, setCurrentTypedWord] = useState<string>("");
  const [caretCoords, setCaretCoords] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const [showToolbox, setShowToolbox] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<"blocks" | "commands" | "intel">("blocks");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  // Auto-focus the editor and switch tab to intel when level changes
  useEffect(() => {
    if (activeLevel) {
      setActiveTab("intel");
    }
  }, [activeLevel?.id]);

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
      // 1. Match simple API commands
      const filteredCommands = ALL_COMMANDS.filter((cmd) =>
        cmd.name.toLowerCase().startsWith(currentWord.toLowerCase())
      ).map(cmd => ({
        name: cmd.name,
        label: cmd.name,
        desc: cmd.desc
      }));

      // 2. Match template snippets
      const filteredSnippets = SNIPPETS.filter((snip) =>
        snip.trigger.toLowerCase().startsWith(currentWord.toLowerCase()) ||
        snip.label.toLowerCase().includes(currentWord.toLowerCase())
      ).map(snip => ({
        name: snip.code,
        label: snip.label,
        desc: snip.desc
      }));

      const filtered = [...filteredCommands, ...filteredSnippets];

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

  // Helper to insert code snippets / commands directly at caret position
  const handleInsertText = (textToInsert: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentCode = textarea.value;

    const newCode = currentCode.substring(0, start) + textToInsert + currentCode.substring(end);
    onChange(newCode);

    // Place caret right after inserted code
    const newCaretPos = start + textToInsert.length;
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(newCaretPos, newCaretPos);
      updateSuggestions();
    }, 0);
  };

  // Filter content for sidebar search
  const filteredSnippets = SNIPPETS.filter(s =>
    s.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.desc.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredGroups = COMMAND_GROUPS.map(group => {
    const commands = group.commands.filter(c =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.desc.toLowerCase().includes(searchQuery.toLowerCase())
    );
    return { ...group, commands };
  }).filter(group => group.commands.length > 0);

  return (
    <div className="flex h-full bg-slate-900/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 shadow-2xl overflow-hidden relative">
      {/* LEFT: Text Editor Area */}
      <div className="flex flex-col flex-1 min-w-0 h-full relative">
        <div className="bg-slate-800/80 px-4 py-3 border-b border-slate-700/50 flex items-center justify-between z-10 shrink-0">
          <div className="flex items-center gap-2">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
              <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
            </div>
            <span className="text-slate-400 text-xs font-mono ml-2">script.js</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[10px] text-slate-500 font-mono hidden md:inline">Press Tab / Enter to autocomplete</span>
            <button
              onClick={() => setShowToolbox(!showToolbox)}
              className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg border transition-all ${
                showToolbox
                  ? "bg-emerald-500/10 text-emerald-450 border-emerald-500/30 hover:bg-emerald-500/20"
                  : "bg-slate-950/40 text-slate-400 border-slate-800 hover:text-slate-300 hover:bg-slate-900/40"
              }`}
              title="Toggle Code Toolbox"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
              </svg>
              Toolbox
            </button>
          </div>
        </div>

        <div className="relative grow p-4 overflow-hidden">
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
              className="absolute text-slate-500/70 font-mono text-sm sm:text-base pointer-events-none select-none z-10 animate-pulse"
              style={{
                top: caretCoords.top + 16, // Factor padding offset
                left: caretCoords.left + 16,
              }}
            >
              {suggestions[activeIndex].label.toLowerCase().startsWith(currentTypedWord.toLowerCase())
                ? suggestions[activeIndex].label.slice(currentTypedWord.length)
                : suggestions[activeIndex].label}
            </span>
          )}

          {/* Suggestion list popover (VS Code Dropdown Style) */}
          {showSuggestions && suggestions.length > 0 && (
            <div
              ref={suggestionsRef}
              className="absolute bg-slate-950 border border-slate-800 rounded-xl shadow-2xl p-1 z-35 min-w-[260px] max-w-[340px] backdrop-blur-md max-h-[160px] overflow-y-auto select-none"
              style={{
                top: caretCoords.top + 38, // Positioned exactly below the active line
                left: caretCoords.left + 16,
              }}
            >
              {suggestions.map((s, idx) => (
                <div
                  key={s.label + idx}
                  onClick={() => handleSelectSuggestion(s.name)}
                  className={`flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer transition-colors ${
                    idx === activeIndex
                      ? "bg-emerald-500/20 text-emerald-350 border border-emerald-500/20"
                      : "text-slate-400 hover:bg-slate-900/60 hover:text-slate-200"
                  }`}
                >
                  <span className="truncate max-w-[185px]" title={s.label}>{s.label}</span>
                  <span className="text-[9px] text-slate-500 italic ml-2 truncate max-w-[125px]">{s.desc}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT: Toolbox Sidebar */}
      {showToolbox && (
        <div className="w-80 shrink-0 bg-slate-950/70 border-l border-slate-800/60 flex flex-col h-full overflow-hidden animate-in slide-in-from-right duration-250 z-10">
          <div className="p-3 border-b border-slate-800 flex items-center justify-between shrink-0 bg-slate-950/30">
            <span className="text-xs font-bold text-slate-300 tracking-wider uppercase">Code Toolbox</span>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="text-[10px] text-slate-500 hover:text-slate-350 font-bold"
              >
                Clear Search
              </button>
            )}
          </div>

          <div className="p-3 border-b border-slate-850 shrink-0">
            <div className="relative">
              <input
                type="text"
                placeholder="Search APIs & Blocks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-900/80 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 placeholder-slate-550 outline-none focus:border-emerald-500/30 transition-all font-sans pl-8"
              />
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2.5}
                stroke="currentColor"
                className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.608 10.608Z" />
              </svg>
            </div>
          </div>

          <div className="flex border-b border-slate-850 bg-slate-950/20 text-xs shrink-0 font-bold">
            <button
              onClick={() => setActiveTab("blocks")}
              className={`flex-1 py-2 text-center transition-all border-b-2 ${
                activeTab === "blocks"
                  ? "text-emerald-450 border-emerald-500 bg-emerald-500/5"
                  : "text-slate-400 border-transparent hover:text-slate-250 hover:bg-slate-900/20"
              }`}
            >
              Blocks
            </button>
            <button
              onClick={() => setActiveTab("commands")}
              className={`flex-1 py-2 text-center transition-all border-b-2 ${
                activeTab === "commands"
                  ? "text-cyan-450 border-cyan-500 bg-cyan-500/5"
                  : "text-slate-400 border-transparent hover:text-slate-250 hover:bg-slate-900/20"
              }`}
            >
              APIs
            </button>
            {activeLevel && (
              <button
                onClick={() => setActiveTab("intel")}
                className={`flex-1 py-2 text-center transition-all border-b-2 ${
                  activeTab === "intel"
                    ? "text-indigo-400 border-indigo-500 bg-indigo-500/5"
                    : "text-slate-400 border-transparent hover:text-slate-250 hover:bg-slate-900/20"
                }`}
              >
                Intel
              </button>
            )}
          </div>

          {/* TAB CONTENTS */}
          {activeTab === "blocks" && (
            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {filteredSnippets.length === 0 ? (
                <div className="text-center text-slate-500 text-xs py-8">No matching blocks found</div>
              ) : (
                filteredSnippets.map((snip, idx) => (
                  <div key={idx} className="bg-slate-900/40 border border-slate-800 rounded-xl p-3 flex flex-col gap-2 hover:border-slate-750 transition-all group">
                    <div className="flex justify-between items-start gap-2">
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-slate-200 group-hover:text-emerald-400 transition-colors block truncate">{snip.label.split(" {")[0]}</span>
                        <p className="text-[10px] text-slate-450 mt-0.5 line-clamp-2 leading-relaxed">{snip.desc}</p>
                      </div>
                      <button
                        onClick={() => handleInsertText(snip.code)}
                        className="text-[10px] bg-emerald-500/10 hover:bg-emerald-500/25 border border-emerald-500/20 text-emerald-400 font-bold px-2 py-1 rounded-lg transition-all shrink-0 active:scale-95 cursor-pointer"
                      >
                        Insert
                      </button>
                    </div>
                    <pre className="bg-slate-950/80 p-2.5 rounded-lg text-[10px] font-mono text-emerald-450 border border-slate-900 overflow-x-auto max-w-full leading-normal">
                      {snip.code}
                    </pre>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === "commands" && (
            <div className="flex-1 overflow-y-auto p-3 space-y-4">
              {filteredGroups.length === 0 ? (
                <div className="text-center text-slate-500 text-xs py-8">No matching APIs found</div>
              ) : (
                filteredGroups.map((group, groupIdx) => (
                  <div key={groupIdx} className="space-y-2">
                    <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-500 pl-1">{group.category}</h4>
                    <div className="space-y-1.5">
                      {group.commands.map((cmd, cmdIdx) => (
                        <div key={cmdIdx} className="bg-slate-900/30 border border-slate-850/60 rounded-xl p-2.5 flex justify-between items-center gap-3 hover:border-slate-800 transition-all">
                          <div className="min-w-0">
                            <span className={`text-[11px] font-mono font-bold ${group.color}`}>{cmd.name}</span>
                            <p className="text-[10px] text-slate-450 truncate mt-0.5" title={cmd.desc}>{cmd.desc}</p>
                          </div>
                          <button
                            onClick={() => handleInsertText(cmd.name)}
                            className="text-[9px] bg-slate-800 hover:bg-slate-700 text-slate-350 font-bold px-2 py-1 rounded-lg transition-all shrink-0 active:scale-95 border border-slate-700 cursor-pointer"
                          >
                            Insert
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === "intel" && (
            <div className="flex-1 overflow-y-auto p-3 space-y-4">
              {activeLevel ? (
                <>
                  <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-3">
                    <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-md uppercase tracking-wider">
                      Quest {String(activeLevel.id).padStart(2, "0")}
                    </span>
                    <h4 className="text-sm font-black text-slate-200 mt-1.5 uppercase">{activeLevel.name}</h4>
                    <p className="text-[11px] text-slate-405 mt-1 leading-relaxed font-sans">{activeLevel.description}</p>
                  </div>

                  <div className="space-y-2">
                    <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-wider pl-1">Primary Objectives</h5>
                    <div className="space-y-1.5">
                      {activeLevel.primaryObjectives.map((obj, index) => {
                        const current = getObjectiveProgress ? getObjectiveProgress(obj.type) : 0;
                        const isCompleted = current >= obj.target;
                        return (
                          <div key={index} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-950/40 border border-slate-900">
                            <span className={`text-xs ${isCompleted ? "text-emerald-400" : "text-slate-700 animate-pulse"}`}>
                              {isCompleted ? "✓" : "○"}
                            </span>
                            <span className={`text-[10px] font-medium ${isCompleted ? "line-through text-slate-500" : "text-slate-300"}`}>
                              {obj.description} {obj.target > 0 && `(${current}/${obj.target})`}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {activeLevel.secondaryObjectives.length > 0 && (
                    <div className="space-y-2">
                      <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-wider pl-1">Secondary Objectives</h5>
                      <div className="space-y-1.5">
                        {activeLevel.secondaryObjectives.map((obj, index) => {
                          const current = getObjectiveProgress ? getObjectiveProgress(obj.type) : 0;
                          const isCompleted = current >= obj.target;
                          return (
                            <div key={index} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-950/40 border border-slate-900">
                              <span className={`text-xs ${isCompleted ? "text-amber-400" : "text-slate-700"}`}>
                                {isCompleted ? "★" : "☆"}
                              </span>
                              <span className={`text-[10px] font-medium ${isCompleted ? "line-through text-slate-500" : "text-slate-350"}`}>
                                {obj.description} {obj.target > 0 && `(${current}/${obj.target})`}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center text-slate-500 text-xs py-8">Select a quest to view objective progress</div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
