"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { History, Swords } from "lucide-react";
import { BrainBattleLoader } from "@/components/brand/BrainBattleLogo";
import { SUBJECT_META } from "@/lib/data/constants";
import type { GameResultRecord } from "@/types";

export default function HistoryPage() {
  const [items, setItems] = useState<GameResultRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [unauth, setUnauth] = useState(false);

  useEffect(() => {
    fetch("/api/game/history?limit=30", { cache: "no-store" })
      .then(async (res) => {
        if (res.status === 401) {
          setUnauth(true);
          setLoading(false);
          return;
        }
        const data = await res.json();
        if (data.ok) {
          setItems(data.items ?? []);
          setTotal(data.total ?? 0);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <BrainBattleLoader label="Loading battle logs..." />;

  if (unauth) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="bb-card-neon p-8">
          <h1 className="text-2xl font-black text-[#F5F6FF]">Game History</h1>
          <p className="mt-2 text-sm text-[#A9AEC5]">
            Log in to see all your past Tug-of-War matches and scores.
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

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-3xl font-black text-[#F5F6FF]">
            <History className="h-7 w-7 text-[#20D9E8]" />
            <span>Game History</span>
          </h1>
          <p className="mt-1 text-sm font-medium text-[#A9AEC5]">
            Showing {items.length} of {total} completed battles
          </p>
        </div>
        <Link
          href="/setup"
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#8957FF] to-[#20D9E8] px-5 py-2.5 text-sm font-black text-[#101326]"
        >
          <Swords className="h-4 w-4" />
          <span>New Battle</span>
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="bb-card p-10 text-center">
          <p className="text-base font-bold text-[#F5F6FF]">You haven’t completed a match yet.</p>
          <Link
            href="/setup"
            className="mt-4 inline-block rounded-2xl bg-[#8957FF] px-6 py-3 text-sm font-black text-white"
          >
            Start Your First Battle
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((m) => (
            <div
              key={m.id}
              className="bb-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-lg px-2.5 py-0.5 text-xs font-black uppercase ${
                      m.winner === "player1"
                        ? "bg-[#43D9A3]/20 text-[#43D9A3]"
                        : m.winner === "player2"
                        ? "bg-[#FF9B42]/20 text-[#FF9B42]"
                        : "bg-[#FFD166]/20 text-[#FFD166]"
                    }`}
                  >
                    {m.winner === "player1" ? "Victory" : m.winner === "player2" ? "Defeat" : "Tie"}
                  </span>
                  <span className="rounded-lg bg-[#8957FF]/20 px-2.5 py-0.5 text-xs font-bold text-[#C7B3FF]">
                    Class {m.classLevel}
                  </span>
                  <span className="rounded-lg bg-[#171B33] px-2.5 py-0.5 text-xs font-bold text-[#20D9E8]">
                    {m.subject === "mixed" ? "All Worlds" : SUBJECT_META[m.subject].name}
                  </span>
                </div>
                <p className="mt-2 text-base font-black text-[#F5F6FF]">
                  {m.player1Name} vs {m.player2Name}
                </p>
                <p className="mt-0.5 text-xs text-[#A9AEC5]">
                  {new Date(m.createdAt).toLocaleString()} • {m.correctCount}/{m.totalQuestions}{" "}
                  correct ({m.accuracy}%) • Avg {(m.averageTimeMs / 1000).toFixed(1)}s
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-lg font-black text-[#F5F6FF]">
                    {m.player1Score} – {m.player2Score}
                  </p>
                  <p className="text-xs font-extrabold text-[#FFD166]">+{m.xpEarned} XP</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
