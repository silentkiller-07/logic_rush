"use client";

import React, { useEffect, useRef } from "react";
import { Position } from "@/lib/types";
import { TILE_SIZE, GRID_SIZE } from "@/lib/map";

interface GameCanvasProps {
  position: Position;
  grid: number[][];
}

export default function GameCanvas({ position, grid }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !grid) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
          const tile = grid[y]?.[x] ?? 0;
          const px = x * TILE_SIZE;
          const py = y * TILE_SIZE;

          // Default floor / path
          ctx.fillStyle = "#0f172a"; // slate-950
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

          ctx.strokeStyle = "#1e293b"; // slate-800
          ctx.lineWidth = 1;
          ctx.strokeRect(px, py, TILE_SIZE, TILE_SIZE);

          if (tile === 1) {
            // Wall: Gradient block
            const gradient = ctx.createLinearGradient(px, py, px + TILE_SIZE, py + TILE_SIZE);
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
            // Goal: Pulsing green portal
            ctx.fillStyle = "#22c55e"; // green-500
            ctx.shadowBlur = 15;
            ctx.shadowColor = "#22c55e";

            ctx.beginPath();
            ctx.roundRect(px + 8, py + 8, TILE_SIZE - 16, TILE_SIZE - 16, 4);
            ctx.fill();
            ctx.shadowBlur = 0; // Reset shadow
          } else if (tile === 4) {
            // Rock (Pushable boulder)
            const gradient = ctx.createRadialGradient(
              px + TILE_SIZE / 2,
              py + TILE_SIZE / 2,
              5,
              px + TILE_SIZE / 2,
              py + TILE_SIZE / 2,
              20
            );
            gradient.addColorStop(0, "#94a3b8");
            gradient.addColorStop(0.7, "#64748b");
            gradient.addColorStop(1, "#475569");
            ctx.fillStyle = gradient;

            ctx.beginPath();
            ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE / 2, TILE_SIZE / 2 - 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "#334155";
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // Rock crevices / cracks
            ctx.beginPath();
            ctx.moveTo(px + 18, py + 18);
            ctx.lineTo(px + 28, py + 28);
            ctx.lineTo(px + 32, py + 26);
            ctx.moveTo(px + 30, py + 16);
            ctx.lineTo(px + 26, py + 22);
            ctx.strokeStyle = "#334155";
            ctx.lineWidth = 1.5;
            ctx.stroke();
          } else if (tile === 7) {
            // Key (Golden key icon)
            ctx.shadowBlur = 10;
            ctx.shadowColor = "#f59e0b";

            ctx.strokeStyle = "#fbbf24";
            ctx.fillStyle = "#f59e0b";
            ctx.lineWidth = 2.5;

            // Key Head (ring)
            ctx.beginPath();
            ctx.arc(px + 20, py + 25, 6, 0, Math.PI * 2);
            ctx.stroke();

            // Key shaft
            ctx.beginPath();
            ctx.moveTo(px + 26, py + 25);
            ctx.lineTo(px + 40, py + 25);
            // Key teeth
            ctx.lineTo(px + 40, py + 31);
            ctx.moveTo(px + 35, py + 25);
            ctx.lineTo(px + 35, py + 29);
            ctx.stroke();

            ctx.shadowBlur = 0;
          } else if (tile === 8) {
            // Door (Locked iron gate)
            ctx.fillStyle = "#1e293b";
            ctx.fillRect(px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 8);

            // Red glowing padlock indicator
            ctx.fillStyle = "#ef4444";
            ctx.shadowBlur = 8;
            ctx.shadowColor = "#ef4444";
            ctx.beginPath();
            ctx.roundRect(px + 18, py + 18, 14, 14, 2);
            ctx.fill();
            ctx.shadowBlur = 0;

            // Padlock shackle
            ctx.strokeStyle = "#94a3b8";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(px + 25, py + 18, 4, Math.PI, 0);
            ctx.stroke();

            // Vertical iron bars
            ctx.strokeStyle = "#475569";
            ctx.lineWidth = 3;
            for (let i = 8; i < TILE_SIZE; i += 8) {
              if (i < 18 || i > 32) {
                ctx.beginPath();
                ctx.moveTo(px + i, py + 4);
                ctx.lineTo(px + i, py + TILE_SIZE - 4);
                ctx.stroke();
              }
            }
          } else if (tile === 9) {
            // Enemy (Pulsing cyber sentinel danger zone)
            const time = Date.now() * 0.005;
            const pulse = Math.sin(time) * 3 + 12;

            ctx.shadowBlur = 12;
            ctx.shadowColor = "#f43f5e";

            // Danger field
            ctx.fillStyle = "rgba(244, 63, 94, 0.15)";
            ctx.beginPath();
            ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE / 2, TILE_SIZE / 2 - 4, 0, Math.PI * 2);
            ctx.fill();

            // Sentinel Core
            ctx.fillStyle = "#f43f5e";
            ctx.beginPath();
            ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE / 2, pulse / 2, 0, Math.PI * 2);
            ctx.fill();

            // Eye glow
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(px + TILE_SIZE / 2 - 2, py + TILE_SIZE / 2 - 1, 1.5, 0, Math.PI * 2);
            ctx.arc(px + TILE_SIZE / 2 + 2, py + TILE_SIZE / 2 - 1, 1.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.shadowBlur = 0;
          } else if (tile === 5) {
            // Trap (Circular spike pressure plate)
            ctx.fillStyle = "#334155";
            ctx.beginPath();
            ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE / 2, TILE_SIZE / 2 - 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "#475569";
            ctx.lineWidth = 2;
            ctx.stroke();

            // Inner danger warning spikes
            ctx.strokeStyle = "#ea580c";
            ctx.lineWidth = 2.5;
            for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
              const startX = px + TILE_SIZE / 2 + Math.cos(angle) * 5;
              const startY = py + TILE_SIZE / 2 + Math.sin(angle) * 5;
              const endX = px + TILE_SIZE / 2 + Math.cos(angle) * 12;
              const endY = py + TILE_SIZE / 2 + Math.sin(angle) * 12;
              ctx.beginPath();
              ctx.moveTo(startX, startY);
              ctx.lineTo(endX, endY);
              ctx.stroke();
            }
          }
        }
      }

      // Draw Character (avatar image sprite)
      const px = position.x * TILE_SIZE;
      const py = position.y * TILE_SIZE;

      if (imageRef.current) {
        ctx.drawImage(imageRef.current, px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      } else {
        // Fallback yellow hero square
        ctx.fillStyle = "#f59e0b";
        ctx.shadowBlur = 10;
        ctx.shadowColor = "#f59e0b";
        ctx.beginPath();
        ctx.roundRect(px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 8, 8);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    };

    if (!imageRef.current) {
      const img = new Image();
      img.src = "/buddy.png";
      img.onload = () => {
        imageRef.current = img;
        draw();
      };
      // If buddy.png fails to load, draw anyways with fallback
      img.onerror = () => {
        draw();
      };
      // Draw first frame with fallback, in case buddy.png is slow or doesn't exist
      draw();
      return;
    }

    draw();
  }, [position, grid]);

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
