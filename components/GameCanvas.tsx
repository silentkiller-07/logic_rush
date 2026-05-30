"use client";

import React, { useEffect, useRef } from "react";
import { Position } from "@/lib/types";
import { INITIAL_MAP, TILE_SIZE, GRID_SIZE } from "@/lib/map";

interface GameCanvasProps {
  position: Position;
}

export default function GameCanvas({ position }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
          const tile = INITIAL_MAP[y][x];
          const px = x * TILE_SIZE;
          const py = y * TILE_SIZE;

          ctx.fillStyle = "#0f172a"; // slate-950
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

          ctx.strokeStyle = "#1e293b"; // slate-800
          ctx.lineWidth = 1;
          ctx.strokeRect(px, py, TILE_SIZE, TILE_SIZE);

          if (tile === 1) {
            // Wall
            // Gradient wall
            const gradient = ctx.createLinearGradient(
              px,
              py,
              px + TILE_SIZE,
              py + TILE_SIZE,
            );
            gradient.addColorStop(0, "#475569");
            gradient.addColorStop(1, "#334155");
            ctx.fillStyle = gradient;
            ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);

            // Wall details (inner shadow look)
            ctx.strokeStyle = "#1e293b";
            ctx.strokeRect(px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 8);
          } else if (tile === 2) {
            // Start
            ctx.fillStyle = "rgba(59, 130, 246, 0.2)"; // blue-500 semi-transparent
            ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
          } else if (tile === 3) {
            // Goal
            ctx.fillStyle = "#22c55e"; // green-500

            // Pulsing glow effect
            ctx.shadowBlur = 15;
            ctx.shadowColor = "#22c55e";

            ctx.beginPath();
            ctx.roundRect(px + 8, py + 8, TILE_SIZE - 16, TILE_SIZE - 16, 4);
            ctx.fill();

            // Reset shadow
            ctx.shadowBlur = 0;
          }
        }
      }

      // Draw Character (yellow square)
      const px = position.x * TILE_SIZE;
      const py = position.y * TILE_SIZE;

      if (imageRef.current) {
        ctx.drawImage(
          imageRef.current,
          px + 2,
          py + 2,
          TILE_SIZE - 4,
          TILE_SIZE - 4,
        );
      }
    };

    if (!imageRef.current) {
      const img = new Image();
      // sprite image
      img.src = "/buddy.png";

      img.onload = () => {
        imageRef.current = img;
        draw();
      };

      return;
    }

    draw();
  }, [position]);

  return (
    <div className="p-2 sm:p-4 bg-slate-900/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 shadow-2xl flex items-center justify-center">
      <canvas
        ref={canvasRef}
        width={GRID_SIZE * TILE_SIZE}
        height={GRID_SIZE * TILE_SIZE}
        className="rounded-xl shadow-inner bg-slate-950"
      />
    </div>
  );
}
