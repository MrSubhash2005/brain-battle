"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  Compass,
  Flame,
  History,
  Sparkles,
  Swords,
  Trophy,
} from "lucide-react";
import { AvatarRenderer } from "@/components/avatar/AvatarRenderer";
import { BrainBattleLoader } from "@/components/brand/BrainBattleLogo";
import { WorldIllustration } from "@/components/adventure/WorldIllustration";
import { SUBJECT_META } from "@/lib/data/constants";
import type {
  AchievementDefinition,
  GameResultRecord,
  LeaderboardEntry,
  LearningProgress,
  SafeUser,
  SubjectId,
} from "@/types";
import { SUBJECTS } from "@/types";
import type { LearningRecommendation } from "@/lib/services/progression";

interface DashboardPayload {
  user: SafeUser;
  levelInfo: {
    level: number;
    currentLevelXp: number;
    nextLevelXp: number;
    progressPercent: number;
  };
  accuracy: number;
  recentMatches: GameResultRecord[];
  progress: LearningProgress;
  recommendations: LearningRecommendation[];
  recentAchievements: Array<{
    achievementId: string;
    unlockedAt: string;
    definition?: AchievementDefinition;
  }>;
  unlockedAchievementCount: number;
  totalAchievementCount: number;
  weeklyActivity: Array<{ date: string; label: string; games: number; correct: number }>;
  dailyChallengeCompletedToday: boolean;
  leaderboardPreview?: LeaderboardEntry[];
  adventureWorlds?: Array<{
    id: SubjectId;
    name: string;
    subtitle: string;
    accentColor: string;
    subjectCorrect: number;
    completedLevels: number;
    totalLevels: number;
  }>;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [unauth, setUnauth] = useState(false);

  useEffect(() => {
    fetch("/api/dashboard", { cache: "no-store" })
      .then(async (res) => {
        if (res.status === 401) {
          setUnauth(true);
          setLoading(false);
          return;
        }
        const json = await res.json();
        if (json.ok) setData(json);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return <BrainBattleLoader label="Loading your Battleverse Command Deck..." />;
  }

  if (unauth || !data) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="bb-card-neon p-8">
          <h1 className="text-2xl font-black text-[#F5F6FF]">Student Command Deck</h1>
          <p className="mt-2 text-sm text-[#A9AEC5]">
            Log in or create a free student account to track your real XP, subject accuracy,
            winning streaks, and Adventure Quest progress!
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/login"
              className="rounded-2xl bg-gradient-to-r from-[#8957FF] to-[#20D9E8] px-6 py-3 text-sm font-black text-[#101326]"
            >
              Log In
            </Link>
            <Link
              href="/signup"
              className="rounded-2xl border border-[#8957FF]/40 bg-[#171B33] px-6 py-3 text-sm font-black text-[#F5F6FF]"
            >
              Sign Up Free
            </Link>
            <Link
              href="/setup"
              className="rounded-2xl bg-[#FFD166]/15 px-6 py-3 text-sm font-black text-[#FFD166]"
            >
              Play as Guest
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { user, levelInfo } = data;
  const maxWeeklyGames = Math.max(1, ...data.weeklyActivity.map((d) => d.games));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      {/* WELCOME BANNER */}
      <section className="rounded-3xl border border-[#8957FF]/40 bg-gradient-to-r from-[#20243D] via-[#171B33] to-[#20243D] p-6 shadow-[0_16px_44px_-16px_rgba(137,87,255,0.45)] sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <div className="rounded-3xl border-2 border-[#8957FF] bg-[#101326] p-1.5 shadow-[0_0_18px_rgba(137,87,255,0.4)]">
              <AvatarRenderer avatar={user.avatar} size={74} />
            </div>
            <div>
              <span className="rounded-full border border-[#20D9E8]/35 bg-[#20D9E8]/15 px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider text-[#20D9E8]">
                Class {user.classLevel} • Level {levelInfo.level}
              </span>
              <h1 className="mt-1.5 text-2xl font-black text-[#F5F6FF] sm:text-3xl">
                Welcome back, {user.displayName}!
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <div className="h-3 w-48 overflow-hidden rounded-full bg-[#101326] p-0.5">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#8957FF] via-[#20D9E8] to-[#FFD166]"
                    style={{ width: `${levelInfo.progressPercent}%` }}
                  />
                </div>
                <span className="text-xs font-extrabold text-[#FFD166]">
                  {user.xp} XP ({levelInfo.currentLevelXp}/{levelInfo.nextLevelXp} to L{levelInfo.level + 1})
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/setup"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-gradient-to-r from-[#8957FF] to-[#20D9E8] px-5 py-2.5 text-sm font-black text-[#101326] shadow-[0_0_18px_rgba(32,217,232,0.35)] hover:brightness-110"
            >
              <Swords className="h-4 w-4" />
              <span>Play Now</span>
            </Link>
            <Link
              href="/daily-challenge"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl border border-[#FFD166]/40 bg-[#FFD166]/15 px-4 py-2.5 text-sm font-extrabold text-[#FFD166] hover:bg-[#FFD166]/25"
            >
              <Calendar className="h-4 w-4" />
              <span>
                {data.dailyChallengeCompletedToday ? "Daily Done ✓" : "Daily Quest"}
              </span>
            </Link>
            <Link
              href="/leaderboard"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl border border-[#A9AEC5]/25 bg-[#101326] px-4 py-2.5 text-sm font-extrabold text-[#F5F6FF] hover:border-[#20D9E8]/50"
            >
              <Trophy className="h-4 w-4 text-[#FFD166]" />
              <span>Leaderboard</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 6 PERFORMANCE CARDS */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: "Total Games", value: user.stats.totalGames, color: "#8957FF" },
          { label: "Wins", value: user.stats.wins, color: "#43D9A3" },
          { label: "Losses", value: user.stats.losses, color: "#FF9B42" },
          { label: "Questions", value: user.stats.questionsAnswered, color: "#20D9E8" },
          { label: "Accuracy", value: `${data.accuracy}%`, color: "#8957FF" },
          { label: "Win Streak", value: user.stats.currentStreak, color: "#FFD166" },
        ].map((card) => (
          <div key={card.label} className="bb-card p-4">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#A9AEC5]">
              {card.label}
            </p>
            <p className="mt-1.5 text-2xl font-black" style={{ color: card.color }}>
              {card.value}
            </p>
          </div>
        ))}
      </section>

      {/* ADVENTURE WORLDS OVERVIEW */}
      {data.adventureWorlds && (
        <section className="bb-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg font-black text-[#F5F6FF]">
              <Compass className="h-5 w-5 text-[#20D9E8]" />
              <span>Adventure Quest Worlds</span>
            </h2>
            <Link href="/progress" className="text-xs font-extrabold text-[#20D9E8] hover:underline">
              Explore Full Worlds →
            </Link>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {data.adventureWorlds.map((w) => {
              const pct = Math.round((w.completedLevels / Math.max(1, w.totalLevels)) * 100);
              return (
                <Link
                  key={w.id}
                  href={`/setup?subject=${w.id}`}
                  className="rounded-2xl border border-[#A9AEC5]/15 bg-[#171B33] p-4 transition hover:-translate-y-0.5"
                  style={{ borderColor: `${w.accentColor}40` }}
                >
                  <div className="flex items-center gap-3">
                    <WorldIllustration worldId={w.id} size={46} />
                    <div>
                      <p className="text-sm font-black text-[#F5F6FF]">{w.name}</p>
                      <p className="text-xs font-bold" style={{ color: w.accentColor }}>
                        {w.completedLevels}/{w.totalLevels} Levels • {w.subjectCorrect} Correct
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#101326]">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${pct}%`, backgroundColor: w.accentColor }}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* RECOMMENDED PRACTICE & WEEKLY ACTIVITY */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="bb-card p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-black text-[#F5F6FF]">
              <Sparkles className="h-5 w-5 text-[#FFD166]" />
              <span>Recommended Practice</span>
            </h2>
            <Link
              href="/setup?difficulty=easy&questionCount=5"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#8957FF]/20 px-3 py-1.5 text-xs font-extrabold text-[#C7B3FF] hover:bg-[#8957FF]/30"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Practice Mode</span>
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {data.recommendations.map((rec) => (
              <div
                key={rec.title}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-[#A9AEC5]/15 bg-[#171B33] p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-black text-[#F5F6FF]">{rec.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#A9AEC5]">{rec.message}</p>
                </div>
                <Link
                  href={`/setup?subject=${rec.suggestedSubject}`}
                  className="shrink-0 rounded-xl bg-[#8957FF] px-3.5 py-2 text-center text-xs font-bold text-white hover:brightness-110"
                >
                  Practice →
                </Link>
              </div>
            ))}
          </div>
        </div>

        <div className="bb-card p-6 lg:col-span-5">
          <h2 className="flex items-center gap-2 text-lg font-black text-[#F5F6FF]">
            <Flame className="h-5 w-5 text-[#FF9B42]" />
            <span>Weekly Activity</span>
          </h2>
          <p className="mt-0.5 text-xs font-medium text-[#A9AEC5]">
            Matches completed over the last 7 days
          </p>

          <div className="mt-6 flex h-36 items-end justify-between gap-2">
            {data.weeklyActivity.map((day) => {
              const heightPct = Math.max(10, Math.round((day.games / maxWeeklyGames) * 100));
              return (
                <div key={day.date} className="flex flex-1 flex-col items-center gap-1.5">
                  <span className="text-[11px] font-bold text-[#A9AEC5]">{day.games}</span>
                  <div className="flex h-24 w-full items-end justify-center rounded-xl bg-[#171B33] p-1">
                    <div
                      className={`w-full rounded-lg transition-all ${
                        day.games > 0
                          ? "bg-gradient-to-t from-[#8957FF] to-[#20D9E8]"
                          : "bg-[#20243D]"
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-bold text-[#A9AEC5]">{day.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SUBJECT PERFORMANCE & LEADERBOARD PREVIEW */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="bb-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-black text-[#F5F6FF]">
              <BarChart3 className="h-5 w-5 text-[#20D9E8]" />
              <span>Subject Accuracy</span>
            </h2>
            <Link href="/progress" className="text-xs font-extrabold text-[#20D9E8] hover:underline">
              Full Analytics →
            </Link>
          </div>
          <div className="mt-4 space-y-3.5">
            {SUBJECTS.map((subjId) => {
              const s = data.progress.bySubject[subjId];
              const pct = s.attempted > 0 ? Math.round((s.correct / s.attempted) * 100) : 0;
              const meta = SUBJECT_META[subjId];
              return (
                <div key={subjId}>
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-[#F5F6FF]">{meta.name}</span>
                    <span className="text-[#A9AEC5]">
                      {s.attempted > 0 ? `${pct}% (${s.correct}/${s.attempted})` : "Not played yet"}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#171B33]">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: meta.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bb-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-black text-[#F5F6FF]">
              <Trophy className="h-5 w-5 text-[#FFD166]" />
              <span>Leaderboard Preview</span>
            </h2>
            <Link href="/leaderboard" className="text-xs font-extrabold text-[#20D9E8] hover:underline">
              View All →
            </Link>
          </div>
          <div className="mt-4 space-y-2.5">
            {data.leaderboardPreview && data.leaderboardPreview.length > 0 ? (
              data.leaderboardPreview.map((entry) => (
                <div
                  key={entry.userId}
                  className="flex items-center justify-between rounded-2xl border border-[#A9AEC5]/15 bg-[#171B33] px-4 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-black text-[#FFD166]">#{entry.rank}</span>
                    <AvatarRenderer avatar={entry.avatar} size={28} />
                    <span className="font-extrabold text-[#F5F6FF]">{entry.displayName}</span>
                  </div>
                  <span className="font-black text-[#20D9E8]">{entry.xp} XP</span>
                </div>
              ))
            ) : (
              <p className="rounded-2xl border border-dashed border-[#A9AEC5]/20 p-5 text-center text-xs text-[#A9AEC5]">
                Complete matches to climb the Battleverse Leaderboard!
              </p>
            )}
          </div>
        </div>
      </section>

      {/* RECENT MATCHES & ACHIEVEMENTS */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="bb-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-black text-[#F5F6FF]">
              <History className="h-5 w-5 text-[#20D9E8]" />
              <span>Recent Matches</span>
            </h2>
            <Link href="/history" className="text-xs font-extrabold text-[#20D9E8] hover:underline">
              View All History →
            </Link>
          </div>
          {data.recentMatches.length > 0 ? (
            <div className="mt-4 space-y-2.5">
              {data.recentMatches.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between rounded-2xl border border-[#A9AEC5]/15 bg-[#171B33] px-4 py-3 text-xs"
                >
                  <div>
                    <p className="font-extrabold text-[#F5F6FF]">
                      vs {m.player2Name} • Class {m.classLevel}
                    </p>
                    <p className="text-[#A9AEC5]">
                      {m.subject === "mixed" ? "Mixed" : SUBJECT_META[m.subject].shortName} •{" "}
                      {m.accuracy}% accuracy
                    </p>
                  </div>
                  <span
                    className={`rounded-xl px-2.5 py-1 font-black uppercase ${
                      m.winner === "player1"
                        ? "bg-[#43D9A3]/20 text-[#43D9A3]"
                        : m.winner === "player2"
                        ? "bg-[#FF9B42]/20 text-[#FF9B42]"
                        : "bg-[#FFD166]/20 text-[#FFD166]"
                    }`}
                  >
                    {m.winner === "player1" ? "Win" : m.winner === "player2" ? "Loss" : "Tie"}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 rounded-2xl border border-dashed border-[#A9AEC5]/20 p-6 text-center text-xs text-[#A9AEC5]">
              No matches played yet. Tap Play Now to start your first tug-of-war!
            </p>
          )}
        </div>

        <div className="bb-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-black text-[#F5F6FF]">
              <Award className="h-5 w-5 text-[#FFD166]" />
              <span>
                Achievements ({data.unlockedAchievementCount}/{data.totalAchievementCount})
              </span>
            </h2>
            <Link href="/achievements" className="text-xs font-extrabold text-[#20D9E8] hover:underline">
              View All Badges →
            </Link>
          </div>
          {data.recentAchievements.length > 0 ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {data.recentAchievements.map((item) => (
                <div
                  key={item.achievementId}
                  className="rounded-2xl border border-[#FFD166]/35 bg-[#FFD166]/10 p-3.5"
                >
                  <p className="text-sm font-black text-[#FFD166]">
                    {item.definition?.title ?? item.achievementId}
                  </p>
                  <p className="mt-0.5 text-xs text-[#A9AEC5]">
                    {item.definition?.description}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 rounded-2xl border border-dashed border-[#A9AEC5]/20 p-6 text-center text-xs text-[#A9AEC5]">
              Complete your first match to unlock the First Battle badge!
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
