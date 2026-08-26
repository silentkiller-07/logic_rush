"use client";

import React from "react";
import Navbar from "@/components/Navbar";
import Link from "next/link";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#0c1220] text-slate-200 flex flex-col font-sans selection:bg-yellow-500/30 crt-effect">
      <div className="scanlines-overlay" />
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-10 relative z-10 space-y-8">
        {/* Title Box */}
        <div className="pixel-box bg-[#0a0f1d] border-4 border-black p-6 md:p-8 text-center space-y-2">
          <span className="text-3xl block mb-2">📜</span>
          <h1 className="font-retro text-lg md:text-xl text-yellow-400 text-pixel-shadow-gold uppercase tracking-wider">
            Privacy Policy
          </h1>
          <p className="font-retro text-[9px] text-emerald-450 uppercase tracking-widest">
            Simple, Transparent & Hero-Friendly
          </p>
        </div>

        {/* Content Box */}
        <div className="pixel-box bg-[#080d1a] border-4 border-black p-6 md:p-8 space-y-6 text-xs text-slate-300 font-medium leading-relaxed">
          <section className="space-y-2 border-b border-black/40 pb-4">
            <h2 className="font-retro text-xs text-yellow-400 uppercase tracking-wider flex items-center gap-2">
              <span>🛡️</span> Zero Personal Data Collection
            </h2>
            <p>
              Logic Rush is built for pure coding fun and retro puzzle
              adventures.{" "}
              <strong className="text-white">
                We do NOT collect any personal information.
              </strong>{" "}
              We do not ask for your real name, email address, phone number,
              location, or payment details.
            </p>
          </section>

          <section className="space-y-2 border-b border-black/40 pb-4">
            <h2 className="font-retro text-xs text-yellow-400 uppercase tracking-wider flex items-center gap-2">
              <span>👾</span> What We Store
            </h2>
            <p>
              To save your quest progress and custom levels, we store only the
              following minimal data:
            </p>
            <ul className="list-disc list-inside space-y-1 text-slate-400 font-retro text-[9px] uppercase tracking-wide">
              <li>Your chosen Hero Username (e.g. hero_coder)</li>
              <li>Your selected Avatar ID</li>
              <li>A cryptographically hashed version of your 6-digit PIN</li>
              <li>Your campaign level progress & completed quests</li>
              <li>Custom level maps you create in the Quest Builder</li>
            </ul>
          </section>

          <section className="space-y-2 border-b border-black/40 pb-4">
            <h2 className="font-retro text-xs text-yellow-400 uppercase tracking-wider flex items-center gap-2">
              <span>🍪</span> Cookies & Session Security
            </h2>
            <p>
              We use a single secure HTTP cookie strictly for maintaining your
              active game session. We do NOT use tracking cookies, advertising
              cookies, or third-party analytics scripts.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-retro text-xs text-yellow-400 uppercase tracking-wider flex items-center gap-2">
              <span>🏰</span> Community Level Data
            </h2>
            <p>
              Custom levels you publish to the Community Board are viewable and
              playable by all heroes. You can unpublish or delete your custom
              levels anytime in{" "}
              <strong className="text-emerald-400">My Workshop</strong>.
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
          <Link href="/privacy" className="text-yellow-400 hover:underline">
            Privacy Policy
          </Link>
          <Link
            href="/terms"
            className="text-slate-400 hover:text-white transition-colors"
          >
            Terms of Service
          </Link>
        </div>
      </footer>
    </div>
  );
}
