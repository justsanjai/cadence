import React from "react";

export function Logo({ size = 26, showText = true }: { size?: number; showText?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <rect width="32" height="32" rx="8" className="fill-accent dark:fill-white" />
        <circle cx="16" cy="16" r="8.5" className="stroke-paper dark:stroke-night" strokeWidth="1.8" />
        <path
          d="M16 10.5V16L19.8 18.2"
          className="stroke-paper dark:stroke-night"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showText && (
        <span className="font-serif text-[19px] font-semibold tracking-[-0.02em] text-ink dark:text-white">
          Cadence
        </span>
      )}
    </span>
  );
}
