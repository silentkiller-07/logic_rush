"use client";

import React from "react";
import Navbar from "@/components/Navbar";
import Link from "next/link";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#0c1220] text-slate-200 flex flex-col font-sans selection:bg-yellow-500/30 crt-effect">
      <div className="scanlines-overlay" />
      <Navbar />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-10 relative z-10 space-y-8">
        {/* Title Box */}
        <div className="pixel-box bg-[#0a0f1d] border-4 border-black p-6 md:p-8 text-center space-y-2">
          <span className="text-3xl block mb-2">📜</span>
          <h1 className="font-retro text-lg md:text-xl text-yellow-400 text-pixel-shadow-gold uppercase tracking-wider">
            Privacy Policy
          </h1>
          <p className="font-retro text-[9px] text-emerald-400 uppercase tracking-widest">
            Simple & Easy to Understand
          </p>
        </div>

        {/* Content Box */}
        <div className="pixel-box bg-[#080d1a] border-4 border-black p-6 md:p-8 space-y-6 text-xs text-slate-300 font-medium leading-relaxed">
          <section className="space-y-2 border-b border-black/40 pb-4">
            <h2 className="font-retro text-xs text-yellow-400 uppercase tracking-wider flex items-center gap-2">
              <span>🔒</span> 1. Secure Account Protection
            </h2>
            <p>
              Your game account is protected by your chosen Username and 6-digit
              PIN. This ensures that only you can log into your account and
              access your saved game progress across your devices.
            </p>
          </section>

          <section className="space-y-2 border-b border-black/40 pb-4">
            <h2 className="font-retro text-xs text-yellow-400 uppercase tracking-wider flex items-center gap-2">
              <span>💾</span> 2. What Information We Save
            </h2>
            <p>
              We only save the minimal game data necessary to run your account:
            </p>
            <ul className="list-disc list-inside space-y-1 text-slate-400 font-retro text-[9px] uppercase tracking-wide pt-1">
              <li>Your game Username</li>
              <li>Your selected Avatar icon</li>
              <li>Your 6-digit PIN (stored safely)</li>
              <li>Your unlocked campaign levels & scores</li>
              <li>Custom levels created in the Quest Builder</li>
            </ul>
          </section>

          <section className="space-y-2 border-b border-black/40 pb-4">
            <h2 className="font-retro text-xs text-yellow-400 uppercase tracking-wider flex items-center gap-2">
              <span>🚫</span> 3. No Personal Data Collected
            </h2>
            <p>
              We value your privacy.{" "}
              <strong className="text-white">
                We do NOT ask for or store any personal data
              </strong>{" "}
              such as your real name, email address, phone number, home address,
              or credit card details.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-retro text-xs text-yellow-400 uppercase tracking-wider flex items-center gap-2">
              <span>🤝</span> 4. No Data Sharing or Ads
            </h2>
            <p>
              We do not sell, trade, or share your game data with third parties.
              Logic Rush is completely ad-free and focused on providing a fun
              coding experience.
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
