"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  HelpCircle,
  Shield,
  Sparkles,
  XCircle,
} from "lucide-react";
import { TugOfWarArena } from "@/components/game/TugOfWarArena";
import { VictoryCelebration } from "@/components/game/VictoryCelebration";
import { BrainBattleLoader } from "@/components/brand/BrainBattleLogo";
import { useAuth } from "@/components/providers/AuthProvider";
import { useSound } from "@/components/providers/SoundProvider";
import { SUBJECT_META } from "@/lib/data/constants";
import { readJsonSafe } from "@/lib/utils/fetch-json";
import type { GameConfig, PublicQuestion, QuestionAttempt } from "@/types";

interface ActiveSessionClient {
  id: string;
  config: GameConfig;
  currentIndex: number;
  ropePosition: number;
  player1Score: number;
  player2Score: number;
  status: "active" | "completed";
}

interface MatchSummary {
  sessionId: string;
  winner: "player1" | "player2" | "tie";
  ropePosition: number;
  player1Score: number;
  player2Score: number;
  correctCount: number;
  totalQuestions: number;
  accuracy: number;
  xpEarned: number;
  newlyUnlockedAchievements: string[];
  attempts: QuestionAttempt[];
}

function PlayContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, refreshUser } = useAuth();
  const { playSound } = useSound();

  const sessionIdParam = searchParams.get("sessionId");

  const [session, setSession] = useState<ActiveSessionClient | null>(null);
  const [questions, setQuestions] = useState<PublicQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [ropePosition, setRopePosition] = useState(0);
  const [p1Score, setP1Score] = useState(0);
  const [p2Score, setP2Score] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTurn, setActiveTurn] = useState<"p1" | "p2_shield" | "p2">("p1");
  const [p1Pending, setP1Pending] = useState<{ answer: string | null; timeMs: number } | null>(
    null
  );

  const [timeLeftMs, setTimeLeftMs] = useState(5000);
  const [typedAnswer, setTypedAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [roundFeedback, setRoundFeedback] = useState<QuestionAttempt | null>(null);
  const [pullEvent, setPullEvent] = useState<{
    id: number;
    side: "left" | "right" | "tie" | "timeout";
    label: string;
  } | null>(null);

  const [hintText, setHintText] = useState<string | null>(null);
  const [explainText, setExplainText] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const [summary, setSummary] = useState<MatchSummary | null>(null);
  const [showReview, setShowReview] = useState(false);

  const turnStartedAtRef = useRef<number>(Date.now());
  const timerExpiredRef = useRef<boolean>(false);

  const startQuickDemoMatch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/game/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "pvc",
          classLevel: user?.classLevel ?? 4,
          subject: "mixed",
          difficulty: "mixed",
          aiDifficulty: "medium",
          questionCount: 10,
          secondsPerQuestion: 5,
          player1Name: user?.displayName ?? "Player 1",
          player2Name: "Robo Brain",
        }),
      });
      const { data, serverMessage } = await readJsonSafe<{
        ok?: boolean;
        error?: string;
        session?: ActiveSessionClient;
        questions?: PublicQuestion[];
      }>(res);
      if (!res.ok || !data?.ok || !data.session || !data.questions) {
        setError(serverMessage || data?.error || `Unable to load match (HTTP ${res.status}).`);
        setLoading(false);
        return;
      }
      sessionStorage.setItem(
        `bb_match_${data.session.id}`,
        JSON.stringify({ session: data.session, questions: data.questions })
      );
      setSession(data.session);
      setQuestions(data.questions);
      setCurrentIndex(0);
      setRopePosition(0);
      setP1Score(0);
      setP2Score(0);
      setTimeLeftMs(data.session.config.secondsPerQuestion * 1000);
      turnStartedAtRef.current = Date.now();
      timerExpiredRef.current = false;
      setLoading(false);
    } catch {
      setError("Failed to start match.");
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (sessionIdParam) {
      const cached = sessionStorage.getItem(`bb_match_${sessionIdParam}`);
      if (cached) {
        try {
          const parsed = JSON.parse(cached) as {
            session: ActiveSessionClient;
            questions: PublicQuestion[];
          };
          setSession(parsed.session);
          setQuestions(parsed.questions);
          setCurrentIndex(parsed.session.currentIndex || 0);
          setRopePosition(parsed.session.ropePosition || 0);
          setP1Score(parsed.session.player1Score || 0);
          setP2Score(parsed.session.player2Score || 0);
          setTimeLeftMs(parsed.session.config.secondsPerQuestion * 1000);
          turnStartedAtRef.current = Date.now();
          timerExpiredRef.current = false;
          setLoading(false);
          return;
        } catch {
          // Fallback to new quick match
        }
      }
    }
    startQuickDemoMatch();
  }, [sessionIdParam, startQuickDemoMatch]);

  const currentQuestion = questions[currentIndex];
  const isTurnRunning =
    Boolean(session && currentQuestion && !roundFeedback && !summary && activeTurn !== "p2_shield");

  const finalizeMatch = useCallback(
    async (sid: string, modeOverride?: GameConfig["mode"]) => {
      try {
        const res = await fetch("/api/game/finish", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId: sid }),
        });
        const { data, serverMessage } = await readJsonSafe<{
          ok?: boolean;
          error?: string;
          summary?: MatchSummary;
        }>(res);

        if (!res.ok || !data?.ok || !data.summary) {
          setError(
            serverMessage || data?.error || `Error saving match results (HTTP ${res.status}).`
          );
          return;
        }

        setSummary(data.summary);
        await refreshUser();

        const effectiveMode = modeOverride ?? session?.config.mode ?? "pvc";
        const isCelebratedWin =
          data.summary.winner === "player1" ||
          (data.summary.winner === "player2" && effectiveMode === "local_2p");

        if (isCelebratedWin) {
          playSound("victory");
        } else if (data.summary.winner === "tie") {
          playSound("achievement");
        } else {
          playSound("defeat");
        }
      } catch {
        setError("Error saving match results.");
      }
    },
    [playSound, refreshUser, session?.config.mode]
  );

  const submitRoundToServer = useCallback(
    async (
      p1Ans: string | null,
      p1Time: number,
      p2Ans: string | null,
      p2Time: number
    ) => {
      if (!session || submitting) return;
      setSubmitting(true);
      try {
        const res = await fetch("/api/game/answer", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId: session.id,
            questionIndex: currentIndex,
            player1Answer: p1Ans,
            player1TimeMs: p1Time,
            player2Answer: p2Ans,
            player2TimeMs: p2Time,
          }),
        });
        const { data, serverMessage } = await readJsonSafe<{
          ok?: boolean;
          error?: string;
          attempt?: QuestionAttempt;
          state?: {
            ropePosition: number;
            player1Score: number;
            player2Score: number;
            isMatchComplete: boolean;
          };
        }>(res);
        if (!res.ok || !data?.ok || !data.attempt || !data.state) {
          setError(
            serverMessage || data?.error || `Could not submit answer (HTTP ${res.status}).`
          );
          setSubmitting(false);
          return;
        }

        const attempt: QuestionAttempt = data.attempt;
        setRoundFeedback(attempt);
        setRopePosition(data.state.ropePosition);
        setP1Score(data.state.player1Score);
        setP2Score(data.state.player2Score);

        if (attempt.ropeDelta > 0) {
          playSound("correct");
          playSound("pull");
          setPullEvent({
            id: Date.now(),
            side: "left",
            label: `${session.config.player1Name} Pulls +${attempt.ropeDelta}!`,
          });
        } else if (attempt.ropeDelta < 0) {
          playSound("wrong");
          playSound("pull");
          setPullEvent({
            id: Date.now(),
            side: "right",
            label: `${session.config.player2Name} Pulls ${Math.abs(attempt.ropeDelta)}!`,
          });
        } else if (attempt.player1TimedOut && attempt.player2TimedOut) {
          playSound("wrong");
          setPullEvent({
            id: Date.now(),
            side: "timeout",
            label: "Time's Up! No Pull",
          });
        } else {
          playSound("click");
          setPullEvent({
            id: Date.now(),
            side: "tie",
            label: "Deadlocked! 0 Rope Shift",
          });
        }

        if (data.state.isMatchComplete) {
          const matchMode = session.config.mode;
          setTimeout(() => {
            finalizeMatch(session.id, matchMode);
          }, 1100);
        }
      } catch {
        setError("Network error submitting answer.");
      } finally {
        setSubmitting(false);
      }
    },
    [currentIndex, finalizeMatch, playSound, session, submitting]
  );

  const handleTurnSubmit = useCallback(
    (answerValue: string | null) => {
      if (!session || !currentQuestion || submitting || roundFeedback || summary) return;
      const elapsed = Math.min(
        session.config.secondsPerQuestion * 1000,
        Math.max(50, Date.now() - turnStartedAtRef.current)
      );

      if (session.config.mode === "pvc") {
        submitRoundToServer(answerValue, elapsed, null, 0);
      } else {
        if (activeTurn === "p1") {
          playSound("click");
          setP1Pending({ answer: answerValue, timeMs: elapsed });
          setTypedAnswer("");
          setActiveTurn("p2_shield");
        } else if (activeTurn === "p2" && p1Pending) {
          submitRoundToServer(p1Pending.answer, p1Pending.timeMs, answerValue, elapsed);
        }
      }
    },
    [activeTurn, currentQuestion, p1Pending, playSound, roundFeedback, session, submitRoundToServer, submitting, summary]
  );

  useEffect(() => {
    if (!isTurnRunning || !session) return;
    const totalMs = session.config.secondsPerQuestion * 1000;
    const interval = setInterval(() => {
      const elapsed = Date.now() - turnStartedAtRef.current;
      const remaining = Math.max(0, totalMs - elapsed);
      setTimeLeftMs(remaining);

      if (remaining > 0 && remaining <= 2000 && remaining % 1000 < 120) {
        playSound("tick");
      }

      if (remaining <= 0 && !timerExpiredRef.current) {
        timerExpiredRef.current = true;
        clearInterval(interval);
        handleTurnSubmit(null);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [handleTurnSubmit, isTurnRunning, playSound, session]);

  useEffect(() => {
    if (!isTurnRunning || !currentQuestion?.options) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === "INPUT") return;
      const num = Number(e.key);
      if (num >= 1 && num <= currentQuestion.options!.length) {
        handleTurnSubmit(currentQuestion.options![num - 1]);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [currentQuestion, handleTurnSubmit, isTurnRunning]);

  const handleNextQuestion = () => {
    if (!session) return;
    playSound("click");
    setRoundFeedback(null);
    setHintText(null);
    setExplainText(null);
    setTypedAnswer("");
    setP1Pending(null);
    setActiveTurn("p1");
    setCurrentIndex((prev) => prev + 1);
    setTimeLeftMs(session.config.secondsPerQuestion * 1000);
    turnStartedAtRef.current = Date.now();
    timerExpiredRef.current = false;
  };

  const handleRevealP2 = () => {
    if (!session) return;
    playSound("click");
    setTypedAnswer("");
    setActiveTurn("p2");
    setTimeLeftMs(session.config.secondsPerQuestion * 1000);
    turnStartedAtRef.current = Date.now();
    timerExpiredRef.current = false;
  };

  const handleRematch = async () => {
    if (!session) {
      router.push("/setup");
      return;
    }
    playSound("click");
    setSummary(null);
    setRoundFeedback(null);
    setShowReview(false);
    setPullEvent(null);
    setP1Pending(null);
    setActiveTurn("p1");
    setLoading(true);
    try {
      const res = await fetch("/api/game/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(session.config),
      });
      const { data, serverMessage } = await readJsonSafe<{
        ok?: boolean;
        error?: string;
        session?: ActiveSessionClient;
        questions?: PublicQuestion[];
      }>(res);
      if (!res.ok || !data?.ok || !data.session || !data.questions) {
        setError(serverMessage || data?.error || `Could not start rematch (HTTP ${res.status}).`);
        return;
      }
      sessionStorage.setItem(
        `bb_match_${data.session.id}`,
        JSON.stringify({ session: data.session, questions: data.questions })
      );
      setSession(data.session);
      setQuestions(data.questions);
      setCurrentIndex(0);
      setRopePosition(0);
      setP1Score(0);
      setP2Score(0);
      setTimeLeftMs(data.session.config.secondsPerQuestion * 1000);
      turnStartedAtRef.current = Date.now();
      timerExpiredRef.current = false;
    } finally {
      setLoading(false);
    }
  };

  const askAssistant = async (mode: "hint" | "explain") => {
    if (!currentQuestion || loadingAi) return;
    setLoadingAi(true);
    try {
      const res = await fetch("/api/ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId: currentQuestion.id,
          mode,
          studentAnswer: roundFeedback?.player1Answer ?? null,
        }),
      });
      const { data } = await readJsonSafe<{
        ok?: boolean;
        reply?: string;
        error?: string;
      }>(res);
      if (res.ok && data?.ok && data.reply) {
        if (mode === "hint") setHintText(data.reply);
        else setExplainText(data.reply);
      }
    } finally {
      setLoadingAi(false);
    }
  };

  if (loading) {
    return <BrainBattleLoader label="Powering up the Neon Tug-of-War Arena..." />;
  }

  if (error || !session) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="text-lg font-extrabold text-[#FF9B42]">{error || "Match unavailable."}</p>
        <Link
          href="/setup"
          className="mt-5 inline-block rounded-2xl bg-gradient-to-r from-[#8957FF] to-[#20D9E8] px-6 py-3 text-sm font-black text-[#101326]"
        >
          Back to Arena Setup
        </Link>
      </div>
    );
  }

  const totalTimeMs = session.config.secondsPerQuestion * 1000;
  const timePercent = Math.max(0, Math.min(100, (timeLeftMs / totalTimeMs) * 100));

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-xl border border-[#8957FF]/40 bg-[#8957FF]/20 px-3 py-1 text-xs font-black text-[#C7B3FF]">
            Class {session.config.classLevel}
          </span>
          <span className="rounded-xl border border-[#20D9E8]/35 bg-[#20243D] px-3 py-1 text-xs font-extrabold text-[#20D9E8]">
            {session.config.subject === "mixed"
              ? "All Worlds"
              : SUBJECT_META[session.config.subject].name}
          </span>
        </div>
        <span className="rounded-xl border border-[#FFD166]/35 bg-[#FFD166]/15 px-3 py-1 text-xs font-black text-[#FFD166]">
          Question {Math.min(currentIndex + 1, questions.length)} of {questions.length}
        </span>
      </div>

      {/* SIGNATURE NEON TUG OF WAR ARENA */}
      <TugOfWarArena
        player1Name={session.config.player1Name}
        player2Name={session.config.player2Name}
        player1Avatar={user?.avatar}
        player1Score={p1Score}
        player2Score={p2Score}
        ropePosition={ropePosition}
        pullEvent={pullEvent}
        matchFinished={Boolean(summary)}
        winner={summary?.winner}
      />

      {summary ? (
        <div className="mt-6 bb-card-neon p-6 sm:p-8">
          <VictoryCelebration
            mode={session.config.mode}
            player1Name={session.config.player1Name}
            player2Name={session.config.player2Name}
            winner={summary.winner}
            ropePosition={summary.ropePosition}
            player1Score={summary.player1Score}
            player2Score={summary.player2Score}
            correctCount={summary.correctCount}
            totalQuestions={summary.totalQuestions}
            accuracy={summary.accuracy}
            xpEarned={summary.xpEarned}
            newlyUnlockedAchievements={summary.newlyUnlockedAchievements}
            isLoggedIn={Boolean(user)}
            showReview={showReview}
            onToggleReview={() => setShowReview((v) => !v)}
            onRematch={handleRematch}
          />

          {showReview && (
            <div className="mt-8 space-y-3 border-t border-[#A9AEC5]/15 pt-6">
              <h2 className="text-lg font-black text-[#F5F6FF]">Answer Breakdown</h2>
              {summary.attempts.map((a, idx) => (
                <div
                  key={a.questionId}
                  className="rounded-2xl border border-[#A9AEC5]/15 bg-[#171B33] p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-extrabold text-[#F5F6FF]">
                      Q{idx + 1}. {a.prompt}
                    </p>
                    {a.player1Correct ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-[#43D9A3]" />
                    ) : (
                      <XCircle className="h-5 w-5 shrink-0 text-[#FF9B42]" />
                    )}
                  </div>
                  <p className="mt-1.5 text-xs font-semibold text-[#A9AEC5]">
                    Your Answer:{" "}
                    <span className={a.player1Correct ? "text-[#43D9A3]" : "text-[#FF9B42]"}>
                      {a.player1Answer ?? "Timed Out"}
                    </span>{" "}
                    • Correct Answer:{" "}
                    <span className="font-bold text-[#20D9E8]">{a.correctAnswer}</span>
                  </p>
                  <p className="mt-1 text-xs text-[#A9AEC5]">{a.explanation}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : currentQuestion ? (
        <div className="mt-6 bb-card p-5 sm:p-7">
          {session.config.mode === "local_2p" && activeTurn === "p2_shield" ? (
            <div className="py-10 text-center">
              <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#20D9E8]/20 text-[#20D9E8]">
                <Shield className="h-7 w-7" />
              </div>
              <h2 className="mt-3 text-2xl font-black text-[#F5F6FF]">
                {session.config.player1Name}’s Answer Locked!
              </h2>
              <p className="mt-2 text-sm font-medium text-[#A9AEC5]">
                Pass the device to{" "}
                <strong className="text-[#20D9E8]">{session.config.player2Name}</strong> so they
                can answer fairly without peeking.
              </p>
              <button
                type="button"
                onClick={handleRevealP2}
                className="mt-6 min-h-[50px] rounded-2xl bg-[#20D9E8] px-8 py-3 text-base font-black text-[#101326] shadow-[0_0_20px_rgba(32,217,232,0.4)] hover:brightness-110"
              >
                I’m {session.config.player2Name} — Show Question!
              </button>
            </div>
          ) : (
            <>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {session.config.mode === "local_2p" && (
                    <span
                      className={`rounded-lg px-2.5 py-1 text-xs font-black ${
                        activeTurn === "p1"
                          ? "bg-[#8957FF] text-white"
                          : "bg-[#20D9E8] text-[#101326]"
                      }`}
                    >
                      {activeTurn === "p1"
                        ? `${session.config.player1Name}'s Turn`
                        : `${session.config.player2Name}'s Turn`}
                    </span>
                  )}
                  <span className="rounded-lg bg-[#171B33] px-2.5 py-1 text-xs font-bold text-[#A9AEC5]">
                    {currentQuestion.topic}
                  </span>
                  <span className="rounded-lg bg-[#FFD166]/15 px-2.5 py-1 text-xs font-bold capitalize text-[#FFD166]">
                    {currentQuestion.difficulty}
                  </span>
                </div>

                {!roundFeedback && (
                  <div className="flex items-center gap-2 text-sm font-black text-[#F5F6FF]">
                    <Clock
                      className={`h-4 w-4 ${
                        timeLeftMs <= 2000 ? "text-[#FF9B42] animate-pulse" : "text-[#20D9E8]"
                      }`}
                    />
                    <span>{(timeLeftMs / 1000).toFixed(1)}s</span>
                  </div>
                )}
              </div>

              {!roundFeedback && (
                <div className="mb-5 h-2.5 w-full overflow-hidden rounded-full bg-[#101326]">
                  <div
                    className={`h-full transition-all duration-100 ${
                      timePercent > 40
                        ? "bg-gradient-to-r from-[#8957FF] to-[#20D9E8]"
                        : timePercent > 20
                        ? "bg-[#FFD166]"
                        : "bg-[#FF9B42]"
                    }`}
                    style={{ width: `${timePercent}%` }}
                  />
                </div>
              )}

              <h2 className="text-xl font-black leading-snug text-[#F5F6FF] sm:text-2xl">
                {currentQuestion.prompt}
              </h2>

              {!roundFeedback ? (
                <div className="mt-6">
                  {currentQuestion.options && currentQuestion.options.length > 0 ? (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {currentQuestion.options.map((opt, idx) => (
                        <button
                          key={opt}
                          type="button"
                          disabled={submitting}
                          onClick={() => handleTurnSubmit(opt)}
                          className="flex min-h-[56px] items-center gap-3 rounded-2xl border-2 border-[#A9AEC5]/20 bg-[#171B33] px-4 py-3 text-left text-base font-extrabold text-[#F5F6FF] transition hover:border-[#20D9E8] hover:bg-[#8957FF]/15 active:scale-[0.99] disabled:opacity-50"
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#20243D] text-xs font-black text-[#20D9E8]">
                            {idx + 1}
                          </span>
                          <span>{opt}</span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleTurnSubmit(typedAnswer);
                      }}
                      className="flex flex-col gap-3 sm:flex-row"
                    >
                      <input
                        type="text"
                        value={typedAnswer}
                        onChange={(e) => setTypedAnswer(e.target.value)}
                        placeholder="Type your answer here..."
                        autoFocus
                        className="bb-input min-h-[52px] flex-1 rounded-2xl px-4 text-base font-bold"
                      />
                      <button
                        type="submit"
                        disabled={submitting || !typedAnswer.trim()}
                        className="min-h-[52px] rounded-2xl bg-gradient-to-r from-[#8957FF] to-[#20D9E8] px-6 font-black text-[#101326] disabled:opacity-50"
                      >
                        Submit
                      </button>
                    </form>
                  )}

                  <div className="mt-4 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => askAssistant("hint")}
                      disabled={loadingAi}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#20D9E8] hover:underline"
                    >
                      <HelpCircle className="h-4 w-4" />
                      <span>{loadingAi ? "Thinking..." : "Need a hint?"}</span>
                    </button>
                    <span className="text-[11px] font-semibold text-[#A9AEC5]">
                      Tip: Press keys 1–4 to answer fast
                    </span>
                  </div>

                  {hintText && (
                    <div className="mt-3 rounded-2xl border border-[#20D9E8]/35 bg-[#20D9E8]/10 p-3 text-xs font-semibold text-[#F5F6FF]">
                      <strong className="text-[#20D9E8]">Hint:</strong> {hintText}
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-5 rounded-2xl border border-[#A9AEC5]/20 bg-[#171B33] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 text-sm font-black ${
                        roundFeedback.player1Correct ? "text-[#43D9A3]" : "text-[#FF9B42]"
                      }`}
                    >
                      {roundFeedback.player1Correct ? (
                        <CheckCircle2 className="h-5 w-5" />
                      ) : (
                        <XCircle className="h-5 w-5" />
                      )}
                      {session.config.player1Name}:{" "}
                      {roundFeedback.player1Correct
                        ? "Correct!"
                        : roundFeedback.player1TimedOut
                        ? "Timed Out"
                        : `Answered "${roundFeedback.player1Answer}"`}
                    </span>

                    <span className="text-xs font-bold text-[#A9AEC5]">
                      {session.config.player2Name}:{" "}
                      {roundFeedback.player2Correct
                        ? `Correct (${(roundFeedback.player2TimeMs / 1000).toFixed(1)}s)`
                        : roundFeedback.player2TimedOut
                        ? "Timed Out"
                        : "Incorrect"}
                    </span>
                  </div>

                  <p className="mt-3 text-sm font-bold text-[#F5F6FF]">
                    Correct Answer:{" "}
                    <span className="text-[#20D9E8]">{roundFeedback.correctAnswer}</span>
                  </p>
                  <p className="mt-1 text-sm text-[#A9AEC5]">{roundFeedback.explanation}</p>

                  {explainText && (
                    <div className="mt-3 rounded-xl border border-[#8957FF]/35 bg-[#8957FF]/15 p-3 text-xs font-semibold text-[#F5F6FF]">
                      <strong className="text-[#C7B3FF]">Tutor Note:</strong> {explainText}
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => askAssistant("explain")}
                      disabled={loadingAi}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#8957FF]/40 bg-[#20243D] px-3.5 py-2 text-xs font-bold text-[#C7B3FF] hover:bg-[#8957FF]/20"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>{loadingAi ? "Explaining..." : "Explain Simply"}</span>
                    </button>

                    {currentIndex + 1 < questions.length && (
                      <button
                        type="button"
                        onClick={handleNextQuestion}
                        className="min-h-[46px] rounded-xl bg-gradient-to-r from-[#8957FF] to-[#20D9E8] px-6 py-2.5 text-sm font-black text-[#101326] hover:brightness-110"
                      >
                        Next Question →
                      </button>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}

export default function PlayPage() {
  return (
    <Suspense fallback={<BrainBattleLoader label="Loading Battle Arena..." />}>
      <PlayContent />
    </Suspense>
  );
}
