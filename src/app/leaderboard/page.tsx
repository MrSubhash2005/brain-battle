"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Crown, ShieldCheck, Trophy } from "lucide-react";
import { AvatarRenderer } from "@/components/avatar/AvatarRenderer";
import { BrainBattleLoader } from "@/components/brand/BrainBattleLogo";
import { CLASS_META, SUBJECT_META } from "@/lib/data/constants";
import type { LeaderboardEntry } from "@/types";
import { SUBJECTS } from "@/types";

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [classFilter, setClassFilter] = useState<string>("");
  const [subjectFilter, setSubjectFilter] = useState<string>("");
  const [period, setPeriod] = useState<"all" | "weekly" | "monthly">("all");

  const fetchBoard = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (classFilter) params.set("classLevel", classFilter);
    if (subjectFilter) params.set("subject", subjectFilter);
    if (period !== "all") params.set("period", period);

    try {
      const res = await fetch(`/api/leaderboard?${params.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (data.ok) {
        setEntries(data.entries ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [classFilter, period, subjectFilter]);

  useEffect(() => {
    fetchBoard();
  }, [fetchBoard]);

  const top3 = entries.slice(0, 3);
  const podiumOrder = [top3[1], top3[0], top3[2]].filter(Boolean) as LeaderboardEntry[];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD166]/40 bg-[#FFD166]/15 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#FFD166]">
            <Trophy className="h-3.5 w-3.5" />
            Battleverse Rankings
          </span>
          <h1 className="mt-2 text-3xl font-black text-[#F5F6FF] sm:text-4xl">
            Brain Battle Leaderboard
          </h1>
          <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[#A9AEC5]">
            <ShieldCheck className="h-4 w-4 text-[#43D9A3]" />
            Privacy-safe: only display names, avatars, and classes are shown.
          </p>
        </div>
        <Link
          href="/setup"
          className="inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-[#8957FF] to-[#20D9E8] px-5 py-2.5 text-sm font-black text-[#101326]"
        >
          Battle for XP →
        </Link>
      </div>

      {/* Filters */}
      <div className="mt-6 bb-card flex flex-wrap items-center gap-3 p-4">
        <div className="flex rounded-xl bg-[#171B33] p-1">
          {(
            [
              { id: "all", label: "Overall" },
              { id: "weekly", label: "Weekly" },
              { id: "monthly", label: "Monthly" },
            ] as const
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPeriod(p.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-black transition ${
                period === p.id
                  ? "bg-[#8957FF] text-white"
                  : "text-[#A9AEC5] hover:text-[#F5F6FF]"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <select
          aria-label="Filter by class"
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
          className="bb-input min-h-[38px] rounded-xl px-3 text-xs font-bold"
        >
          <option value="">All Classes (1–8)</option>
          {CLASS_META.map((c) => (
            <option key={c.level} value={String(c.level)}>
              {c.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by subject"
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="bb-input min-h-[38px] rounded-xl px-3 text-xs font-bold"
        >
          <option value="">All Worlds</option>
          {SUBJECTS.map((id) => (
            <option key={id} value={id}>
              {SUBJECT_META[id].name}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <BrainBattleLoader label="Loading Battleverse Rankings..." />
      ) : entries.length === 0 ? (
        <div className="mt-8 bb-card p-10 text-center">
          <p className="text-lg font-black text-[#F5F6FF]">No ranked matches for these filters yet.</p>
          <p className="mt-1 text-sm text-[#A9AEC5]">
            Play a match while logged in to claim your spot on the podium!
          </p>
        </div>
      ) : (
        <>
          {/* TOP 3 PODIUM */}
          {podiumOrder.length > 0 && (
            <div className="mt-8 grid items-end gap-4 sm:grid-cols-3">
              {podiumOrder.map((player) => {
                const isFirst = player.rank === 1;
                const isSecond = player.rank === 2;
                return (
                  <div
                    key={player.userId}
                    className={`bb-card flex flex-col items-center p-6 text-center ${
                      isFirst
                        ? "border-[#FFD166]/60 bg-gradient-to-b from-[#FFD166]/15 to-[#20243D] sm:order-2 sm:-translate-y-2 shadow-[0_0_28px_rgba(255,209,102,0.2)]"
                        : isSecond
                        ? "border-[#20D9E8]/40 sm:order-1"
                        : "border-[#FF9B42]/40 sm:order-3"
                    }`}
                  >
                    <div className="mb-2 flex items-center gap-1.5">
                      {isFirst && <Crown className="h-5 w-5 text-[#FFD166]" />}
                      <span
                        className={`rounded-full px-3 py-0.5 text-xs font-black ${
                          isFirst
                            ? "bg-[#FFD166] text-[#101326]"
                            : isSecond
                            ? "bg-[#20D9E8] text-[#101326]"
                            : "bg-[#FF9B42] text-[#101326]"
                        }`}
                      >
                        Rank #{player.rank}
                      </span>
                    </div>
                    <AvatarRenderer avatar={player.avatar} size={isFirst ? 76 : 62} />
                    <h2 className="mt-3 text-lg font-black text-[#F5F6FF]">
                      {player.displayName}
                    </h2>
                    <p className="text-xs font-bold text-[#A9AEC5]">
                      Class {player.classLevel} • Level {player.level}
                    </p>
                    <div className="mt-3 flex items-center gap-3 text-xs font-extrabold">
                      <span className="rounded-lg bg-[#8957FF]/20 px-2.5 py-1 text-[#C7B3FF]">
                        {player.xp} XP
                      </span>
                      <span className="rounded-lg bg-[#43D9A3]/20 px-2.5 py-1 text-[#43D9A3]">
                        {player.wins} Wins
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* FULL TABLE */}
          <div className="mt-8 bb-card overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="border-b border-[#A9AEC5]/15 bg-[#171B33] text-xs font-extrabold uppercase text-[#A9AEC5]">
                <tr>
                  <th className="px-5 py-3.5">Rank</th>
                  <th className="px-5 py-3.5">Student</th>
                  <th className="px-5 py-3.5">Class</th>
                  <th className="px-5 py-3.5">XP</th>
                  <th className="px-5 py-3.5">Wins</th>
                  <th className="px-5 py-3.5">Accuracy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#A9AEC5]/10">
                {entries.map((entry) => (
                  <tr key={entry.userId} className="hover:bg-[#171B33]/70">
                    <td className="px-5 py-3.5 font-black text-[#FFD166]">#{entry.rank}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <AvatarRenderer avatar={entry.avatar} size={34} />
                        <div>
                          <p className="font-extrabold text-[#F5F6FF]">{entry.displayName}</p>
                          <p className="text-[11px] font-semibold text-[#A9AEC5]">
                            Level {entry.level}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-bold text-[#A9AEC5]">
                      Class {entry.classLevel}
                    </td>
                    <td className="px-5 py-3.5 font-black text-[#20D9E8]">{entry.xp} XP</td>
                    <td className="px-5 py-3.5 font-bold text-[#43D9A3]">{entry.wins}</td>
                    <td className="px-5 py-3.5 font-bold text-[#F5F6FF]">{entry.accuracy}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
