"use client";

import React, { useEffect, useState } from "react";
import { Award, CheckCircle2, Lock } from "lucide-react";
import { BrainBattleLoader } from "@/components/brand/BrainBattleLogo";
import { ACHIEVEMENTS } from "@/lib/data/constants";
import type { AchievementDefinition } from "@/types";

interface AchievementWithStatus extends AchievementDefinition {
  unlocked: boolean;
  unlockedAt: string | null;
}

export default function AchievementsPage() {
  const [items, setItems] = useState<AchievementWithStatus[]>(
    ACHIEVEMENTS.map((a) => ({ ...a, unlocked: false, unlockedAt: null }))
  );
  const [unlockedCount, setUnlockedCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/achievements/user", { cache: "no-store" })
      .then(async (res) => {
        if (res.ok) {
          const data = await res.json();
          if (data.ok) {
            setItems(data.achievements);
            setUnlockedCount(data.unlockedCount);
          }
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <BrainBattleLoader label="Loading achievement badges..." />;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD166]/40 bg-[#FFD166]/15 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#FFD166]">
            <Award className="h-3.5 w-3.5" />
            Battleverse Medals
          </span>
          <h1 className="mt-2 text-3xl font-black text-[#F5F6FF] sm:text-4xl">
            Achievements & Badges
          </h1>
          <p className="mt-1 text-sm font-medium text-[#A9AEC5]">
            Earned through learning accuracy, streaks, and curiosity — never endless grinding.
          </p>
        </div>
        <div className="rounded-2xl border border-[#8957FF]/40 bg-[#20243D] px-5 py-2.5 text-sm font-black text-[#FFD166]">
          Unlocked: {unlockedCount} / {items.length}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((badge) => (
          <div
            key={badge.id}
            className={`bb-card p-6 transition ${
              badge.unlocked
                ? "border-[#FFD166]/50 bg-gradient-to-br from-[#FFD166]/10 to-[#20243D]"
                : "opacity-80"
            }`}
          >
            <div className="flex items-start justify-between">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-2xl text-[#101326] shadow-sm"
                style={{ backgroundColor: badge.unlocked ? badge.color : "#334155" }}
              >
                <Award className="h-6 w-6 text-white" />
              </div>
              {badge.unlocked ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#43D9A3]/20 px-2.5 py-1 text-xs font-black text-[#43D9A3]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Unlocked
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#171B33] px-2.5 py-1 text-xs font-bold text-[#A9AEC5]">
                  <Lock className="h-3.5 w-3.5" />
                  Locked
                </span>
              )}
            </div>

            <h2 className="mt-4 text-lg font-black text-[#F5F6FF]">{badge.title}</h2>
            <p className="mt-1 text-sm text-[#A9AEC5]">{badge.description}</p>

            <div className="mt-4 flex items-center justify-between border-t border-[#A9AEC5]/15 pt-3 text-xs font-bold">
              <span className="text-[#A9AEC5]">{badge.conditionLabel}</span>
              <span className="text-[#FFD166]">+{badge.xpReward} XP</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
