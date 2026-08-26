"use client";

import React, { createContext, useContext, useState, useCallback } from "react";

export type ToastType = "success" | "error" | "info";

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback(
    (message: string, type: ToastType = "info") => {
      const id = Math.random().toString(36).substring(2, 9);
      setToasts((prev) => [...prev, { id, message, type }]);

      // Auto remove after 3.5 seconds
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3500);
    },
    [],
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      {/* Dynamic Keyframes Injection */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
        @keyframes toastSlideIn {
          from {
            transform: translateX(120%) translateY(-10px);
            opacity: 0;
          }
          to {
            transform: translateX(0) translateY(0);
            opacity: 1;
          }
        }
        @keyframes toastProgress {
          from {
            width: 100%;
          }
          to {
            width: 0%;
          }
        }
      `,
        }}
      />

      {/* Toast Container - Top Right Position on Screen */}
      <div className="fixed top-6 right-6 z-50 flex flex-col gap-3 pointer-events-none max-w-sm w-full">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}

function ToastItem({ toast }: { toast: Toast }) {
  const isSuccess = toast.type === "success";
  const isError = toast.type === "error";

  // Dynamic Theme Colors based on type
  const containerClasses = isSuccess
    ? "bg-[#071912]/95 border-emerald-500/40 text-emerald-100 shadow-emerald-950/20"
    : isError
    ? "bg-[#1c0a11]/95 border-rose-500/40 text-rose-100 shadow-rose-950/20"
    : "bg-[#0a1526]/95 border-cyan-500/40 text-cyan-100 shadow-cyan-950/20";

  const iconBgClasses = isSuccess
    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
    : isError
    ? "bg-rose-500/20 text-rose-400 border border-rose-500/40"
    : "bg-cyan-500/20 text-cyan-400 border border-cyan-500/40";

  const progressBarTrack = isSuccess
    ? "bg-emerald-950/60"
    : isError
    ? "bg-rose-950/60"
    : "bg-cyan-950/60";

  const progressBarFill = isSuccess
    ? "from-emerald-500 to-teal-400"
    : isError
    ? "from-rose-500 to-red-400"
    : "from-cyan-500 to-blue-400";

  return (
    <div
      className={`pointer-events-auto relative overflow-hidden flex items-center gap-3.5 px-4.5 py-3.5 rounded-xl border backdrop-blur-md min-w-[280px] shadow-2xl transition-all ${containerClasses}`}
      style={{
        animation: "toastSlideIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards",
      }}
    >
      {/* Dynamic Icon */}
      <div
        className={`shrink-0 w-8 h-8 flex items-center justify-center rounded-lg ${iconBgClasses}`}
      >
        {isSuccess ? (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={3}
            stroke="currentColor"
            className="w-5 h-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m4.5 12.75 6 6 9-13.5"
            />
          </svg>
        ) : isError ? (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2.5}
            stroke="currentColor"
            className="w-5 h-5 animate-pulse"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z"
            />
          </svg>
        ) : (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2.5}
            stroke="currentColor"
            className="w-5 h-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z"
            />
          </svg>
        )}
      </div>

      {/* Message */}
      <div className="grow text-[13px] font-semibold leading-snug pr-2 font-sans">
        {toast.message}
      </div>

      {/* Progress Bar Animation (3.5 seconds countdown) */}
      <div className={`absolute bottom-0 left-0 right-0 h-[3px] ${progressBarTrack}`}>
        <div
          className={`h-full bg-linear-to-r ${progressBarFill}`}
          style={{
            animation: "toastProgress 3.5s linear forwards",
          }}
        />
      </div>
    </div>
  );
}
