"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  BarChart3,
  Calendar,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  Swords,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { BrainBattleLogo } from "@/components/brand/BrainBattleLogo";
import { AvatarRenderer } from "@/components/avatar/AvatarRenderer";
import { useAuth } from "@/components/providers/AuthProvider";
import { useSound } from "@/components/providers/SoundProvider";

const NAV_LINKS = [
  { href: "/setup", label: "Arena", icon: Swords },
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/daily-challenge", label: "Daily", icon: Calendar },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/progress", label: "Quests", icon: BarChart3 },
  { href: "/achievements", label: "Badges", icon: Award },
  { href: "/how-to-play", label: "Guide", icon: HelpCircle },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, loading } = useAuth();
  const { enabled, volume, toggleSound, setVolume, playSound } = useSound();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    playSound("click");
    await logout();
    setMobileOpen(false);
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#8957FF]/20 bg-[#171B33]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          onClick={() => playSound("click")}
          className="shrink-0 rounded-xl"
          aria-label="Brain Battle Home"
        >
          <BrainBattleLogo compact />
        </Link>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary Navigation">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href || (item.href === "/setup" && pathname === "/play");
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => playSound("click")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-[#8957FF]/20 text-[#F5F6FF] ring-1 ring-[#8957FF]/50 shadow-[0_0_14px_rgba(137,87,255,0.28)]"
                    : "text-[#A9AEC5] hover:bg-[#20243D] hover:text-[#F5F6FF]"
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? "text-[#20D9E8]" : ""}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1.5 rounded-xl border border-[#A9AEC5]/15 bg-[#20243D] px-2 py-1 sm:flex">
            <button
              type="button"
              onClick={toggleSound}
              aria-label={enabled ? "Mute sound effects" : "Enable sound effects"}
              className="rounded-lg p-1.5 text-[#F5F6FF] transition hover:bg-[#171B33]"
              title={enabled ? "Sound On" : "Sound Muted"}
            >
              {enabled ? (
                <Volume2 className="h-4 w-4 text-[#20D9E8]" />
              ) : (
                <VolumeX className="h-4 w-4 text-[#A9AEC5]" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={enabled ? Math.round(volume * 100) : 0}
              onChange={(e) => setVolume(Number(e.target.value) / 100)}
              aria-label="Sound effects volume"
              className="h-1.5 w-14 cursor-pointer accent-[#8957FF]"
            />
          </div>

          {!loading && user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/profile"
                onClick={() => playSound("click")}
                className="flex items-center gap-2 rounded-xl border border-[#8957FF]/35 bg-[#20243D] px-2.5 py-1 transition hover:border-[#20D9E8]/50"
              >
                <AvatarRenderer avatar={user.avatar} size={28} />
                <span className="max-w-[110px] truncate text-sm font-bold text-[#F5F6FF]">
                  {user.displayName}
                </span>
                <span className="rounded-md bg-[#8957FF] px-1.5 py-0.5 text-[11px] font-bold text-white">
                  L{user.level}
                </span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Log out"
                title="Log out"
                className="rounded-xl border border-[#A9AEC5]/20 bg-[#20243D] p-2 text-[#A9AEC5] transition hover:border-[#FF9B42]/50 hover:text-[#FF9B42]"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : !loading ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/login"
                onClick={() => playSound("click")}
                className="rounded-xl px-3.5 py-2 text-sm font-bold text-[#A9AEC5] transition hover:bg-[#20243D] hover:text-[#F5F6FF]"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                onClick={() => playSound("click")}
                className="rounded-xl bg-gradient-to-r from-[#8957FF] to-[#20D9E8] px-4 py-2 text-sm font-black text-[#101326] shadow-[0_0_16px_rgba(137,87,255,0.4)] transition hover:brightness-110"
              >
                Sign Up
              </Link>
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => {
              playSound("click");
              setMobileOpen((prev) => !prev);
            }}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#8957FF]/30 bg-[#20243D] text-[#F5F6FF] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#8957FF]/20 bg-[#171B33] px-4 py-4 shadow-2xl lg:hidden">
          <div className="flex flex-col gap-1.5">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => {
                    playSound("click");
                    setMobileOpen(false);
                  }}
                  className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-base font-semibold ${
                    active
                      ? "bg-[#8957FF]/20 text-[#F5F6FF] ring-1 ring-[#8957FF]/40"
                      : "text-[#A9AEC5] hover:bg-[#20243D] hover:text-[#F5F6FF]"
                  }`}
                >
                  <Icon className="h-5 w-5 text-[#20D9E8]" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <Link
              href="/history"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-base font-semibold text-[#A9AEC5] hover:bg-[#20243D] hover:text-[#F5F6FF]"
            >
              <span>Game History</span>
            </Link>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-[#A9AEC5]/15 pt-4">
            <button
              type="button"
              onClick={toggleSound}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#A9AEC5]/20 bg-[#20243D] px-3 py-2 text-sm font-semibold text-[#F5F6FF]"
            >
              {enabled ? <Volume2 className="h-4 w-4 text-[#20D9E8]" /> : <VolumeX className="h-4 w-4" />}
              <span>{enabled ? "Sound On" : "Muted"}</span>
            </button>

            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#20243D] px-3 py-2 text-sm font-bold text-[#F5F6FF]"
                >
                  <AvatarRenderer avatar={user.avatar} size={24} />
                  <span>{user.displayName}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="min-h-[44px] rounded-xl bg-[#FF9B42]/20 px-3 py-2 text-sm font-bold text-[#FF9B42]"
                >
                  Log out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-[44px] items-center rounded-xl border border-[#A9AEC5]/25 px-4 py-2 text-sm font-bold text-[#F5F6FF]"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-[44px] items-center rounded-xl bg-gradient-to-r from-[#8957FF] to-[#20D9E8] px-4 py-2 text-sm font-black text-[#101326]"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
