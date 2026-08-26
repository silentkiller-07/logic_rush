"use client";

import React from "react";
import Navbar from "@/components/Navbar";
import Link from "next/link";

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-[#0c1220] text-slate-200 flex flex-col font-sans selection:bg-yellow-500/30 crt-effect">
      <div className="scanlines-overlay" />
      <Navbar />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-10 relative z-10 space-y-8">
        {/* Title Box */}
        <div className="pixel-box bg-[#0a0f1d] border-4 border-black p-6 md:p-8 text-center space-y-2">
          <span className="text-3xl block mb-2">⚔️</span>
          <h1 className="font-retro text-lg md:text-xl text-yellow-400 text-pixel-shadow-gold uppercase tracking-wider">
            Terms of Service
          </h1>
          <p className="font-retro text-[9px] text-emerald-400 uppercase tracking-widest">
            Simple Rules for Players & Creators
          </p>
        </div>

        {/* Content Box */}
        <div className="pixel-box bg-[#080d1a] border-4 border-black p-6 md:p-8 space-y-6 text-xs text-slate-300 font-medium leading-relaxed">
          <section className="space-y-2 border-b border-black/40 pb-4">
            <h2 className="font-retro text-xs text-yellow-400 uppercase tracking-wider flex items-center gap-2">
              <span>🎮</span> 1. Account Safety
            </h2>
            <p>
              Choose a fun username and keep your 6-digit PIN safe. You are
              responsible for keeping your PIN safe so you can log back into
              your game on any device.
            </p>
          </section>

          <section className="space-y-2 border-b border-black/40 pb-4">
            <h2 className="font-retro text-xs text-yellow-400 uppercase tracking-wider flex items-center gap-2">
              <span>🗺️</span> 2. Custom Quest Guidelines
            </h2>
            <p>
              When building custom levels in Quest Builder and sharing them on
              the Community Board, please keep level names, descriptions, and
              designs friendly, fun, and appropriate for everyone.
            </p>
          </section>

          <section className="space-y-2 border-b border-black/40 pb-4">
            <h2 className="font-retro text-xs text-yellow-400 uppercase tracking-wider flex items-center gap-2">
              <span>💻</span> 3. Fair Play & Coding
            </h2>
            <p>
              Write code to solve quests, collect coins, and defeat sentinels!
              Have fun solving puzzles honestly and building creative challenges
              for fellow heroes.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-retro text-xs text-yellow-400 uppercase tracking-wider flex items-center gap-2">
              <span>🏆</span> 4. Enjoy the Game
            </h2>
            <p>
              Logic Rush is built for pure enjoyment, learning, and puzzle
              solving. Play at your own pace, climb the leaderboards, and master
              the realm!
            </p>
          </section>
        </div>

        {/* Back Button */}
        <div className="flex justify-center pt-2">
          <Link
            href="/"
            className="pixel-btn pixel-btn-emerald py-2 px-6 text-[10px] uppercase tracking-wider"
          >
            ← Return to Game
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-3 px-6 bg-black/40 border-t-2 border-black text-center text-[9px] font-retro text-slate-500 z-10 flex items-center justify-between max-w-3xl mx-auto w-full">
        <p>© 2026 LOGIC RUSH</p>
        <div className="flex gap-4">
          <Link
            href="/privacy"
            className="text-slate-400 hover:text-white transition-colors"
          >
            Privacy Policy
          </Link>
          <Link href="/terms" className="text-yellow-400 hover:underline">
            Terms of Service
          </Link>
        </div>
      </footer>
    </div>
  );
}
