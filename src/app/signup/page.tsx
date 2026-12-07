"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, ShieldCheck, Swords, UserPlus } from "lucide-react";
import { BrainBattleLogo } from "@/components/brand/BrainBattleLogo";
import { useAuth } from "@/components/providers/AuthProvider";
import { useSound } from "@/components/providers/SoundProvider";
import { CLASS_META } from "@/lib/data/constants";
import type { ClassLevel } from "@/types";

export default function SignupPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const { playSound } = useSound();

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [classLevel, setClassLevel] = useState<ClassLevel>(4);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsConfirm, setNeedsConfirm] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    playSound("click");
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName,
          email,
          password,
          classLevel,
        }),
      });
      const raw = await res.text();
      let data: { ok?: boolean; error?: string; needsEmailConfirmation?: boolean; user?: Parameters<typeof setUser>[0] } = {};
      try {
        data = raw ? JSON.parse(raw) : {};
      } catch {
        data = {};
      }
      if (!res.ok || !data.ok) {
        setError(data.error || `Could not create account (HTTP ${res.status}).`);
        setLoading(false);
        return;
      }

      if (data.needsEmailConfirmation) {
        setNeedsConfirm(true);
        setLoading(false);
        return;
      }

      setUser(data.user ?? null);
      router.push("/dashboard");
    } catch {
      setError("Network error while creating account.");
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-lg flex-col px-4 py-10 sm:px-6">
      <div className="bb-card-neon p-6 sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <BrainBattleLogo compact />
          <h1 className="mt-4 text-2xl font-black text-[#F5F6FF]">Join the Battleverse</h1>
          <p className="mt-1 text-sm font-medium text-[#A9AEC5]">
            Create your student profile for Classes 1–8 and start pulling!
          </p>
        </div>

        {needsConfirm ? (
          <div className="rounded-2xl border border-[#43D9A3]/40 bg-[#43D9A3]/10 p-6 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[#43D9A3]" />
            <h2 className="mt-3 text-lg font-black text-[#F5F6FF]">Confirm Your Email</h2>
            <p className="mt-2 text-xs leading-relaxed text-[#A9AEC5]">
              We sent a verification link to <strong className="text-[#20D9E8]">{email}</strong>.
              Please confirm your email, then log in!
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <Link
                href="/login"
                className="inline-block rounded-xl bg-gradient-to-r from-[#8957FF] to-[#20D9E8] px-5 py-2.5 text-xs font-black text-[#101326]"
              >
                Go to Log In
              </Link>
              <Link
                href="/setup"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#20D9E8]/50 bg-[#20D9E8]/10 px-4 py-2.5 text-xs font-black text-[#20D9E8]"
              >
                <Swords className="h-3.5 w-3.5" />
                <span>Play as Guest Now</span>
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="signup-name" className="block text-xs font-extrabold uppercase text-[#A9AEC5]">
                Display Name (Use a Nickname if Preferred)
              </label>
              <input
                id="signup-name"
                type="text"
                required
                minLength={2}
                maxLength={24}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. SpeedyOwl or Aarav"
                className="bb-input mt-1.5 min-h-[46px] w-full rounded-xl px-3.5 text-sm font-semibold"
              />
            </div>

            <div>
              <label htmlFor="signup-class" className="block text-xs font-extrabold uppercase text-[#A9AEC5]">
                Select Your Class (1–8)
              </label>
              <select
                id="signup-class"
                value={classLevel}
                onChange={(e) => setClassLevel(Number(e.target.value) as ClassLevel)}
                className="bb-input mt-1.5 min-h-[46px] w-full rounded-xl px-3.5 text-sm font-bold"
              >
                {CLASS_META.map((c) => (
                  <option key={c.level} value={c.level}>
                    {c.label} ({c.ageRange}) — {c.stage}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="signup-email" className="block text-xs font-extrabold uppercase text-[#A9AEC5]">
                Parent or Student Login Email (Never Shown Publicly)
              </label>
              <input
                id="signup-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="parent.or.student@example.com"
                className="bb-input mt-1.5 min-h-[46px] w-full rounded-xl px-3.5 text-sm font-semibold"
              />
            </div>

            <div>
              <label htmlFor="signup-password" className="block text-xs font-extrabold uppercase text-[#A9AEC5]">
                Password (Min 6 Characters)
              </label>
              <input
                id="signup-password"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong password"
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
              <UserPlus className="h-4 w-4" />
              <span>{loading ? "Creating Account..." : "Create Account & Start"}</span>
            </button>

            <Link
              href="/setup"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-[#20D9E8]/35 bg-[#20D9E8]/10 px-4 py-2.5 text-xs font-black text-[#20D9E8] hover:bg-[#20D9E8]/20"
            >
              <Swords className="h-4 w-4" />
              <span>Skip Sign Up — Play as Guest Immediately</span>
            </Link>
          </form>
        )}

        <div className="mt-5 rounded-xl border border-[#43D9A3]/30 bg-[#43D9A3]/10 p-3 text-xs leading-relaxed text-[#A9AEC5]">
          <div className="flex items-center gap-1.5 font-extrabold text-[#43D9A3]">
            <ShieldCheck className="h-4 w-4" />
            <span>Child Privacy Promise</span>
          </div>
          <p className="mt-1">
            We collect minimal information. Your email is never displayed on leaderboards, and
            there is no open chat. Under 13? Ask a parent or guardian to help set up your
            account. See our{" "}
            <Link href="/privacy" className="text-[#20D9E8] underline">
              Privacy Policy
            </Link>
            .
          </p>
        </div>

        <p className="mt-4 text-center text-sm text-[#A9AEC5]">
          Already have an account?{" "}
          <Link href="/login" className="font-extrabold text-[#20D9E8] hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
