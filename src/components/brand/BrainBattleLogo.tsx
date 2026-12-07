"use client";

import React from "react";

export function BrainMascotEmblem({
  size = 44,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="emblemGrad" x1="4" y1="4" x2="76" y2="76" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8957FF" />
          <stop offset="55%" stopColor="#5F36D6" />
          <stop offset="100%" stopColor="#20D9E8" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="72" height="72" rx="20" fill="url(#emblemGrad)" stroke="#20D9E8" strokeOpacity="0.45" strokeWidth="1.5" />
      <circle cx="17" cy="54" r="5" fill="#C7B3FF" />
      <circle cx="63" cy="54" r="5" fill="#7CF0FA" />
      <path d="M12 60 Q40 54 68 60" stroke="#FFD166" strokeWidth="4.5" strokeLinecap="round" />
      <polygon points="40,49 44,56 36,56" fill="#FF9B42" stroke="#F5F6FF" strokeWidth="1.2" />

      <path
        d="M27 42c-5 0-8.5-3.6-8.5-8 0-2.7 1.3-5.1 3.4-6.5-.3-4.3 3-8.5 7.9-8.5 2 0 3.9.7 5.2 1.8 1.3-1.1 3.2-1.8 5.2-1.8 4.9 0 8.2 4.2 7.9 8.5 2.1 1.4 3.4 3.8 3.4 6.5 0 4.4-3.5 8-8.5 8H27z"
        fill="#FFD166"
        stroke="#101326"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path d="M40 21v20" stroke="#FF9B42" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M29 27c2.5 0 4 1.5 4 3.5" stroke="#FF9B42" strokeWidth="2" strokeLinecap="round" />
      <path d="M51 27c-2.5 0-4 1.5-4 3.5" stroke="#FF9B42" strokeWidth="2" strokeLinecap="round" />

      <circle cx="34" cy="33" r="2.6" fill="#101326" />
      <circle cx="46" cy="33" r="2.6" fill="#101326" />
      <circle cx="34.8" cy="32.1" r="0.9" fill="#FFFFFF" />
      <circle cx="46.8" cy="32.1" r="0.9" fill="#FFFFFF" />
      <path d="M36 37.5 Q40 41 44 37.5" stroke="#101326" strokeWidth="2.2" strokeLinecap="round" fill="none" />

      <path d="M60 12 L55 21 H61 L57 30 L68 18 H62 Z" fill="#FFD166" />
    </svg>
  );
}

export function BrainBattleLogo({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <span className="inline-flex items-center gap-2.5 select-none">
        <BrainMascotEmblem size={36} className="shrink-0 drop-shadow-[0_0_10px_rgba(137,87,255,0.45)]" />
        <span className="flex flex-col leading-none">
          <span className="text-lg font-extrabold tracking-tight text-[#F5F6FF]">
            Brain <span className="text-[#20D9E8]">Battle</span>
          </span>
        </span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-3 select-none">
      <BrainMascotEmblem size={52} className="shrink-0 drop-shadow-[0_0_14px_rgba(32,217,232,0.35)]" />
      <span className="flex flex-col leading-tight">
        <span className="text-2xl font-black tracking-tight text-[#F5F6FF]">
          Brain{" "}
          <span className="bg-gradient-to-r from-[#8957FF] via-[#20D9E8] to-[#FFD166] bg-clip-text text-transparent">
            Battle
          </span>
        </span>
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#FFD166]">
          Battleverse • Think Fast • Learn Smart
        </span>
      </span>
    </span>
  );
}

export function BrainBattleLoader({ label = "Entering the Battleverse..." }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-14" role="status" aria-live="polite">
      <div className="relative flex items-center gap-3">
        <div className="h-4 w-4 rounded-full bg-[#8957FF] shadow-[0_0_12px_#8957FF] animate-bounce" style={{ animationDelay: "0ms" }} />
        <div className="relative flex items-center">
          <div className="h-1.5 w-28 rounded-full bg-gradient-to-r from-[#8957FF] via-[#FFD166] to-[#20D9E8]" />
          <div className="absolute left-1/2 -translate-x-1/2 -top-2 h-5 w-2.5 rounded-full bg-[#FFD166] shadow-[0_0_10px_#FFD166] animate-pulse" />
        </div>
        <div className="h-4 w-4 rounded-full bg-[#20D9E8] shadow-[0_0_12px_#20D9E8] animate-bounce" style={{ animationDelay: "180ms" }} />
      </div>
      <p className="text-sm font-semibold text-[#A9AEC5]">{label}</p>
    </div>
  );
}
