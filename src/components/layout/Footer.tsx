"use client";

import React from "react";
import Link from "next/link";
import { BrainBattleLogo } from "@/components/brand/BrainBattleLogo";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-[#8957FF]/20 bg-[#171B33]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <BrainBattleLogo />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#A9AEC5]">
              Brain Battle is a Neon Gaming Arena & Adventure Quest platform for school
              students in Classes 1–8. Think fast, pull the energy rope, conquer four learning
              worlds, and enjoy healthy competition without stress.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#F5F6FF]">
              Battleverse
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm font-medium text-[#A9AEC5]">
              <li>
                <Link href="/" className="hover:text-[#20D9E8]">Home</Link>
              </li>
              <li>
                <Link href="/setup" className="hover:text-[#20D9E8]">Play Arena</Link>
              </li>
              <li>
                <Link href="/progress" className="hover:text-[#20D9E8]">Adventure Quests</Link>
              </li>
              <li>
                <Link href="/leaderboard" className="hover:text-[#20D9E8]">Leaderboard</Link>
              </li>
              <li>
                <Link href="/daily-challenge" className="hover:text-[#20D9E8]">Daily Challenge</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#F5F6FF]">
              Project & Safety
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm font-medium text-[#A9AEC5]">
              <li>
                <Link href="/how-to-play" className="hover:text-[#20D9E8]">How to Play</Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#20D9E8]">About Us</Link>
              </li>
              <li>
                <Link href="/developer" className="hover:text-[#20D9E8]">Meet the Developer</Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#20D9E8]">Contact / Feedback</Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[#20D9E8]">Privacy Policy</Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#20D9E8]">Terms & Conditions</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[#A9AEC5]/15 pt-6 text-xs text-[#A9AEC5] sm:flex-row">
          <p>© {year} Brain Battle. Think Fast. Learn Smart. Battle On!</p>
          <p>Powered by Supabase • Built for Classes 1–8 • Child-Safe Learning</p>
        </div>
      </div>
    </footer>
  );
}
