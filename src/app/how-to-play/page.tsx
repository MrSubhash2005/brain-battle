"use client";

import React, { useState } from "react";
import Link from "next/link";
import { HelpCircle, RotateCcw, Swords } from "lucide-react";
import { TugOfWarArena } from "@/components/game/TugOfWarArena";
import { useSound } from "@/components/providers/SoundProvider";

const STEPS = [
  { step: 1, title: "Choose Your Class (1–8)", desc: "Pick your school grade so every question matches what you learn in class." },
  { step: 2, title: "Select an Adventure World", desc: "Choose Maths Island, Science World, GK Galaxy, Reasoning Kingdom, or a Mix." },
  { step: 3, title: "Choose Your Opponent", desc: "Battle Robo Brain (Easy, Medium, Hard) or play Two Players on the same device." },
  { step: 4, title: "Start the Match", desc: "Each standard match has 10 quick questions with a 5-second countdown timer." },
  { step: 5, title: "Answer Questions Fast", desc: "Read carefully and tap your answer (or press keys 1–4) before time runs out." },
  { step: 6, title: "Pull the Neon Rope", desc: "Correct answers surge the marker toward Purple Zone; wrong answers help Cyan!" },
  { step: 7, title: "Win & Earn Rewards", desc: "Earn XP, unlock badges and avatar gear, review explanations, and level up!" },
];

export default function HowToPlayPage() {
  const { playSound } = useSound();
  const [demoRope, setDemoRope] = useState(0);
  const [demoP1, setDemoP1] = useState(0);
  const [demoP2, setDemoP2] = useState(0);
  const [pullEvent, setPullEvent] = useState<{
    id: number;
    side: "left" | "right" | "tie" | "timeout";
    label: string;
  } | null>(null);

  const simulateP1Pull = () => {
    playSound("correct");
    playSound("pull");
    setDemoRope((r) => Math.min(100, r + 20));
    setDemoP1((s) => s + 15);
    setPullEvent({ id: Date.now(), side: "left", label: "Player 1 Pulls +20!" });
  };

  const simulateOppPull = () => {
    playSound("wrong");
    playSound("pull");
    setDemoRope((r) => Math.max(-100, r - 20));
    setDemoP2((s) => s + 14);
    setPullEvent({ id: Date.now(), side: "right", label: "Robo Brain Pulls +20!" });
  };

  const resetDemo = () => {
    playSound("click");
    setDemoRope(0);
    setDemoP1(0);
    setDemoP2(0);
    setPullEvent(null);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-10">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8957FF]/40 bg-[#20243D] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#20D9E8]">
          <HelpCircle className="h-3.5 w-3.5" />
          7 Easy Steps
        </span>
        <h1 className="mt-3 text-3xl font-black text-[#F5F6FF] sm:text-4xl">
          How to Play Brain Battle
        </h1>
        <p className="mt-2 text-sm font-medium text-[#A9AEC5] sm:text-base">
          Learn the rules in 30 seconds and test the interactive neon rope demo below!
        </p>
      </div>

      <section className="bb-card p-5 sm:p-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-[#F5F6FF]">
              Interactive Tug-of-War Demonstration
            </h2>
            <p className="text-xs text-[#A9AEC5]">
              Tap the buttons to see how correct and incorrect answers move the neon marker!
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={simulateP1Pull}
              className="rounded-xl bg-[#43D9A3] px-4 py-2 text-xs font-black text-[#101326] hover:brightness-110"
            >
              Simulate Correct Answer (+Pull)
            </button>
            <button
              type="button"
              onClick={simulateOppPull}
              className="rounded-xl bg-[#20D9E8] px-4 py-2 text-xs font-black text-[#101326] hover:brightness-110"
            >
              Simulate Wrong / Opponent Pull
            </button>
            <button
              type="button"
              onClick={resetDemo}
              className="inline-flex items-center gap-1 rounded-xl border border-[#A9AEC5]/25 bg-[#171B33] px-3 py-2 text-xs font-bold text-[#F5F6FF]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        <TugOfWarArena
          player1Name="You"
          player2Name="Robo Brain"
          player1Score={demoP1}
          player2Score={demoP2}
          ropePosition={demoRope}
          pullEvent={pullEvent}
          compact
        />
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {STEPS.map((item) => (
          <div key={item.step} className="bb-card p-6">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#8957FF] text-sm font-black text-white">
              {item.step}
            </span>
            <h3 className="mt-3 text-base font-black text-[#F5F6FF]">{item.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#A9AEC5]">{item.desc}</p>
          </div>
        ))}
      </section>

      <div className="text-center">
        <Link
          href="/setup"
          className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl bg-gradient-to-r from-[#8957FF] to-[#20D9E8] px-8 py-3.5 text-base font-black text-[#101326] shadow-[0_0_24px_rgba(137,87,255,0.4)] hover:brightness-110"
        >
          <Swords className="h-5 w-5" />
          <span>Ready? Enter the Arena!</span>
        </Link>
      </div>
    </div>
  );
}
