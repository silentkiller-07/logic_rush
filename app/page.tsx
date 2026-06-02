"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useAuth } from "@/components/AuthContext";
import Navbar from "@/components/Navbar";
import { AvatarImage, AVATAR_OPTIONS } from "@/lib/avatars";
import { useRouter, useSearchParams } from "next/navigation";

function LandingPageContent() {
  const { user, login, register, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  // Auth Modal State
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);

  // Form Fields
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState("knight");
  const [formLoading, setFormLoading] = useState(false);

  // Read URL search params to see if auth modal should be shown directly
  useEffect(() => {
    const authType = searchParams.get("auth");
    if (authType === "login") {
      setIsRegistering(false);
      setShowAuthModal(true);
    } else if (authType === "register") {
      setIsRegistering(true);
      setShowAuthModal(true);
    }
  }, [searchParams]);

  const handlePlayClick = () => {
    if (user) {
      router.push("/levels");
    } else {
      setShowAuthModal(true);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !password) return;

    setFormLoading(true);
    let success = false;

    if (isRegistering) {
      success = await register(name, password, selectedAvatar);
    } else {
      success = await login(name, password);
    }

    setFormLoading(false);

    if (success) {
      setShowAuthModal(false);
      setName("");
      setPassword("");
      router.push("/levels");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col font-sans selection:bg-emerald-500/30">
      <Navbar />

      {/* Main Landing Area */}
      <main className="grow flex flex-col items-center justify-center px-4 py-16 relative overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-1/4 left-1/3 -translate-x-1/2 w-[400px] h-[400px] bg-cyan-500/10 blur-[100px] rounded-full pointer-events-none" />

        <div className="max-w-4xl w-full text-center relative z-10 space-y-8">
          {/* Header Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-semibold text-emerald-400 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            V1.0.0 Stable Release
          </div>

          {/* Hero Typography */}
          <div className="space-y-4">
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white leading-tight">
              Master JavaScript
              <span className="block mt-2 text-transparent bg-clip-text bg-linear-to-r from-emerald-400 via-teal-400 to-cyan-400">
                Through Adventure
              </span>
            </h1>
            <p className="max-w-2xl mx-auto text-lg md:text-xl text-slate-400 font-medium leading-relaxed">
              Step into Code Quest! Run custom movement commands, solve logic mazes on a dynamic grid canvas, and level up your coding skills.
            </p>
          </div>

          {/* Interactive Play Button */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={handlePlayClick}
              className="group relative px-8 py-4 w-full sm:w-auto text-lg font-bold text-slate-950 bg-linear-to-r from-emerald-400 to-cyan-400 rounded-2xl hover:scale-102 hover:shadow-2xl hover:shadow-emerald-400/20 active:scale-98 transition-all duration-300 cursor-pointer"
            >
              <div className="absolute inset-0 w-full h-full rounded-2xl bg-white opacity-0 group-hover:opacity-10 transition-opacity" />
              <span className="flex items-center justify-center gap-2">
                {user ? "Continue Adventure" : "Play Now"}
                <svg
                  xmlns="http://www.w3.org/2050/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2.5}
                  stroke="currentColor"
                  className="w-5 h-5 group-hover:translate-x-1 transition-transform"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                </svg>
              </span>
            </button>
            
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 w-full sm:w-auto text-base font-bold text-slate-300 bg-slate-900/60 border border-slate-800 rounded-2xl hover:bg-slate-800/80 hover:text-slate-100 transition-all duration-300"
            >
              Read Docs
            </a>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12 text-left">
            <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800/80 backdrop-blur-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14.25 9.75 16.5 12l-2.25 2.25m-4.5 0L7.5 12l2.25-2.25M6 20.25h12A2.25 2.25 0 0 0 20.25 18V6A2.25 2.25 0 0 0 18 3.75H6A2.25 2.25 0 0 0 3.75 6v12A2.25 2.25 0 0 0 6 20.25Z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-slate-200">Interactive Editor</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Write real code instructions inside a clean code editor with autocomplete & diagnostic suggestions.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800/80 backdrop-blur-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 6.75V15m6-6v8m-3-12.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-slate-200">Grid Maze Engine</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Watch your character navigate dynamically on an HTML5 canvas based on compiled code commands.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800/80 backdrop-blur-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 9h3.75M15 12h3.75M15 15h3.75M4.5 19.5h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-slate-200">Gaming Avatars</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Select your personalized hero identity from custom set pixel-styled digital gaming avatars.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Landing Page Footer */}
      <footer className="py-8 px-6 border-t border-slate-900 bg-slate-950 text-center text-xs text-slate-500 font-medium">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 Code Quest. Built with Next.js & MongoDB.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-slate-400 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-slate-400 transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>

      {/* Beautiful Auth Modal (Login / Register) */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          {/* Close Backdrop */}
          <div className="absolute inset-0" onClick={() => setShowAuthModal(false)} />

          <div className="relative w-full max-w-md rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl p-6 md:p-8 animate-in zoom-in-95 duration-200 z-10">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
              <h3 className="text-xl font-bold text-slate-100">
                {isRegistering ? "Create your Hero Account" : "Enter Game Universe"}
              </h3>
              <button
                onClick={() => setShowAuthModal(false)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-100 flex items-center justify-center transition-colors focus:outline-none"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2.5}
                  stroke="currentColor"
                  className="w-4 h-4"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Login / Register Toggle */}
            <div className="flex bg-slate-950/80 p-1.5 rounded-xl border border-slate-850 mt-6 mb-6">
              <button
                onClick={() => setIsRegistering(false)}
                className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all duration-200 ${
                  !isRegistering ? "bg-slate-800 text-white shadow-xs" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => setIsRegistering(true)}
                className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all duration-200 ${
                  isRegistering ? "bg-slate-800 text-white shadow-xs" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Sign Up
              </button>
            </div>

            {/* Auth Form */}
            <form onSubmit={handleAuthSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Username</label>
                <input
                  type="text"
                  required
                  placeholder="Enter unique username"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-slate-100 placeholder-slate-600 focus:outline-none transition-all text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Password</label>
                <input
                  type="password"
                  required
                  placeholder="Enter account password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-slate-100 placeholder-slate-600 focus:outline-none transition-all text-sm"
                />
              </div>

              {/* Avatar Picker for Registration */}
              {isRegistering && (
                <div className="space-y-3 pt-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Select Starting Avatar</label>
                  <div className="grid grid-cols-3 gap-3">
                    {AVATAR_OPTIONS.map((opt) => {
                      const isSelected = selectedAvatar === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setSelectedAvatar(opt.id)}
                          className={`group flex flex-col items-center p-2 rounded-xl border transition-all duration-205 ${
                            isSelected
                              ? "border-emerald-500 bg-emerald-500/10"
                              : "border-slate-850 bg-slate-950/30 hover:border-slate-800 hover:bg-slate-950"
                          }`}
                        >
                          <div className="w-12 h-12 rounded-lg overflow-hidden mb-1.5 group-hover:scale-105 transition-transform">
                            <AvatarImage id={opt.id} className="w-full h-full" />
                          </div>
                          <span className="text-[10px] font-bold text-slate-400 group-hover:text-slate-200">
                            {opt.name.split(" ")[1] || opt.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={formLoading}
                className="w-full py-4 text-sm font-bold text-slate-950 bg-linear-to-r from-emerald-400 to-cyan-400 rounded-xl hover:shadow-lg hover:shadow-emerald-500/10 active:scale-98 disabled:opacity-50 disabled:pointer-events-none transition-all cursor-pointer mt-6"
              >
                {formLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4 text-slate-950" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Synchronizing Game Core...
                  </span>
                ) : isRegistering ? (
                  "Create Account & Enter"
                ) : (
                  "Unlock Game & Enter"
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center flex-col gap-4 font-sans">
        <svg className="animate-spin h-8 w-8 text-emerald-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
        <span className="text-sm font-semibold tracking-wider uppercase text-emerald-400/80 animate-pulse">Initializing Quest System...</span>
      </div>
    }>
      <LandingPageContent />
    </Suspense>
  );
}
