"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useAuth } from "@/components/AuthContext";
import Navbar from "@/components/Navbar";
import { AvatarImage, AVATAR_OPTIONS } from "@/lib/avatars";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import OtpInput from "@/components/OtpInput";
import { useToast } from "@/components/Toast";
import Image from "next/image";

// Retro Starry Pixel Background Component
function RetroCanvasBg() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Star data: pixel blocks drifting
    const stars: {
      x: number;
      y: number;
      size: number;
      speed: number;
      alpha: number;
    }[] = [];
    for (let i = 0; i < 45; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() > 0.7 ? 4 : 2, // blocky pixels
        speed: 0.15 + Math.random() * 0.35,
        alpha: 0.3 + Math.random() * 0.7,
      });
    }

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const render = () => {
      ctx.fillStyle = "#030712"; // Deep space background
      ctx.fillRect(0, 0, width, height);

      // Draw pixel grid
      ctx.strokeStyle = "rgba(255, 255, 255, 0.012)";
      ctx.lineWidth = 1;
      const gridSize = 40;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw stars as square pixel blocks
      stars.forEach((star) => {
        ctx.fillStyle = `rgba(250, 204, 21, ${star.alpha})`; // Golden stars
        ctx.fillRect(star.x, star.y, star.size, star.size);

        // Update position
        star.y += star.speed;
        if (star.y > height) {
          star.y = -10;
          star.x = Math.random() * width;
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full block pointer-events-none"
    />
  );
}

function LandingPageContent() {
  const { user, login, register } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  // Auth Modal State
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);

  // Reactivation Prompt State
  const [showReactivateModal, setShowReactivateModal] = useState(false);
  const [showConfirmPermanentModal, setShowConfirmPermanentModal] =
    useState(false);
  const [reactivateLoading, setReactivateLoading] = useState(false);

  // Form Fields
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState("knight");
  const [formLoading, setFormLoading] = useState(false);

  // Sync URL search params ('auth=login' or 'auth=register') to modal state during render
  const authParam = searchParams.get("auth");
  const [prevAuthParam, setPrevAuthParam] = useState<string | null>(null);

  if (authParam !== prevAuthParam) {
    setPrevAuthParam(authParam);
    if (authParam === "login") {
      setIsRegistering(false);
      setShowAuthModal(true);
    } else if (authParam === "register") {
      setIsRegistering(true);
      setShowAuthModal(true);
    }
  }

  const handlePlayClick = () => {
    if (user) {
      router.push("/levels");
    } else {
      setIsRegistering(false);
      setShowAuthModal(true);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      showToast("Username is required", "error");
      return;
    }
    if (!password || password.length !== 6) {
      showToast("Password must be exactly 6 numeric digits", "error");
      return;
    }

    setFormLoading(true);

    if (isRegistering) {
      const success = await register(name, password, selectedAvatar);
      setFormLoading(false);
      if (success) {
        setShowAuthModal(false);
        setName("");
        setPassword("");
        window.location.href = "/levels";
      }
    } else {
      const res = await login(name, password);
      setFormLoading(false);
      if (res.isDeactivated) {
        setShowReactivateModal(true);
      } else if (res.success) {
        setShowAuthModal(false);
        setName("");
        setPassword("");
        window.location.href = "/levels";
      }
    }
  };

  const handleConfirmReactivate = async () => {
    setReactivateLoading(true);
    const res = await login(name, password, true);
    setReactivateLoading(false);

    if (res.success) {
      setShowReactivateModal(false);
      setShowAuthModal(false);
      setName("");
      setPassword("");
      window.location.href = "/levels";
    }
  };

  const handlePermanentDeleteFromModal = async () => {
    setReactivateLoading(true);
    const res = await login(name, password, false, true);
    setReactivateLoading(false);

    if (res.permanentlyDeleted) {
      setShowConfirmPermanentModal(false);
      setShowReactivateModal(false);
      setShowAuthModal(false);
      setName("");
      setPassword("");
    }
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-slate-950 text-slate-200 flex flex-col font-sans relative crt-effect selection:bg-yellow-500/30">
      {/* Scanline CRT overlay */}
      <div className="scanlines-overlay" />

      {/* Animated Pixel Starry Background */}
      <RetroCanvasBg />

      <Navbar />

      {/* Main Landing Area - Single Screen, No Scroll */}
      <main className="grow flex flex-col items-center justify-center px-4 relative z-15">
        {/* Core Game Landing Frame */}
        <div className="max-w-xl w-full text-center space-y-6 flex flex-col items-center">
          {/* Logo element with breathing anim */}
          <div className="w-64 sm:w-80 md:w-96 select-none animate-pulse duration-3000 pointer-events-none drop-shadow-[0_10px_15px_rgba(250,204,21,0.15)]">
            <Image
              src="/logo.png"
              alt="Logic Rush Logo"
              width={128}
              height={128}
              className="w-full h-auto object-contain image-rendering-pixelated"
            />
          </div>

          {/* Tagline block */}
          <div className="space-y-3">
            <h2 className="font-retro text-sm sm:text-base text-yellow-400 text-pixel-shadow-gold tracking-widest animate-bounce duration-2000">
              CODE. EXPLORE. CONQUER.
            </h2>
            <p className="text-[10px] sm:text-xs text-emerald-400 font-retro uppercase tracking-wider leading-relaxed max-w-sm mx-auto">
              Master logic and control characters in retro scroll chambers!
            </p>
          </div>

          {/* Menu Selection Buttons */}
          <div className="pt-6 flex flex-col w-64 gap-4">
            <button
              onClick={handlePlayClick}
              className="pixel-btn pixel-btn-gold py-3 text-xs w-full uppercase"
            >
              {user ? "Continue Game" : "Play Game"}
            </button>

            {!user ? (
              <button
                onClick={() => {
                  setIsRegistering(false);
                  setShowAuthModal(true);
                }}
                className="pixel-btn py-3 text-xs w-full uppercase"
              >
                Sign In
              </button>
            ) : (
              <button
                onClick={() => router.push("/levels")}
                className="pixel-btn pixel-btn-emerald py-3 text-xs w-full uppercase"
              >
                Campaign Menu
              </button>
            )}
          </div>
        </div>
      </main>

      {/* Copyright Footer */}
      <footer className="py-3 px-6 bg-black/40 border-t-2 border-black flex flex-col sm:flex-row items-center justify-between gap-2 text-[9px] font-retro text-slate-500 z-15 max-w-6xl mx-auto w-full">
        <p>© 2026 LOGIC RUSH. ALL RIGHTS RESERVED.</p>
        <div className="flex gap-4">
          <Link
            href="/privacy"
            className="text-slate-400 hover:text-yellow-400 transition-colors"
          >
            Privacy Policy
          </Link>
          <Link
            href="/terms"
            className="text-slate-400 hover:text-yellow-400 transition-colors"
          >
            Terms of Service
          </Link>
        </div>
      </footer>

      {/* Beautiful RPG Pixel Auth Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xs">
          {/* Close Backdrop */}
          <div
            className="absolute inset-0"
            onClick={() => setShowAuthModal(false)}
          />

          <div className="relative w-full max-w-md pixel-box p-6 md:p-8 animate-in zoom-in-95 duration-150 z-10">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b-4 border-black">
              <h3 className="font-retro text-xs text-yellow-400 uppercase tracking-wider">
                {isRegistering ? "CREATE HERO RECORD" : "ENTER GAME UNIVERSE"}
              </h3>
              <button
                onClick={() => setShowAuthModal(false)}
                className="w-7 h-7 border-2 border-black bg-red-600 hover:bg-red-500 text-white flex items-center justify-center shadow-[1px_1px_0px_0px_#000000] focus:outline-none"
              >
                <span className="font-retro text-[10px]">X</span>
              </button>
            </div>

            {/* Login / Register tab selectors */}
            <div className="flex bg-slate-950 border-2 border-black p-1 mt-5 mb-5">
              <button
                type="button"
                onClick={() => setIsRegistering(false)}
                className={`flex-1 py-1.5 font-retro text-[9px] uppercase tracking-wider transition-all ${
                  !isRegistering
                    ? "bg-slate-800 text-white border border-slate-700"
                    : "text-slate-500 hover:text-slate-350"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setIsRegistering(true)}
                className={`flex-1 py-1.5 font-retro text-[9px] uppercase tracking-wider transition-all ${
                  isRegistering
                    ? "bg-slate-800 text-white border border-slate-700"
                    : "text-slate-500 hover:text-slate-350"
                }`}
              >
                Sign Up
              </button>
            </div>

            {/* Auth Form */}
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="font-retro text-[9px] text-slate-400 uppercase tracking-widest block">
                  Username (a-z, -, _, . only)
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter unique identity"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-950 border-2 border-black text-slate-200 placeholder-slate-650 focus:border-yellow-400 focus:outline-none font-retro text-[10px]"
                />
              </div>

              {/* 6-Digit Password Input */}
              <OtpInput
                label="Security PIN (6 Digits)"
                value={password}
                onChange={setPassword}
              />

              {/* Avatar Selector for Sign Up */}
              {isRegistering && (
                <div className="space-y-2 pt-1">
                  <label className="font-retro text-[9px] text-slate-400 uppercase tracking-widest block">
                    Select Starting Class
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {AVATAR_OPTIONS.slice(0, 3).map((opt) => {
                      const isSelected = selectedAvatar === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setSelectedAvatar(opt.id)}
                          className={`group flex flex-col items-center p-1.5 border transition-all ${
                            isSelected
                              ? "border-emerald-500 bg-emerald-950/20 shadow-[inset_0px_0px_4px_#10b981]"
                              : "border-black bg-slate-950 hover:bg-slate-900"
                          }`}
                        >
                          <div className="w-10 h-10 border border-black overflow-hidden mb-1">
                            <AvatarImage
                              id={opt.id}
                              className="w-full h-full"
                            />
                          </div>
                          <span className="font-retro text-[7px] text-slate-400 uppercase tracking-wider">
                            {opt.name.split(" ")[1] || opt.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Submit Action */}
              <button
                type="submit"
                disabled={formLoading}
                className="w-full pixel-btn pixel-btn-gold py-3 text-[10px] uppercase mt-3"
              >
                {formLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg
                      className="animate-spin h-3 w-3 text-black"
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
                    LOADING SYSTEM...
                  </span>
                ) : isRegistering ? (
                  "CREATE CHARACTER"
                ) : (
                  "UNLOCK DOOR"
                )}
              </button>

              <p className="text-[8px] font-retro text-slate-500 text-center uppercase tracking-wider pt-2">
                By entering, you agree to our{" "}
                <Link href="/terms" className="text-yellow-400 hover:underline">
                  Terms of Service
                </Link>{" "}
                &{" "}
                <Link
                  href="/privacy"
                  className="text-yellow-400 hover:underline"
                >
                  Privacy Policy
                </Link>
              </p>
            </form>
          </div>
        </div>
      )}

      {/* Account Reactivation Choice Modal */}
      {showReactivateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-xs">
          <div className="relative w-full max-w-md pixel-box bg-[#091522] border-4 border-yellow-500 p-6 md:p-8 animate-in zoom-in-95 duration-150 z-10 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b-4 border-black">
              <h3 className="font-retro text-xs text-yellow-400 uppercase tracking-wider flex items-center gap-2">
                <span>🔄</span> ACCOUNT DEACTIVATED
              </h3>
              <button
                onClick={() => setShowReactivateModal(false)}
                className="w-7 h-7 border-2 border-black bg-red-600 hover:bg-red-500 text-white flex items-center justify-center shadow-[1px_1px_0px_0px_#000000] focus:outline-none"
              >
                <span className="font-retro text-[10px]">X</span>
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-300 font-medium leading-relaxed">
              <p>
                Welcome back,{" "}
                <strong className="text-yellow-400">{name}</strong>! Your
                account is currently in a{" "}
                <strong className="text-emerald-400">DEACTIVATED</strong> state.
              </p>
              <p className="p-3 bg-slate-950 border border-slate-800 text-[10px] text-slate-400 font-mono">
                Reactivating will restore your character, level progress, and
                community creations.
              </p>
              <p className="text-slate-300">
                Choose an action below to proceed:
              </p>
            </div>

            {/* Action Buttons Stack */}
            <div className="space-y-2.5 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={handleConfirmReactivate}
                disabled={reactivateLoading}
                className="w-full pixel-btn pixel-btn-emerald py-2.5 text-[10px] uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <span>⚡</span>{" "}
                {reactivateLoading ? "ACTIVATING..." : "REACTIVATE MY ACCOUNT"}
              </button>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowConfirmPermanentModal(true)}
                  disabled={reactivateLoading}
                  className="flex-1 pixel-btn border-red-700 bg-red-950/80 hover:bg-red-900 text-rose-300 py-2 text-[9px] uppercase tracking-wider"
                >
                  🔥 PERMANENT DELETE
                </button>
                <button
                  type="button"
                  onClick={() => setShowReactivateModal(false)}
                  className="flex-1 pixel-btn py-2 text-[9px] uppercase tracking-wider"
                >
                  CANCEL
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dedicated Permanent Delete Confirmation Modal */}
      {showConfirmPermanentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-xs">
          <div className="relative w-full max-w-md pixel-box bg-[#1c080d] border-4 border-rose-800 p-6 md:p-8 animate-in zoom-in-95 duration-150 z-20 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b-4 border-black">
              <h3 className="font-retro text-xs text-rose-400 uppercase tracking-wider flex items-center gap-2">
                <span>⚠️</span> PERMANENT DELETION WARNING
              </h3>
              <button
                onClick={() => setShowConfirmPermanentModal(false)}
                className="w-7 h-7 border-2 border-black bg-red-600 hover:bg-red-500 text-white flex items-center justify-center shadow-[1px_1px_0px_0px_#000000] focus:outline-none"
              >
                <span className="font-retro text-[10px]">X</span>
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-300 font-medium leading-relaxed">
              <p className="text-rose-300 font-semibold">
                Are you sure you want to permanently delete your account?
              </p>
              <div className="p-3 bg-black/60 border border-rose-950 text-[10px] text-slate-400 font-mono space-y-1">
                <p>• All level progress and stats will be permanently wiped.</p>
                <p>• All community levels will be deleted.</p>
                <p>
                  • Your username{" "}
                  <strong className="text-yellow-400">{name}</strong> will be
                  freed for anyone to use.
                </p>
                <p className="text-rose-400 pt-1 font-bold">
                  THIS ACTION CANNOT BE UNDONE OR RECOVERED!
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-rose-950">
              <button
                type="button"
                onClick={() => setShowConfirmPermanentModal(false)}
                className="pixel-btn py-2 px-4 text-[9px] uppercase"
              >
                CANCEL
              </button>
              <button
                type="button"
                onClick={handlePermanentDeleteFromModal}
                disabled={reactivateLoading}
                className="pixel-btn border-red-700 bg-red-800 hover:bg-red-700 text-white py-2 px-5 text-[9px] uppercase font-bold"
              >
                {reactivateLoading ? "DELETING..." : "CONFIRM PERMANENT DELETE"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center flex-col gap-4 font-mono">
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
          <span className="text-[10px] font-retro tracking-widest text-yellow-400/80 animate-pulse">
            LOADING LOGIC RUSH SYSTEM...
          </span>
        </div>
      }
    >
      <LandingPageContent />
    </Suspense>
  );
}
