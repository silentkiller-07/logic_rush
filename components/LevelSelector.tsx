"use client";

import { ALL_LEVELS } from "@/config/levels";
import { useAuth } from "./AuthContext";

interface LevelSelectorProps {
  unlockedLevels: number[];
  completedLevels: number[];
  categoryProgress: { easy: number; medium: number; advanced: number };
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

  return (
    <div className="w-full max-w-7xl mx-auto space-y-12 px-4 py-8">
      {/* Header and Summary stats */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 bg-slate-900/30 p-6 md:p-8 rounded-3xl border border-slate-800/80 backdrop-blur-md">
        <div>
          <h2 className="text-3xl font-black text-white tracking-tight uppercase">
            Adventure Campaign
          </h2>
          <p className="text-slate-400 text-sm mt-1 font-medium">
            Welcome,{" "}
            <span className="text-emerald-450 font-bold">
              {user?.name || "Explorer"}
            </span>
            ! Program your way through the scrolling chambers.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <div className="px-5 py-3 rounded-2xl bg-slate-950/80 border border-slate-900 text-center min-w-[100px]">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Completed
            </span>
            <span className="text-2xl font-black text-emerald-400">
              {completedLevels.length}
            </span>
          </div>
          <div className="px-5 py-3 rounded-2xl bg-slate-950/80 border border-slate-900 text-center min-w-[100px]">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Unlocked
            </span>
            <span className="text-2xl font-black text-cyan-400">
              {unlockedLevels.length}
            </span>
          </div>
          <div className="px-5 py-3 rounded-2xl bg-slate-950/80 border border-slate-900 text-center min-w-[100px]">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Campaign
            </span>
            <span className="text-2xl font-black text-white">
              {ALL_LEVELS.length} Quests
            </span>
          </div>
        </div>
      </div>

      {/* Campaign Progress Panel */}
      <div className="bg-slate-900/10 border border-slate-800/50 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="grow w-full space-y-2">
          <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-slate-400">
            <span>Campaign Progression</span>
            <span className="text-emerald-400 font-extrabold">
              {progressPercent}% Completed
            </span>
          </div>
          <div className="w-full h-3 bg-slate-950 border border-slate-850 rounded-full overflow-hidden">
            <div
              className="h-full bg-linear-to-r from-emerald-500 via-teal-500 to-cyan-500 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Level Cards Grid */}
      <div className="space-y-6">
        <h3 className="text-xl font-bold text-slate-200 tracking-wide uppercase">
          Select Level
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ALL_LEVELS.map((lvl) => {
            const isCompleted = completedLevels.includes(lvl.id);
            const isUnlocked = unlockedLevels.includes(lvl.id);

            return (
              <button
                key={lvl.id}
                disabled={!isUnlocked}
                onClick={() => onSelectLevel(lvl.id)}
                className={`group relative text-left p-6 rounded-2xl border transition-all duration-300 flex flex-col justify-between min-h-[220px] cursor-pointer ${
                  isCompleted
                    ? "bg-emerald-950/20 border-emerald-500/30 hover:border-emerald-500 shadow-md shadow-emerald-950/10"
                    : isUnlocked
                      ? "bg-slate-900/60 border-slate-800 hover:border-cyan-500/80 hover:bg-slate-900 hover:shadow-lg hover:shadow-cyan-950/10"
                      : "bg-slate-950/40 border-slate-900/80 opacity-50 cursor-not-allowed"
                }`}
              >
                {/* Background glow for unlocked */}
                {isUnlocked && !isCompleted && (
                  <div className="absolute inset-0 bg-linear-to-tr from-cyan-500/0 to-cyan-500/5 opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity duration-300 pointer-events-none" />
                )}

                {/* Level Title and Status Icon */}
                <div className="flex items-start justify-between w-full gap-4">
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-bold text-slate-500 tracking-wider uppercase">
                      Quest {String(lvl.id).padStart(2, "0")}
                    </span>
                    <h4
                      className="text-lg font-black text-slate-100 tracking-tight mt-0.5"
                      title={lvl.name}
                    >
                      {lvl.name}
                    </h4>
                    {isUnlocked ? (
                      <p className="text-xs font-semibold text-slate-400 mt-2 line-clamp-3 leading-relaxed">
                        {lvl.description}
                      </p>
                    ) : (
                      <p className="text-xs font-semibold text-slate-500 italic mt-2 leading-relaxed">
                        Locked. Complete previous quest to unlock.
                      </p>
                    )}
                  </div>

                  {/* Status Indicator */}
                  <div className="shrink-0">
                    {isCompleted ? (
                      <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={2.5}
                          stroke="currentColor"
                          className="w-4 h-4"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="m4.5 12.75 6 6 9-13.5"
                          />
                        </svg>
                      </div>
                    ) : isUnlocked ? (
                      <div className="w-8 h-8 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={2.5}
                          stroke="currentColor"
                          className="w-4 h-4"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z"
                          />
                        </svg>
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-slate-950/80 border border-slate-900 flex items-center justify-center text-slate-600">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={2}
                          stroke="currentColor"
                          className="w-4 h-4"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z"
                          />
                        </svg>
                      </div>
                    )}
                  </div>
                </div>

                {/* Level Detail Label */}
                <div className="w-full mt-6 flex items-center justify-between border-t border-slate-800/40 pt-4 text-slate-400">
                  <span className="text-[10px] font-bold tracking-wider uppercase opacity-75">
                    {lvl.rules.enemies || lvl.rules.traps
                      ? "⚡ Combat & Hazards"
                      : lvl.rules.collectibleKeys
                        ? "🔑 Keys & Portals"
                        : lvl.rules.pushableRocks
                          ? "📦 Rock Manipulation"
                          : "🗺️ Navigation"}
                  </span>
                  {isUnlocked && !isCompleted && (
                    <span className="text-[10px] font-extrabold text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300 uppercase tracking-widest">
                      Start Quest →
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
