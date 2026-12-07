"use client";

import React, { useEffect, useState } from "react";
import { TugOfWarArena } from "@/components/game/TugOfWarArena";

const DEMO_STEPS = [
  { rope: 0, p1: 0, p2: 0, event: null },
  { rope: 22, p1: 15, p2: 0, event: { id: 1, side: "left" as const, label: "Correct! +22 Pull!" } },
  { rope: 8, p1: 15, p2: 14, event: { id: 2, side: "right" as const, label: "Robo Brain Pulls!" } },
  { rope: 36, p1: 30, p2: 14, event: { id: 3, side: "left" as const, label: "Speed Surge! +28" } },
];

export function HeroArenaPreview() {
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStepIdx((prev) => (prev + 1) % DEMO_STEPS.length);
    }, 2400);
    return () => clearInterval(timer);
  }, []);

  const step = DEMO_STEPS[stepIdx];

  return (
    <div className="relative">
      <div className="mb-2.5 flex items-center justify-between px-1">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#20D9E8]/35 bg-[#20243D] px-3 py-1 text-xs font-bold text-[#20D9E8]">
          <span className="h-2 w-2 rounded-full bg-[#43D9A3] animate-pulse shadow-[0_0_8px_#43D9A3]" />
          Live Neon Arena Preview
        </span>
        <span className="text-xs font-semibold text-[#A9AEC5]">
          5s Speed Rounds • Classes 1–8
        </span>
      </div>
      <TugOfWarArena
        player1Name="Aarav (Class 5)"
        player2Name="Robo Brain"
        player1Score={step.p1}
        player2Score={step.p2}
        ropePosition={step.rope}
        pullEvent={step.event}
        compact
      />
    </div>
  );
}
