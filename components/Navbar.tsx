"use client";

import React, { useState } from "react";
import { useAuth } from "./AuthContext";
import { AvatarImage } from "@/lib/avatars";
import Link from "next/link";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setIsOpen(false);
    window.location.href = "/";
  };

  return (
    <header className="py-3 px-4 md:px-6 bg-[#0c1220] border-b-4 border-black sticky top-0 z-40 w-full pixel-grid-bg">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Left Side: Game Title */}
        <Link
          href="/"
          className="flex items-center gap-3 group focus:outline-none"
        >
          {/* Logo wrapper */}
          <div className="relative w-9 h-9 border-2 border-black bg-emerald-500 flex items-center justify-center shadow-[2px_2px_0px_0px_#000000] group-hover:scale-105 transition-transform">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={3}
              stroke="currentColor"
              className="w-5 h-5 text-black"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M17.25 6.75 22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3-4.5 16.5"
              />
            </svg>
          </div>
          <div>
            <span className="font-retro text-lg md:text-xl text-yellow-400 text-pixel-shadow-gold tracking-wider block">
              LOGIC RUSH
            </span>
            <span className="hidden sm:block font-retro text-[8px] text-emerald-400 uppercase tracking-widest mt-0.5">
              Pixel-Art Adventure
            </span>
          </div>
        </Link>

        {/* Main Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 font-retro text-[9px] uppercase tracking-wider ml-8 mr-auto">
          <Link
            href="/levels"
            className="text-slate-400 hover:text-yellow-400 transition-colors"
          >
            🏰 Campaign
          </Link>
          <Link
            href="/community"
            className="text-slate-400 hover:text-yellow-400 transition-colors"
          >
            🗺️ Community
          </Link>
          <Link
            href="/builder"
            className="text-slate-400 hover:text-yellow-400 transition-colors"
          >
            🛠️ Builder
          </Link>
        </nav>

        {/* Right Side: GitHub Open Source link & Profile section / Login Button */}
        <div className="flex items-center gap-3 md:gap-4">
          <a
            href="https://github.com/silentkiller-07/logic_rush"
            target="_blank"
            rel="noopener noreferrer"
            title="Logic Rush on GitHub (Open Source)"
            className="flex items-center gap-2 px-2.5 py-2 bg-[#1e293b] border-2 border-black shadow-[2px_2px_0px_0px_#000000] hover:bg-slate-700 hover:text-yellow-400 text-slate-200 active:translate-x-px active:translate-y-px active:shadow-[1px_1px_0px_0px_#000000] transition-all"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="w-4 h-4 shrink-0"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
              />
            </svg>
            <span className="hidden sm:inline font-retro text-[9px] uppercase tracking-wider">
              GitHub
            </span>
          </a>

          {user ? (
            <div className="relative">
              {/* Profile Icon Button styled as retro slot */}
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 p-1.5 pr-3 bg-[#1e293b] border-2 border-black shadow-[2px_2px_0px_0px_#000000] hover:bg-slate-700 active:translate-x-px active:translate-y-px active:shadow-[1px_1px_0px_0px_#000000] transition-all focus:outline-none"
              >
                <div className="w-7 h-7 border border-black overflow-hidden bg-slate-950 shrink-0">
                  <AvatarImage id={user.avatar} className="w-full h-full" />
                </div>
                <span className="font-retro text-[10px] text-slate-200 hidden md:block max-w-30 truncate uppercase tracking-wider">
                  {user.name}
                </span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={3}
                  stroke="currentColor"
                  className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m19.5 8.25-7.5 7.5-7.5-7.5"
                  />
                </svg>
              </button>

              {/* Dropdown Menu */}
              {isOpen && (
                <>
                  {/* Backdrop cover for clicking outside */}
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setIsOpen(false)}
                  />

                  <div className="absolute right-0 mt-3 w-64 pixel-box p-4 z-40 animate-in fade-in slide-in-from-top-2 duration-150">
                    {/* User Summary */}
                    <Link
                      href="/profile"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-3 pb-3 border-b-2 border-black hover:bg-slate-900/60 p-1.5 rounded transition-colors group"
                    >
                      <div className="w-11 h-11 border-2 border-black overflow-hidden bg-slate-950 shrink-0 group-hover:border-yellow-400 transition-colors">
                        <AvatarImage
                          id={user.avatar}
                          className="w-full h-full"
                        />
                      </div>
                      <div className="overflow-hidden grow">
                        <h4 className="font-retro text-[10px] text-yellow-400 truncate uppercase group-hover:text-yellow-300">
                          {user.name}
                        </h4>
                        <p
                          className="font-mono text-[9px] text-slate-500 mt-1 truncate"
                          title={user.userId}
                        >
                          ID: {user.userId.slice(0, 10)}...
                        </p>
                      </div>
                    </Link>

                    {/* Dropdown Actions */}
                    <div className="pt-3 space-y-2">
                      {/* Mobile Navigation Links */}
                      <div className="md:hidden flex flex-col gap-2 pb-2 border-b border-slate-800/60">
                        <Link
                          href="/levels"
                          onClick={() => setIsOpen(false)}
                          className="w-full flex items-center gap-2 px-2.5 py-2 hover:bg-slate-800 text-slate-300 hover:text-white font-retro text-[9px] uppercase tracking-wider transition-colors text-left"
                        >
                          <span>🏰</span> Campaign
                        </Link>
                        <Link
                          href="/community"
                          onClick={() => setIsOpen(false)}
                          className="w-full flex items-center gap-2 px-2.5 py-2 hover:bg-slate-800 text-slate-300 hover:text-white font-retro text-[9px] uppercase tracking-wider transition-colors text-left"
                        >
                          <span>🗺️</span> Community
                        </Link>
                        <Link
                          href="/builder"
                          onClick={() => setIsOpen(false)}
                          className="w-full flex items-center gap-2 px-2.5 py-2 hover:bg-slate-800 text-slate-300 hover:text-white font-retro text-[9px] uppercase tracking-wider transition-colors text-left"
                        >
                          <span>🛠️</span> Builder
                        </Link>
                      </div>

                      {/* Main Profile Link */}
                      <Link
                        href="/profile"
                        onClick={() => setIsOpen(false)}
                        className="w-full flex items-center gap-2 px-2.5 py-2 bg-emerald-950/30 border border-emerald-500/30 hover:bg-emerald-900/40 text-emerald-300 font-retro text-[9px] uppercase tracking-wider transition-colors text-left"
                      >
                        <span>👤</span> Hero Profile
                      </Link>

                      {/* Desktop Dropdown shortcuts */}
                      <div className="hidden md:block space-y-2">
                        <Link
                          href="/community"
                          onClick={() => setIsOpen(false)}
                          className="w-full flex items-center gap-2 px-2.5 py-2 hover:bg-slate-800 text-slate-300 hover:text-white font-retro text-[9px] uppercase tracking-wider transition-colors text-left border-t border-slate-800/40"
                        >
                          <span>🗺️</span> Community Board
                        </Link>
                        <Link
                          href="/builder"
                          onClick={() => setIsOpen(false)}
                          className="w-full flex items-center gap-2 px-2.5 py-2 hover:bg-slate-800 text-slate-300 hover:text-white font-retro text-[9px] uppercase tracking-wider transition-colors text-left"
                        >
                          <span>🛠️</span> Quest Builder
                        </Link>
                      </div>

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-2.5 py-2 hover:bg-red-950/40 text-red-400 hover:text-red-300 font-retro text-[9px] uppercase tracking-wider transition-colors text-left border-t border-slate-800/60"
                      >
                        <span>🚪</span> Sign Out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <Link
              href="/?auth=login"
              className="pixel-btn pixel-btn-emerald py-2 px-4 text-[10px]"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
