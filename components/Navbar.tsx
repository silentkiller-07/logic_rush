"use client";

import React, { useState } from "react";
import { useAuth } from "./AuthContext";
import { AvatarImage, AVATAR_OPTIONS } from "@/lib/avatars";
import Link from "next/link";
import { useRouter } from "next/navigation";
import OtpInput from "@/components/OtpInput";
import { useToast } from "@/components/Toast";

export default function Navbar() {
  const { user, logout, updateAvatar, changePassword } = useAuth();
  const { showToast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);

  // Change Password Form State
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    setIsOpen(false);
    setShowAvatarPicker(false);
    setShowChangePasswordModal(false);
    router.push("/");
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length !== 6) {
      showToast("New PIN must be exactly 6 numeric digits", "error");
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast("New PIN and Confirm PIN do not match", "error");
      return;
    }

    setPasswordLoading(true);
    const success = await changePassword(newPassword);
    setPasswordLoading(false);

    if (success) {
      setShowChangePasswordModal(false);
      setNewPassword("");
      setConfirmPassword("");
    }
  };

  return (
    <>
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

          {/* Right Side: Profile section / Login Button */}
          <div className="flex items-center gap-4">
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
                      <div className="flex items-center gap-3 pb-3 border-b-2 border-black">
                        <div className="w-11 h-11 border-2 border-black overflow-hidden bg-slate-950 shrink-0">
                          <AvatarImage
                            id={user.avatar}
                            className="w-full h-full"
                          />
                        </div>
                        <div className="overflow-hidden">
                          <h4 className="font-retro text-[10px] text-yellow-400 truncate uppercase">
                            {user.name}
                          </h4>
                          <p
                            className="font-mono text-[9px] text-slate-500 mt-1 truncate"
                            title={user.userId}
                          >
                            ID: {user.userId.slice(0, 10)}...
                          </p>
                        </div>
                      </div>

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

                        <button
                          onClick={() => {
                            setShowAvatarPicker(true);
                            setIsOpen(false);
                          }}
                          className="w-full flex items-center gap-2 px-2.5 py-2 hover:bg-slate-800 text-slate-300 hover:text-white font-retro text-[9px] uppercase tracking-wider transition-colors text-left"
                        >
                          <span className="text-emerald-450">👤</span> Change
                          Avatar
                        </button>

                        <button
                          onClick={() => {
                            setShowChangePasswordModal(true);
                            setIsOpen(false);
                          }}
                          className="w-full flex items-center gap-2 px-2.5 py-2 hover:bg-slate-800 text-slate-300 hover:text-white font-retro text-[9px] uppercase tracking-wider transition-colors text-left"
                        >
                          <span className="text-yellow-400">🔐</span> Change
                          Password
                        </button>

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

      {/* Profile Avatar Selection Modal */}
      {showAvatarPicker && user && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="w-full max-w-md pixel-box p-6 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b-2 border-black">
              <div>
                <h3 className="font-retro text-xs text-yellow-400 uppercase tracking-wider">
                  Select Hero Avatar
                </h3>
                <p className="text-slate-400 text-[9px] mt-1 font-retro uppercase tracking-widest">
                  Choose your game identity
                </p>
              </div>
              <button
                onClick={() => setShowAvatarPicker(false)}
                className="w-7 h-7 border-2 border-black bg-red-600 hover:bg-red-500 text-white flex items-center justify-center shadow-[1px_1px_0px_0px_#000000] focus:outline-none"
              >
                <span className="font-retro text-[10px]">X</span>
              </button>
            </div>

            {/* Avatar Selector Grid */}
            <div className="grid grid-cols-3 gap-3 py-4">
              {AVATAR_OPTIONS.map((opt) => {
                const isSelected = user.avatar === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={async () => {
                      await updateAvatar(opt.id);
                    }}
                    className={`group flex flex-col items-center p-2 border-2 transition-all ${
                      isSelected
                        ? "border-emerald-500 bg-emerald-950/30 shadow-[inset_0px_0px_6px_#10b981]"
                        : "border-black bg-slate-900 hover:bg-slate-800"
                    }`}
                  >
                    <div className="w-12 h-12 border border-black overflow-hidden mb-1.5 transition-transform group-hover:scale-105">
                      <AvatarImage id={opt.id} className="w-full h-full" />
                    </div>
                    <span
                      className={`font-retro text-[8px] text-center uppercase tracking-wider ${
                        isSelected
                          ? "text-emerald-400"
                          : "text-slate-400 group-hover:text-slate-200"
                      }`}
                    >
                      {opt.name.split(" ")[1] || opt.name}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowAvatarPicker(false)}
                className="pixel-btn py-1.5 px-4 text-[9px]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {showChangePasswordModal && user && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xs">
          <div className="w-full max-w-md pixel-box p-6 md:p-8 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b-2 border-black">
              <div>
                <h3 className="font-retro text-xs text-yellow-400 uppercase tracking-wider">
                  CHANGE SECURITY PIN
                </h3>
                <p className="text-slate-400 text-[9px] mt-1 font-retro uppercase tracking-widest">
                  Update your 6-digit hero passcode
                </p>
              </div>
              <button
                onClick={() => {
                  setShowChangePasswordModal(false);
                  setNewPassword("");
                  setConfirmPassword("");
                }}
                className="w-7 h-7 border-2 border-black bg-red-600 hover:bg-red-500 text-white flex items-center justify-center shadow-[1px_1px_0px_0px_#000000] focus:outline-none"
              >
                <span className="font-retro text-[10px]">X</span>
              </button>
            </div>

            <form onSubmit={handlePasswordSubmit} className="space-y-4 py-4">
              <OtpInput
                label="New PIN (6 Digits)"
                value={newPassword}
                onChange={setNewPassword}
                autoFocus
              />

              <OtpInput
                label="Confirm New PIN (6 Digits)"
                value={confirmPassword}
                onChange={setConfirmPassword}
              />

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowChangePasswordModal(false);
                    setNewPassword("");
                    setConfirmPassword("");
                  }}
                  className="pixel-btn py-2 px-4 text-[9px]"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={passwordLoading}
                  className="pixel-btn pixel-btn-emerald py-2 px-5 text-[9px]"
                >
                  {passwordLoading ? "UPDATING..." : "UPDATE PIN"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
