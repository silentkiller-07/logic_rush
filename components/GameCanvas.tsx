"use client";

import React, { useEffect, useRef } from "react";
import { Position } from "@/lib/types";
import { TILE_SIZE } from "@/lib/map";

interface GameCanvasProps {
  position: Position;
  grid: number[][];
}

export default function GameCanvas({ position, grid }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  const gridHeight = grid?.length ?? 10;
  const gridWidth = grid?.[0]?.length ?? 10;

  // Viewport dimensions (centered on player)
  const VIEWPORT_WIDTH = Math.min(gridWidth, 12);
  const VIEWPORT_HEIGHT = Math.min(gridHeight, 10);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !grid) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Calculate camera offsets centered on player
    let cameraX = position.x - Math.floor(VIEWPORT_WIDTH / 2);
    let cameraY = position.y - Math.floor(VIEWPORT_HEIGHT / 2);

    // Clamp camera offsets to grid boundaries
    cameraX = Math.max(0, Math.min(cameraX, gridWidth - VIEWPORT_WIDTH));
    cameraY = Math.max(0, Math.min(cameraY, gridHeight - VIEWPORT_HEIGHT));

    const draw = () => {
      // Clear viewport canvas area
      ctx.clearRect(0, 0, VIEWPORT_WIDTH * TILE_SIZE, VIEWPORT_HEIGHT * TILE_SIZE);

      // Only loop through visible tiles in the camera viewport
      for (let y = cameraY; y < cameraY + VIEWPORT_HEIGHT; y++) {
        for (let x = cameraX; x < cameraX + VIEWPORT_WIDTH; x++) {
          const tile = grid[y]?.[x] ?? 0;
          const px = (x - cameraX) * TILE_SIZE;
          const py = (y - cameraY) * TILE_SIZE;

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
            ctx.fillStyle = "rgba(59, 130, 246, 0.15)"; // blue-500 semi-transparent
            ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
          } else if (tile === 3) {
            // Goal: Pulsing green portal
            ctx.fillStyle = "#10b981"; // emerald-500
            ctx.shadowBlur = 15;
            ctx.shadowColor = "#10b981";

            ctx.beginPath();
            ctx.roundRect(px + 8, py + 8, TILE_SIZE - 16, TILE_SIZE - 16, 8);
            ctx.fill();
            ctx.shadowBlur = 0; // Reset shadow

            // Spiral lines in portal
            ctx.strokeStyle = "#34d399";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE / 2, TILE_SIZE / 4, 0, Math.PI * 2);
            ctx.stroke();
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

            // Rock crevices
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

            // Key Head
            ctx.beginPath();
            ctx.arc(px + 20, py + 25, 6, 0, Math.PI * 2);
            ctx.stroke();

            // Key shaft
            ctx.beginPath();
            ctx.moveTo(px + 26, py + 25);
            ctx.lineTo(px + 40, py + 25);
            ctx.lineTo(px + 40, py + 31);
            ctx.moveTo(px + 35, py + 25);
            ctx.lineTo(px + 35, py + 29);
            ctx.stroke();

            ctx.shadowBlur = 0;
          } else if (tile === 8) {
            // Door (Locked iron gate)
            ctx.fillStyle = "#1e293b";
            ctx.fillRect(px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 8);

            // Red padlock
            ctx.fillStyle = "#ef4444";
            ctx.shadowBlur = 8;
            ctx.shadowColor = "#ef4444";
            ctx.beginPath();
            ctx.roundRect(px + 18, py + 18, 14, 14, 2);
            ctx.fill();
            ctx.shadowBlur = 0;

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
            // Enemy (Sentinel danger core)
            const time = Date.now() * 0.005;
            const pulse = Math.sin(time) * 3 + 12;

            ctx.shadowBlur = 12;
            ctx.shadowColor = "#f43f5e";

            // Danger field
            ctx.fillStyle = "rgba(244, 63, 94, 0.15)";
            ctx.beginPath();
            ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE / 2, TILE_SIZE / 2 - 4, 0, Math.PI * 2);
            ctx.fill();

            // Core
            ctx.fillStyle = "#f43f5e";
            ctx.beginPath();
            ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE / 2, pulse / 2, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(px + TILE_SIZE / 2 - 2, py + TILE_SIZE / 2 - 1, 1.5, 0, Math.PI * 2);
            ctx.arc(px + TILE_SIZE / 2 + 2, py + TILE_SIZE / 2 - 1, 1.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.shadowBlur = 0;
          } else if (tile === 5) {
            // Active Trap (Circular spike pressure plate)
            ctx.fillStyle = "#334155";
            ctx.beginPath();
            ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE / 2, TILE_SIZE / 2 - 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "#475569";
            ctx.lineWidth = 2;
            ctx.stroke();

            // Warning spikes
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
          } else if (tile === 6) {
            // Disarmed Trap
            ctx.fillStyle = "#1e293b";
            ctx.beginPath();
            ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE / 2, TILE_SIZE / 2 - 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "#334155";
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // Broken spikes
            ctx.strokeStyle = "#64748b";
            ctx.lineWidth = 1.5;
            for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 2) {
              const startX = px + TILE_SIZE / 2 + Math.cos(angle) * 3;
              const startY = py + TILE_SIZE / 2 + Math.sin(angle) * 3;
              const endX = px + TILE_SIZE / 2 + Math.cos(angle) * 8;
              const endY = py + TILE_SIZE / 2 + Math.sin(angle) * 8;
              ctx.beginPath();
              ctx.moveTo(startX, startY);
              ctx.lineTo(endX, endY);
              ctx.stroke();
            }
          } else if (tile === 10) {
            // Coin (Gold spinning circle)
            ctx.shadowBlur = 10;
            ctx.shadowColor = "#fbbf24";
            ctx.fillStyle = "#fbbf24";
            ctx.beginPath();
            ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE / 2, TILE_SIZE / 4, 0, Math.PI * 2);
            ctx.fill();

            // Inner circle/details
            ctx.strokeStyle = "#d97706";
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.shadowBlur = 0;
          } else if (tile === 11) {
            // Treasure Chest
            ctx.fillStyle = "#78350f"; // Dark wood
            ctx.fillRect(px + 8, py + 12, TILE_SIZE - 16, TILE_SIZE - 20);

            // Gold trim
            ctx.strokeStyle = "#fbbf24";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(px + 8, py + 12, TILE_SIZE - 16, TILE_SIZE - 20);

            // Lock plate
            ctx.fillStyle = "#fbbf24";
            ctx.beginPath();
            ctx.roundRect(px + TILE_SIZE / 2 - 4, py + 22, 8, 8, 1);
            ctx.fill();
          } else if (tile === 12) {
            // Switch (Inactive - Red pressure plate)
            ctx.fillStyle = "#334155";
            ctx.fillRect(px + 8, py + 8, TILE_SIZE - 16, TILE_SIZE - 16);
            ctx.strokeStyle = "#475569";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(px + 8, py + 8, TILE_SIZE - 16, TILE_SIZE - 16);

            ctx.fillStyle = "#ef4444";
            ctx.fillRect(px + 14, py + 14, TILE_SIZE - 28, TILE_SIZE - 28);
          } else if (tile === 19) {
            // Switch (Active - Green pressure plate)
            ctx.fillStyle = "#334155";
            ctx.fillRect(px + 8, py + 8, TILE_SIZE - 16, TILE_SIZE - 16);
            ctx.strokeStyle = "#22c55e";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(px + 8, py + 8, TILE_SIZE - 16, TILE_SIZE - 16);

            ctx.fillStyle = "#22c55e";
            ctx.fillRect(px + 14, py + 14, TILE_SIZE - 28, TILE_SIZE - 28);
          } else if (tile === 13) {
            // Gate (Blocks path, glows blue)
            ctx.fillStyle = "#0f172a";
            ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

            ctx.shadowBlur = 12;
            ctx.shadowColor = "#3b82f6";
            ctx.strokeStyle = "#60a5fa";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(px, py + TILE_SIZE / 2);
            ctx.lineTo(px + TILE_SIZE, py + TILE_SIZE / 2);
            ctx.stroke();

            // Diagonal hazard lines
            ctx.strokeStyle = "rgba(96, 165, 250, 0.4)";
            ctx.lineWidth = 1.5;
            for (let i = 4; i < TILE_SIZE; i += 8) {
              ctx.beginPath();
              ctx.moveTo(px + i, py + 6);
              ctx.lineTo(px + i + 4, py + TILE_SIZE - 6);
              ctx.stroke();
            }
            ctx.shadowBlur = 0;
          } else if (tile === 14) {
            // NPC (Wizard or purple figure)
            ctx.fillStyle = "#8b5cf6"; // Purple robe
            ctx.beginPath();
            ctx.arc(px + TILE_SIZE / 2, py + 18, 8, 0, Math.PI * 2); // Head
            ctx.fill();

            ctx.beginPath();
            ctx.roundRect(px + 12, py + 24, TILE_SIZE - 24, 18, 4); // Robe body
            ctx.fill();

            // Golden staff or accent
            ctx.fillStyle = "#f59e0b";
            ctx.fillRect(px + TILE_SIZE - 12, py + 12, 3, 26);
          } else if (tile === 15) {
            // Crystal (Glowing cyan shard)
            ctx.shadowBlur = 10;
            ctx.shadowColor = "#06b6d4";
            ctx.fillStyle = "#06b6d4";
            ctx.beginPath();
            ctx.moveTo(px + TILE_SIZE / 2, py + 8);
            ctx.lineTo(px + TILE_SIZE - 12, py + TILE_SIZE / 2);
            ctx.lineTo(px + TILE_SIZE / 2, py + TILE_SIZE - 8);
            ctx.lineTo(px + 12, py + TILE_SIZE / 2);
            ctx.closePath();
            ctx.fill();

            // Inner light lines
            ctx.strokeStyle = "#e0f7fa";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(px + TILE_SIZE / 2, py + 12);
            ctx.lineTo(px + TILE_SIZE / 2, py + TILE_SIZE - 12);
            ctx.stroke();
            ctx.shadowBlur = 0;
          } else if (tile === 16) {
            // Checkpoint (Small flags)
            ctx.strokeStyle = "#94a3b8";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(px + 16, py + TILE_SIZE - 8);
            ctx.lineTo(px + 16, py + 8);
            ctx.stroke();

            ctx.fillStyle = "#ef4444"; // Red flag
            ctx.beginPath();
            ctx.moveTo(px + 16, py + 8);
            ctx.lineTo(px + 36, py + 14);
            ctx.lineTo(px + 16, py + 20);
            ctx.closePath();
            ctx.fill();
          } else if (tile === 17) {
            // Food/Potion (Red health flask)
            ctx.shadowBlur = 8;
            ctx.shadowColor = "#ef4444";
            ctx.fillStyle = "#ef4444";
            ctx.beginPath();
            ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE - 16, 9, 0, Math.PI * 2);
            ctx.fill();

            // Flask top neck
            ctx.fillStyle = "#cbd5e1";
            ctx.fillRect(px + TILE_SIZE / 2 - 3, py + 14, 6, 8);
            ctx.shadowBlur = 0;
          } else if (tile === 20) {
            // Hammer (Tool to break stone obstacles)
            ctx.shadowBlur = 10;
            ctx.shadowColor = "#e2e8f0";

            ctx.strokeStyle = "#cbd5e1";
            ctx.fillStyle = "#94a3b8";
            ctx.lineWidth = 2.5;

            // Handle
            ctx.beginPath();
            ctx.moveTo(px + 14, py + 36);
            ctx.lineTo(px + 30, py + 20);
            ctx.stroke();

            // Hammer Head
            ctx.fillStyle = "#f1f5f9";
            ctx.beginPath();
            ctx.roundRect(px + 24, py + 12, 14, 10, 2);
            ctx.fill();
            ctx.stroke();

            ctx.shadowBlur = 0;
          }
        }
      }

      // Draw Hero centered relative to camera
      const px = (position.x - cameraX) * TILE_SIZE;
      const py = (position.y - cameraY) * TILE_SIZE;

      if (imageRef.current) {
        ctx.drawImage(imageRef.current, px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      } else {
        ctx.fillStyle = "#fbbf24"; // yellow-400
        ctx.shadowBlur = 10;
        ctx.shadowColor = "#fbbf24";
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
      img.onerror = () => {
        draw();
      };
      draw();
      return;
    }

    draw();
  }, [position, grid, gridHeight, gridWidth, VIEWPORT_WIDTH, VIEWPORT_HEIGHT]);

  return (
    <div className="w-full h-full max-w-full max-h-full p-2 bg-slate-900/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 shadow-2xl flex items-center justify-center overflow-hidden">
      <canvas
        ref={canvasRef}
        width={VIEWPORT_WIDTH * TILE_SIZE}
        height={VIEWPORT_HEIGHT * TILE_SIZE}
        className="max-w-full max-h-[70vh] lg:max-h-[75vh] w-auto h-auto object-contain rounded-xl shadow-inner bg-slate-950 transition-all"
      />
    </div>
  );
}
