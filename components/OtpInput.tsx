"use client";

import React, { useRef } from "react";

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  autoFocus?: boolean;
  label?: string;
  error?: string | null;
}

export default function OtpInput({
  value = "",
  onChange,
  disabled = false,
  autoFocus = false,
  label,
  error,
}: OtpInputProps) {
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  // Split current value into 6 characters (pad with empty string)
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || "");

  const handleDigitChange = (index: number, char: string) => {
    // Only accept numeric digits
    if (char && !/^\d$/.test(char)) return;

    const newDigits = [...digits];
    newDigits[index] = char;
    const newValue = newDigits.join("").slice(0, 6);
    onChange(newValue);

    // Auto focus next box if character was entered
    if (char && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Backspace") {
      if (!digits[index] && index > 0) {
        // Move back to previous input box
        inputsRef.current[index - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputsRef.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").trim();
    const numericData = pastedData.replace(/\D/g, "").slice(0, 6);
    if (numericData) {
      onChange(numericData);
      const nextIndex = Math.min(numericData.length, 5);
      inputsRef.current[nextIndex]?.focus();
    }
  };

  return (
    <div className="space-y-1.5 w-full">
      {label && (
        <label className="font-retro text-[9px] text-slate-400 uppercase tracking-widest block">
          {label}
        </label>
      )}

      {/* 6 Digit Input Columns */}
      <div className="flex items-center justify-between gap-1.5 sm:gap-2">
        {Array.from({ length: 6 }).map((_, i) => {
          const isFilled = !!digits[i];

          return (
            <input
              key={i}
              ref={(el) => {
                inputsRef.current[i] = el;
              }}
              type="password"
              inputMode="numeric"
              maxLength={1}
              value={digits[i]}
              disabled={disabled}
              autoFocus={autoFocus && i === 0}
              onChange={(e) => handleDigitChange(i, e.target.value.slice(-1))}
              onKeyDown={(e) => handleKeyDown(i, e)}
              onPaste={handlePaste}
              className={`w-10 h-11 sm:w-12 sm:h-12 text-center font-retro text-base text-yellow-400 bg-slate-950 border-2 transition-all focus:outline-none select-none ${
                isFilled
                  ? "border-yellow-400 bg-yellow-950/20 shadow-[inset_0px_0px_6px_rgba(250,204,21,0.2)]"
                  : "border-black focus:border-yellow-400 focus:bg-slate-900"
              } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
            />
          );
        })}
      </div>

      {error && (
        <p className="font-retro text-[8px] text-rose-400 uppercase tracking-wide mt-1">
          {error}
        </p>
      )}
    </div>
  );
}
