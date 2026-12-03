"use client";

import React, { useState, useEffect, useRef } from "react";
import { Position } from "@/lib/types";
import { TILE_SIZE } from "@/lib/map";

interface GameCanvasProps {
  position: Position;
  grid: number[][];
  levelId: number | string;
  isRunning: boolean;
  shakeTrigger?: number;
  themeOverride?: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  gravity?: number;
  type?: "spark" | "bubble" | "leaf" | "star";
}

export default function GameCanvas({
  position,
  grid,
  levelId,
  shakeTrigger,
  themeOverride,
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 576, height: 480 }); // Default fallback

  // Layout size parameters
  const gridHeight = grid?.length ?? 10;
  const gridWidth = grid?.[0]?.length ?? 10;

  const isWall = (x: number, y: number): boolean => {
    if (x < 0 || x >= gridWidth || y < 0 || y >= gridHeight) return true;
    return grid[y]?.[x] === 1;
  };

  // Viewport dimensions (centered on player, dynamic based on container size)
  const viewportWidth = size.width / TILE_SIZE;
  const viewportHeight = size.height / TILE_SIZE;

  // Animated positions and camera using Refs for frame-rate independence
  const playerXRef = useRef(position.x);
  const playerYRef = useRef(position.y);
  const cameraXRef = useRef(position.x - 6);
  const cameraYRef = useRef(position.y - 5);

  // Facing direction: "up" | "down" | "left" | "right"
  const facingRef = useRef<"up" | "down" | "left" | "right">("down");
  const isMovingRef = useRef(false);

  // Prev position tracker to detect directional intent
  const prevPosRef = useRef<Position>(position);

  // Screen shake variables
  const shakeAmountRef = useRef(0);
  const shakeDurationRef = useRef(0);

  // Particle array
  const particlesRef = useRef<Particle[]>([]);

  // Scan grid differences to trigger particle blasts
  const prevGridRef = useRef<number[][] | null>(null);

  // Handle container resize dynamically
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setSize({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    const observer = new ResizeObserver(() => {
      handleResize();
    });
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    // Run a small delay resize check to handle rendering timing
    const timer = setTimeout(handleResize, 100);

    return () => {
      window.removeEventListener("resize", handleResize);
      observer.disconnect();
      clearTimeout(timer);
    };
  }, []);

  // Initialize camera offset on first render / levelId / size changes
  useEffect(() => {
    playerXRef.current = position.x;
    playerYRef.current = position.y;
    cameraXRef.current = viewportWidth >= gridWidth
      ? (gridWidth - viewportWidth) / 2
      : Math.max(0, Math.min(position.x - viewportWidth / 2 + 0.5, gridWidth - viewportWidth));
    cameraYRef.current = viewportHeight >= gridHeight
      ? (gridHeight - viewportHeight) / 2
      : Math.max(0, Math.min(position.y - viewportHeight / 2 + 0.5, gridHeight - viewportHeight));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [levelId, size]);

  // Handle shake trigger updates
  useEffect(() => {
    if (shakeTrigger) {
      shakeDurationRef.current = 15;
      shakeAmountRef.current = 8;
    }
  }, [shakeTrigger]);

  // Helper to spawn a bunch of particles
  const spawnParticles = (
    x: number,
    y: number,
    color: string,
    count: number,
    type: "spark" | "bubble" | "leaf" | "star",
  ) => {
    const list = particlesRef.current;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.05 + Math.random() * 0.08;
      list.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (type === "bubble" ? 0.02 : 0),
        color,
        size: 2 + Math.random() * 4,
        alpha: 1.0,
        life: 0,
        maxLife: 20 + Math.floor(Math.random() * 15),
        gravity: type === "leaf" ? 0.002 : 0.001,
        type,
      });
    }
  };

  // Scan grid for changes to spawn particles
  useEffect(() => {
    if (!grid) return;
    if (prevGridRef.current && prevGridRef.current.length === grid.length) {
      for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < grid[r].length; c++) {
          const prevTile = prevGridRef.current[r]?.[c];
          const nextTile = grid[r]?.[c];
          if (prevTile !== nextTile) {
            // Something changed at (c, r)
            if (prevTile === 10 && nextTile === 0) {
              // Coin collected: golden burst
              spawnParticles(c + 0.5, r + 0.5, "#fbbf24", 15, "star");
            } else if (prevTile === 14 && nextTile === 0) {
              // Crystal collected: cyan burst
              spawnParticles(c + 0.5, r + 0.5, "#06b6d4", 20, "star");
            } else if (prevTile === 15 && nextTile === 20) {
              // Checkpoint activated: green ring
              spawnParticles(c + 0.5, r + 0.5, "#22c55e", 25, "spark");
            } else if (prevTile === 9 && nextTile === 0) {
              // Sentinel defeated: red energy blast
              spawnParticles(c + 0.5, r + 0.5, "#ef4444", 30, "bubble");
            } else if (prevTile === 11 && nextTile === 0) {
              // Chest opened: brown/gold burst
              spawnParticles(c + 0.5, r + 0.5, "#78350f", 12, "spark");
              spawnParticles(c + 0.5, r + 0.5, "#fbbf24", 12, "star");
            } else if (prevTile === 7 && nextTile === 0) {
              // Key collected: golden shine
              spawnParticles(c + 0.5, r + 0.5, "#f59e0b", 12, "star");
            } else if (prevTile === 16 && nextTile === 0) {
              // Hammer collected: iron shards
              spawnParticles(c + 0.5, r + 0.5, "#94a3b8", 15, "spark");
            } else if (prevTile === 5 && nextTile === 6) {
              // Trap disarmed: orange spark explosion
              spawnParticles(c + 0.5, r + 0.5, "#f97316", 15, "spark");
            }
          }
        }
      }
    }
    // Update snapshot
    prevGridRef.current = grid.map((row) => [...row]);
  }, [grid]);

  // Helper Drawing Functions
  const drawFloor = (
    ctx: CanvasRenderingContext2D,
    px: number,
    py: number,
    tx: number,
    ty: number,
    theme: number,
  ) => {
    ctx.save();

    // Deterministic pseudo-random noise value for tile variation details
    const noiseVal = Math.abs(Math.sin(tx * 12.9898 + ty * 78.233) * 43758.5453) % 1.0;

    let baseColor = "#090d16";
    let detailColor = "#131b2c";

    switch (theme) {
      case 2: // Coral Temple - Sandy Teal
        baseColor = "#0b1d28";
        detailColor = "#122a3a";
        break;
      case 3: // Forgotten Mines - Dusty Earth brown
        baseColor = "#1a100b";
        detailColor = "#261912";
        break;
      case 4: // Gatekeeper's Vault - Dark Tech Slate
        baseColor = "#040712";
        detailColor = "#0a1024";
        break;
      case 5: // Grand Escape - Forest Grass
        baseColor = "#052312";
        detailColor = "#0c361d";
        break;
      case 1:
      default: // Cave/Ruin - Slate Dark
        baseColor = "#090d16";
        detailColor = "#131b2c";
        break;
    }

    // Fill base tile
    ctx.fillStyle = baseColor;
    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

    // Render path details and organic texture variations
    ctx.fillStyle = detailColor;
    ctx.strokeStyle = detailColor;
    ctx.lineWidth = 1;

    if (theme === 2) {
      if (noiseVal < 0.12) {
        // Red coral shells
        ctx.fillStyle = "rgba(244, 63, 94, 0.4)";
        ctx.beginPath();
        ctx.arc(px + 14, py + 16, 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (noiseVal < 0.35) {
        // Sand ripples
        ctx.beginPath();
        ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE / 2, 7, 0.3, Math.PI - 0.3);
        ctx.stroke();
      } else if (noiseVal < 0.55) {
        // Aquatic glow points
        ctx.fillStyle = "rgba(34, 211, 238, 0.15)";
        ctx.beginPath();
        ctx.arc(px + 8, py + 10, 1.5, 0, Math.PI * 2);
        ctx.arc(px + 26, py + 24, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (theme === 3) {
      if (noiseVal < 0.22) {
        // Horizontal wooden track planks
        ctx.fillStyle = "rgba(39, 25, 18, 0.6)";
        ctx.fillRect(px, py + 10, TILE_SIZE, 5);
        ctx.fillRect(px, py + 24, TILE_SIZE, 5);
      } else if (noiseVal < 0.45) {
        // Crumbles of coal rocks
        ctx.fillStyle = "#090604";
        ctx.fillRect(px + 10, py + 12, 2.5, 2.5);
        ctx.fillRect(px + 22, py + 26, 3, 2.5);
      }
    } else if (theme === 4) {
      if (noiseVal < 0.25) {
        // Vertical neon circuit line
        ctx.strokeStyle = "rgba(6, 182, 212, 0.25)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(px + TILE_SIZE / 2, py);
        ctx.lineTo(px + TILE_SIZE / 2, py + TILE_SIZE);
        ctx.stroke();
      } else if (noiseVal < 0.45) {
        // Horizontal neon circuit line
        ctx.strokeStyle = "rgba(6, 182, 212, 0.25)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(px, py + TILE_SIZE / 2);
        ctx.lineTo(px + TILE_SIZE, py + TILE_SIZE / 2);
        ctx.stroke();
      }
    } else if (theme === 5) {
      if (noiseVal < 0.15) {
        // Forest flowers
        ctx.fillStyle = "#fbbf24"; // yellow flower
        ctx.beginPath();
        ctx.arc(px + 12, py + 14, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#f87171"; // red flower
        ctx.beginPath();
        ctx.arc(px + 24, py + 22, 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (noiseVal < 0.45) {
        // Leaf patches
        ctx.fillStyle = "rgba(22, 101, 52, 0.5)";
        ctx.beginPath();
        ctx.arc(px + 10, py + 12, 2.5, 0, Math.PI * 2);
        ctx.arc(px + 14, py + 15, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      if (noiseVal < 0.25) {
        // Cracked floor bricks overlay
        ctx.strokeStyle = "rgba(17, 24, 39, 0.4)";
        ctx.beginPath();
        ctx.moveTo(px + 5, py + 6);
        ctx.lineTo(px + 18, py + 18);
        ctx.lineTo(px + TILE_SIZE - 6, py + 20);
        ctx.stroke();
      } else if (noiseVal < 0.5) {
        // Loose stone debris
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(px + 8, py + 14, 3, 3);
        ctx.fillRect(px + 26, py + 22, 4, 3);
      }
    }

    // DRAW NATURAL WALL DROP SHADOWS FOR ENHANCED 3D DEPTH
    // Shadow cast downwards from top wall
    if (isWall(tx, ty - 1)) {
      const grad = ctx.createLinearGradient(px, py, px, py + 16);
      grad.addColorStop(0, "rgba(0, 0, 0, 0.75)");
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(px, py, TILE_SIZE, 16);
    }
    // Shadow cast rightwards from left wall
    if (isWall(tx - 1, ty)) {
      const grad = ctx.createLinearGradient(px, py, px + 12, py);
      grad.addColorStop(0, "rgba(0, 0, 0, 0.65)");
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(px, py, 12, TILE_SIZE);
    }
    // Shadow cast leftwards from right wall
    if (isWall(tx + 1, ty)) {
      const grad = ctx.createLinearGradient(px + TILE_SIZE - 12, py, px + TILE_SIZE, py);
      grad.addColorStop(0, "rgba(0, 0, 0, 0)");
      grad.addColorStop(1, "rgba(0, 0, 0, 0.65)");
      ctx.fillStyle = grad;
      ctx.fillRect(px + TILE_SIZE - 12, py, 12, TILE_SIZE);
    }
    // Shadow cast upwards from bottom wall
    if (isWall(tx, ty + 1)) {
      const grad = ctx.createLinearGradient(px, py + TILE_SIZE - 10, px, py + TILE_SIZE);
      grad.addColorStop(0, "rgba(0, 0, 0, 0)");
      grad.addColorStop(1, "rgba(0, 0, 0, 0.55)");
      ctx.fillStyle = grad;
      ctx.fillRect(px, py + TILE_SIZE - 10, TILE_SIZE, 10);
    }

    ctx.restore();
  };

  const drawWall = (
    ctx: CanvasRenderingContext2D,
    px: number,
    py: number,
    tx: number,
    ty: number,
    theme: number,
  ) => {
    ctx.save();

    // Autotiling neighbor checks
    const u = isWall(tx, ty - 1);
    const d = isWall(tx, ty + 1);
    const l = isWall(tx - 1, ty);
    const r = isWall(tx + 1, ty);

    let topColor = "#4b5563";
    let topHighlightColor = "#94a3b8";
    let topShadowColor = "#374151";
    let frontColor = "#1f2937";
    let frontOutlineColor = "#111827";

    switch (theme) {
      case 2: // Coral Temple - Glowing Aquamarine Reef
        topColor = "#0891b2";
        topHighlightColor = "#22d3ee";
        topShadowColor = "#0e7490";
        frontColor = "#0c4a6e";
        frontOutlineColor = "#082f49";
        break;

      case 3: // Forgotten Mines - Scaffolded Timber and Rock
        topColor = "#5c4033";
        topHighlightColor = "#8d6e63";
        topShadowColor = "#3e2723";
        frontColor = "#271510";
        frontOutlineColor = "#170a06";
        break;

      case 4: // Gatekeeper's Vault - Metallic Cyber Panel
        topColor = "#1f2937";
        topHighlightColor = "#4b5563";
        topShadowColor = "#111827";
        frontColor = "#0f172a";
        frontOutlineColor = "#020617";
        break;

      case 5: // Grand Escape - Thick Green Canopy
        topColor = "#166534";
        topHighlightColor = "#22c55e";
        topShadowColor = "#14532d";
        frontColor = "#0f3a1d";
        frontOutlineColor = "#092211";
        break;

      case 1:
      default: // Cave/Ruin - Slate Dungeon Bricks
        topColor = "#4b5563";
        topHighlightColor = "#94a3b8";
        topShadowColor = "#374151";
        frontColor = "#1f2937";
        frontOutlineColor = "#111827";
        break;
    }

    // 3D perspective wall rendering:
    // If there is floor below (i.e. !d), draw wall top on the upper 28px
    // and draw the vertical front face on the bottom 12px.
    // If there is another wall below (i.e. d), draw the top face for the full 40px.
    const topHeight = d ? TILE_SIZE : 28;
    const frontHeight = TILE_SIZE - topHeight;

    // Draw Top Face
    const topGrad = ctx.createLinearGradient(px, py, px, py + topHeight);
    topGrad.addColorStop(0, topHighlightColor);
    topGrad.addColorStop(0.2, topColor);
    topGrad.addColorStop(1, topShadowColor);
    ctx.fillStyle = topGrad;
    ctx.fillRect(px, py, TILE_SIZE, topHeight);

    // Render detailed textures on top face to look like pixel-art tiles
    if (theme === 5) {
      // Leaf canopy tufts
      ctx.fillStyle = "rgba(34, 197, 94, 0.25)";
      ctx.beginPath();
      ctx.arc(px + 12, py + 10, 6, 0, Math.PI * 2);
      ctx.arc(px + 28, py + 12, 7, 0, Math.PI * 2);
      ctx.arc(px + 18, py + 22, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(74, 222, 128, 0.25)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(px + 16, py + 12, 8, 0.6, Math.PI - 0.6);
      ctx.stroke();
    } else if (theme === 4) {
      // Tech metal panels and glowing circuits
      ctx.strokeStyle = "rgba(6, 182, 212, 0.4)";
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 3, py + 3, TILE_SIZE - 6, topHeight - 6);

      // Micro bolts/rivets
      ctx.fillStyle = topHighlightColor;
      ctx.fillRect(px + 5, py + 5, 2, 2);
      ctx.fillRect(px + TILE_SIZE - 7, py + 5, 2, 2);
      if (topHeight > 20) {
        ctx.fillRect(px + 5, py + topHeight - 7, 2, 2);
        ctx.fillRect(px + TILE_SIZE - 7, py + topHeight - 7, 2, 2);
      }
    } else if (theme === 3) {
      // Wooden struts and beam connectors
      ctx.strokeStyle = "#78350f";
      ctx.lineWidth = 2.5;

      if (!u) { // horizontal scaffolding beam
        ctx.fillStyle = "#854d0e";
        ctx.fillRect(px, py + 1, TILE_SIZE, 4);
        ctx.strokeRect(px, py + 1, TILE_SIZE, 4);
      }
      if (!l) { // left timber post
        ctx.fillStyle = "#854d0e";
        ctx.fillRect(px + 1, py, 4, topHeight);
        ctx.strokeRect(px + 1, py, 4, topHeight);
      }
      if (!r) { // right timber post
        ctx.fillStyle = "#854d0e";
        ctx.fillRect(px + TILE_SIZE - 5, py, 4, topHeight);
        ctx.strokeRect(px + TILE_SIZE - 5, py, 4, topHeight);
      }
      if (!u && !d && !l && !r) { // diagonal crossbar on solo block
        ctx.beginPath();
        ctx.moveTo(px + 4, py + 4);
        ctx.lineTo(px + TILE_SIZE - 4, py + topHeight - 4);
        ctx.stroke();
      }
    } else {
      // Classic bricks running bond joints
      ctx.strokeStyle = "rgba(0, 0, 0, 0.25)";
      ctx.lineWidth = 1.5;
      
      // Horizontal seam
      ctx.beginPath();
      ctx.moveTo(px, py + topHeight / 2);
      ctx.lineTo(px + TILE_SIZE, py + topHeight / 2);
      ctx.stroke();

      // Vertical seams
      ctx.beginPath();
      ctx.moveTo(px + TILE_SIZE / 2, py);
      ctx.lineTo(px + TILE_SIZE / 2, py + topHeight / 2);
      ctx.moveTo(px + TILE_SIZE / 4, py + topHeight / 2);
      ctx.lineTo(px + TILE_SIZE / 4, py + topHeight);
      ctx.moveTo(px + (3 * TILE_SIZE) / 4, py + topHeight / 2);
      ctx.lineTo(px + (3 * TILE_SIZE) / 4, py + topHeight);
      ctx.stroke();

      // Crack detail using coordinate hash
      const noiseVal = Math.abs(Math.sin(tx * 17.3 + ty * 29.7)) % 1;
      if (theme === 1 && noiseVal < 0.35) {
        ctx.strokeStyle = "rgba(34, 197, 94, 0.35)"; // moss/vines
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(px + 8, py + 3);
        ctx.lineTo(px + 16, py + 10);
        ctx.lineTo(px + 12, py + topHeight - 3);
        ctx.stroke();
      }
    }

    // Draw Vertical 3D Drop Front Face
    if (frontHeight > 0) {
      ctx.fillStyle = frontColor;
      ctx.fillRect(px, py + topHeight, TILE_SIZE, frontHeight);

      // Detail accents on vertical face
      if (theme === 5) {
        // Tree trunks
        ctx.fillStyle = "#271510";
        ctx.fillRect(px + TILE_SIZE / 2 - 3, py + topHeight, 6, frontHeight);
      } else if (theme === 4) {
        // Futuristic cooling vents
        ctx.fillStyle = "rgba(0,0,0,0.5)";
        ctx.fillRect(px + 4, py + topHeight + 2, TILE_SIZE - 8, frontHeight - 4);
      } else {
        // Dark vertical mortar lines
        ctx.fillStyle = frontOutlineColor;
        ctx.fillRect(px, py + topHeight, 1, frontHeight);
        ctx.fillRect(px + TILE_SIZE - 1, py + topHeight, 1, frontHeight);
        ctx.fillRect(px + TILE_SIZE / 2, py + topHeight, 1.5, frontHeight);
      }
    }

    // Top edge highlight line for extra crispness
    ctx.strokeStyle = topHighlightColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (!u) {
      ctx.moveTo(px, py + 1);
      ctx.lineTo(px + TILE_SIZE, py + 1);
    }
    if (!l) {
      ctx.moveTo(px + 1, py);
      ctx.lineTo(px + 1, py + topHeight);
    }
    if (!r) {
      ctx.moveTo(px + TILE_SIZE - 1, py);
      ctx.lineTo(px + TILE_SIZE - 1, py + topHeight);
    }
    ctx.stroke();

    ctx.restore();
  };

  const drawPortal = (
    ctx: CanvasRenderingContext2D,
    px: number,
    py: number,
  ) => {
    ctx.save();
    const time = Date.now() * 0.006;
    const pulse = Math.sin(time) * 4 + 20;

    // Glowing green aura
    ctx.shadowBlur = 18;
    ctx.shadowColor = "#10b981";
    ctx.fillStyle = "#10b981";
    ctx.beginPath();
    ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE / 2, pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Core swirl
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE / 2, 8, time, time + Math.PI);
    ctx.stroke();

    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE / 2, 14, -time, -time + Math.PI);
    ctx.stroke();
    ctx.restore();
  };

  const drawRock = (
    ctx: CanvasRenderingContext2D,
    px: number,
    py: number,
    theme: number,
  ) => {
    ctx.save();
    // Round pushable boulder
    const cx = px + TILE_SIZE / 2;
    const cy = py + TILE_SIZE / 2;
    const r = TILE_SIZE / 2 - 5;

    const grad = ctx.createRadialGradient(cx - 4, cy - 4, 2, cx, cy, r);
    if (theme === 3) {
      // Wood crate/barrel style for mines
      grad.addColorStop(0, "#b45309");
      grad.addColorStop(1, "#78350f");
    } else {
      // Rugged granite rock
      grad.addColorStop(0, "#cbd5e1");
      grad.addColorStop(0.7, "#64748b");
      grad.addColorStop(1, "#334155");
    }

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Outline
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Cracks/detail
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy - 8);
    ctx.lineTo(cx + 4, cy + 4);
    ctx.lineTo(cx + 8, cy);
    ctx.stroke();
    ctx.restore();
  };

  const drawKey = (ctx: CanvasRenderingContext2D, px: number, py: number) => {
    ctx.save();
    const bounce = Math.sin(Date.now() * 0.008) * 3;

    // Glowing key
    ctx.shadowBlur = 12;
    ctx.shadowColor = "#fbbf24";
    ctx.fillStyle = "#fbbf24";
    ctx.strokeStyle = "#d97706";
    ctx.lineWidth = 2.5;

    // Head
    ctx.beginPath();
    ctx.arc(px + 18, py + 22 + bounce, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Shaft
    ctx.beginPath();
    ctx.moveTo(px + 23, py + 22 + bounce);
    ctx.lineTo(px + 36, py + 22 + bounce);
    ctx.lineTo(px + 36, py + 28 + bounce);
    ctx.moveTo(px + 31, py + 22 + bounce);
    ctx.lineTo(px + 31, py + 26 + bounce);
    ctx.stroke();

    ctx.restore();
  };

  const drawDoor = (ctx: CanvasRenderingContext2D, px: number, py: number) => {
    ctx.save();
    // Iron door base
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 8);
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 8);

    // Bars
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 2;
    for (let i = 10; i < TILE_SIZE - 4; i += 8) {
      ctx.beginPath();
      ctx.moveTo(px + i, py + 6);
      ctx.lineTo(px + i, py + TILE_SIZE - 6);
      ctx.stroke();
    }

    // Huge padlock
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.roundRect(px + TILE_SIZE / 2 - 6, py + TILE_SIZE / 2 - 6, 12, 12, 2);
    ctx.fill();

    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE / 2 - 5, 3.5, Math.PI, 0);
    ctx.stroke();
    ctx.restore();
  };

  const drawSentinel = (
    ctx: CanvasRenderingContext2D,
    px: number,
    py: number,
  ) => {
    ctx.save();
    const pulse = Math.sin(Date.now() * 0.008) * 3 + 11;

    // Glowing core shadow
    ctx.shadowBlur = 16;
    ctx.shadowColor = "#f43f5e";

    // Sentinel plate
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.roundRect(px + 8, py + 8, TILE_SIZE - 16, TILE_SIZE - 16, 8);
    ctx.fill();

    // Red lens
    ctx.fillStyle = "#f43f5e";
    ctx.beginPath();
    ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE / 2, pulse / 2, 0, Math.PI * 2);
    ctx.fill();

    // Sparkles
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(
      px + TILE_SIZE / 2 - 2,
      py + TILE_SIZE / 2 - 2,
      1.5,
      0,
      Math.PI * 2,
    );
    ctx.fill();

    ctx.restore();
  };

  const drawTrap = (
    ctx: CanvasRenderingContext2D,
    px: number,
    py: number,
    active: boolean,
  ) => {
    ctx.save();
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.arc(
      px + TILE_SIZE / 2,
      py + TILE_SIZE / 2,
      TILE_SIZE / 2 - 10,
      0,
      Math.PI * 2,
    );
    ctx.fill();

    // Metal rim
    ctx.strokeStyle = active ? "#f97316" : "#4b5563";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    if (active) {
      // Pulsing alert spikes
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 3;
      const angleStep = Math.PI / 4;
      for (let angle = 0; angle < Math.PI * 2; angle += angleStep) {
        const sx = px + TILE_SIZE / 2 + Math.cos(angle) * 4;
        const sy = py + TILE_SIZE / 2 + Math.sin(angle) * 4;
        const ex = px + TILE_SIZE / 2 + Math.cos(angle) * 13;
        const ey = py + TILE_SIZE / 2 + Math.sin(angle) * 13;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(ex, ey);
        ctx.stroke();
      }
    } else {
      // Flat disarmed indicator
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE / 2, 4, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  };

  const drawCoin = (ctx: CanvasRenderingContext2D, px: number, py: number) => {
    ctx.save();
    const time = Date.now() * 0.008;
    const rotation = Math.sin(time); // simulates a rotating coin

    ctx.shadowBlur = 12;
    ctx.shadowColor = "#eab308";
    ctx.fillStyle = "#facc15";

    ctx.beginPath();
    ctx.ellipse(
      px + TILE_SIZE / 2,
      py + TILE_SIZE / 2,
      (TILE_SIZE / 4) * Math.abs(rotation),
      TILE_SIZE / 4,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();

    // Border
    ctx.strokeStyle = "#ca8a04";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(
      px + TILE_SIZE / 2,
      py + TILE_SIZE / 2,
      (TILE_SIZE / 4) * Math.abs(rotation),
      TILE_SIZE / 4,
      0,
      0,
      Math.PI * 2,
    );
    ctx.stroke();

    ctx.restore();
  };

  const drawChest = (ctx: CanvasRenderingContext2D, px: number, py: number) => {
    ctx.save();
    // Gold chest visual
    const cx = px + 8;
    const cy = py + 12;
    const w = TILE_SIZE - 16;
    const h = TILE_SIZE - 20;

    // Box
    ctx.fillStyle = "#b45309";
    ctx.fillRect(cx, cy, w, h);

    // Lid top
    ctx.fillStyle = "#78350f";
    ctx.fillRect(cx, cy, w, 6);

    // Gold borders
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 2;
    ctx.strokeRect(cx, cy, w, h);

    // Lock latch
    ctx.fillStyle = "#facc15";
    ctx.fillRect(cx + w / 2 - 4, cy + 6, 8, 8);
    ctx.fillStyle = "#000";
    ctx.fillRect(cx + w / 2 - 1.5, cy + 9, 3, 4);

    ctx.restore();
  };

  const drawSwitch = (
    ctx: CanvasRenderingContext2D,
    px: number,
    py: number,
    active: boolean,
  ) => {
    ctx.save();
    // Border Plate
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.roundRect(px + 6, py + 6, TILE_SIZE - 12, TILE_SIZE - 12, 4);
    ctx.fill();
    ctx.strokeStyle = active ? "#22c55e" : "#4b5563";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Glowing core
    ctx.fillStyle = active ? "#22c55e" : "#ef4444";
    if (active) {
      ctx.shadowBlur = 10;
      ctx.shadowColor = "#22c55e";
    }
    ctx.beginPath();
    ctx.roundRect(px + 12, py + 12, TILE_SIZE - 24, TILE_SIZE - 24, 2);
    ctx.fill();
    ctx.restore();
  };

  const drawGate = (ctx: CanvasRenderingContext2D, px: number, py: number) => {
    ctx.save();
    const time = Date.now() * 0.005;
    const alpha = Math.sin(time) * 0.25 + 0.65;

    ctx.fillStyle = "#020617";
    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

    // Glowing shield grid
    ctx.shadowBlur = 15;
    ctx.shadowColor = "#3b82f6";
    ctx.strokeStyle = `rgba(96, 165, 250, ${alpha})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px, py + TILE_SIZE / 2);
    ctx.lineTo(px + TILE_SIZE, py + TILE_SIZE / 2);
    ctx.stroke();

    // Tech lines
    ctx.strokeStyle = "rgba(96, 165, 250, 0.35)";
    ctx.lineWidth = 1.5;
    for (let i = 4; i < TILE_SIZE; i += 8) {
      ctx.beginPath();
      ctx.moveTo(px + i, py + 4);
      ctx.lineTo(px + i + 4, py + TILE_SIZE - 4);
      ctx.stroke();
    }
    ctx.restore();
  };

  const drawCrystal = (
    ctx: CanvasRenderingContext2D,
    px: number,
    py: number,
  ) => {
    ctx.save();
    const bounce = Math.sin(Date.now() * 0.009) * 3;
    const cx = px + TILE_SIZE / 2;
    const cy = py + TILE_SIZE / 2 + bounce;

    ctx.shadowBlur = 14;
    ctx.shadowColor = "#06b6d4";
    ctx.fillStyle = "#06b6d4";

    // Polygon diamond shard
    ctx.beginPath();
    ctx.moveTo(cx, cy - 14);
    ctx.lineTo(cx + 8, cy);
    ctx.lineTo(cx, cy + 14);
    ctx.lineTo(cx - 8, cy);
    ctx.closePath();
    ctx.fill();

    // Shimmer highlight
    ctx.fillStyle = "#e0f7fa";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 14);
    ctx.lineTo(cx + 3, cy);
    ctx.lineTo(cx, cy + 14);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  };

  const drawCheckpoint = (
    ctx: CanvasRenderingContext2D,
    px: number,
    py: number,
    active: boolean,
  ) => {
    ctx.save();
    // Flag pole
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px + 14, py + TILE_SIZE - 6);
    ctx.lineTo(px + 14, py + 8);
    ctx.stroke();

    // Flag fabric
    ctx.fillStyle = active ? "#22c55e" : "#ef4444";
    if (active) {
      ctx.shadowBlur = 12;
      ctx.shadowColor = "#22c55e";
    }
    const wave = Math.sin(Date.now() * 0.01) * 2;
    ctx.beginPath();
    ctx.moveTo(px + 14, py + 8);
    ctx.lineTo(px + 36, py + 13 + wave);
    ctx.lineTo(px + 14, py + 18);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  };

  const drawHammer = (
    ctx: CanvasRenderingContext2D,
    px: number,
    py: number,
  ) => {
    ctx.save();
    const bounce = Math.sin(Date.now() * 0.007) * 2;
    const cx = px + TILE_SIZE / 2;
    const cy = py + TILE_SIZE / 2 + bounce;

    // Handle
    ctx.strokeStyle = "#78350f";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy + 8);
    ctx.lineTo(cx + 4, cy - 4);
    ctx.stroke();

    // Steel Head
    ctx.fillStyle = "#94a3b8";
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx + 1, cy - 9, 8, 14, 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  // POLISHED ADVENTURE CHARACTER DRAWING with directions & animations
  const drawHero = (
    ctx: CanvasRenderingContext2D,
    px: number,
    py: number,
    direction: "up" | "down" | "left" | "right",
    isMoving: boolean,
  ) => {
    ctx.save();

    // Animation phases
    const time = Date.now();
    const walkPhase = time * 0.018;
    const idlePhase = time * 0.004;

    // Calculate squash & stretch
    let squashX = 1.0;
    let squashY = 1.0;
    let bounceY = 0;

    if (isMoving) {
      squashY = 1.0 + Math.sin(walkPhase) * 0.09;
      squashX = 1.0 - Math.sin(walkPhase) * 0.09;
      bounceY = Math.abs(Math.cos(walkPhase)) * 4.5;
    } else {
      squashY = 1.0 + Math.sin(idlePhase) * 0.035;
      squashX = 1.0 - Math.sin(idlePhase) * 0.035;
      bounceY = Math.sin(idlePhase) * 1.5;
    }

    const cx = px + TILE_SIZE / 2;
    const cy = py + TILE_SIZE / 2 - bounceY;

    // Apply scaling transformation centered on Hero
    ctx.translate(cx, cy + TILE_SIZE / 4);
    ctx.scale(squashX, squashY);
    ctx.translate(-cx, -(cy + TILE_SIZE / 4));

    // Shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.beginPath();
    ctx.ellipse(cx, py + TILE_SIZE - 5, 12 * squashX, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Character elements coords
    const bodyRadius = 14;

    // Draw backpack (rendered behind body in DOWN/LEFT/RIGHT directions)
    const drawBackpack = () => {
      ctx.fillStyle = "#c2410c"; // Rust Orange Backpack
      ctx.strokeStyle = "#431407";
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (direction === "up") {
        ctx.roundRect(cx - 8, cy - 2, 16, 15, 3);
      } else if (direction === "left") {
        ctx.roundRect(cx + 6, cy - 2, 8, 14, 3);
      } else if (direction === "right") {
        ctx.roundRect(cx - 14, cy - 2, 8, 14, 3);
      }
      ctx.fill();
      ctx.stroke();
    };

    if (direction !== "up") {
      drawBackpack();
    }

    // Draw Main Body / Helmet
    const bodyGrad = ctx.createRadialGradient(
      cx - 4,
      cy - 4,
      3,
      cx,
      cy,
      bodyRadius,
    );
    bodyGrad.addColorStop(0, "#f8fafc"); // White metal
    bodyGrad.addColorStop(1, "#cbd5e1"); // Silver metallic shadow
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 2.5;

    ctx.beginPath();
    ctx.arc(cx, cy, bodyRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (direction === "up") {
      // Render backpack in front of body since player is facing away
      drawBackpack();
      // Draw head straps
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy - 4);
      ctx.lineTo(cx - 6, cy + 8);
      ctx.moveTo(cx + 10, cy - 4);
      ctx.lineTo(cx + 6, cy + 8);
      ctx.stroke();
    }

    // Draw Visor & Glowing Eyes based on direction
    if (direction !== "up") {
      ctx.save();
      // Visor shape
      ctx.fillStyle = "#1e293b"; // Dark visor glass
      ctx.beginPath();
      if (direction === "down") {
        ctx.roundRect(cx - 10, cy - 5, 20, 10, 3);
      } else if (direction === "left") {
        ctx.roundRect(cx - 13, cy - 5, 14, 10, 3);
      } else if (direction === "right") {
        ctx.roundRect(cx - 1, cy - 5, 14, 10, 3);
      }
      ctx.fill();
      ctx.stroke();

      // Glowing Cyan Eyes
      ctx.fillStyle = "#22d3ee";
      ctx.shadowBlur = 8;
      ctx.shadowColor = "#22d3ee";
      ctx.beginPath();
      if (direction === "down") {
        ctx.arc(cx - 4, cy, 2, 0, Math.PI * 2);
        ctx.arc(cx + 4, cy, 2, 0, Math.PI * 2);
      } else if (direction === "left") {
        ctx.arc(cx - 8, cy, 2, 0, Math.PI * 2);
        ctx.arc(cx - 3, cy, 2, 0, Math.PI * 2);
      } else if (direction === "right") {
        ctx.arc(cx + 3, cy, 2, 0, Math.PI * 2);
        ctx.arc(cx + 8, cy, 2, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.restore();
    }

    // Cute Explorer Hat (Red band and khaki hat)
    ctx.fillStyle = "#eab308"; // Gold/Khaki Hat brim
    ctx.strokeStyle = "#451a03";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy - bodyRadius + 1, 16, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ea580c"; // Red band
    ctx.fillRect(cx - 7, cy - bodyRadius - 3, 14, 4);

    ctx.fillStyle = "#d97706"; // Hat dome
    ctx.beginPath();
    ctx.arc(cx, cy - bodyRadius - 2, 7, Math.PI, 0);
    ctx.fill();
    ctx.stroke();

    // Little boots step cycle
    ctx.fillStyle = "#334155";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.5;

    let leftBootY = 0;
    let rightBootY = 0;
    if (isMoving) {
      leftBootY = Math.sin(walkPhase) * 3;
      rightBootY = -Math.sin(walkPhase) * 3;
    }

    ctx.beginPath();
    // Left Boot
    ctx.roundRect(cx - 9, cy + bodyRadius - 2 + leftBootY, 5, 5, 2);
    // Right Boot
    ctx.roundRect(cx + 4, cy + bodyRadius - 2 + rightBootY, 5, 5, 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  };

  // Main animation / rendering loop
  useEffect(() => {
    let animationFrameId: number;

    const canvas = canvasRef.current;
    if (!canvas || !grid) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const render = () => {
      // 1. UPDATE ANIMATED POSITIONS
      // Update target player coordinates
      const targetPX = position.x;
      const targetPY = position.y;

      // Track facing direction based on destination change
      if (targetPX > prevPosRef.current.x) {
        facingRef.current = "right";
      } else if (targetPX < prevPosRef.current.x) {
        facingRef.current = "left";
      } else if (targetPY > prevPosRef.current.y) {
        facingRef.current = "down";
      } else if (targetPY < prevPosRef.current.y) {
        facingRef.current = "up";
      }
      prevPosRef.current = position;

      playerXRef.current += (targetPX - playerXRef.current) * 0.16;
      playerYRef.current += (targetPY - playerYRef.current) * 0.16;

      isMovingRef.current =
        Math.abs(playerXRef.current - targetPX) > 0.01 ||
        Math.abs(playerYRef.current - targetPY) > 0.01;

      // Smooth camera follow system centered on player
      const idealCameraX = playerXRef.current - viewportWidth / 2 + 0.5;
      const idealCameraY = playerYRef.current - viewportHeight / 2 + 0.5;

      // Clamp camera targets to grid bounds
      const targetCamX = viewportWidth >= gridWidth
        ? (gridWidth - viewportWidth) / 2
        : Math.max(0, Math.min(idealCameraX, gridWidth - viewportWidth));
      const targetCamY = viewportHeight >= gridHeight
        ? (gridHeight - viewportHeight) / 2
        : Math.max(0, Math.min(idealCameraY, gridHeight - viewportHeight));

      // Ease camera position
      cameraXRef.current += (targetCamX - cameraXRef.current) * 0.1;
      cameraYRef.current += (targetCamY - cameraYRef.current) * 0.1;

      const camX = cameraXRef.current;
      const camY = cameraYRef.current;

      // 2. UPDATE PARTICLES
      particlesRef.current = particlesRef.current.filter((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.gravity) {
          p.vy += p.gravity;
        }
        p.life += 1;
        p.alpha = 1.0 - p.life / p.maxLife;
        return p.life < p.maxLife;
      });

      // 3. DRAW SCENE
      ctx.save();

      // Clear viewport area
      ctx.clearRect(0, 0, size.width, size.height);

      // Apply screen shake if active
      if (shakeDurationRef.current > 0) {
        const shakeX = (Math.random() - 0.5) * shakeAmountRef.current;
        const shakeY = (Math.random() - 0.5) * shakeAmountRef.current;
        ctx.translate(shakeX, shakeY);
        shakeDurationRef.current -= 1;
      }

      // Determine theme style based on levelId or themeOverride
      // Theme 1: Cave/Ruin, Theme 2: Coral Temple, Theme 3: Forgotten Mines, Theme 4: Gatekeeper's Vault, Theme 5: Grand Escape/Forest
      let theme = themeOverride ?? 1;
      if (!themeOverride) {
        if (levelId === 2) theme = 2;
        else if (levelId === 3) theme = 3;
        else if (levelId === 4) theme = 4;
        else if (levelId === 5) theme = 5;
      }

      const startCol = Math.max(0, Math.floor(camX));
      const endCol = Math.min(gridWidth, Math.ceil(camX + viewportWidth));
      const startRow = Math.max(0, Math.floor(camY));
      const endRow = Math.min(gridHeight, Math.ceil(camY + viewportHeight));

      // Iterate and render visible tiles
      for (let y = startRow; y < endRow; y++) {
        for (let x = startCol; x < endCol; x++) {
          const tile = grid[y]?.[x] ?? 0;
          const px = (x - camX) * TILE_SIZE;
          const py = (y - camY) * TILE_SIZE;

          // Draw theme-specific floor
          drawFloor(ctx, px, py, x, y, theme);

          // Draw tile objects
          if (tile === 1) {
            drawWall(ctx, px, py, x, y, theme);
          } else if (tile === 2) {
            // Starting spot platform
            ctx.fillStyle = "rgba(59, 130, 246, 0.18)";
            ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
            ctx.strokeStyle = "rgba(59, 130, 246, 0.4)";
            ctx.lineWidth = 2;
            ctx.strokeRect(px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 8);
          } else if (tile === 3) {
            // Portal Goal
            drawPortal(ctx, px, py);
          } else if (tile === 4) {
            // Boulder / Pushable Rock
            drawRock(ctx, px, py, theme);
          } else if (tile === 7) {
            // Golden Key
            drawKey(ctx, px, py);
          } else if (tile === 8) {
            // Locked Door
            drawDoor(ctx, px, py);
          } else if (tile === 9) {
            // Sentinel Robot enemy core
            drawSentinel(ctx, px, py);
          } else if (tile === 5) {
            // Active Trap
            drawTrap(ctx, px, py, true);
          } else if (tile === 6) {
            // Disarmed Trap
            drawTrap(ctx, px, py, false);
          } else if (tile === 10) {
            // Coin
            drawCoin(ctx, px, py);
          } else if (tile === 11) {
            // Chest
            drawChest(ctx, px, py);
          } else if (tile === 12) {
            // Inactive switch (red)
            drawSwitch(ctx, px, py, false);
          } else if (tile === 19) {
            // Active switch (green)
            drawSwitch(ctx, px, py, true);
          } else if (tile === 13) {
            // Energy Gate
            drawGate(ctx, px, py);
          } else if (tile === 14) {
            // Crystal
            drawCrystal(ctx, px, py);
          } else if (tile === 15) {
            // Checkpoint Inactive
            drawCheckpoint(ctx, px, py, false);
          } else if (tile === 20) {
            // Checkpoint Active
            drawCheckpoint(ctx, px, py, true);
          } else if (tile === 16) {
            // Hammer tool
            drawHammer(ctx, px, py);
          }
        }
      }

      // Draw active particles
      particlesRef.current.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        const px = (p.x - camX) * TILE_SIZE;
        const py = (p.y - camY) * TILE_SIZE;

        if (p.type === "star") {
          // Draw diamond star particle
          ctx.beginPath();
          ctx.moveTo(px, py - p.size);
          ctx.lineTo(px + p.size / 2, py);
          ctx.lineTo(px, py + p.size);
          ctx.lineTo(px - p.size / 2, py);
          ctx.closePath();
          ctx.fill();
        } else if (p.type === "bubble") {
          ctx.beginPath();
          ctx.arc(px, py, p.size, 0, Math.PI * 2);
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1;
          ctx.stroke();
        } else {
          ctx.fillRect(px - p.size / 2, py - p.size / 2, p.size, p.size);
        }
        ctx.restore();
      });

      // Draw Hero at interpolated position
      const heroPX = (playerXRef.current - camX) * TILE_SIZE;
      const heroPY = (playerYRef.current - camY) * TILE_SIZE;
      drawHero(ctx, heroPX, heroPY, facingRef.current, isMovingRef.current);

      ctx.restore();
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [position, grid, gridHeight, gridWidth, levelId, size, viewportWidth, viewportHeight]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full min-h-0 bg-slate-950 flex items-center justify-center overflow-hidden relative"
    >
      <canvas
        ref={canvasRef}
        width={size.width}
        height={size.height}
        className="block bg-slate-950 transition-all select-none"
      />
    </div>
  );
}
