"use client";

import React, { useState } from "react";
import { useAuth } from "./AuthContext";
import { AvatarImage, AVATAR_OPTIONS } from "@/lib/avatars";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const { user, logout, updateAvatar } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    setIsOpen(false);
    setShowAvatarPicker(false);
    router.push("/");
  };

  return (
    <>
      <header className="py-4 px-6 md:px-8 border-b border-slate-800/60 bg-slate-950/70 backdrop-blur-md sticky top-0 z-40 w-full">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Left Side: Logo */}
          <Link href="/" className="flex items-center gap-3 group focus:outline-none">
            <div className="w-10 h-10 rounded-xl bg-linear-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform duration-300">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2.5}
                stroke="currentColor"
                className="w-5 h-5 text-slate-950"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17.25 6.75 22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3-4.5 16.5"
                />
              </svg>
            </div>
            <div>
              <span className="text-2xl font-extrabold text-transparent bg-clip-text bg-linear-to-r from-emerald-400 to-cyan-400 tracking-tight group-hover:opacity-90 transition-opacity">
                Code Quest
              </span>
              <span className="hidden sm:block text-[10px] text-slate-400 font-semibold tracking-wider uppercase -mt-1">
                EduGame Maze Engine
              </span>
            </div>
          </Link>

          {/* Right Side: Profile section / Login Button */}
          <div className="flex items-center gap-4">
            {user ? (
              <div className="relative">
                {/* Profile Icon Button */}
                <button
                  onClick={() => setIsOpen(!isOpen)}
                  className="flex items-center gap-2.5 p-1.5 pr-3 rounded-full bg-slate-900 border border-slate-800 hover:border-emerald-500/50 hover:bg-slate-800/80 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                >
                  <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-950 border border-slate-700/50 shrink-0">
                    <AvatarImage id={user.avatar} className="w-full h-full" />
                  </div>
                  <span className="text-sm font-semibold text-slate-200 hidden md:block max-w-[120px] truncate">
                    {user.name}
                  </span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                  </svg>
                </button>

                {/* Dropdown Menu */}
                {isOpen && (
                  <>
                    {/* Backdrop cover for clicking outside */}
                    <div className="fixed inset-0 z-30" onClick={() => setIsOpen(false)} />

                    <div className="absolute right-0 mt-3 w-72 rounded-2xl bg-slate-900/95 border border-slate-800 shadow-2xl backdrop-blur-xl p-5 z-40 animate-in fade-in slide-in-from-top-3 duration-200">
                      {/* User Summary */}
                      <div className="flex items-center gap-4 pb-4 border-b border-slate-800/80">
                        <div className="w-14 h-14 rounded-2xl overflow-hidden bg-slate-950 border border-slate-700 shrink-0">
                          <AvatarImage id={user.avatar} className="w-full h-full" />
                        </div>
                        <div className="overflow-hidden">
                          <h4 className="text-base font-bold text-slate-100 truncate">{user.name}</h4>
                          <p className="text-[11px] text-slate-500 font-mono mt-0.5 truncate select-all" title={user.userId}>
                            ID: {user.userId}
                          </p>
                        </div>
                      </div>

                      {/* Dropdown Actions */}
                      <div className="py-4 space-y-2">
                        <button
                          onClick={() => {
                            setShowAvatarPicker(true);
                            setIsOpen(false);
                          }}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-800/60 text-slate-300 hover:text-slate-100 text-sm font-semibold transition-all duration-200 text-left"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={2}
                            stroke="currentColor"
                            className="w-4 h-4 text-emerald-400"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M9.53 16.122a3 3 0 0 0-5.78 1.128 2.25 2.25 0 0 0 2.4 2.245h1.5a2.25 2.25 0 0 0 2.4-2.245 3 3 0 0 0-.52-1.128Zm0 0a15.998 15.998 0 0 0 3.388-1.62m-5.043-.025a15.994 15.994 0 0 1 1.622-3.395m3.42 3.42a15.995 15.995 0 0 0 5.043-1.62m-5.043 1.62a15.998 15.998 0 0 0 1.62-5.043m-1.62 5.043a15.997 15.997 0 0 1-3.388-1.62m3.388 1.62a15.998 15.998 0 0 0 1.62-5.043m0 0a15.997 15.997 0 0 0-1.62-3.388m1.62 3.388a15.995 15.995 0 0 0 3.388-1.62m-3.388 1.62a15.997 15.997 0 0 1-1.62-3.388m0 0a15.996 15.996 0 0 0-3.388 1.62m3.388-1.62a15.998 15.998 0 0 0-1.62 3.388m0 0a15.998 15.998 0 0 0-3.388 1.62m0 0a15.997 15.997 0 0 1-1.62-3.388m1.62 3.388a15.995 15.995 0 0 0-3.388-1.62m3.388 1.62a15.997 15.997 0 0 0-1.62-3.388m0 0Z"
                            />
                          </svg>
                          Change Avatar
                        </button>

                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-rose-500/10 text-rose-400 hover:text-rose-300 text-sm font-semibold transition-all duration-200 text-left"
                        >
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
                              d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9"
                            />
                          </svg>
                          Sign Out
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Link
                href="/?auth=login"
                className="px-4 py-2 text-sm font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 rounded-xl hover:bg-emerald-500/20 hover:border-emerald-500/50 transition-all duration-300 shadow-md shadow-emerald-500/5"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Profile Avatar Selection Modal */}
      {showAvatarPicker && user && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-lg rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl p-6 md:p-8 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div>
                <h3 className="text-xl font-bold text-slate-100">Select Gaming Avatar</h3>
                <p className="text-slate-400 text-xs mt-1">Choose a premium identity for your quest</p>
              </div>
              <button
                onClick={() => setShowAvatarPicker(false)}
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

            {/* Avatar Selector Grid */}
            <div className="grid grid-cols-3 gap-4 py-6">
              {AVATAR_OPTIONS.map((opt) => {
                const isSelected = user.avatar === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={async () => {
                      await updateAvatar(opt.id);
                    }}
                    className={`group flex flex-col items-center p-3 rounded-2xl border transition-all duration-300 ${
                      isSelected
                        ? "border-emerald-500 bg-emerald-500/10 shadow-lg shadow-emerald-500/10"
                        : "border-slate-800 bg-slate-950/50 hover:border-slate-700 hover:bg-slate-850"
                    }`}
                  >
                    <div className="w-16 h-16 rounded-xl overflow-hidden mb-2.5 transition-transform duration-300 group-hover:scale-105">
                      <AvatarImage id={opt.id} className="w-full h-full" />
                    </div>
                    <span
                      className={`text-xs font-semibold text-center ${
                        isSelected ? "text-emerald-400" : "text-slate-400 group-hover:text-slate-200"
                      }`}
                    >
                      {opt.name}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowAvatarPicker(false)}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-bold transition-all duration-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
