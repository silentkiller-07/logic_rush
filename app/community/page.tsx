"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/components/AuthContext";
import { useToast } from "@/components/Toast";
import Navbar from "@/components/Navbar";
import Link from "next/link";

interface CommunityLevel {
  id: string;
  userId: string;
  creatorName: string;
  name: string;
  description: string;
  isPublished: boolean;
  playCount: number;
  likeCount: number;
  completionCount: number;
  likedBy: string[];
  createdAt: string;
  updatedAt: string;
  mapData?: {
    grid?: number[][];
    rules?: {
      theme?: number;
      [key: string]: unknown;
    };
    [key: string]: unknown;
  };
}

const THEME_NAMES: Record<number, string> = {
  1: "Cave Ruins",
  2: "Coral Temple",
  3: "Forgotten Mines",
  4: "Sentinel Vault",
  5: "Grand Escape",
};

const THEME_COLORS: Record<number, string> = {
  1: "bg-slate-500/10 text-slate-400 border-slate-500/20",
  2: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  3: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  4: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  5: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
};

export default function CommunityPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  // Navigation tabs: 'browse', 'workshop', or 'leaderboard'
  const [activeTab, setActiveTab] = useState<"browse" | "workshop" | "leaderboard">("browse");

  // Public browse states
  const [publicLevels, setPublicLevels] = useState<CommunityLevel[]>([]);
  const [publicLoading, setPublicLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest"); // newest, mostPlayed, mostLiked

  // Workshop states (current user's levels)
  const [myLevels, setMyLevels] = useState<CommunityLevel[]>([]);
  const [workshopLoading, setWorkshopLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  interface CreatorStats {
    publishedLevelsCount: number;
    totalPlays: number;
    totalCompletions: number;
    totalLikes: number;
    totalUniquePlayers: number;
  }
  const [creatorStats, setCreatorStats] = useState<CreatorStats | null>(null);

  // Leaderboard states
  interface LeaderboardCreator {
    userId: string;
    creatorName: string;
    publishedLevelsCount: number;
    totalPlays: number;
    totalCompletions: number;
    totalLikes: number;
    totalUniquePlayers: number;
  }
  interface LeaderboardLevel {
    id: string;
    name: string;
    creatorName: string;
    playCount: number;
    likeCount: number;
    completionCount: number;
    theme: number;
  }
  interface LeaderboardData {
    creators: {
      byLikes: LeaderboardCreator[];
      byPlays: LeaderboardCreator[];
      byCompletions: LeaderboardCreator[];
    };
    levels: {
      byPlays: LeaderboardLevel[];
      byLikes: LeaderboardLevel[];
      byCompletions: LeaderboardLevel[];
    };
  }
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardData | null>(null);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const [creatorSortCategory, setCreatorSortCategory] = useState<"likes" | "plays" | "completions">("likes");
  const [levelSortCategory, setLevelSortCategory] = useState<"plays" | "likes" | "completions">("plays");

  // Fetch public community levels
  const fetchPublicLevels = useCallback(async () => {
    setPublicLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.append("search", searchQuery);
      params.append("sort", sortBy);

      const res = await fetch(`/api/community-levels?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch levels");
      const data = await res.json();
      setPublicLevels(data.levels || []);
    } catch (err) {
      console.error(err);
      showToast("Error loading community levels", "error");
    } finally {
      setPublicLoading(false);
    }
  }, [searchQuery, sortBy, showToast]);

  // Fetch current user's levels (drafts & published)
  const fetchMyLevels = useCallback(async () => {
    if (!user) return;
    setWorkshopLoading(true);
    try {
      const res = await fetch("/api/community-levels/my-levels");
      if (!res.ok) throw new Error("Failed to fetch workshop levels");
      const data = await res.json();
      setMyLevels(data.levels || []);
      setCreatorStats(data.creatorStats || null);
    } catch (err) {
      console.error(err);
      showToast("Error loading workshop levels", "error");
    } finally {
      setWorkshopLoading(false);
    }
  }, [user, showToast]);

  // Fetch leaderboard statistics
  const fetchLeaderboards = useCallback(async () => {
    setLeaderboardLoading(true);
    try {
      const res = await fetch("/api/community-leaderboards");
      if (!res.ok) throw new Error("Failed to fetch leaderboards");
      const data = await res.json();
      setLeaderboardData(data);
    } catch (err) {
      console.error(err);
      showToast("Error loading leaderboards", "error");
    } finally {
      setLeaderboardLoading(false);
    }
  }, [showToast]);

  // Trigger search/sort fetch
  useEffect(() => {
    if (activeTab === "browse") {
      queueMicrotask(() => {
        fetchPublicLevels();
      });
    }
  }, [activeTab, fetchPublicLevels]);

  // Trigger workshop fetch
  useEffect(() => {
    if (activeTab === "workshop" && user) {
      queueMicrotask(() => {
        fetchMyLevels();
      });
    }
  }, [activeTab, user, fetchMyLevels]);

  // Trigger leaderboard fetch
  useEffect(() => {
    if (activeTab === "leaderboard") {
      queueMicrotask(() => {
        fetchLeaderboards();
      });
    }
  }, [activeTab, fetchLeaderboards]);

  // Handle like toggle
  const handleLikeToggle = async (levelId: string) => {
    if (!user) {
      showToast("Please sign in to like custom levels!", "info");
      return;
    }

    try {
      const res = await fetch(`/api/community-levels/${levelId}/like`, {
        method: "POST",
      });

      if (!res.ok) throw new Error("Failed to like level");
      const data = await res.json();

      // Dynamically update levels arrays
      const updateLevel = (lvl: CommunityLevel) => {
        if (lvl.id === levelId) {
          const likedBy = data.hasLiked
            ? [...(lvl.likedBy || []), user.userId]
            : (lvl.likedBy || []).filter((uid) => uid !== user.userId);
          return {
            ...lvl,
            likeCount: data.likeCount,
            likedBy,
          };
        }
        return lvl;
      };

      setPublicLevels((prev) => prev.map(updateLevel));
      setMyLevels((prev) => prev.map(updateLevel));

      showToast(data.hasLiked ? "Level Liked! ❤️" : "Level Unliked.", "success");
    } catch (err) {
      console.error(err);
      showToast("Error updating like status", "error");
    }
  };

  // Handle level deletion
  const handleDeleteLevel = async (levelId: string) => {
    try {
      const res = await fetch(`/api/community-levels/${levelId}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete level");

      setMyLevels((prev) => prev.filter((lvl) => lvl.id !== levelId));
      showToast("Quest deleted successfully.", "success");
    } catch (err) {
      console.error(err);
      showToast("Error deleting level", "error");
    } finally {
      setDeletingId(null);
    }
  };

  // Handle level unpublish
  const handleUnpublishLevel = async (levelId: string) => {
    try {
      const res = await fetch(`/api/community-levels/${levelId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: false }),
      });

      if (!res.ok) throw new Error("Failed to unpublish");

      // Update state
      setMyLevels((prev) =>
        prev.map((lvl) => (lvl.id === levelId ? { ...lvl, isPublished: false } : lvl))
      );
      showToast("Level unpublished. Moved to drafts.", "success");
    } catch (err) {
      console.error(err);
      showToast("Error unpublishing level", "error");
    }
  };

  return (
    <div className="min-h-screen bg-[#0c1220] text-slate-200 flex flex-col font-sans selection:bg-yellow-500/30">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 space-y-8 relative z-10">
        
        {/* Header Section */}
        <div className="pixel-box p-6 md:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 bg-[#0a0f1d] border-4 border-black">
          <div className="text-center sm:text-left space-y-1">
            <h2 className="font-retro text-base sm:text-lg text-yellow-400 text-pixel-shadow-gold tracking-wider uppercase">
              Community Sanctum
            </h2>
            <p className="font-retro text-[8px] sm:text-[9px] text-emerald-450 uppercase tracking-widest mt-1">
              Explore user-created quest chambers or construct your own!
            </p>
          </div>

          <Link
            href="/builder"
            className="pixel-btn pixel-btn-emerald py-2.5 px-5 text-[10px] flex items-center gap-2 tracking-wider"
          >
            🛠️ BUILD LEVEL
          </Link>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b-4 border-black font-retro text-[10px]">
          <button
            onClick={() => setActiveTab("browse")}
            className={`px-6 py-3 border-t-4 border-x-4 border-black -mb-1 transition-all ${
              activeTab === "browse"
                ? "bg-[#0c1220] text-yellow-400 border-t-yellow-500 font-bold"
                : "bg-slate-900/40 text-slate-500 border-transparent hover:text-slate-350"
            }`}
          >
            🗺️ BROWSE QUESTS
          </button>
          
          {user && (
            <button
              onClick={() => setActiveTab("workshop")}
              className={`px-6 py-3 border-t-4 border-x-4 border-black -mb-1 transition-all ${
                activeTab === "workshop"
                  ? "bg-[#0c1220] text-yellow-400 border-t-yellow-500 font-bold"
                  : "bg-slate-900/40 text-slate-500 border-transparent hover:text-slate-350"
              }`}
            >
              💼 MY WORKSHOP
            </button>
          )}

          <button
            onClick={() => setActiveTab("leaderboard")}
            className={`px-6 py-3 border-t-4 border-x-4 border-black -mb-1 transition-all ${
              activeTab === "leaderboard"
                ? "bg-[#0c1220] text-yellow-400 border-t-yellow-500 font-bold"
                : "bg-slate-900/40 text-slate-500 border-transparent hover:text-slate-350"
            }`}
          >
            🏆 LEADERBOARDS
          </button>
        </div>

        {/* Tab 1: Browse Public Levels */}
        {activeTab === "browse" && (
          <div className="space-y-6">
            
            {/* Filter Tools */}
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
              {/* Search */}
              <div className="relative w-full md:max-w-md">
                <input
                  type="text"
                  placeholder="Search quests or creators..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-slate-950 border-2 border-black outline-none font-sans text-xs focus:border-yellow-400 text-slate-200 transition-colors"
                />
                <span className="absolute left-3.5 top-2.5 text-xs text-slate-500 pointer-events-none">🔍</span>
              </div>

              {/* Sort selector */}
              <div className="flex items-center gap-2 self-end md:self-auto">
                <span className="font-retro text-[8px] text-slate-400 uppercase tracking-widest">Sort By</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-1.5 bg-slate-950 border-2 border-black outline-none font-sans text-xs focus:border-yellow-400 cursor-pointer text-slate-300"
                >
                  <option value="newest">Newest Quests</option>
                  <option value="mostPlayed">Most Played</option>
                  <option value="mostLiked">Most Liked</option>
                </select>
              </div>
            </div>

            {/* Public Grid list */}
            {publicLoading ? (
              <div className="flex justify-center items-center py-20 flex-col gap-3">
                <div className="animate-spin h-8 w-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
                <span className="font-retro text-[9px] text-emerald-450 uppercase tracking-widest animate-pulse">
                  Querying the Grid...
                </span>
              </div>
            ) : publicLevels.length === 0 ? (
              <div className="pixel-box bg-[#0a0f1d] border-4 border-black p-12 text-center">
                <span className="text-4xl block">🌵</span>
                <h3 className="font-retro text-xs text-slate-400 uppercase mt-4">No Quests Discovered</h3>
                <p className="text-[11px] text-slate-500 mt-2 font-medium max-w-md mx-auto leading-relaxed">
                  No custom levels match your current search terms. Why not start the adventure and build one yourself?
                </p>
                <Link href="/builder" className="pixel-btn pixel-btn-emerald py-2 px-4 text-[9px] mt-6 inline-block">
                  Create First Quest
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {publicLevels.map((lvl) => {
                  const hasLiked = user && lvl.likedBy?.includes(user.userId);
                  const themeId = lvl.mapData?.rules?.theme || 1;
                  const themeName = THEME_NAMES[themeId] || "Cave Ruins";
                  const themeColor = THEME_COLORS[themeId] || THEME_COLORS[1];

                  return (
                    <div
                      key={lvl.id}
                      className="pixel-box bg-[#080d1a] border-4 border-black p-5 flex flex-col justify-between min-h-[250px] transition-transform hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_#000000]"
                    >
                      <div>
                        {/* Header details & badges */}
                        <div className="flex items-center justify-between w-full border-b border-black/40 pb-2">
                          <span className="font-retro text-[7px] text-slate-500 uppercase tracking-widest truncate max-w-[120px]">
                            By {lvl.creatorName}
                          </span>
                          <span className={`font-retro text-[7px] border py-0.5 px-2 uppercase tracking-wide ${themeColor}`}>
                            {themeName}
                          </span>
                        </div>

                        {/* Title & Desc */}
                        <h4 className="font-retro text-xs text-white uppercase tracking-wider mt-3 line-clamp-1">
                          {lvl.name}
                        </h4>
                        <p className="text-[11px] text-slate-400 mt-2 font-medium leading-relaxed line-clamp-3">
                          {lvl.description || "A user-generated programming puzzle awaiting your compile commands."}
                        </p>
                      </div>

                      {/* Footer Actions */}
                      <div className="mt-5 border-t border-black/40 pt-3 flex items-center justify-between">
                        {/* Stats */}
                        <div className="flex items-center gap-3 text-slate-500 text-[9px] font-retro uppercase">
                          <span title={`${lvl.playCount} plays`}>
                            👣 {lvl.playCount}
                          </span>

                          <span title={`${lvl.completionCount || 0} completions`}>
                            🎓 {lvl.completionCount || 0}
                          </span>

                          {lvl.playCount > 0 && (
                            <span title="Completion Rate" className="text-emerald-400 font-bold">
                              🏆 {Math.min(100, Math.round(((lvl.completionCount || 0) / lvl.playCount) * 100))}%
                            </span>
                          )}
                          
                          <button
                            onClick={() => handleLikeToggle(lvl.id)}
                            className={`flex items-center gap-1 hover:text-rose-400 transition-colors focus:outline-none ${
                              hasLiked ? "text-rose-500" : "text-slate-500"
                            }`}
                            title="Toggle Like"
                          >
                            <span>❤️</span> {lvl.likeCount}
                          </button>
                        </div>

                        <Link
                          href={`/levels/${lvl.id}`}
                          className="pixel-btn pixel-btn-emerald py-1.5 px-4 text-[9px] tracking-wider"
                        >
                          PLAY →
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Workshop (Creator Personal levels) */}
        {activeTab === "workshop" && user && (
          <div className="space-y-6">
            
            {/* Creator Statistics Dashboard */}
            {creatorStats && !workshopLoading && (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                <div className="pixel-box bg-[#0a0f1d] border-4 border-black p-4 text-center">
                  <span className="text-xl block">🗺️</span>
                  <div className="font-retro text-[7px] text-slate-500 uppercase tracking-widest mt-1">Levels Created</div>
                  <div className="font-retro text-xs text-yellow-400 font-bold mt-1">{creatorStats.publishedLevelsCount}</div>
                </div>
                <div className="pixel-box bg-[#0a0f1d] border-4 border-black p-4 text-center">
                  <span className="text-xl block">❤️</span>
                  <div className="font-retro text-[7px] text-slate-500 uppercase tracking-widest mt-1">Likes Received</div>
                  <div className="font-retro text-xs text-rose-500 font-bold mt-1">{creatorStats.totalLikes}</div>
                </div>
                <div className="pixel-box bg-[#0a0f1d] border-4 border-black p-4 text-center">
                  <span className="text-xl block">👣</span>
                  <div className="font-retro text-[7px] text-slate-500 uppercase tracking-widest mt-1">Plays Received</div>
                  <div className="font-retro text-xs text-cyan-400 font-bold mt-1">{creatorStats.totalPlays}</div>
                </div>
                <div className="pixel-box bg-[#0a0f1d] border-4 border-black p-4 text-center">
                  <span className="text-xl block">🎓</span>
                  <div className="font-retro text-[7px] text-slate-500 uppercase tracking-widest mt-1">Completions</div>
                  <div className="font-retro text-xs text-emerald-400 font-bold mt-1">{creatorStats.totalCompletions}</div>
                </div>
                <div className="pixel-box bg-[#0a0f1d] border-4 border-black p-4 text-center col-span-2 sm:col-span-1">
                  <span className="text-xl block">👥</span>
                  <div className="font-retro text-[7px] text-slate-500 uppercase tracking-widest mt-1">Unique Players</div>
                  <div className="font-retro text-xs text-purple-400 font-bold mt-1">{creatorStats.totalUniquePlayers}</div>
                </div>
              </div>
            )}

            {workshopLoading ? (
              <div className="flex justify-center items-center py-20 flex-col gap-3">
                <div className="animate-spin h-8 w-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
                <span className="font-retro text-[9px] text-emerald-450 uppercase tracking-widest animate-pulse">
                  Unpacking Blueprint chest...
                </span>
              </div>
            ) : myLevels.length === 0 ? (
              <div className="pixel-box bg-[#0a0f1d] border-4 border-black p-12 text-center">
                <span className="text-4xl block">💼</span>
                <h3 className="font-retro text-xs text-slate-400 uppercase mt-4">Empty Workshop</h3>
                <p className="text-[11px] text-slate-500 mt-2 font-medium max-w-md mx-auto leading-relaxed">
                  You haven&apos;t created any blueprints yet! Grab your planning scrolls and start building custom chambers.
                </p>
                <Link href="/builder" className="pixel-btn pixel-btn-emerald py-2 px-4 text-[9px] mt-6 inline-block">
                  Build First Map
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {myLevels.map((lvl) => {
                  const themeId = lvl.mapData?.rules?.theme || 1;
                  const themeName = THEME_NAMES[themeId] || "Cave Ruins";
                  const themeColor = THEME_COLORS[themeId] || THEME_COLORS[1];

                  return (
                    <div
                      key={lvl.id}
                      className="pixel-box bg-[#080d1a] border-4 border-black p-5 flex flex-col justify-between min-h-[260px] relative"
                    >
                      <div>
                        {/* Header details & badges */}
                        <div className="flex items-center justify-between w-full border-b border-black/40 pb-2">
                          <span
                            className={`font-retro text-[7px] border py-0.5 px-2 uppercase tracking-wide font-black ${
                              lvl.isPublished
                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                : "bg-amber-500/10 text-amber-500 border-amber-500/20"
                            }`}
                          >
                            {lvl.isPublished ? "Published" : "Draft"}
                          </span>

                          <span className={`font-retro text-[7px] border py-0.5 px-2 uppercase tracking-wide ${themeColor}`}>
                            {themeName}
                          </span>
                        </div>

                        {/* Title & Desc */}
                        <h4 className="font-retro text-xs text-white uppercase tracking-wider mt-3 line-clamp-1">
                          {lvl.name}
                        </h4>
                        <p className="text-[11px] text-slate-400 mt-2 font-medium leading-relaxed line-clamp-3">
                          {lvl.description || "A user-generated programming puzzle awaiting your compile commands."}
                        </p>
                      </div>

                      {/* Workshop Controls & stats */}
                      <div className="mt-5 pt-3 border-t border-black/40 space-y-3">
                        {/* Stats row */}
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-500 text-[9px] font-retro uppercase">
                          <span>👣 {lvl.playCount} Plays</span>
                          <span>❤️ {lvl.likeCount} Likes</span>
                          <span>🎓 {lvl.completionCount || 0} Completions</span>
                          {lvl.playCount > 0 && (
                            <span className="text-emerald-400 font-bold">
                              🏆 {Math.min(100, Math.round(((lvl.completionCount || 0) / lvl.playCount) * 100))}%
                            </span>
                          )}
                        </div>

                        {/* Actions buttons */}
                        <div className="flex flex-wrap gap-2 pt-1">
                          <Link
                            href={`/builder?id=${lvl.id}`}
                            className="pixel-btn bg-slate-900 border border-black hover:bg-slate-800 text-yellow-400 py-1.5 px-3.5 text-[8px] tracking-wider"
                          >
                            EDIT
                          </Link>

                          {lvl.isPublished && (
                            <button
                              onClick={() => handleUnpublishLevel(lvl.id)}
                              className="pixel-btn bg-slate-950 border border-black hover:bg-slate-900 text-slate-400 py-1.5 px-3.5 text-[8px] tracking-wider"
                            >
                              UNPUBLISH
                            </button>
                          )}

                          <button
                            onClick={() => setDeletingId(lvl.id)}
                            className="pixel-btn bg-red-950/20 border border-black hover:bg-red-950/50 text-red-400 py-1.5 px-3.5 text-[8px] tracking-wider ml-auto"
                          >
                            DELETE
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Leaderboards */}
        {activeTab === "leaderboard" && (
          <div className="space-y-6">
            {leaderboardLoading ? (
              <div className="flex justify-center items-center py-20 flex-col gap-3">
                <div className="animate-spin h-8 w-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
                <span className="font-retro text-[9px] text-emerald-450 uppercase tracking-widest animate-pulse">
                  Decrypting Ledger Scrolls...
                </span>
              </div>
            ) : !leaderboardData ? (
              <div className="pixel-box bg-[#0a0f1d] border-4 border-black p-12 text-center">
                <h3 className="font-retro text-xs text-slate-400 uppercase">No Data Decoded</h3>
                <p className="text-[11px] text-slate-500 mt-2 font-medium">
                  We could not parse leaderboard registers. Please try again.
                </p>
                <button onClick={fetchLeaderboards} className="pixel-btn pixel-btn-emerald py-2 px-4 text-[9px] mt-6">
                  Retry fetch
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left Panel: Global Creators Leaderboard */}
                <div className="pixel-box bg-[#080d1a] border-4 border-black p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between border-b-2 border-black pb-3">
                      <h3 className="font-retro text-xs text-yellow-400 uppercase tracking-wider">
                        🏆 Global Creators
                      </h3>
                      <select
                        value={creatorSortCategory}
                        onChange={(e) => setCreatorSortCategory(e.target.value as "likes" | "plays" | "completions")}
                        className="px-2 py-1 bg-slate-950 border border-black outline-none font-sans text-[10px] focus:border-yellow-400 cursor-pointer text-slate-350"
                      >
                        <option value="likes">Rank by Likes ❤️</option>
                        <option value="plays">Rank by Plays 👣</option>
                        <option value="completions">Rank by Completions 🎓</option>
                      </select>
                    </div>

                    <div className="mt-4 space-y-2.5">
                      {/* Table Header */}
                      <div className="grid grid-cols-12 text-[8px] font-retro text-slate-500 uppercase tracking-wider pb-1 border-b border-black/35 px-2">
                        <div className="col-span-1 text-center">Rank</div>
                        <div className="col-span-5">Creator</div>
                        <div className="col-span-2 text-center">Levels</div>
                        <div className="col-span-2 text-center">Players</div>
                        <div className="col-span-2 text-right">Score</div>
                      </div>

                      {/* Rows */}
                      {(() => {
                        const list =
                          creatorSortCategory === "likes"
                            ? leaderboardData.creators.byLikes
                            : creatorSortCategory === "plays"
                            ? leaderboardData.creators.byPlays
                            : leaderboardData.creators.byCompletions;

                        if (list.length === 0) {
                          return (
                            <p className="text-[10px] text-slate-505 py-6 text-center font-medium">
                              No creators listed in this category yet.
                            </p>
                          );
                        }

                        return list.map((creator, index) => {
                          const medal = index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : null;
                          const score =
                            creatorSortCategory === "likes"
                              ? `${creator.totalLikes} ❤️`
                              : creatorSortCategory === "plays"
                              ? `${creator.totalPlays} 👣`
                              : `${creator.totalCompletions} 🎓`;

                          return (
                            <div
                              key={creator.userId}
                              className={`grid grid-cols-12 items-center py-2 px-2 border border-black/20 text-[10px] ${
                                user?.userId === creator.userId ? "bg-yellow-500/10 border-yellow-500/30 text-yellow-300" : "bg-slate-950/30"
                              }`}
                            >
                              <div className="col-span-1 text-center font-retro text-[9px]">
                                {medal || index + 1}
                              </div>
                              <div className="col-span-5 font-bold truncate pr-2">
                                {creator.creatorName}
                              </div>
                              <div className="col-span-2 text-center font-retro text-[9px] text-slate-400">
                                {creator.publishedLevelsCount}
                              </div>
                              <div className="col-span-2 text-center font-retro text-[9px] text-slate-400">
                                {creator.totalUniquePlayers}
                              </div>
                              <div className="col-span-2 text-right font-retro text-[9px] font-bold text-white">
                                {score}
                              </div>
                            </div>
                          );
                        });
                      })()}
                    </div>
                  </div>
                </div>

                {/* Right Panel: Top Levels Leaderboard */}
                <div className="pixel-box bg-[#080d1a] border-4 border-black p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between border-b-2 border-black pb-3">
                      <h3 className="font-retro text-xs text-yellow-400 uppercase tracking-wider">
                        🗺️ Top Quests
                      </h3>
                      <select
                        value={levelSortCategory}
                        onChange={(e) => setLevelSortCategory(e.target.value as "plays" | "likes" | "completions")}
                        className="px-2 py-1 bg-slate-950 border border-black outline-none font-sans text-[10px] focus:border-yellow-400 cursor-pointer text-slate-350"
                      >
                        <option value="plays">Most Played 👣</option>
                        <option value="likes">Most Liked ❤️</option>
                        <option value="completions">Most Completed 🎓</option>
                      </select>
                    </div>

                    <div className="mt-4 space-y-2.5">
                      {/* Table Header */}
                      <div className="grid grid-cols-12 text-[8px] font-retro text-slate-500 uppercase tracking-wider pb-1 border-b border-black/35 px-2">
                        <div className="col-span-1 text-center">Rank</div>
                        <div className="col-span-5">Level Name</div>
                        <div className="col-span-3">Creator</div>
                        <div className="col-span-3 text-right">Score</div>
                      </div>

                      {/* Rows */}
                      {(() => {
                        const list =
                          levelSortCategory === "plays"
                            ? leaderboardData.levels.byPlays
                            : levelSortCategory === "likes"
                            ? leaderboardData.levels.byLikes
                            : leaderboardData.levels.byCompletions;

                        if (list.length === 0) {
                          return (
                            <p className="text-[10px] text-slate-505 py-6 text-center font-medium">
                              No quests listed in this category yet.
                            </p>
                          );
                        }

                        return list.map((lvl, index) => {
                          const medal = index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : null;
                          const score =
                            levelSortCategory === "plays"
                              ? `${lvl.playCount} 👣`
                              : levelSortCategory === "likes"
                              ? `${lvl.likeCount} ❤️`
                              : `${lvl.completionCount} 🎓`;

                          return (
                            <div
                              key={lvl.id}
                              className="grid grid-cols-12 items-center py-2 px-2 border border-black/20 bg-slate-950/30 text-[10px] hover:bg-slate-900/50 transition-colors"
                            >
                              <div className="col-span-1 text-center font-retro text-[9px]">
                                {medal || index + 1}
                              </div>
                              <div className="col-span-5 font-bold truncate pr-2">
                                <Link href={`/levels/${lvl.id}`} className="hover:text-yellow-400 hover:underline">
                                  {lvl.name}
                                </Link>
                              </div>
                              <div className="col-span-3 truncate text-slate-400">
                                {lvl.creatorName}
                              </div>
                              <div className="col-span-3 text-right font-retro text-[9px] font-bold text-white">
                                {score}
                              </div>
                            </div>
                          );
                        });
                      })()}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

      </main>

      {/* Retro style Delete Confirm Modal */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-xs">
          <div className="w-full max-w-sm pixel-box p-6 bg-slate-900 border-4 border-black animate-in zoom-in-95 duration-150">
            <h3 className="font-retro text-xs text-yellow-400 uppercase tracking-wider pb-2 border-b-2 border-black">
              Confirm Demolition
            </h3>
            <p className="text-[11px] text-slate-350 leading-relaxed font-medium py-4">
              Are you absolutely sure you want to demolish this quest blueprint? This action is permanent and cannot be undone.
            </p>
            <div className="flex justify-end gap-3 pt-2 border-t border-black/40">
              <button
                onClick={() => setDeletingId(null)}
                className="pixel-btn bg-slate-950 border border-black hover:bg-slate-900 py-1.5 px-4 text-[9px] text-slate-400"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteLevel(deletingId)}
                className="pixel-btn bg-red-600 hover:bg-red-500 py-1.5 px-4 text-[9px] text-white"
              >
                Demolish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
