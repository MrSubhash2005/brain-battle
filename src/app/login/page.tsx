"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, ShieldCheck, Swords } from "lucide-react";
import { BrainBattleLogo } from "@/components/brand/BrainBattleLogo";
import { useAuth } from "@/components/providers/AuthProvider";
import { useSound } from "@/components/providers/SoundProvider";

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const { playSound } = useSound();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    playSound("click");
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const raw = await res.text();
      let data: { ok?: boolean; error?: string; user?: Parameters<typeof setUser>[0] } = {};
      try {
        data = raw ? JSON.parse(raw) : {};
      } catch {
        data = {};
      }
      if (!res.ok || !data.ok) {
        setError(data.error || `Login failed (HTTP ${res.status}).`);
        setLoading(false);
        return;
      }
      setUser(data.user ?? null);
      router.push("/dashboard");
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-12 sm:px-6">
      <div className="bb-card-neon p-6 sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <BrainBattleLogo compact />
          <h1 className="mt-4 text-2xl font-black text-[#F5F6FF]">Welcome Back, Challenger!</h1>
          <p className="mt-1 text-sm font-medium text-[#A9AEC5]">
            Log in via Supabase Auth to track your XP, streaks, and Adventure Quests.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-extrabold uppercase text-[#A9AEC5]">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@example.com"
              className="bb-input mt-1.5 min-h-[46px] w-full rounded-xl px-3.5 text-sm font-semibold"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-extrabold uppercase text-[#A9AEC5]">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="bb-input mt-1.5 min-h-[46px] w-full rounded-xl px-3.5 text-sm font-semibold"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-[#FF9B42]/45 bg-[#FF9B42]/15 px-3.5 py-2.5 text-xs font-bold text-[#FF9B42]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#8957FF] to-[#20D9E8] px-5 py-3 text-sm font-black text-[#101326] shadow-[0_0_18px_rgba(137,87,255,0.4)] hover:brightness-110 disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            <span>{loading ? "Signing In..." : "Log In"}</span>
          </button>

          <Link
            href="/setup"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-[#20D9E8]/35 bg-[#20D9E8]/10 px-4 py-2.5 text-xs font-black text-[#20D9E8] hover:bg-[#20D9E8]/20"
          >
            <Swords className="h-4 w-4" />
            <span>Play Without Account (Guest Mode)</span>
          </Link>
        </form>

        <div className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-[#43D9A3]/30 bg-[#43D9A3]/10 px-3 py-2 text-xs font-semibold text-[#43D9A3]">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>Protected by Supabase Auth & Row Level Security.</span>
        </div>

        <p className="mt-5 text-center text-sm text-[#A9AEC5]">
          New to Brain Battle?{" "}
          <Link href="/signup" className="font-extrabold text-[#20D9E8] hover:underline">
            Create a Free Account
          </Link>
        </p>
      </div>
    </div>
  );
}
