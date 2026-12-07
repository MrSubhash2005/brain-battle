"use client";

import React, { useCallback, useEffect } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import { motion, useReducedMotion } from "framer-motion";
import {
  Award,
  Crown,
  Eye,
  Flame,
  PartyPopper,
  RotateCcw,
  Sparkles,
  Swords,
  Target,
  Trophy,
} from "lucide-react";
import { ACHIEVEMENTS } from "@/lib/data/constants";
import type { GameMode } from "@/types";

export interface VictoryCelebrationProps {
  mode: GameMode;
  player1Name: string;
  player2Name: string;
  winner: "player1" | "player2" | "tie";
  ropePosition: number;
  player1Score: number;
  player2Score: number;
  correctCount: number;
  totalQuestions: number;
  accuracy: number;
  xpEarned: number;
  newlyUnlockedAchievements: string[];
  isLoggedIn: boolean;
  showReview: boolean;
  onToggleReview: () => void;
  onRematch: () => void;
}

export function VictoryCelebration({
  mode,
  player1Name,
  player2Name,
  winner,
  ropePosition,
  player1Score,
  player2Score,
  correctCount,
  totalQuestions,
  accuracy,
  xpEarned,
  newlyUnlockedAchievements,
  isLoggedIn,
  showReview,
  onToggleReview,
  onRematch,
}: VictoryCelebrationProps) {
  const shouldReduceMotion = useReducedMotion();

  const isHumanWin =
    winner === "player1" || (winner === "player2" && mode === "local_2p");
  const isTie = winner === "tie";
  const championName =
    winner === "player1"
      ? player1Name
      : winner === "player2"
      ? player2Name
      : `${player1Name} & ${player2Name}`;

  const launchFireworks = useCallback(() => {
    if (shouldReduceMotion || typeof window === "undefined") return;
    const palette = ["#8957FF", "#20D9E8", "#FFD166", "#43D9A3", "#FF9B42"];

    confetti({
      particleCount: isHumanWin ? 90 : 45,
      angle: 60,
      spread: 70,
      origin: { x: 0.1, y: 0.65 },
      colors: palette,
    });
    confetti({
      particleCount: isHumanWin ? 90 : 45,
      angle: 120,
      spread: 70,
      origin: { x: 0.9, y: 0.65 },
      colors: palette,
    });

    if (isHumanWin || isTie) {
      setTimeout(() => {
        confetti({
          particleCount: 80,
          spread: 110,
          origin: { x: 0.5, y: 0.45 },
          colors: palette,
        });
      }, 280);
    }
  }, [isHumanWin, isTie, shouldReduceMotion]);

  useEffect(() => {
    if (isHumanWin || isTie) {
      launchFireworks();
    }
  }, [isHumanWin, isTie, launchFireworks]);

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="relative overflow-hidden text-center"
    >
      {/* Animated Celebration Halo */}
      <div
        aria-hidden
        className={`pointer-events-none mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-3xl border ${
          isHumanWin
            ? "border-[#FFD166]/60 bg-gradient-to-br from-[#FFD166]/30 via-[#8957FF]/25 to-[#20D9E8]/30 text-[#FFD166] shadow-[0_0_38px_rgba(255,209,102,0.45)]"
            : isTie
            ? "border-[#20D9E8]/60 bg-[#20D9E8]/20 text-[#20D9E8] shadow-[0_0_28px_rgba(32,217,232,0.35)]"
            : "border-[#8957FF]/45 bg-[#8957FF]/20 text-[#C7B3FF]"
        }`}
      >
        <motion.div
          animate={
            shouldReduceMotion
              ? undefined
              : isHumanWin
              ? { rotate: [0, -8, 8, -4, 0], scale: [1, 1.1, 1] }
              : undefined
          }
          transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 2.2 }}
        >
          {isHumanWin ? (
            <Crown className="h-10 w-10" />
          ) : isTie ? (
            <Sparkles className="h-10 w-10" />
          ) : (
            <Trophy className="h-10 w-10" />
          )}
        </motion.div>
      </div>

      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[11px] font-black uppercase tracking-widest ${
          isHumanWin
            ? "border-[#FFD166]/50 bg-[#FFD166]/15 text-[#FFD166]"
            : isTie
            ? "border-[#20D9E8]/50 bg-[#20D9E8]/15 text-[#20D9E8]"
            : "border-[#8957FF]/45 bg-[#8957FF]/15 text-[#C7B3FF]"
        }`}
      >
        <PartyPopper className="h-3.5 w-3.5" />
        <span>
          {isHumanWin
            ? "Victory Celebration Mode"
            : isTie
            ? "Split Crown Showdown"
            : "Arena Complete"}
        </span>
      </span>

      <h1 className="mt-3 text-3xl font-black tracking-tight text-[#F5F6FF] sm:text-4xl">
        {winner === "player1"
          ? `${championName} Wins the Arena!`
          : winner === "player2"
          ? mode === "local_2p"
            ? `${championName} Captures Victory!`
            : `${championName} Took This Round!`
          : "Epic Neon Draw!"}
      </h1>
      <p className="mt-1.5 text-sm font-semibold text-[#A9AEC5]">
        {isHumanWin
          ? `Unstoppable tug-of-war mastery! ${championName} pulled the neon rope to glory.`
          : isTie
          ? "Neck-and-neck battle to the final second — rematch to break the tie!"
          : "Great practice! Review the explanations below and challenge the arena again."}
      </p>

      {/* Highlights Grid */}
      <div className="mx-auto mt-6 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#8957FF]/30 bg-[#171B33] p-3">
          <div className="flex items-center justify-center gap-1 text-[11px] font-extrabold uppercase text-[#A9AEC5]">
            <Swords className="h-3.5 w-3.5 text-[#8957FF]" />
            <span>Scoreboard</span>
          </div>
          <p className="mt-1 text-lg font-black text-[#F5F6FF]">
            {player1Score} <span className="text-xs text-[#A9AEC5]">vs</span> {player2Score}
          </p>
        </div>

        <div className="rounded-2xl border border-[#43D9A3]/30 bg-[#171B33] p-3">
          <div className="flex items-center justify-center gap-1 text-[11px] font-extrabold uppercase text-[#A9AEC5]">
            <Target className="h-3.5 w-3.5 text-[#43D9A3]" />
            <span>Accuracy</span>
          </div>
          <p className="mt-1 text-lg font-black text-[#43D9A3]">
            {accuracy}%{" "}
            <span className="text-xs text-[#A9AEC5]">
              ({correctCount}/{totalQuestions})
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-[#20D9E8]/30 bg-[#171B33] p-3">
          <div className="flex items-center justify-center gap-1 text-[11px] font-extrabold uppercase text-[#A9AEC5]">
            <Flame className="h-3.5 w-3.5 text-[#20D9E8]" />
            <span>Final Rope</span>
          </div>
          <p className="mt-1 text-lg font-black text-[#20D9E8]">
            {ropePosition > 0 ? `+${ropePosition}` : ropePosition}
          </p>
        </div>

        <div className="rounded-2xl border border-[#FFD166]/35 bg-[#FFD166]/10 p-3">
          <div className="flex items-center justify-center gap-1 text-[11px] font-extrabold uppercase text-[#FFD166]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Match XP</span>
          </div>
          <p className="mt-1 text-lg font-black text-[#FFD166]">+{xpEarned} XP</p>
        </div>
      </div>

      {/* Record Persistence Banner */}
      {isLoggedIn ? (
        <div className="mt-4 inline-flex items-center gap-2 rounded-2xl border border-[#43D9A3]/40 bg-[#43D9A3]/10 px-4 py-2 text-xs font-black text-[#43D9A3]">
          <Sparkles className="h-4 w-4" />
          <span>Match record, XP &amp; badge progress saved to your student profile!</span>
        </div>
      ) : (
        <p className="mt-4 text-xs font-semibold text-[#A9AEC5]">
          Playing as guest —{" "}
          <Link href="/signup" className="font-extrabold text-[#20D9E8] underline">
            create a free student account
          </Link>{" "}
          to save future XP, match records, and earn profile badges!
        </p>
      )}

      {/* Newly Earned Badges */}
      {newlyUnlockedAchievements.length > 0 && (
        <div className="mx-auto mt-5 max-w-2xl rounded-2xl border border-[#FFD166]/45 bg-[#FFD166]/10 p-4">
          <p className="flex items-center justify-center gap-2 text-xs font-black uppercase tracking-wider text-[#FFD166]">
            <Award className="h-4 w-4" />
            <span>New Performance Badges Unlocked!</span>
          </p>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {newlyUnlockedAchievements.map((id) => {
              const def = ACHIEVEMENTS.find((a) => a.id === id);
              return (
                <div
                  key={id}
                  className="rounded-xl border border-[#FFD166]/35 bg-[#101326] p-3 text-left"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-black text-[#FFD166]">
                      {def?.title ?? id}
                    </span>
                    {def && (
                      <span className="rounded-full bg-[#FFD166]/20 px-2 py-0.5 text-[10px] font-black text-[#FFD166]">
                        +{def.xpReward} Bonus XP
                      </span>
                    )}
                  </div>
                  {def && (
                    <p className="mt-1 text-xs text-[#A9AEC5]">{def.description}</p>
                  )}
                  {def?.unlockAccessory && (
                    <p className="mt-1 text-[11px] font-bold text-[#20D9E8]">
                      Avatar gear unlocked: {def.unlockAccessory}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Action Controls */}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={onRematch}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-gradient-to-r from-[#8957FF] to-[#20D9E8] px-6 py-3 text-sm font-black text-[#101326] shadow-[0_0_20px_rgba(137,87,255,0.4)] hover:brightness-110"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Rematch</span>
        </button>

        {(isHumanWin || isTie) && (
          <button
            type="button"
            onClick={launchFireworks}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-[#FFD166]/45 bg-[#FFD166]/15 px-5 py-3 text-sm font-black text-[#FFD166] hover:bg-[#FFD166]/25"
          >
            <PartyPopper className="h-4 w-4" />
            <span>Fireworks!</span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleReview}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-[#A9AEC5]/25 bg-[#171B33] px-6 py-3 text-sm font-extrabold text-[#F5F6FF] hover:border-[#20D9E8]/50"
        >
          <Eye className="h-4 w-4 text-[#20D9E8]" />
          <span>{showReview ? "Hide Review" : "Review Answers"}</span>
        </button>

        {isLoggedIn && (
          <Link
            href="/profile"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-[#43D9A3]/35 bg-[#43D9A3]/10 px-5 py-3 text-sm font-black text-[#43D9A3] hover:bg-[#43D9A3]/20"
          >
            <Award className="h-4 w-4" />
            <span>Profile Badges</span>
          </Link>
        )}

        <Link
          href="/setup"
          className="inline-flex min-h-[48px] items-center rounded-2xl border border-[#A9AEC5]/20 bg-[#101326] px-5 py-3 text-sm font-bold text-[#A9AEC5] hover:text-[#F5F6FF]"
        >
          New Setup
        </Link>
      </div>
    </motion.div>
  );
}
