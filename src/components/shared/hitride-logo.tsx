import React from "react";
import { cn } from "@/lib/utils";

export function HitrideLogo({
  size = "md",
  showWordmark = true,
  className,
}: {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
}) {
  const iconSizes = {
    sm: "h-8 w-8",
    md: "h-9 w-9",
    lg: "h-11 w-11",
  };

  const textSizes = {
    sm: "text-base",
    md: "text-lg",
    lg: "text-2xl",
  };

  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={cn(iconSizes[size], "shrink-0 drop-shadow-[0_6px_16px_rgba(139,92,246,0.4)]")}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="hitride-bg" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="55%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#3B82F6" />
          </linearGradient>
          <linearGradient id="hitride-sheen" x1="10" y1="6" x2="40" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Squircle container */}
        <rect x="4" y="4" width="56" height="56" rx="16" fill="url(#hitride-bg)" />
        <rect x="4" y="4" width="56" height="56" rx="16" fill="url(#hitride-sheen)" />
        <rect
          x="4.75"
          y="4.75"
          width="54.5"
          height="54.5"
          rx="15.25"
          stroke="white"
          strokeOpacity="0.22"
          strokeWidth="1.5"
        />
        {/* Vinyl / Steering wheel ring */}
        <circle
          cx="32"
          cy="32"
          r="17"
          stroke="white"
          strokeOpacity="0.92"
          strokeWidth="3.2"
        />
        {/* Horizon spoke accent (road/wheel) */}
        <path
          d="M15.5 32H23M41 32H48.5"
          stroke="white"
          strokeOpacity="0.55"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Crisp Play Arrow */}
        <path
          d="M28.5 24.8C28.5 23.7 29.7 23.05 30.65 23.6L41.1 29.8C42.02 30.34 42.02 31.66 41.1 32.2L30.65 38.4C29.7 38.95 28.5 38.3 28.5 37.2V24.8Z"
          fill="white"
        />
      </svg>

      {showWordmark && (
        <span className={cn("font-bold tracking-tight", textSizes[size])}>
          HIT
          <span className="bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">
            RIDE
          </span>
        </span>
      )}
    </span>
  );
}
