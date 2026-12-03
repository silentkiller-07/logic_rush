"use client";

import React, { useState, useEffect, useRef } from "react";

export interface CodeTab {
  id: string;
  name: string;
  content: string;
}

interface CodeEditorProps {
  tabs: CodeTab[];
  activeTabId: string;
  onChangeTabs: (tabs: CodeTab[]) => void;
  onChangeActiveTabId: (id: string) => void;
  disabled?: boolean;
  activeLevel?: {
    id: number | string;
    name: string;
    description: string;
    category?: string;
    primaryObjectives: { type: string; description: string; target: number }[];
    secondaryObjectives: {
      type: string;
      description: string;
      target: number;
    }[];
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
  { name: "collectCrystal()", desc: "Harvest crystal" },
  { name: "pushRock()", desc: "Push rock" },
  { name: "isWallAhead()", desc: "Check wall ahead" },
  { name: "isTrapAhead()", desc: "Check trap ahead" },
  { name: "isSentinelAhead()", desc: "Check sentinel ahead" },
  { name: "isKeyAhead()", desc: "Check key ahead" },
  { name: "isDoorAhead()", desc: "Check door ahead" },
  { name: "isRockAhead()", desc: "Check rock ahead" },
  { name: "isChestAhead()", desc: "Check chest ahead" },
  { name: "isSwitchAhead()", desc: "Check switch ahead" },
  { name: "isCrystalAhead()", desc: "Check crystal ahead" },
  { name: "getHP()", desc: "Get health (0-100)" },
  { name: "getCoins()", desc: "Get coins count" },
  { name: "getKeys()", desc: "Get keys count" },
  { name: "collectHammer()", desc: "Collect hammer" },
  { name: "breakRock()", desc: "Smash adjacent rock" },
  { name: "isHammerAhead()", desc: "Check hammer ahead" },
  { name: "getHammersCount()", desc: "Get hammers count" },
];

const SNIPPETS = [
  {
    trigger: "if",
    label: "if (isRockAhead()) { pushRock(); }",
    desc: "Checks for rock and pushes it",
    code: "if (isRockAhead()) {\n  pushRock();\n}",
  },
  {
    trigger: "if",
    label: "if (isHammerAhead()) { collectHammer(); }",
    desc: "Collect hammer if it is ahead",
    code: "if (isHammerAhead()) {\n  collectHammer();\n}",
  },
  {
    trigger: "if",
    label: "if (isRockAhead() && getHammersCount() > 0) { breakRock(); }",
    desc: "Break rock if we have a hammer",
    code: "if (isRockAhead() && getHammersCount() > 0) {\n  breakRock();\n}",
  },
  {
    trigger: "if",
    label: "if (isWallAhead()) { ... } else { ... }",
    desc: "Branching path wall check",
    code: "if (isWallAhead()) {\n  \n} else {\n  moveRight();\n}",
  },
  {
    trigger: "for",
    label: "for (let i = 0; i < 6; i++) { ... }",
    desc: "Repeat steps 6 times",
    code: "for (let i = 0; i < 6; i++) {\n  moveRight();\n}",
  },
  {
    trigger: "while",
    label: "while (!isWallAhead()) { ... }",
    desc: "Move forward until hitting a wall",
    code: "while (!isWallAhead()) {\n  moveRight();\n}",
  },
];

interface SuggestionItem {
  name: string;
  label: string;
  desc: string;
}

export default function CodeEditor({
  tabs,
  activeTabId,
  onChangeTabs,
  onChangeActiveTabId,
  disabled,
}: CodeEditorProps) {
  // Autocomplete suggestions state
  const [suggestions, setSuggestions] = useState<SuggestionItem[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const [currentTypedWord, setCurrentTypedWord] = useState<string>("");
  const [caretCoords, setCaretCoords] = useState<{ top: number; left: number }>(
    { top: 0, left: 0 },
  );

  // Floating window state (Desktop only)
  const [position, setPosition] = useState({ x: 80, y: 80 });
  const [size, setSize] = useState({ width: 720, height: 500 });
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const [isMaximized, setIsMaximized] = useState<boolean>(false);
  const [isMobile, setIsMobile] = useState<boolean>(true);

  // Dragging & Resizing Refs
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isResizing, setIsResizing] = useState<boolean>(false);
  const dragStartRef = useRef({ x: 0, y: 0, posX: 0, posY: 0 });
  const resizeStartRef = useRef({ x: 0, y: 0, width: 0, height: 0 });

  // Tab renaming
  const [renamingTabId, setRenamingTabId] = useState<string | null>(null);
  const [renamingValue, setRenamingValue] = useState<string>("");

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  // Monitor screen size to enable/disable floating system
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // activeTab object based on activeTabId prop
  const activeTabObj = tabs.find((t) => t.id === activeTabId) ||
    tabs[0] || { id: "main", name: "main.js", content: "" };
  const code = activeTabObj.content;

  // Handle active content modification
  const handleCodeChange = (newVal: string) => {
    onChangeTabs(
      tabs.map((t) =>
        t.id === activeTabObj.id ? { ...t, content: newVal } : t,
      ),
    );
  };

  // Dragging event handlers
  const handleHeaderMouseDown = (e: React.MouseEvent) => {
    if (isMaximized || isMobile) return;
    const target = e.target as HTMLElement;
    // Don't drag if we clicked tabs, buttons, or inputs
    if (
      target.closest("button") ||
      target.closest("input") ||
      target.closest(".tab-button")
    ) {
      return;
    }
    e.preventDefault();
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      posX: position.x,
      posY: position.y,
    };
  };

  const handleResizeMouseDown = (e: React.MouseEvent) => {
    if (isMobile) return;
    e.preventDefault();
    e.stopPropagation();
    setIsResizing(true);
    resizeStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      width: size.width,
      height: size.height,
    };
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        const dx = e.clientX - dragStartRef.current.x;
        const dy = e.clientY - dragStartRef.current.y;
        setPosition({
          x: Math.max(0, dragStartRef.current.posX + dx),
          y: Math.max(0, dragStartRef.current.posY + dy),
        });
      }
      if (isResizing) {
        const dx = e.clientX - resizeStartRef.current.x;
        const dy = e.clientY - resizeStartRef.current.y;
        setSize({
          width: Math.max(450, resizeStartRef.current.width + dx),
          height: Math.max(350, resizeStartRef.current.height + dy),
        });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
    };

    if (isDragging || isResizing) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    }
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, isResizing]);

  // Tab operations
  const addNewTab = () => {
    const nextNum = tabs.length;
    const newTab: CodeTab = {
      id: `tab_${Date.now()}`,
      name: `helper_${nextNum}.js`,
      content: `// Helper function\nfunction helper_${nextNum}() {\n  // Write your code here\n  \n}\n`,
    };
    onChangeTabs([...tabs, newTab]);
    onChangeActiveTabId(newTab.id);
  };

  const deleteTab = (tabId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (tabId === "main") return;
    const targetTab = tabs.find((t) => t.id === tabId);
    if (targetTab && targetTab.content.trim().length > 40) {
      if (!confirm(`Are you sure you want to delete "${targetTab.name}"?`)) {
        return;
      }
    }
    const filtered = tabs.filter((t) => t.id !== tabId);
    onChangeTabs(filtered);
    if (activeTabId === tabId) {
      onChangeActiveTabId("main");
    }
  };

  const handleDoubleTabClick = (tabId: string, name: string) => {
    if (tabId === "main") return;
    setRenamingTabId(tabId);
    setRenamingValue(name);
  };

  const saveTabName = () => {
    if (!renamingTabId) return;
    let newName = renamingValue.trim();
    if (newName) {
      if (!newName.endsWith(".js")) {
        newName += ".js";
      }
      // Ensure unique filename
      const alreadyExists = tabs.some(
        (t) =>
          t.id !== renamingTabId &&
          t.name.toLowerCase() === newName.toLowerCase(),
      );
      if (alreadyExists) {
        alert("A tab with that name already exists!");
      } else {
        onChangeTabs(
          tabs.map((t) =>
            t.id === renamingTabId ? { ...t, name: newName } : t,
          ),
        );
      }
    }
    setRenamingTabId(null);
  };

  // Auto-complete positions logic
  const getCaretCoordinates = (
    textarea: HTMLTextAreaElement,
    caretPos: number,
  ) => {
    const val = textarea.value;
    const properties = [
      "direction",
      "boxSizing",
      "width",
      "height",
      "overflowX",
      "overflowY",
      "borderTopWidth",
      "borderRightWidth",
      "borderBottomWidth",
      "borderLeftWidth",
      "borderStyle",
      "paddingTop",
      "paddingRight",
      "paddingBottom",
      "paddingLeft",
      "fontStyle",
      "fontVariant",
      "fontWeight",
      "fontStretch",
      "fontSize",
      "fontSizeAdjust",
      "lineHeight",
      "fontFamily",
      "textAlign",
      "textTransform",
      "textIndent",
      "textDecoration",
      "letterSpacing",
      "wordSpacing",
      "tabSize",
    ];

    const div = document.createElement("div");
    div.id = "mirror-div";
    document.body.appendChild(div);

    const style = div.style;
    const computed = window.getComputedStyle(textarea);

    style.position = "absolute";
    style.visibility = "hidden";
    style.whiteSpace = "pre-wrap";
    style.wordWrap = "break-word";

    const writableStyle = style as unknown as Record<string, string>;
    const readableComputed = computed as unknown as Record<string, string>;
    properties.forEach((prop) => {
      writableStyle[prop] = readableComputed[prop];
    });

    div.textContent = val.substring(0, caretPos);

    const span = document.createElement("span");
    span.textContent = val.substring(caretPos) || ".";
    div.appendChild(span);

    const top =
      span.offsetTop + parseInt(computed.borderTopWidth) - textarea.scrollTop;
    const left =
      span.offsetLeft +
      parseInt(computed.borderLeftWidth) -
      textarea.scrollLeft;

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
      const filteredCommands = ALL_COMMANDS.filter((cmd) =>
        cmd.name.toLowerCase().startsWith(currentWord.toLowerCase()),
      ).map((cmd) => ({
        name: cmd.name,
        label: cmd.name,
        desc: cmd.desc,
      }));

      const filteredSnippets = SNIPPETS.filter(
        (snip) =>
          snip.trigger.toLowerCase().startsWith(currentWord.toLowerCase()) ||
          snip.label.toLowerCase().includes(currentWord.toLowerCase()),
      ).map((snip) => ({
        name: snip.code,
        label: snip.label,
        desc: snip.desc,
      }));

      const filtered = [...filteredCommands, ...filteredSnippets];

      if (filtered.length > 0) {
        setSuggestions(filtered);
        setShowSuggestions(true);
        setActiveIndex((prev) => (prev < filtered.length ? prev : 0));

        const { top, left } = getCaretCoordinates(textarea, caret);
        setCaretCoords({ top, left });
      } else {
        setShowSuggestions(false);
      }
    } else {
      setShowSuggestions(false);
    }
  };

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
    handleCodeChange(newCode);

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
        setActiveIndex(
          (prev) => (prev - 1 + suggestions.length) % suggestions.length,
        );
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

  // If minimized (Desktop floating mode only), show a floating trigger badge
  if (isMinimized && !isMobile) {
    return (
      <button
        onClick={() => setIsMinimized(false)}
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-500 text-white font-black shadow-2xl hover:bg-emerald-600 transition-all scale-100 hover:scale-105 active:scale-95 animate-bounce border border-emerald-400"
      >
        <span>📝</span>
        <span>OPEN CODE EDITOR</span>
        {tabs.length > 1 && (
          <span className="bg-emerald-700 text-[10px] text-emerald-100 px-1.5 py-0.5 rounded-full">
            {tabs.length}
          </span>
        )}
      </button>
    );
  }

  // Calculate layout coordinates
  const wrapperStyle: React.CSSProperties = isMobile
    ? { width: "100%", height: "100%" }
    : {
        position: "absolute",
        left: isMaximized ? 20 : position.x,
        top: isMaximized ? 20 : position.y,
        width: isMaximized ? "calc(100% - 40px)" : size.width,
        height: isMaximized ? "calc(100% - 40px)" : size.height,
        zIndex: 30,
      };

  return (
    <div
      style={wrapperStyle}
      className={`bg-slate-900/80 backdrop-blur-xl rounded-2xl border border-slate-700/50 shadow-2xl overflow-hidden flex flex-col transition-all duration-150 ${
        isMobile ? "h-full" : ""
      }`}
    >
      {/* Editor Title Bar / Drag Handle */}
      <div
        onMouseDown={handleHeaderMouseDown}
        className={`bg-slate-950/70 border-b border-slate-800/80 px-4 py-3 flex items-center justify-between shrink-0 select-none ${
          isMobile ? "" : "cursor-move"
        }`}
      >
        <div className="flex items-center gap-3">
          {/* macOS-style Traffic Lights window controls */}
          {!isMobile && (
            <div className="flex gap-1.5 shrink-0">
              <button
                onClick={() => {
                  if (confirm("Reset current file content?")) {
                    handleCodeChange("");
                  }
                }}
                title="Clear code"
                className="w-3.5 h-3.5 rounded-full bg-red-500/90 hover:bg-red-600 flex items-center justify-center text-[7px] text-red-900 font-bold transition-all"
              >
                ×
              </button>
              <button
                onClick={() => setIsMinimized(true)}
                title="Minimize window"
                className="w-3.5 h-3.5 rounded-full bg-yellow-500/90 hover:bg-yellow-600 flex items-center justify-center text-[7px] text-yellow-900 font-bold transition-all"
              >
                -
              </button>
              <button
                onClick={() => setIsMaximized(!isMaximized)}
                title={isMaximized ? "Restore window size" : "Maximize window"}
                className="w-3.5 h-3.5 rounded-full bg-green-500/90 hover:bg-green-600 flex items-center justify-center text-[7px] text-green-900 font-bold transition-all"
              >
                +
              </button>
            </div>
          )}

          {/* Tab buttons display container */}
          <div className="flex items-center gap-1.5 overflow-x-auto max-w-[280px] sm:max-w-[450px] no-scrollbar">
            {tabs.map((tab) => {
              const isActive = tab.id === activeTabId;
              const isMain = tab.id === "main";
              const isRenaming = renamingTabId === tab.id;

              return (
                <div
                  key={tab.id}
                  onClick={() => onChangeActiveTabId(tab.id)}
                  onDoubleClick={() => handleDoubleTabClick(tab.id, tab.name)}
                  className={`tab-button flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold cursor-pointer transition-all border shrink-0 ${
                    isActive
                      ? "bg-slate-900 text-emerald-400 border-slate-700/60 shadow-inner"
                      : "bg-slate-950/40 text-slate-500 border-transparent hover:text-slate-350 hover:bg-slate-900/30"
                  }`}
                  title={
                    isMain ? "Main Entry Script" : "Double-click to rename tab"
                  }
                >
                  {isRenaming ? (
                    <input
                      type="text"
                      value={renamingValue}
                      onChange={(e) => setRenamingValue(e.target.value)}
                      onBlur={saveTabName}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveTabName();
                        if (e.key === "Escape") setRenamingTabId(null);
                      }}
                      autoFocus
                      className="bg-slate-950 text-emerald-350 px-1 py-0.5 rounded outline-none border border-emerald-500/50 w-24 text-[11px]"
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <span>{tab.name}</span>
                  )}
                  {!isMain && (
                    <button
                      onClick={(e) => deleteTab(tab.id, e)}
                      className="text-slate-650 hover:text-red-400 font-bold text-[10px] ml-1 px-0.5 rounded"
                      title="Delete tab"
                    >
                      ×
                    </button>
                  )}
                </div>
              );
            })}
            <button
              onClick={addNewTab}
              className="px-2.5 py-1.5 rounded-lg bg-slate-950/60 hover:bg-slate-900 border border-slate-800 text-slate-400 hover:text-emerald-400 font-black text-xs transition-all shrink-0 active:scale-95"
              title="Create new script tab"
            >
              +
            </button>
          </div>
        </div>
      </div>

      {/* Editor Body with Code Textarea */}
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden relative bg-slate-900/40 p-4">
        <textarea
          ref={textareaRef}
          value={code}
          onChange={(e) => {
            handleCodeChange(e.target.value);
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

        {/* Ghost predictive text helper */}
        {showSuggestions && suggestions.length > 0 && currentTypedWord && (
          <span
            className="absolute text-slate-500/70 font-mono text-sm sm:text-base pointer-events-none select-none z-10 animate-pulse"
            style={{
              top: caretCoords.top + 16,
              left: caretCoords.left + 16,
            }}
          >
            {suggestions[activeIndex].label
              .toLowerCase()
              .startsWith(currentTypedWord.toLowerCase())
              ? suggestions[activeIndex].label.slice(currentTypedWord.length)
              : suggestions[activeIndex].label}
          </span>
        )}

        {/* Suggestions dropdown dropdown panel */}
        {showSuggestions && suggestions.length > 0 && (
          <div
            ref={suggestionsRef}
            className="absolute bg-slate-950 border border-slate-800 rounded-xl shadow-2xl p-1 z-30 min-w-[260px] max-w-[340px] backdrop-blur-md max-h-[160px] overflow-y-auto select-none"
            style={{
              top: caretCoords.top + 38,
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
                <span className="truncate max-w-[185px]" title={s.label}>
                  {s.label}
                </span>
                <span className="text-[9px] text-slate-500 italic ml-2 truncate max-w-[125px]">
                  {s.desc}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Resize handle (Desktop only, shown in bottom right corner unless maximized) */}
      {!isMobile && !isMaximized && (
        <div
          onMouseDown={handleResizeMouseDown}
          className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize flex items-end justify-end p-0.5 select-none z-45"
          title="Drag to resize window"
        >
          <svg
            className="w-2.5 h-2.5 text-slate-600 hover:text-emerald-400"
            viewBox="0 0 10 10"
            fill="currentColor"
          >
            <path d="M10,0 L0,10 L10,10 Z" />
          </svg>
        </div>
      )}
    </div>
  );
}
