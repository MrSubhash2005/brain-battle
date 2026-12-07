"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { AvatarRenderer, DEFAULT_AVATAR } from "@/components/avatar/AvatarRenderer";
import type { AvatarConfig } from "@/types";

export interface TugOfWarArenaProps {
  player1Name: string;
  player2Name: string;
  player1Avatar?: AvatarConfig;
  player2Avatar?: AvatarConfig;
  player1Score: number;
  player2Score: number;
  /** -100 (Player 2 / Opponent winning) to +100 (Player 1 winning) */
  ropePosition: number;
  pullEvent?: {
    id: number;
    side: "left" | "right" | "tie" | "timeout";
    label: string;
  } | null;
  matchFinished?: boolean;
  winner?: "player1" | "player2" | "tie";
  compact?: boolean;
}

export function TugOfWarArena({
  player1Name,
  player2Name,
  player1Avatar = DEFAULT_AVATAR,
  player2Avatar = {
    style: "robot",
    primaryColor: "#20D9E8",
    accentColor: "#8957FF",
    accessory: "lightning",
  },
  player1Score,
  player2Score,
  ropePosition,
  pullEvent,
  matchFinished = false,
  winner,
  compact = false,
}: TugOfWarArenaProps) {
  const shouldReduceMotion = useReducedMotion();

  const clamped = Math.max(-100, Math.min(100, ropePosition));
  const shiftPercent = -(clamped / 100) * 32;

  const isLeftPulling =
    pullEvent?.side === "left" || (matchFinished && winner === "player1");
  const isRightPulling =
    pullEvent?.side === "right" || (matchFinished && winner === "player2");

  const arenaHeight = compact ? "h-52 sm:h-56" : "h-64 sm:h-72";

  return (
    <div className="w-full overflow-hidden rounded-3xl border border-[#8957FF]/35 bg-[#171B33] shadow-[0_18px_48px_-14px_rgba(4,6,18,0.85)]">
      {/* Neon Scoreboard Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#8957FF]/25 bg-[#101326] px-4 py-3 text-[#F5F6FF] sm:px-6">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="rounded-full ring-2 ring-[#8957FF]/70 shadow-[0_0_12px_rgba(137,87,255,0.45)]">
            <AvatarRenderer avatar={player1Avatar} size={36} className="shrink-0" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold text-[#C7B3FF]">{player1Name}</p>
            <p className="text-xs font-semibold text-[#A9AEC5]">
              Score: <span className="text-base font-black text-[#F5F6FF]">{player1Score}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center px-2">
          <span className="rounded-full border border-[#FFD166]/40 bg-[#FFD166]/15 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#FFD166]">
            Neon Tug Power
          </span>
          <span className="mt-0.5 text-xs font-bold text-[#A9AEC5]">
            {clamped > 0
              ? `${player1Name} +${clamped}`
              : clamped < 0
              ? `${player2Name} +${Math.abs(clamped)}`
              : "Balanced Core (0)"}
          </span>
        </div>

        <div className="flex items-center gap-2.5 min-w-0 text-right">
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold text-[#20D9E8]">{player2Name}</p>
            <p className="text-xs font-semibold text-[#A9AEC5]">
              Score: <span className="text-base font-black text-[#F5F6FF]">{player2Score}</span>
            </p>
          </div>
          <div className="rounded-full ring-2 ring-[#20D9E8]/70 shadow-[0_0_12px_rgba(32,217,232,0.45)]">
            <AvatarRenderer avatar={player2Avatar} size={36} className="shrink-0" />
          </div>
        </div>
      </div>

      {/* Dark Neon Battle Arena */}
      <div
        className={`relative ${arenaHeight} w-full select-none overflow-hidden bg-gradient-to-b from-[#101326] via-[#171B33] to-[#20243D]`}
        aria-label="Neon Tug-of-War Battle Arena"
      >
        {/* Selective Team Ambient Spotlights */}
        <div className="pointer-events-none absolute -left-10 top-0 h-44 w-56 rounded-full bg-[#8957FF]/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-10 top-0 h-44 w-56 rounded-full bg-[#20D9E8]/20 blur-3xl" />

        {/* Pull Event Pill */}
        {pullEvent && (
          <motion.div
            key={pullEvent.id}
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className={`absolute left-1/2 top-3 z-30 -translate-x-1/2 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-black uppercase tracking-wide shadow-lg sm:text-sm ${
              pullEvent.side === "left"
                ? "bg-[#43D9A3] text-[#101326] shadow-[0_0_18px_rgba(67,217,163,0.5)]"
                : pullEvent.side === "right"
                ? "bg-[#20D9E8] text-[#101326] shadow-[0_0_18px_rgba(32,217,232,0.5)]"
                : pullEvent.side === "timeout"
                ? "bg-[#FF9B42] text-[#101326]"
                : "bg-[#20243D] text-[#F5F6FF] border border-[#A9AEC5]/30"
            }`}
          >
            {pullEvent.label}
          </motion.div>
        )}

        {/* Cyber Floor Grid */}
        <div
          className="absolute inset-x-0 bottom-0 h-20 border-t border-[#8957FF]/35 bg-gradient-to-b from-[#171B33] to-[#101326]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(137,87,255,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(32,217,232,0.12) 1px, transparent 1px)",
            backgroundSize: "28px 20px",
          }}
        />
        <div className="absolute bottom-5 left-1/2 h-4 w-[66%] -translate-x-1/2 rounded-full bg-gradient-to-r from-[#8957FF]/30 via-[#FFD166]/25 to-[#20D9E8]/30 blur-md" />

        {/* Laser Win Lines */}
        <div className="absolute bottom-0 left-[18%] top-12 w-0.5 border-l-2 border-dashed border-[#8957FF]/70" />
        <div className="absolute bottom-0 left-1/2 top-8 w-0.5 -translate-x-1/2 bg-[#FFD166]/70" />
        <div className="absolute bottom-0 right-[18%] top-12 w-0.5 border-r-2 border-dashed border-[#20D9E8]/70" />

        <span className="absolute bottom-1.5 left-[18%] -translate-x-1/2 text-[10px] font-extrabold uppercase text-[#C7B3FF]">
          Purple Zone
        </span>
        <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 text-[10px] font-extrabold uppercase text-[#FFD166]">
          Core
        </span>
        <span className="absolute bottom-1.5 right-[18%] translate-x-1/2 text-[10px] font-extrabold uppercase text-[#20D9E8]">
          Cyan Zone
        </span>

        {/* Animated Tug Characters & Neon Rope */}
        <motion.div
          animate={{ x: `${shiftPercent}%` }}
          transition={
            shouldReduceMotion
              ? { duration: 0.05 }
              : { type: "spring", stiffness: 135, damping: 16 }
          }
          className="relative z-20 flex h-full w-full items-end justify-center pb-10"
        >
          <div className="relative flex w-[88%] max-w-2xl items-center justify-between">
            {/* LEFT CHARACTER (Purple Team — Player 1) */}
            <motion.div
              animate={
                shouldReduceMotion
                  ? {}
                  : isLeftPulling
                  ? { rotate: -14, x: -8, scale: 1.05 }
                  : isRightPulling
                  ? { rotate: 10, x: 10 }
                  : { rotate: -3, x: 0 }
              }
              transition={{ type: "spring", stiffness: 220, damping: 14 }}
              className="relative z-20 flex flex-col items-center"
            >
              <div className="rounded-2xl border-2 border-[#8957FF] bg-[#20243D] p-1 shadow-[0_0_20px_rgba(137,87,255,0.45)]">
                <AvatarRenderer avatar={player1Avatar} size={compact ? 52 : 64} />
              </div>
              <div className="-mt-2 flex items-center gap-1">
                <span className="h-3 w-7 rounded-full bg-[#8957FF]" />
              </div>
              <div className="flex gap-3">
                <span className="h-5 w-2.5 -rotate-12 rounded-full bg-[#C7B3FF]" />
                <span className="h-5 w-2.5 rotate-12 rounded-full bg-[#C7B3FF]" />
              </div>
              {isLeftPulling && !shouldReduceMotion && (
                <motion.span
                  initial={{ opacity: 0.9, scale: 0.6 }}
                  animate={{ opacity: 0, scale: 1.5, x: -16 }}
                  transition={{ duration: 0.5 }}
                  className="pointer-events-none absolute -bottom-1 -right-2 h-4 w-6 rounded-full bg-[#8957FF]/70 blur-[2px]"
                />
              )}
            </motion.div>

            {/* NEON ROPE & CENTRAL MARKER */}
            <motion.div
              animate={
                shouldReduceMotion
                  ? {}
                  : pullEvent && pullEvent.side !== "tie"
                  ? { y: [0, -2.5, 2, -1.5, 0] }
                  : { y: 0 }
              }
              transition={{ duration: 0.32 }}
              className="relative -mx-4 flex-1 items-center"
            >
              <svg
                viewBox="0 0 300 24"
                className="h-6 w-full drop-shadow-[0_0_10px_rgba(255,209,102,0.55)]"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="neonRopeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#8957FF" />
                    <stop offset="50%" stopColor="#FFD166" />
                    <stop offset="100%" stopColor="#20D9E8" />
                  </linearGradient>
                </defs>
                <line
                  x1="0"
                  y1="12"
                  x2="300"
                  y2="12"
                  stroke="url(#neonRopeGrad)"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
                <line
                  x1="0"
                  y1="12"
                  x2="300"
                  y2="12"
                  stroke="#F5F6FF"
                  strokeOpacity="0.55"
                  strokeWidth="3"
                  strokeDasharray="10 8"
                  strokeLinecap="round"
                />
              </svg>

              {/* Glowing Diamond Core Marker */}
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                <div className="flex flex-col items-center">
                  <div className="h-5 w-5 rotate-45 rounded-sm border-2 border-[#F5F6FF] bg-[#FFD166] shadow-[0_0_14px_#FFD166]" />
                  <div className="h-5 w-1 rounded-full bg-[#FF9B42]" />
                </div>
              </div>
            </motion.div>

            {/* RIGHT CHARACTER (Cyan Team — Opponent / Player 2) */}
            <motion.div
              animate={
                shouldReduceMotion
                  ? {}
                  : isRightPulling
                  ? { rotate: 14, x: 8, scale: 1.05 }
                  : isLeftPulling
                  ? { rotate: -10, x: -10 }
                  : { rotate: 3, x: 0 }
              }
              transition={{ type: "spring", stiffness: 220, damping: 14 }}
              className="relative z-20 flex flex-col items-center"
            >
              <div className="rounded-2xl border-2 border-[#20D9E8] bg-[#20243D] p-1 shadow-[0_0_20px_rgba(32,217,232,0.45)]">
                <AvatarRenderer avatar={player2Avatar} size={compact ? 52 : 64} />
              </div>
              <div className="-mt-2 flex items-center gap-1">
                <span className="h-3 w-7 rounded-full bg-[#20D9E8]" />
              </div>
              <div className="flex gap-3">
                <span className="h-5 w-2.5 -rotate-12 rounded-full bg-[#7CF0FA]" />
                <span className="h-5 w-2.5 rotate-12 rounded-full bg-[#7CF0FA]" />
              </div>
              {isRightPulling && !shouldReduceMotion && (
                <motion.span
                  initial={{ opacity: 0.9, scale: 0.6 }}
                  animate={{ opacity: 0, scale: 1.5, x: 16 }}
                  transition={{ duration: 0.5 }}
                  className="pointer-events-none absolute -bottom-1 -left-2 h-4 w-6 rounded-full bg-[#20D9E8]/70 blur-[2px]"
                />
              )}
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
