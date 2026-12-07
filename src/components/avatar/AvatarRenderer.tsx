"use client";

import React from "react";
import type { AvatarConfig } from "@/types";

export const DEFAULT_AVATAR: AvatarConfig = {
  style: "brainy",
  primaryColor: "#8957FF",
  accentColor: "#20D9E8",
  accessory: "none",
};

export function AvatarRenderer({
  avatar = DEFAULT_AVATAR,
  size = 56,
  className = "",
}: {
  avatar?: AvatarConfig;
  size?: number;
  className?: string;
}) {
  const { style, primaryColor, accentColor, accessory } = avatar;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      className={className}
      aria-label={`${style} avatar`}
    >
      {/* Background badge */}
      <circle cx="40" cy="40" r="38" fill={primaryColor} />
      <circle cx="40" cy="40" r="34" fill={accentColor} fillOpacity="0.22" />

      {/* Cape accessory behind head */}
      {accessory === "cape" && (
        <path
          d="M16 54 L24 44 H56 L64 54 L58 70 H22 Z"
          fill="#EF4444"
          stroke="#991B1B"
          strokeWidth="2"
        />
      )}

      {/* Character body shoulders */}
      <path d="M18 72 C20 56 60 56 62 72" fill="#FFFFFF" fillOpacity="0.9" />

      {/* Character head by style */}
      {style === "brainy" && (
        <path
          d="M25 48c-5.5 0-9-3.8-9-8.5 0-2.9 1.4-5.4 3.6-6.9-.3-4.6 3.2-9 8.4-9 2.2 0 4.1.7 5.6 1.9 1.5-1.2 3.4-1.9 5.6-1.9 5.2 0 8.7 4.4 8.4 9 2.2 1.5 3.6 4 3.6 6.9 0 4.7-3.5 8.5-9 8.5H25z"
          transform="translate(6, 2)"
          fill="#FDE68A"
          stroke="#1E1B4B"
          strokeWidth="2.5"
        />
      )}

      {style === "robot" && (
        <g>
          <line x1="40" y1="15" x2="40" y2="23" stroke="#FDE047" strokeWidth="3" strokeLinecap="round" />
          <circle cx="40" cy="14" r="3.5" fill="#FDE047" />
          <rect x="22" y="23" width="36" height="30" rx="8" fill="#E2E8F0" stroke="#1E293B" strokeWidth="2.5" />
          <rect x="27" y="29" width="26" height="14" rx="4" fill="#0F172A" />
        </g>
      )}

      {style === "astronaut" && (
        <g>
          <circle cx="40" cy="38" r="19" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2.5" />
          <rect x="25" y="29" width="30" height="16" rx="8" fill="#1E293B" />
        </g>
      )}

      {style === "wizard" && (
        <g>
          <circle cx="40" cy="40" r="16" fill="#FDE68A" stroke="#1E1B4B" strokeWidth="2.5" />
          <path d="M20 29 L40 8 L60 29 Z" fill="#7C3AED" stroke="#312E81" strokeWidth="2" />
          <ellipse cx="40" cy="29" rx="22" ry="4" fill="#6D28D9" />
        </g>
      )}

      {style === "explorer" && (
        <g>
          <circle cx="40" cy="41" r="16" fill="#FED7AA" stroke="#1E293B" strokeWidth="2.5" />
          <path d="M22 30 C24 19 56 19 58 30 Z" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <rect x="19" y="29" width="42" height="4" rx="2" fill="#B45309" />
        </g>
      )}

      {style === "scholar" && (
        <g>
          <circle cx="40" cy="41" r="16" fill="#FDE68A" stroke="#1E293B" strokeWidth="2.5" />
          <polygon points="40,14 62,23 40,30 18,23" fill="#0F172A" />
          <rect x="29" y="25" width="22" height="5" rx="2" fill="#1E293B" />
          <line x1="58" y1="24" x2="58" y2="36" stroke="#FBBF24" strokeWidth="2.2" />
        </g>
      )}

      {/* Eyes & Smile */}
      <circle
        cx="34"
        cy={style === "robot" || style === "astronaut" ? "36" : "39"}
        r="2.4"
        fill={style === "robot" || style === "astronaut" ? "#38BDF8" : "#0F172A"}
      />
      <circle
        cx="46"
        cy={style === "robot" || style === "astronaut" ? "36" : "39"}
        r="2.4"
        fill={style === "robot" || style === "astronaut" ? "#38BDF8" : "#0F172A"}
      />
      {style !== "robot" && style !== "astronaut" && (
        <path
          d="M35 45 Q40 49 45 45"
          stroke="#0F172A"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />
      )}

      {/* Accessories */}
      {accessory === "glasses" && (
        <g stroke="#0F172A" strokeWidth="2.2" fill="none">
          <rect x="27" y="33" width="11" height="8" rx="3" fill="#FFFFFF" fillOpacity="0.25" />
          <rect x="42" y="33" width="11" height="8" rx="3" fill="#FFFFFF" fillOpacity="0.25" />
          <line x1="38" y1="37" x2="42" y2="37" />
        </g>
      )}

      {accessory === "headband" && (
        <rect x="23" y="28" width="34" height="5.5" rx="2.5" fill="#F43F5E" stroke="#881337" strokeWidth="1.5" />
      )}

      {accessory === "crown" && (
        <polygon
          points="27,24 31,13 40,20 49,13 53,24"
          fill="#FBBF24"
          stroke="#B45309"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}

      {accessory === "star_pin" && (
        <polygon
          points="54,52 56,57 61,57 57,60 58,65 54,62 50,65 51,60 47,57 52,57"
          fill="#FBBF24"
          stroke="#92400E"
          strokeWidth="1.2"
        />
      )}

      {accessory === "lightning" && (
        <path
          d="M61 12 L55 22 H60 L57 31 L67 19 H61 Z"
          fill="#FDE047"
          stroke="#CA8A04"
          strokeWidth="1.2"
        />
      )}
    </svg>
  );
}
