"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Calculator,
  Clock,
  Cpu,
  FlaskConical,
  Globe,
  HelpCircle,
  Lock,
  Puzzle,
  Sparkles,
  Swords,
  Users,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useSound } from "@/components/providers/SoundProvider";
import { CLASS_META, SUBJECT_META } from "@/lib/data/constants";
import { readJsonSafe } from "@/lib/utils/fetch-json";
import type { ClassLevel, Difficulty, GameMode, SubjectId } from "@/types";

function SetupContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { playSound } = useSound();

  const initialMode = searchParams.get("mode") === "local_2p" ? "local_2p" : "pvc";
  const initialSubjectParam = searchParams.get("subject");
  const validSubject: SubjectId | "mixed" =
    initialSubjectParam &&
    ["mathematics", "science", "general_knowledge", "reasoning"].includes(initialSubjectParam)
      ? (initialSubjectParam as SubjectId)
      : "mixed";

  const [mode, setMode] = useState<GameMode>(initialMode);
  const [classLevel, setClassLevel] = useState<ClassLevel>(4);
  const [subject, setSubject] = useState<SubjectId | "mixed">(validSubject);
  const [difficulty, setDifficulty] = useState<Difficulty | "mixed">("mixed");
  const [aiDifficulty, setAiDifficulty] = useState<Difficulty>("medium");
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [secondsPerQuestion, setSecondsPerQuestion] = useState<number>(5);
  const [player1Name, setPlayer1Name] = useState<string>("Player 1");
  const [player2Name, setPlayer2Name] = useState<string>("Player 2");
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setClassLevel(user.classLevel);
      setPlayer1Name(user.displayName);
    }
  }, [user]);

  const handleStartMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    playSound("click");
    setStarting(true);
    setError(null);

    try {
      const res = await fetch("/api/game/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          classLevel,
          subject,
          difficulty,
          aiDifficulty,
          questionCount,
          secondsPerQuestion,
          player1Name: player1Name.trim() || "Player 1",
          player2Name:
            mode === "pvc" ? "Robo Brain" : player2Name.trim() || "Player 2",
        }),
      });

      const { data, serverMessage } = await readJsonSafe<{
        ok?: boolean;
        error?: string;
        session?: { id: string };
        questions?: unknown[];
      }>(res);
      if (!res.ok || !data?.ok || !data.session) {
        setError(
          serverMessage || data?.error || `Could not start the match (HTTP ${res.status}).`
        );
        setStarting(false);
        return;
      }

      sessionStorage.setItem(
        `bb_match_${data.session.id}`,
        JSON.stringify({ session: data.session, questions: data.questions })
      );
      router.push(`/play?sessionId=${encodeURIComponent(data.session.id)}`);
    } catch {
      setError("Network error while starting match. Please try again.");
      setStarting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-8 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8957FF]/40 bg-[#20243D] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#20D9E8]">
          <Sparkles className="h-3.5 w-3.5 text-[#FFD166]" />
          Arena Matchmaking
        </span>
        <h1 className="mt-3 text-3xl font-black text-[#F5F6FF] sm:text-4xl">
          Configure Your Battleverse Match
        </h1>
        <p className="mt-2 text-sm font-medium text-[#A9AEC5] sm:text-base">
          Choose your class, world, and opponent. Questions automatically adapt to your grade!
        </p>
      </div>

      <form onSubmit={handleStartMatch} className="space-y-8">
        {/* 1. CLASS SELECTION */}
        <section className="bb-card p-6">
          <h2 className="text-lg font-black text-[#F5F6FF]">1. Select Your Class (1–8)</h2>
          <p className="mt-1 text-xs font-medium text-[#A9AEC5]">
            Class is the primary filter so every question matches your school level.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {CLASS_META.map((c) => {
              const selected = classLevel === c.level;
              return (
                <button
                  key={c.level}
                  type="button"
                  onClick={() => {
                    playSound("click");
                    setClassLevel(c.level);
                  }}
                  className={`flex flex-col items-start rounded-2xl border-2 p-3.5 text-left transition ${
                    selected
                      ? "border-[#8957FF] bg-[#8957FF]/20 shadow-[0_0_18px_rgba(137,87,255,0.3)]"
                      : "border-[#A9AEC5]/15 bg-[#171B33] hover:border-[#8957FF]/45"
                  }`}
                >
                  <span className="text-base font-black text-[#F5F6FF]">{c.label}</span>
                  <span className="text-[11px] font-bold text-[#20D9E8]">
                    {c.stage} ({c.ageRange})
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. SUBJECT SELECTION */}
        <section className="bb-card p-6">
          <h2 className="text-lg font-black text-[#F5F6FF]">2. Choose Adventure World</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <button
              type="button"
              onClick={() => {
                playSound("click");
                setSubject("mixed");
              }}
              className={`flex flex-col items-start rounded-2xl border-2 p-4 text-left transition ${
                subject === "mixed"
                  ? "border-[#20D9E8] bg-[#20D9E8]/15 shadow-[0_0_16px_rgba(32,217,232,0.25)]"
                  : "border-[#A9AEC5]/15 bg-[#171B33] hover:border-[#20D9E8]/45"
              }`}
            >
              <Sparkles className="h-6 w-6 text-[#FFD166]" />
              <span className="mt-2.5 text-sm font-black text-[#F5F6FF]">All Worlds Mix</span>
              <span className="mt-0.5 text-xs text-[#A9AEC5]">Balanced variety</span>
            </button>

            {(
              [
                { id: "mathematics" as const, icon: Calculator },
                { id: "science" as const, icon: FlaskConical },
                { id: "general_knowledge" as const, icon: Globe },
                { id: "reasoning" as const, icon: Puzzle },
              ] as const
            ).map(({ id, icon: Icon }) => {
              const meta = SUBJECT_META[id];
              const selected = subject === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    playSound("click");
                    setSubject(id);
                  }}
                  className={`flex flex-col items-start rounded-2xl border-2 p-4 text-left transition ${
                    selected
                      ? "bg-[#20243D]"
                      : "border-[#A9AEC5]/15 bg-[#171B33] hover:border-[#A9AEC5]/35"
                  }`}
                  style={
                    selected
                      ? {
                          borderColor: meta.color,
                          boxShadow: `0 0 18px ${meta.color}40`,
                        }
                      : undefined
                  }
                >
                  <Icon className="h-6 w-6" style={{ color: meta.color }} />
                  <span className="mt-2.5 text-sm font-black text-[#F5F6FF]">{meta.shortName}</span>
                  <span className="mt-0.5 text-xs text-[#A9AEC5]">{meta.worldName}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. GAME MODE & PLAYERS */}
        <section className="bb-card p-6">
          <h2 className="text-lg font-black text-[#F5F6FF]">3. Choose Game Mode</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => {
                playSound("click");
                setMode("pvc");
              }}
              className={`rounded-2xl border-2 p-4 text-left transition ${
                mode === "pvc"
                  ? "border-[#8957FF] bg-[#8957FF]/15"
                  : "border-[#A9AEC5]/15 bg-[#171B33] hover:border-[#8957FF]/40"
              }`}
            >
              <Cpu className="h-6 w-6 text-[#8957FF]" />
              <p className="mt-2 font-black text-[#F5F6FF]">Player vs Computer</p>
              <p className="mt-1 text-xs text-[#A9AEC5]">
                Battle fair Robo Brain AI on Easy, Medium, or Hard.
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                playSound("click");
                setMode("local_2p");
              }}
              className={`rounded-2xl border-2 p-4 text-left transition ${
                mode === "local_2p"
                  ? "border-[#20D9E8] bg-[#20D9E8]/15"
                  : "border-[#A9AEC5]/15 bg-[#171B33] hover:border-[#20D9E8]/40"
              }`}
            >
              <Users className="h-6 w-6 text-[#20D9E8]" />
              <p className="mt-2 font-black text-[#F5F6FF]">Two Players — Same Device</p>
              <p className="mt-1 text-xs text-[#A9AEC5]">
                Private turn shields prevent peeking between players!
              </p>
            </button>

            <div className="rounded-2xl border-2 border-dashed border-[#A9AEC5]/20 bg-[#171B33]/60 p-4 opacity-75">
              <div className="flex items-center justify-between">
                <Lock className="h-5 w-5 text-[#A9AEC5]" />
                <span className="rounded-full bg-[#20243D] px-2 py-0.5 text-[10px] font-extrabold uppercase text-[#A9AEC5]">
                  Coming Soon
                </span>
              </div>
              <p className="mt-2 font-black text-[#F5F6FF]">Online Room Battle</p>
              <p className="mt-1 text-xs text-[#A9AEC5]">
                Engine is room-code ready for future online multiplayer.
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="p1-name"
                className="block text-xs font-extrabold uppercase tracking-wider text-[#A9AEC5]"
              >
                Player 1 Display Name (Purple Team)
              </label>
              <input
                id="p1-name"
                type="text"
                maxLength={24}
                value={player1Name}
                onChange={(e) => setPlayer1Name(e.target.value)}
                className="bb-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm font-bold"
              />
            </div>

            {mode === "local_2p" ? (
              <div>
                <label
                  htmlFor="p2-name"
                  className="block text-xs font-extrabold uppercase tracking-wider text-[#A9AEC5]"
                >
                  Player 2 Display Name (Cyan Team)
                </label>
                <input
                  id="p2-name"
                  type="text"
                  maxLength={24}
                  value={player2Name}
                  onChange={(e) => setPlayer2Name(e.target.value)}
                  className="bb-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm font-bold"
                />
              </div>
            ) : (
              <div>
                <span className="block text-xs font-extrabold uppercase tracking-wider text-[#A9AEC5]">
                  Computer Opponent Difficulty
                </span>
                <div className="mt-1.5 grid grid-cols-3 gap-2">
                  {(["easy", "medium", "hard"] as Difficulty[]).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => {
                        playSound("click");
                        setAiDifficulty(d);
                      }}
                      className={`min-h-[42px] rounded-xl border-2 text-xs font-black capitalize transition ${
                        aiDifficulty === d
                          ? "border-[#8957FF] bg-[#8957FF] text-white"
                          : "border-[#A9AEC5]/15 bg-[#171B33] text-[#A9AEC5] hover:text-[#F5F6FF]"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 4. MATCH RULES & TIMER */}
        <section className="bb-card p-6">
          <h2 className="text-lg font-black text-[#F5F6FF]">4. Rules & Speed Settings</h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-3">
            <div>
              <span className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#A9AEC5]">
                <HelpCircle className="h-3.5 w-3.5 text-[#20D9E8]" /> Questions per Match
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {[5, 10].map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setQuestionCount(cnt)}
                    className={`min-h-[42px] rounded-xl border-2 text-sm font-black ${
                      questionCount === cnt
                        ? "border-[#20D9E8] bg-[#20D9E8]/15 text-[#20D9E8]"
                        : "border-[#A9AEC5]/15 bg-[#171B33] text-[#A9AEC5]"
                    }`}
                  >
                    {cnt} Questions {cnt === 10 ? "(Std)" : ""}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#A9AEC5]">
                <Clock className="h-3.5 w-3.5 text-[#FF9B42]" /> Seconds per Question
              </span>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {[5, 10, 15].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setSecondsPerQuestion(sec)}
                    className={`min-h-[42px] rounded-xl border-2 text-sm font-black ${
                      secondsPerQuestion === sec
                        ? "border-[#FF9B42] bg-[#FF9B42]/15 text-[#FF9B42]"
                        : "border-[#A9AEC5]/15 bg-[#171B33] text-[#A9AEC5]"
                    }`}
                  >
                    {sec}s {sec === 5 ? "(Std)" : ""}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-extrabold uppercase tracking-wider text-[#A9AEC5]">
                Question Difficulty
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(["mixed", "easy", "medium", "hard"] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDifficulty(d)}
                    className={`min-h-[38px] rounded-xl border-2 text-xs font-black capitalize ${
                      difficulty === d
                        ? "border-[#8957FF] bg-[#8957FF]/20 text-[#C7B3FF]"
                        : "border-[#A9AEC5]/15 bg-[#171B33] text-[#A9AEC5]"
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {error && (
          <div className="rounded-2xl border border-[#FF9B42]/45 bg-[#FF9B42]/15 p-4 text-sm font-bold text-[#FF9B42]">
            {error}
          </div>
        )}

        <div className="flex justify-center">
          <button
            type="submit"
            disabled={starting}
            className="inline-flex min-h-[56px] w-full max-w-md items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[#8957FF] to-[#20D9E8] px-8 py-4 text-lg font-black text-[#101326] shadow-[0_0_28px_rgba(137,87,255,0.45)] transition hover:brightness-110 disabled:opacity-60"
          >
            <Swords className="h-6 w-6" />
            <span>{starting ? "Preparing Arena..." : "Launch Tug-of-War Battle!"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

export default function SetupPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center font-bold text-[#A9AEC5]">Loading Battle Setup...</div>}>
      <SetupContent />
    </Suspense>
  );
}
