"use client";

import React from "react";
import type { SubjectId } from "@/types";

export function WorldIllustration({
  worldId,
  size = 64,
}: {
  worldId: SubjectId;
  size?: number;
}) {
  if (worldId === "mathematics") {
    return (
      <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <circle cx="40" cy="40" r="36" fill="#8957FF" fillOpacity="0.2" stroke="#8957FF" strokeOpacity="0.5" strokeWidth="2" />
        <path d="M18 52 Q40 62 62 52 L54 64 Q40 70 26 64 Z" fill="#5F36D6" />
        <ellipse cx="40" cy="51" rx="22" ry="7" fill="#8957FF" />
        <polygon points="40,16 56,34 40,48 24,34" fill="#FFD166" fillOpacity="0.9" stroke="#F5F6FF" strokeWidth="2" />
        <path d="M40 16 L40 48 M24 34 L56 34" stroke="#101326" strokeWidth="1.8" />
        <text x="15" y="26" fill="#C7B3FF" fontSize="11" fontWeight="900">π</text>
        <text x="58" y="25" fill="#20D9E8" fontSize="11" fontWeight="900">+</text>
      </svg>
    );
  }

  if (worldId === "science") {
    return (
      <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <circle cx="40" cy="40" r="36" fill="#20D9E8" fillOpacity="0.18" stroke="#20D9E8" strokeOpacity="0.5" strokeWidth="2" />
        <ellipse cx="40" cy="40" rx="26" ry="10" transform="rotate(-28 40 40)" stroke="#20D9E8" strokeWidth="2.2" />
        <ellipse cx="40" cy="40" rx="26" ry="10" transform="rotate(28 40 40)" stroke="#8957FF" strokeWidth="2.2" />
        <path d="M34 22 H46 L44 33 L53 50 C54 53 52 56 49 56 H31 C28 56 26 53 27 50 L36 33 Z" fill="#171B33" stroke="#F5F6FF" strokeWidth="2" />
        <path d="M30 47 H50 L52 52 C52 54 50 55 48 55 H32 C30 55 28 54 28 52 Z" fill="#20D9E8" />
        <circle cx="40" cy="18" r="3" fill="#FFD166" />
      </svg>
    );
  }

  if (worldId === "general_knowledge") {
    return (
      <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <circle cx="40" cy="40" r="36" fill="#FF9B42" fillOpacity="0.18" stroke="#FF9B42" strokeOpacity="0.5" strokeWidth="2" />
        <circle cx="40" cy="40" r="18" fill="#FF9B42" />
        <path d="M25 36 Q40 28 55 36 M24 44 Q40 52 56 44" stroke="#101326" strokeWidth="2" fill="none" />
        <ellipse cx="40" cy="40" rx="30" ry="9" transform="rotate(-18 40 40)" stroke="#FFD166" strokeWidth="2.5" />
        <polygon points="62,16 64,21 69,21 65,24 66,29 62,26 58,29 59,24 55,21 60,21" fill="#FFD166" />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <circle cx="40" cy="40" r="36" fill="#43D9A3" fillOpacity="0.18" stroke="#43D9A3" strokeOpacity="0.5" strokeWidth="2" />
      <path d="M22 54 V34 L31 24 L40 34 L49 24 L58 34 V54 Z" fill="#171B33" stroke="#43D9A3" strokeWidth="2.4" strokeLinejoin="round" />
      <rect x="35" y="42" width="10" height="12" rx="4" fill="#43D9A3" />
      <circle cx="40" cy="22" r="4" fill="#FFD166" />
      <circle cx="23" cy="24" r="3" fill="#20D9E8" />
      <circle cx="57" cy="24" r="3" fill="#8957FF" />
    </svg>
  );
}
