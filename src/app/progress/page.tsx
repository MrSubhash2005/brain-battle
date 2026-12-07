"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Compass, Lock, Sparkles, Star } from "lucide-react";
import { BrainBattleLoader } from "@/components/brand/BrainBattleLogo";
import { WorldIllustration } from "@/components/adventure/WorldIllustration";
import { SUBJECT_META } from "@/lib/data/constants";
import type { LearningProgress, SubjectId } from "@/types";
import type { LearningRecommendation } from "@/lib/services/progression";

interface ProgressPayload {
  progress: LearningProgress;
  subjectAnalytics: Array<{
    subject: SubjectId;
    name: string;
    attempted: number;
    correct: number;
    incorrect: number;
    accuracy: number;
    avgTimeMs: number;
  }>;
  topicAnalytics: Array<{
    subject: SubjectId;
    topic: string;
    attempted: number;
    correct: number;
    incorrect: number;
    accuracy: number;
    avgTimeMs: number;
  }>;
  recommendations: LearningRecommendation[];
  adventureWorlds: Array<{
    id: SubjectId;
    name: string;
    subtitle: string;
    gradient: string;
    accentColor: string;
    subjectCorrect: number;
    levels: Array<{
      levelNumber: number;
      title: string;
      topicHint: string;
      requiredCorrect: number;
      status: "completed" | "current" | "locked";
      stars: number;
    }>;
  }>;
}

export default function ProgressPage() {
  const [data, setData] = useState<ProgressPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [unauth, setUnauth] = useState(false);

  useEffect(() => {
    fetch("/api/progress", { cache: "no-store" })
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

  if (loading) return <BrainBattleLoader label="Loading Adventure Quest Worlds..." />;

  if (unauth || !data) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="bb-card-neon p-8">
          <h1 className="text-2xl font-black text-[#F5F6FF]">
            Adventure Quest & Analytics
          </h1>
          <p className="mt-2 text-sm text-[#A9AEC5]">
            Log in to unlock Maths Island, Science World, GK Galaxy, and Reasoning Kingdom,
            and inspect your detailed topic mastery!
          </p>
          <div className="mt-5 flex justify-center gap-3">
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
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-10">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#43D9A3]/35 bg-[#43D9A3]/15 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#43D9A3]">
          <Compass className="h-3.5 w-3.5" />
          Adventure Quest Worlds
        </span>
        <h1 className="mt-2 text-3xl font-black text-[#F5F6FF] sm:text-4xl">
          Your Learning Quest Map
        </h1>
        <p className="mt-1 text-sm font-medium text-[#A9AEC5]">
          Conquer four vibrant worlds by answering accurately in arena battles and practice rounds.
        </p>
      </div>

      {/* 4-WORLD ADVENTURE QUEST MAP */}
      <section className="grid gap-6 lg:grid-cols-2">
        {data.adventureWorlds.map((world) => {
          const completedCount = world.levels.filter((l) => l.status === "completed").length;
          return (
            <div
              key={world.id}
              className="bb-card overflow-hidden"
              style={{ borderColor: `${world.accentColor}45` }}
            >
              <div className={`bg-gradient-to-r ${world.gradient} p-5 text-white`}>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="rounded-2xl bg-[#101326]/45 p-1.5 backdrop-blur">
                      <WorldIllustration worldId={world.id} size={54} />
                    </div>
                    <div>
                      <h2 className="text-xl font-black">{world.name}</h2>
                      <p className="text-xs font-semibold text-white/90">{world.subtitle}</p>
                    </div>
                  </div>
                  <Link
                    href={`/setup?subject=${world.id}`}
                    className="shrink-0 rounded-xl bg-[#101326]/80 px-3.5 py-2 text-xs font-black text-[#F5F6FF] backdrop-blur hover:bg-[#101326]"
                  >
                    Battle / Practice →
                  </Link>
                </div>
                <div className="mt-3 flex items-center justify-between text-xs font-bold text-white/95">
                  <span>Correct Answers: {world.subjectCorrect}</span>
                  <span>
                    Quest Progress: {completedCount}/{world.levels.length} Levels
                  </span>
                </div>
              </div>

              <div className="space-y-3 p-5">
                {world.levels.map((lvl) => (
                  <div
                    key={lvl.levelNumber}
                    className={`flex items-center justify-between rounded-2xl border p-3.5 ${
                      lvl.status === "completed"
                        ? "border-[#43D9A3]/35 bg-[#43D9A3]/10"
                        : lvl.status === "current"
                        ? "border-[#20D9E8]/50 bg-[#171B33]"
                        : "border-[#A9AEC5]/10 bg-[#171B33]/60 opacity-65"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {lvl.status === "completed" ? (
                        <CheckCircle2 className="h-5 w-5 text-[#43D9A3]" />
                      ) : lvl.status === "current" ? (
                        <Sparkles className="h-5 w-5 text-[#20D9E8]" />
                      ) : (
                        <Lock className="h-5 w-5 text-[#A9AEC5]" />
                      )}
                      <div>
                        <p className="text-sm font-black text-[#F5F6FF]">
                          Level {lvl.levelNumber}: {lvl.title}
                        </p>
                        <p className="text-xs text-[#A9AEC5]">
                          {lvl.topicHint} • Unlock at {lvl.requiredCorrect} correct answers
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`h-4 w-4 ${
                            s <= lvl.stars
                              ? "fill-[#FFD166] text-[#FFD166]"
                              : "text-[#A9AEC5]/30"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </section>

      {/* SUBJECT ANALYTICS & DIFFICULTY BREAKDOWN */}
      <section className="grid gap-6 lg:grid-cols-3">
        <div className="bb-card p-6 lg:col-span-2">
          <h2 className="text-lg font-black text-[#F5F6FF]">Subject-Wise Analytics</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[460px] text-left text-xs">
              <thead className="border-b border-[#A9AEC5]/15 text-[#A9AEC5] uppercase">
                <tr>
                  <th className="py-2">Subject</th>
                  <th className="py-2">Attempted</th>
                  <th className="py-2">Correct</th>
                  <th className="py-2">Incorrect</th>
                  <th className="py-2">Accuracy</th>
                  <th className="py-2">Avg Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#A9AEC5]/10 font-bold text-[#F5F6FF]">
                {data.subjectAnalytics.map((s) => (
                  <tr key={s.subject}>
                    <td className="py-3">{s.name}</td>
                    <td className="py-3">{s.attempted}</td>
                    <td className="py-3 text-[#43D9A3]">{s.correct}</td>
                    <td className="py-3 text-[#FF9B42]">{s.incorrect}</td>
                    <td className="py-3 text-[#20D9E8]">{s.accuracy}%</td>
                    <td className="py-3 text-[#A9AEC5]">{(s.avgTimeMs / 1000).toFixed(1)}s</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bb-card p-6">
          <h2 className="text-lg font-black text-[#F5F6FF]">Difficulty Breakdown</h2>
          <div className="mt-4 space-y-3">
            {(["easy", "medium", "hard"] as const).map((diff) => {
              const d = data.progress.byDifficulty[diff];
              const pct = d.attempted > 0 ? Math.round((d.correct / d.attempted) * 100) : 0;
              return (
                <div key={diff} className="rounded-2xl bg-[#171B33] p-3.5">
                  <div className="flex justify-between text-xs font-extrabold capitalize text-[#F5F6FF]">
                    <span>{diff}</span>
                    <span className="text-[#20D9E8]">
                      {pct}% ({d.correct}/{d.attempted})
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-[#101326]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#8957FF] to-[#20D9E8]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* RECOMMENDATIONS & TOPICS */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="bb-card p-6">
          <h2 className="text-lg font-black text-[#F5F6FF]">Smart Study Recommendations</h2>
          <div className="mt-4 space-y-3">
            {data.recommendations.map((r) => (
              <div key={r.title} className="rounded-2xl border border-[#8957FF]/30 bg-[#171B33] p-4">
                <p className="text-sm font-black text-[#F5F6FF]">{r.title}</p>
                <p className="mt-1 text-xs text-[#A9AEC5]">{r.message}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bb-card p-6">
          <h2 className="text-lg font-black text-[#F5F6FF]">Topic Mastery</h2>
          {data.topicAnalytics.length > 0 ? (
            <div className="mt-4 space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {data.topicAnalytics.map((t) => (
                <div
                  key={`${t.subject}-${t.topic}`}
                  className="flex items-center justify-between rounded-xl bg-[#171B33] px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-extrabold text-[#F5F6FF]">{t.topic}</p>
                    <p className="text-[#A9AEC5]">{SUBJECT_META[t.subject].shortName}</p>
                  </div>
                  <span className="font-black text-[#43D9A3]">
                    {t.accuracy}% ({t.correct}/{t.attempted})
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-xs text-[#A9AEC5]">
              Complete matches to build your topic mastery chart!
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
