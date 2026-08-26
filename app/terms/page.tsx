"use client";

import React from "react";
import Navbar from "@/components/Navbar";
import Link from "next/link";

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-[#0c1220] text-slate-200 flex flex-col font-sans selection:bg-yellow-500/30 crt-effect">
      <div className="scanlines-overlay" />
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-10 relative z-10 space-y-8">
        {/* Title Box */}
        <div className="pixel-box bg-[#0a0f1d] border-4 border-black p-6 md:p-8 text-center space-y-2">
          <span className="text-3xl block mb-2">⚔️</span>
          <h1 className="font-retro text-lg md:text-xl text-yellow-400 text-pixel-shadow-gold uppercase tracking-wider">
            Terms of Service
          </h1>
          <p className="font-retro text-[9px] text-emerald-450 uppercase tracking-widest">
            Rules of Engagement for the Logic Rush Realm
          </p>
        </div>

        {/* Content Box */}
        <div className="pixel-box bg-[#080d1a] border-4 border-black p-6 md:p-8 space-y-6 text-xs text-slate-300 font-medium leading-relaxed">
          <section className="space-y-2 border-b border-black/40 pb-4">
            <h2 className="font-retro text-xs text-yellow-400 uppercase tracking-wider flex items-center gap-2">
              <span>🎮</span> 1. Hero Identity & Account Safety
            </h2>
            <p>
              When creating your Hero Identity, choose a unique handle and a
              6-digit Security PIN. You are responsible for keeping your PIN
              secret. Logic Rush uses hashed PINs to secure your account.
            </p>
          </section>

          <section className="space-y-2 border-b border-black/40 pb-4">
            <h2 className="font-retro text-xs text-yellow-400 uppercase tracking-wider flex items-center gap-2">
              <span>🗺️</span> 2. Community Quest Creation
            </h2>
            <p>
              Players are encouraged to construct creative coding levels using
              the Quest Builder. Please maintain clean, respectful, and
              appropriate content when naming and describing custom levels.
            </p>
          </section>

          <section className="space-y-2 border-b border-black/40 pb-4">
            <h2 className="font-retro text-xs text-yellow-400 uppercase tracking-wider flex items-center gap-2">
              <span>💻</span> 3. Code Execution Sandbox Rules
            </h2>
            <p>
              Code written in the level editor executes in a sandboxed client
              environment. All game operations are bounded to protect
              performance. Do not attempt malicious script injections.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-retro text-xs text-yellow-400 uppercase tracking-wider flex items-center gap-2">
              <span>🏆</span> 4. Fair Play & Leaderboards
            </h2>
            <p>
              Leaderboard standings and creator stats are calculated
              automatically based on genuine level completions and likes. Enjoy
              the adventure and keep coding!
            </p>
          </section>
        </div>

        {/* Back Link */}
        <div className="flex justify-center pt-2">
          <Link
            href="/"
            className="pixel-btn pixel-btn-emerald py-2 px-6 text-[10px] uppercase tracking-wider"
          >
            ← Return to Realm
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-3 px-6 bg-black/40 border-t-2 border-black text-center text-[9px] font-retro text-slate-500 z-10 flex items-center justify-between max-w-4xl mx-auto w-full">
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
