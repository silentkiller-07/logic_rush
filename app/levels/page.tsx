"use client";

import React, { useEffect } from "react";
import LevelSelector from "@/components/LevelSelector";
import { useGameStore } from "@/store/useGameStore";
import { useAuth } from "@/components/AuthContext";
import Navbar from "@/components/Navbar";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/Toast";

export default function LevelsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { showToast } = useToast();

  const progress = useGameStore((state) => state.progress);
  const progressLoading = useGameStore((state) => state.progressLoading);
  const fetchProgress = useGameStore((state) => state.fetchProgress);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/?auth=login");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      fetchProgress();
    }
  }, [user, fetchProgress]);

  const handleSelectLevel = (levelId: number) => {
    if (!progress.unlockedLevels.includes(levelId)) {
      showToast(
        "Access Denied! Complete preceding quests to unlock this quest.",
        "error"
      );
      return;
    }
    router.push(`/levels/${levelId}`);
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center flex-col gap-4 font-sans">
        <svg
          className="animate-spin h-8 w-8 text-emerald-400"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
        <span className="text-sm font-semibold tracking-wider uppercase text-emerald-400/80 animate-pulse">
          Authenticating Identity...
        </span>
      </div>
    );
  }

  if (progressLoading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center flex-col gap-4 font-sans">
        <svg
          className="animate-spin h-8 w-8 text-cyan-400"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
        <span className="text-sm font-semibold tracking-wider uppercase text-cyan-400/80 animate-pulse">
          Loading Player Progress...
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col font-sans selection:bg-emerald-500/30">
      <Navbar />
      <main className="grow py-8">
        <LevelSelector
          unlockedLevels={progress.unlockedLevels}
          completedLevels={progress.completedLevels}
          categoryProgress={progress.categoryProgress}
          onSelectLevel={handleSelectLevel}
        />
      </main>
    </div>
  );
}
