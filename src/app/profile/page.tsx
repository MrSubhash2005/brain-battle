"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  CalendarCheck,
  Check,
  History,
  Lock,
  Save,
  Sparkles,
  Trophy,
  User,
} from "lucide-react";
import { AvatarRenderer } from "@/components/avatar/AvatarRenderer";
import { BrainBattleLoader } from "@/components/brand/BrainBattleLogo";
import { useAuth } from "@/components/providers/AuthProvider";
import { useSound } from "@/components/providers/SoundProvider";
import {
  ACHIEVEMENTS,
  AVATAR_ACCESSORIES,
  AVATAR_COLORS,
  AVATAR_STYLES,
  CLASS_META,
  SUBJECT_META,
} from "@/lib/data/constants";
import type { BadgeProgressItem } from "@/lib/services/progression";
import { readJsonSafe } from "@/lib/utils/fetch-json";
import type {
  AvatarConfig,
  ClassLevel,
  DailyChallengeAttempt,
  GameResultRecord,
  SafeUser,
  SubjectId,
  UserAchievement,
} from "@/types";
import { SUBJECTS } from "@/types";

export default function ProfilePage() {
  const { setUser: setAuthUser } = useAuth();
  const { playSound } = useSound();

  const [profile, setProfile] = useState<SafeUser | null>(null);
  const [recentMatches, setRecentMatches] = useState<GameResultRecord[]>([]);
  const [totalMatches, setTotalMatches] = useState(0);
  const [achievements, setAchievements] = useState<UserAchievement[]>([]);
  const [badgeProgress, setBadgeProgress] = useState<BadgeProgressItem[]>([]);
  const [dailyAttempts, setDailyAttempts] = useState<DailyChallengeAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [unauth, setUnauth] = useState(false);

  const [displayName, setDisplayName] = useState("");
  const [classLevel, setClassLevel] = useState<ClassLevel>(4);
  const [favouriteSubject, setFavouriteSubject] = useState<SubjectId>("mathematics");
  const [avatar, setAvatar] = useState<AvatarConfig>({
    style: "brainy",
    primaryColor: "#8957FF",
    accentColor: "#20D9E8",
    accessory: "none",
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/profile", { cache: "no-store" })
      .then(async (res) => {
        if (res.status === 401) {
          setUnauth(true);
          setLoading(false);
          return;
        }
        const { data } = await readJsonSafe<{
          ok?: boolean;
          user?: SafeUser;
          recentMatches?: GameResultRecord[];
          totalMatches?: number;
          achievements?: UserAchievement[];
          badgeProgress?: BadgeProgressItem[];
          dailyAttempts?: DailyChallengeAttempt[];
        }>(res);
        if (data?.ok && data.user) {
          setProfile(data.user);
          setDisplayName(data.user.displayName);
          setClassLevel(data.user.classLevel);
          setFavouriteSubject(data.user.favouriteSubject);
          setAvatar(data.user.avatar);
          setRecentMatches(data.recentMatches ?? []);
          setTotalMatches(data.totalMatches ?? (data.recentMatches?.length ?? 0));
          setAchievements(data.achievements ?? []);
          setBadgeProgress(data.badgeProgress ?? []);
          setDailyAttempts(data.dailyAttempts ?? []);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    playSound("click");
    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName,
          classLevel,
          favouriteSubject,
          avatar,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setProfile(data.user);
        setAuthUser(data.user);
        setMessage("Profile and avatar saved!");
      } else {
        setMessage(data.error || "Could not update profile.");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <BrainBattleLoader label="Loading your Battleverse profile..." />;

  if (unauth || !profile) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="bb-card-neon p-8">
          <h1 className="text-2xl font-black text-[#F5F6FF]">Student Profile & Avatar</h1>
          <p className="mt-2 text-sm text-[#A9AEC5]">
            Log in to customize your Battleverse avatar, equip unlockable accessories, and view stats.
          </p>
          <Link
            href="/login"
            className="mt-5 inline-block rounded-2xl bg-gradient-to-r from-[#8957FF] to-[#20D9E8] px-6 py-3 text-sm font-black text-[#101326]"
          >
            Log In
          </Link>
        </div>
      </div>
    );
  }

  const accuracy =
    profile.stats.questionsAnswered > 0
      ? Math.round((profile.stats.correctAnswers / profile.stats.questionsAnswered) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="bb-card-neon p-6 lg:col-span-4 text-center">
          <div className="flex justify-center">
            <AvatarRenderer avatar={avatar} size={120} />
          </div>
          <h1 className="mt-4 text-2xl font-black text-[#F5F6FF]">{profile.displayName}</h1>
          <p className="text-sm font-bold text-[#20D9E8]">
            Class {profile.classLevel} • Level {profile.level} ({profile.xp} XP)
          </p>
          <p className="mt-1 text-xs font-semibold text-[#A9AEC5]">
            Favourite: {SUBJECT_META[profile.favouriteSubject].name}
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3 text-left">
            <div className="rounded-2xl bg-[#171B33] p-3">
              <p className="text-[11px] font-bold uppercase text-[#A9AEC5]">Games</p>
              <p className="text-lg font-black text-[#F5F6FF]">{profile.stats.totalGames}</p>
            </div>
            <div className="rounded-2xl bg-[#171B33] p-3">
              <p className="text-[11px] font-bold uppercase text-[#A9AEC5]">Wins / Losses</p>
              <p className="text-lg font-black text-[#43D9A3]">
                {profile.stats.wins} / {profile.stats.losses}
              </p>
            </div>
            <div className="rounded-2xl bg-[#171B33] p-3">
              <p className="text-[11px] font-bold uppercase text-[#A9AEC5]">Accuracy</p>
              <p className="text-lg font-black text-[#20D9E8]">{accuracy}%</p>
            </div>
            <div className="rounded-2xl bg-[#171B33] p-3">
              <p className="text-[11px] font-bold uppercase text-[#A9AEC5]">Best Streak</p>
              <p className="text-lg font-black text-[#FFD166]">{profile.stats.bestStreak}</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSave} className="bb-card p-6 lg:col-span-8 space-y-6">
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-[#20D9E8]" />
            <h2 className="text-xl font-black text-[#F5F6FF]">Customize Identity & Avatar</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-extrabold uppercase text-[#A9AEC5]">
                Display Name
              </label>
              <input
                type="text"
                minLength={2}
                maxLength={24}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="bb-input mt-1.5 min-h-[42px] w-full rounded-xl px-3 text-sm font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-[#A9AEC5]">
                Class
              </label>
              <select
                value={classLevel}
                onChange={(e) => setClassLevel(Number(e.target.value) as ClassLevel)}
                className="bb-input mt-1.5 min-h-[42px] w-full rounded-xl px-3 text-sm font-bold"
              >
                {CLASS_META.map((c) => (
                  <option key={c.level} value={c.level}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-[#A9AEC5]">
                Favourite World
              </label>
              <select
                value={favouriteSubject}
                onChange={(e) => setFavouriteSubject(e.target.value as SubjectId)}
                className="bb-input mt-1.5 min-h-[42px] w-full rounded-xl px-3 text-sm font-bold"
              >
                {SUBJECTS.map((id) => (
                  <option key={id} value={id}>
                    {SUBJECT_META[id].name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <p className="text-xs font-extrabold uppercase text-[#A9AEC5]">Character Style</p>
            <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {AVATAR_STYLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    playSound("click");
                    setAvatar((prev) => ({ ...prev, style: s.id }));
                  }}
                  className={`flex items-center gap-2.5 rounded-2xl border-2 p-2.5 text-left ${
                    avatar.style === s.id
                      ? "border-[#8957FF] bg-[#8957FF]/20"
                      : "border-[#A9AEC5]/15 bg-[#171B33] hover:border-[#8957FF]/40"
                  }`}
                >
                  <AvatarRenderer avatar={{ ...avatar, style: s.id }} size={36} />
                  <div>
                    <p className="text-xs font-black text-[#F5F6FF]">{s.label}</p>
                    <p className="text-[10px] text-[#A9AEC5]">{s.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-extrabold uppercase text-[#A9AEC5]">Avatar Colour Palette</p>
            <div className="mt-2 flex flex-wrap gap-2.5">
              {AVATAR_COLORS.map((c) => {
                const selected = avatar.primaryColor === c.primary;
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() =>
                      setAvatar((prev) => ({
                        ...prev,
                        primaryColor: c.primary,
                        accentColor: c.accent,
                      }))
                    }
                    className={`flex items-center gap-2 rounded-xl border-2 px-3 py-2 text-xs font-bold ${
                      selected
                        ? "border-[#20D9E8] bg-[#171B33] text-[#F5F6FF]"
                        : "border-[#A9AEC5]/15 bg-[#171B33] text-[#A9AEC5]"
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full"
                      style={{ backgroundColor: c.primary }}
                    />
                    <span>{c.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-extrabold uppercase text-[#A9AEC5]">
              Unlockable Accessories
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {AVATAR_ACCESSORIES.map((acc) => {
                const unlocked = profile.unlockedAccessories.includes(acc.id);
                const equipped = avatar.accessory === acc.id;
                return (
                  <button
                    key={acc.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => {
                      playSound("click");
                      setAvatar((prev) => ({ ...prev, accessory: acc.id }));
                    }}
                    className={`rounded-2xl border-2 p-3 text-left transition ${
                      equipped
                        ? "border-[#20D9E8] bg-[#20D9E8]/15"
                        : unlocked
                        ? "border-[#A9AEC5]/15 bg-[#171B33] hover:border-[#20D9E8]/45"
                        : "border-[#A9AEC5]/10 bg-[#171B33]/50 opacity-60 cursor-not-allowed"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-[#F5F6FF]">{acc.label}</span>
                      {unlocked ? (
                        equipped && <Check className="h-4 w-4 text-[#20D9E8]" />
                      ) : (
                        <Lock className="h-3.5 w-3.5 text-[#A9AEC5]" />
                      )}
                    </div>
                    <p className="mt-0.5 text-[10px] text-[#A9AEC5]">{acc.unlockHint}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {message && (
            <div className="rounded-xl border border-[#43D9A3]/35 bg-[#43D9A3]/15 px-4 py-2.5 text-xs font-bold text-[#43D9A3]">
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-gradient-to-r from-[#8957FF] to-[#20D9E8] px-6 py-3 text-sm font-black text-[#101326] hover:brightness-110 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? "Saving..." : "Save Profile & Avatar"}</span>
          </button>
        </form>
      </div>

      {/* Performance-Earned Badges & Milestones */}
      <section className="bb-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-black text-[#F5F6FF]">
              <Award className="h-5 w-5 text-[#FFD166]" />
              <span>
                Performance Badges ({achievements.length} / {ACHIEVEMENTS.length} Earned)
              </span>
            </h2>
            <p className="mt-1 text-xs font-medium text-[#A9AEC5]">
              Badges unlock automatically from your live match wins, accuracy, streaks, and Daily Challenges.
            </p>
          </div>
          <Link
            href="/achievements"
            className="rounded-xl border border-[#8957FF]/40 bg-[#8957FF]/15 px-3.5 py-2 text-xs font-extrabold text-[#C7B3FF] hover:bg-[#8957FF]/25"
          >
            View All Badges →
          </Link>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(badgeProgress.length > 0
            ? badgeProgress
            : ACHIEVEMENTS.map((def) => {
                const match = achievements.find((a) => a.achievementId === def.id);
                return {
                  id: def.id,
                  title: def.title,
                  description: def.description,
                  conditionLabel: def.conditionLabel,
                  xpReward: def.xpReward,
                  category: def.category,
                  color: def.color,
                  unlockAccessory: def.unlockAccessory,
                  unlocked: Boolean(match),
                  unlockedAt: match?.unlockedAt,
                  currentValue: match ? 1 : 0,
                  targetValue: 1,
                  progressPercent: match ? 100 : 0,
                  metricLabel: match ? "Earned" : def.conditionLabel,
                };
              })
          ).map((badge) => (
            <div
              key={badge.id}
              className={`rounded-2xl border p-4 transition ${
                badge.unlocked
                  ? "border-[#FFD166]/45 bg-gradient-to-br from-[#FFD166]/10 via-[#171B33] to-[#8957FF]/10"
                  : "border-[#A9AEC5]/15 bg-[#171B33]/80"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-black uppercase ${
                      badge.unlocked
                        ? "bg-[#FFD166]/20 text-[#FFD166]"
                        : "bg-[#20243D] text-[#A9AEC5]"
                    }`}
                  >
                    {badge.unlocked ? (
                      <>
                        <Sparkles className="h-3 w-3" />
                        <span>Earned</span>
                      </>
                    ) : (
                      <>
                        <Lock className="h-3 w-3" />
                        <span>Locked</span>
                      </>
                    )}
                  </span>
                  <h3 className="mt-1.5 text-sm font-black text-[#F5F6FF]">{badge.title}</h3>
                </div>
                <span className="shrink-0 rounded-lg bg-[#20243D] px-2 py-1 text-[10px] font-black text-[#20D9E8]">
                  +{badge.xpReward} XP
                </span>
              </div>

              <p className="mt-1 text-xs text-[#A9AEC5]">{badge.description}</p>

              <div className="mt-3">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className={badge.unlocked ? "text-[#43D9A3]" : "text-[#A9AEC5]"}>
                    {badge.metricLabel}
                  </span>
                  <span className="text-[#F5F6FF]">{badge.progressPercent}%</span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#101326]">
                  <div
                    className={`h-full rounded-full transition-all ${
                      badge.unlocked
                        ? "bg-gradient-to-r from-[#FFD166] to-[#43D9A3]"
                        : "bg-gradient-to-r from-[#8957FF] to-[#20D9E8]"
                    }`}
                    style={{ width: `${badge.progressPercent}%` }}
                  />
                </div>
              </div>

              {badge.unlockAccessory && (
                <p className="mt-2 text-[10px] font-bold text-[#C7B3FF]">
                  Gear Reward: {badge.unlockAccessory}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Saved Match & Daily Challenge Records */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="bb-card p-6 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg font-black text-[#F5F6FF]">
              <History className="h-5 w-5 text-[#20D9E8]" />
              <span>Saved Battle Records ({totalMatches})</span>
            </h2>
            <Link
              href="/history"
              className="text-xs font-extrabold text-[#20D9E8] hover:underline"
            >
              Full History →
            </Link>
          </div>

          <div className="mt-4 space-y-2.5">
            {recentMatches.length > 0 ? (
              recentMatches.slice(0, 10).map((m) => {
                const outcomeLabel =
                  m.winner === "player1"
                    ? "WIN"
                    : m.winner === "tie"
                    ? "TIE"
                    : m.mode === "local_2p"
                    ? "P2 WIN"
                    : "LOSS";
                const outcomeClass =
                  m.winner === "player1"
                    ? "border-[#43D9A3]/40 bg-[#43D9A3]/15 text-[#43D9A3]"
                    : m.winner === "tie"
                    ? "border-[#20D9E8]/40 bg-[#20D9E8]/15 text-[#20D9E8]"
                    : "border-[#FF9B42]/40 bg-[#FF9B42]/15 text-[#FF9B42]";

                return (
                  <div
                    key={m.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#A9AEC5]/10 bg-[#171B33] px-4 py-3 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`rounded-lg border px-2 py-0.5 text-[10px] font-black ${outcomeClass}`}
                      >
                        {outcomeLabel}
                      </span>
                      <div>
                        <p className="font-black text-[#F5F6FF]">
                          {m.player1Name} vs {m.player2Name}
                        </p>
                        <p className="text-[11px] font-medium text-[#A9AEC5]">
                          Class {m.classLevel} •{" "}
                          {m.subject === "mixed" ? "All Worlds" : SUBJECT_META[m.subject].name} •{" "}
                          {new Date(m.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right font-bold">
                      <p className="text-[#F5F6FF]">
                        Score {m.player1Score}–{m.player2Score} •{" "}
                        <span className="text-[#20D9E8]">{m.accuracy}%</span> ({m.correctCount}/
                        {m.totalQuestions})
                      </p>
                      <p className="text-[11px] text-[#FFD166]">+{m.xpEarned} XP saved</p>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="rounded-2xl border border-dashed border-[#A9AEC5]/20 bg-[#171B33]/60 p-6 text-center">
                <Trophy className="mx-auto h-7 w-7 text-[#8957FF]" />
                <p className="mt-2 text-xs font-bold text-[#A9AEC5]">
                  No battle records saved yet. Play a Tug-of-War match to log your scores &amp; badges!
                </p>
                <Link
                  href="/setup"
                  className="mt-3 inline-block rounded-xl bg-gradient-to-r from-[#8957FF] to-[#20D9E8] px-4 py-2 text-xs font-black text-[#101326]"
                >
                  Start First Battle
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="bb-card p-6 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-black text-[#F5F6FF]">
              <CalendarCheck className="h-5 w-5 text-[#43D9A3]" />
              <span>Daily Records</span>
            </h2>
            <Link
              href="/daily-challenge"
              className="text-xs font-extrabold text-[#43D9A3] hover:underline"
            >
              Play Daily →
            </Link>
          </div>
          <div className="mt-4 space-y-2.5">
            {dailyAttempts.length > 0 ? (
              dailyAttempts.slice(0, 6).map((da) => (
                <div
                  key={da.id}
                  className="rounded-xl border border-[#A9AEC5]/10 bg-[#171B33] p-3 text-xs"
                >
                  <div className="flex items-center justify-between font-black text-[#F5F6FF]">
                    <span>{da.dateKey}</span>
                    <span className="text-[#FFD166]">+{da.xpEarned} XP</span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#A9AEC5]">
                    {da.correctCount}/{da.totalQuestions} correct • Score {da.score}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-xs text-[#A9AEC5]">
                Complete today&apos;s Daily Brain Challenge to track your daily streak records!
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
