"use client";

import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/components/AuthContext";
import { AvatarImage, AVATAR_OPTIONS } from "@/lib/avatars";
import OtpInput from "@/components/OtpInput";
import { useToast } from "@/components/Toast";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function ProfilePage() {
  const { user, loading, updateAvatar, changePassword, deleteAccount } =
    useAuth();
  const { showToast } = useToast();
  const router = useRouter();

  // Password change state
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Delete account modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletePin, setDeletePin] = useState("");
  const [isPermanent, setIsPermanent] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Redirect to login if unauthenticated after loading
  useEffect(() => {
    if (!loading && !user) {
      router.push("/?auth=login");
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-[#0c1220] text-slate-400 flex items-center justify-center flex-col gap-4 font-mono crt-effect">
        <div className="scanlines-overlay" />
        <svg
          className="animate-spin h-8 w-8 text-yellow-400"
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
        <span className="font-retro text-[10px] text-yellow-400 uppercase tracking-widest">
          Loading Hero Profile...
        </span>
      </div>
    );
  }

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
      setShowPasswordForm(false);
      setNewPassword("");
      setConfirmPassword("");
    }
  };

  const handleDeleteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deletePin || deletePin.length !== 6) {
      showToast("Security PIN must be exactly 6 numeric digits", "error");
      return;
    }

    setDeleteLoading(true);
    const success = await deleteAccount(deletePin, isPermanent);
    setDeleteLoading(false);

    if (success) {
      setShowDeleteModal(false);
      router.push("/");
    }
  };

  return (
    <div className="min-h-screen bg-[#0c1220] text-slate-200 flex flex-col font-sans selection:bg-yellow-500/30 crt-effect">
      <div className="scanlines-overlay" />
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 relative z-10 space-y-8">
        {/* Header Title Box */}
        <div className="pixel-box bg-[#0a0f1d] border-4 border-black p-6 text-center space-y-2">
          <span className="text-3xl block mb-1">👤</span>
          <h1 className="font-retro text-lg md:text-xl text-yellow-400 text-pixel-shadow-gold uppercase tracking-wider">
            HERO PROFILE
          </h1>
          <p className="font-retro text-[9px] text-emerald-400 uppercase tracking-widest">
            Manage Identity & Account Credentials
          </p>
        </div>

        {/* Section 1: Hero Identity & Avatar Selection */}
        <div className="pixel-box bg-[#080d1a] border-4 border-black p-6 space-y-6">
          <div className="flex items-center gap-4 pb-4 border-b-2 border-black/60">
            <div className="w-16 h-16 border-2 border-black overflow-hidden bg-slate-950 shrink-0 shadow-[2px_2px_0px_0px_#000000]">
              <AvatarImage id={user.avatar} className="w-full h-full" />
            </div>
            <div>
              <h2 className="font-retro text-sm md:text-base text-yellow-400 uppercase tracking-wide">
                {user.name}
              </h2>
              <p className="font-mono text-xs text-slate-400 mt-1">
                HERO ID: <span className="text-emerald-400">{user.userId}</span>
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-retro text-xs text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <span>🎭</span> Select Avatar Class
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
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
                        ? "border-emerald-500 bg-emerald-950/40 shadow-[inset_0px_0px_6px_#10b981]"
                        : "border-black bg-slate-950 hover:bg-slate-900"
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
          </div>
        </div>

        {/* Section 2: Security & Change Password */}
        <div className="pixel-box bg-[#080d1a] border-4 border-black p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-retro text-xs text-yellow-400 uppercase tracking-wider flex items-center gap-2">
                <span>🔐</span> Security Credentials
              </h3>
              <p className="text-slate-400 text-[10px] mt-1 font-medium">
                Update your 6-digit Security PIN anytime.
              </p>
            </div>
            <button
              onClick={() => setShowPasswordForm(!showPasswordForm)}
              className="pixel-btn pixel-btn-gold py-1.5 px-4 text-[9px] uppercase"
            >
              {showPasswordForm ? "Hide Form" : "Change PIN"}
            </button>
          </div>

          {showPasswordForm && (
            <form
              onSubmit={handlePasswordSubmit}
              className="pt-4 border-t border-black/40 space-y-4 max-w-md"
            >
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
                    setShowPasswordForm(false);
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
                  {passwordLoading ? "UPDATING..." : "SAVE NEW PIN"}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Section 3: Danger Zone - Delete Account */}
        <div className="pixel-box bg-[#1c080d] border-4 border-rose-950 p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-retro text-xs text-rose-400 uppercase tracking-wider flex items-center gap-2">
                <span>⚠️</span> Danger Zone — Delete Account
              </h3>
              <p className="text-slate-400 text-[10px] mt-1 font-medium">
                Deactivating your account hides your progress. You can return
                within 7 days to restore.
              </p>
            </div>
            <button
              onClick={() => setShowDeleteModal(true)}
              className="pixel-btn border-red-700 bg-red-900/80 hover:bg-red-800 text-white py-2 px-4 text-[9px] uppercase tracking-wider shrink-0"
            >
              🗑️ Delete Account
            </button>
          </div>
        </div>

        {/* Return Button */}
        <div className="flex justify-center pt-2">
          <Link
            href="/levels"
            className="pixel-btn pixel-btn-emerald py-2.5 px-6 text-[10px] uppercase tracking-wider"
          >
            ← Return to Campaign
          </Link>
        </div>
      </main>

      {/* Delete Account Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xs">
          <div className="w-full max-w-md pixel-box bg-[#0d0912] border-4 border-rose-900 p-6 md:p-8 animate-in zoom-in-95 duration-150 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b-2 border-black">
              <h3 className="font-retro text-xs text-rose-400 uppercase tracking-wider flex items-center gap-2">
                <span>⚠️</span> CONFIRM ACCOUNT DELETION
              </h3>
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeletePin("");
                  setIsPermanent(false);
                }}
                className="w-7 h-7 border-2 border-black bg-red-600 hover:bg-red-500 text-white flex items-center justify-center shadow-[1px_1px_0px_0px_#000000] focus:outline-none"
              >
                <span className="font-retro text-[10px]">X</span>
              </button>
            </div>

            <form onSubmit={handleDeleteSubmit} className="space-y-4">
              {/* Option Mode Notice */}
              <div className="p-3 bg-slate-950 border border-slate-800 text-[11px] leading-relaxed space-y-2">
                {!isPermanent ? (
                  <p className="text-emerald-400 font-medium">
                    ⏱️{" "}
                    <strong className="text-white">7-Day Grace Period:</strong>{" "}
                    Your account will be deactivated. You can log back in within
                    7 days to restore your account and progress.
                  </p>
                ) : (
                  <p className="text-rose-400 font-medium">
                    🔥{" "}
                    <strong className="text-white">Permanent Deletion:</strong>{" "}
                    All your data will be permanently wiped immediately. Your
                    username will be freed. This action CANNOT be undone.
                  </p>
                )}
              </div>

              {/* Permanent Checkbox */}
              <label className="flex items-center gap-2.5 cursor-pointer text-xs text-slate-300 font-medium select-none pt-1">
                <input
                  type="checkbox"
                  checked={isPermanent}
                  onChange={(e) => setIsPermanent(e.target.checked)}
                  className="w-4 h-4 rounded accent-rose-600 cursor-pointer"
                />
                <span>Permanently delete account immediately</span>
              </label>

              {/* PIN Verification Input */}
              <OtpInput
                label="Enter 6-Digit PIN to Confirm"
                value={deletePin}
                onChange={setDeletePin}
                autoFocus
              />

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowDeleteModal(false);
                    setDeletePin("");
                    setIsPermanent(false);
                  }}
                  className="pixel-btn py-2 px-4 text-[9px]"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={deleteLoading}
                  className="pixel-btn border-red-700 bg-red-950 hover:bg-red-800 text-white py-2 px-5 text-[9px] uppercase"
                >
                  {deleteLoading
                    ? "DELETING..."
                    : isPermanent
                      ? "PERMANENT DELETE"
                      : "CONFIRM DELETE"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
