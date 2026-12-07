"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Calendar, CheckCircle2, Flame, Sparkles, Trophy, XCircle } from "lucide-react";
import { AvatarRenderer } from "@/components/avatar/AvatarRenderer";
import { BrainBattleLoader } from "@/components/brand/BrainBattleLogo";
import { useAuth } from "@/components/providers/AuthProvider";
import { useSound } from "@/components/providers/SoundProvider";
import { CLASS_META } from "@/lib/data/constants";
import type { AvatarConfig, ClassLevel, DailyChallengeAttempt, PublicQuestion } from "@/types";

interface DailyPayload {
  dateKey: string;
  challenge: {
    dateKey: string;
    classLevel: ClassLevel;
    title: string;
    theme: string;
    bonusXp: number;
    questionCount: number;
  };
  questions: PublicQuestion[];
  completedToday: boolean;
  existingAttempt: DailyChallengeAttempt | null;
  dailyLeaderboard: Array<{
    rank: number;
    displayName: string;
    avatar: AvatarConfig;
    classLevel: ClassLevel;
    score: number;
    correctCount: number;
    totalQuestions: number;
  }>;
}

export default function DailyChallengePage() {
  const { user, refreshUser } = useAuth();
  const { playSound } = useSound();

  const [classLevel, setClassLevel] = useState<ClassLevel>(4);
  const [data, setData] = useState<DailyPayload | null>(null);
  const [loading, setLoading] = useState(true);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [reviewResult, setReviewResult] = useState<{
    attempt: DailyChallengeAttempt;
    dailyStreak: number;
    review: Array<{
      questionId: string;
      prompt: string;
      submitted: string | null;
      correctAnswer: string;
      isCorrect: boolean;
      explanation: string;
    }>;
  } | null>(null);

  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    if (user) setClassLevel(user.classLevel);
  }, [user]);

  const loadChallenge = useCallback(async (cls: ClassLevel) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/daily-challenge?classLevel=${cls}`, { cache: "no-store" });
      const json = await res.json();
      if (json.ok) {
        setData(json);
        setCurrentIdx(0);
        setAnswers({});
        startTimeRef.current = Date.now();
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadChallenge(classLevel);
  }, [classLevel, loadChallenge]);

  const handleSelectOption = (questionId: string, value: string) => {
    playSound("click");
    const updated = { ...answers, [questionId]: value };
    setAnswers(updated);

    if (data && currentIdx + 1 < data.questions.length) {
      setCurrentIdx((p) => p + 1);
    }
  };

  const handleSubmitChallenge = async () => {
    if (!data) return;
    setSubmitting(true);
    setSubmitError(null);
    const timeTakenMs = Math.max(500, Date.now() - startTimeRef.current);

    try {
      const res = await fetch("/api/daily-challenge/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classLevel,
          answers: data.questions.map((q) => ({
            questionId: q.id,
            answer: answers[q.id] ?? null,
          })),
          timeTakenMs,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setSubmitError(json.error || "Could not submit Daily Challenge.");
        setSubmitting(false);
        return;
      }

      playSound("victory");
      setReviewResult({
        attempt: json.attempt,
        dailyStreak: json.dailyStreak,
        review: json.review,
      });
      await refreshUser();
      await loadChallenge(classLevel);
    } catch {
      setSubmitError("Network error while submitting Daily Challenge.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !data) return <BrainBattleLoader label="Loading Today's Daily Quest..." />;

  const activeQ = data?.questions[currentIdx];
  const allAnswered =
    data && data.questions.length > 0 && data.questions.every((q) => Boolean(answers[q.id]));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD166]/40 bg-[#FFD166]/15 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#FFD166]">
            <Calendar className="h-3.5 w-3.5" />
            Server Date: {data?.dateKey}
          </span>
          <h1 className="mt-2 text-3xl font-black text-[#F5F6FF] sm:text-4xl">
            Daily Brain Challenge
          </h1>
          <p className="mt-1 text-sm font-medium text-[#A9AEC5]">
            Theme: <strong className="text-[#20D9E8]">{data?.challenge.theme}</strong> • Complete
            once per day for up to +{data?.challenge.bonusXp} Gold XP!
          </p>
        </div>

        <div className="flex items-center gap-3">
          {user && (
            <div className="inline-flex items-center gap-1.5 rounded-2xl border border-[#FF9B42]/40 bg-[#FF9B42]/15 px-4 py-2 text-sm font-black text-[#FF9B42]">
              <Flame className="h-4 w-4" />
              <span>Streak: {user.stats.dailyChallengeStreak} Days</span>
            </div>
          )}
          <select
            aria-label="Class level"
            value={classLevel}
            onChange={(e) => setClassLevel(Number(e.target.value) as ClassLevel)}
            className="bb-input min-h-[42px] rounded-xl px-3 text-xs font-bold"
          >
            {CLASS_META.map((c) => (
              <option key={c.level} value={c.level}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="bb-card p-6 sm:p-8 lg:col-span-7">
          {reviewResult ? (
            <div>
              <div className="text-center">
                <Sparkles className="mx-auto h-10 w-10 text-[#FFD166]" />
                <h2 className="mt-2 text-2xl font-black text-[#F5F6FF]">
                  Daily Quest Complete!
                </h2>
                <p className="mt-1 text-sm font-bold text-[#20D9E8]">
                  Score: {reviewResult.attempt.score} • {reviewResult.attempt.correctCount}/
                  {reviewResult.attempt.totalQuestions} Correct • +
                  {reviewResult.attempt.xpEarned} XP • {reviewResult.dailyStreak}-Day Streak!
                </p>
              </div>
              <div className="mt-6 space-y-3">
                {reviewResult.review.map((r, i) => (
                  <div key={r.questionId} className="rounded-2xl bg-[#171B33] p-4 text-xs">
                    <div className="flex justify-between gap-2 font-extrabold text-[#F5F6FF]">
                      <span>
                        Q{i + 1}. {r.prompt}
                      </span>
                      {r.isCorrect ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#43D9A3]" />
                      ) : (
                        <XCircle className="h-4 w-4 shrink-0 text-[#FF9B42]" />
                      )}
                    </div>
                    <p className="mt-1 text-[#A9AEC5]">
                      Answer: <strong className="text-[#20D9E8]">{r.correctAnswer}</strong> — {r.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : data?.completedToday && data.existingAttempt ? (
            <div className="py-8 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-[#43D9A3]" />
              <h2 className="mt-3 text-2xl font-black text-[#F5F6FF]">
                You’ve Completed Today’s Quest!
              </h2>
              <p className="mt-2 text-sm text-[#A9AEC5]">
                Score: <strong className="text-[#FFD166]">{data.existingAttempt.score}</strong> (
                {data.existingAttempt.correctCount}/{data.existingAttempt.totalQuestions} correct) •
                Earned +{data.existingAttempt.xpEarned} XP.
              </p>
              <p className="mt-4 text-xs font-semibold text-[#A9AEC5]">
                Rest your eyes and come back tomorrow for a brand-new set!
              </p>
            </div>
          ) : activeQ ? (
            <div>
              {!user && (
                <div className="mb-4 rounded-xl border border-[#FFD166]/35 bg-[#FFD166]/10 p-3 text-xs font-bold text-[#FFD166]">
                  <Link href="/login" className="underline">
                    Log in
                  </Link>{" "}
                  before submitting to claim your Daily XP and streak!
                </div>
              )}

              <div className="mb-4 flex items-center justify-between text-xs font-black text-[#A9AEC5]">
                <span>
                  Question {currentIdx + 1} of {data?.questions.length}
                </span>
                <span className="text-[#20D9E8]">{activeQ.topic}</span>
              </div>

              <div className="mb-5 flex gap-1.5">
                {data?.questions.map((q, idx) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-2 flex-1 rounded-full ${
                      idx === currentIdx
                        ? "bg-[#8957FF]"
                        : answers[q.id]
                        ? "bg-[#43D9A3]"
                        : "bg-[#171B33]"
                    }`}
                    aria-label={`Jump to question ${idx + 1}`}
                  />
                ))}
              </div>

              <h2 className="text-xl font-black text-[#F5F6FF]">{activeQ.prompt}</h2>

              <div className="mt-5">
                {activeQ.options && activeQ.options.length > 0 ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {activeQ.options.map((opt) => {
                      const picked = answers[activeQ.id] === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => handleSelectOption(activeQ.id, opt)}
                          className={`min-h-[50px] rounded-2xl border-2 px-4 py-3 text-left text-sm font-extrabold transition ${
                            picked
                              ? "border-[#8957FF] bg-[#8957FF]/25 text-[#F5F6FF]"
                              : "border-[#A9AEC5]/20 bg-[#171B33] text-[#F5F6FF] hover:border-[#20D9E8]"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <input
                    type="text"
                    value={answers[activeQ.id] ?? ""}
                    onChange={(e) =>
                      setAnswers((prev) => ({ ...prev, [activeQ.id]: e.target.value }))
                    }
                    placeholder="Type your answer..."
                    className="bb-input min-h-[48px] w-full rounded-2xl px-4 text-sm font-bold"
                  />
                )}
              </div>

              {submitError && (
                <div className="mt-4 rounded-xl bg-[#FF9B42]/15 p-3 text-xs font-bold text-[#FF9B42]">
                  {submitError}
                </div>
              )}

              <div className="mt-6 flex items-center justify-between">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((p) => Math.max(0, p - 1))}
                  className="rounded-xl border border-[#A9AEC5]/20 px-4 py-2 text-xs font-bold text-[#A9AEC5] disabled:opacity-40"
                >
                  ← Previous
                </button>

                {currentIdx + 1 < (data?.questions.length ?? 0) ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIdx((p) => p + 1)}
                    className="rounded-xl bg-[#8957FF] px-5 py-2.5 text-xs font-black text-white"
                  >
                    Next →
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={submitting || !allAnswered}
                    onClick={handleSubmitChallenge}
                    className="rounded-2xl bg-gradient-to-r from-[#8957FF] to-[#20D9E8] px-6 py-3 text-sm font-black text-[#101326] disabled:opacity-50"
                  >
                    {submitting ? "Submitting..." : "Finish & Claim Daily XP"}
                  </button>
                )}
              </div>
            </div>
          ) : null}
        </div>

        {/* Daily Leaderboard */}
        <div className="bb-card p-6 lg:col-span-5">
          <h2 className="flex items-center gap-2 text-lg font-black text-[#F5F6FF]">
            <Trophy className="h-5 w-5 text-[#FFD166]" />
            <span>Today’s Daily Leaderboard</span>
          </h2>
          <p className="mt-0.5 text-xs text-[#A9AEC5]">Top challengers for {data?.dateKey}</p>

          <div className="mt-4 space-y-2.5">
            {data?.dailyLeaderboard && data.dailyLeaderboard.length > 0 ? (
              data.dailyLeaderboard.map((item) => (
                <div
                  key={`${item.rank}-${item.displayName}`}
                  className="flex items-center justify-between rounded-2xl bg-[#171B33] px-3.5 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-black text-[#FFD166]">#{item.rank}</span>
                    <AvatarRenderer avatar={item.avatar} size={30} />
                    <div>
                      <p className="font-extrabold text-[#F5F6FF]">{item.displayName}</p>
                      <p className="text-[11px] text-[#A9AEC5]">
                        Class {item.classLevel} • {item.correctCount}/{item.totalQuestions}
                      </p>
                    </div>
                  </div>
                  <span className="font-black text-[#20D9E8]">{item.score} pts</span>
                </div>
              ))
            ) : (
              <p className="rounded-2xl border border-dashed border-[#A9AEC5]/20 p-6 text-center text-xs text-[#A9AEC5]">
                Be the first student to complete today’s quest!
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
