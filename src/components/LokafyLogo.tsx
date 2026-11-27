import React from "react";

interface LokafyLogoProps {
  className?: string;
  showUzDomain?: boolean;
  inverted?: boolean;
}

export default function LokafyLogo({
  className = "h-10",
  showUzDomain = true,
  inverted = false,
}: LokafyLogoProps) {
  const markColor = inverted ? "#38d9f0" : "#0aa6bf";
  const wordColor = inverted ? "#ffffff" : "#0aa6bf";
  const uzColor = inverted ? "#ff5c9e" : "#ed327d";

  return (
    <span
      className={`inline-flex items-center gap-2 select-none whitespace-nowrap ${
        inverted ? "drop-shadow-[0_1px_3px_rgba(0,0,0,0.6)]" : ""
      } ${className}`}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-auto shrink-0"
        aria-hidden="true"
      >
        <circle
          cx="32"
          cy="32"
          r="27"
          stroke={markColor}
          strokeWidth="4.8"
        />
        <path
          d="M19 21L29.5 32L19 43"
          stroke={markColor}
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M45 21L34.5 32L45 43"
          stroke={markColor}
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <span
        className="font-league font-bold tracking-tight leading-none"
        style={{ fontSize: "1.8rem", color: wordColor }}
      >
        Lokafy
        {showUzDomain && (
          <span
            className="text-[1.1rem] font-semibold ml-0.5"
            style={{ color: uzColor }}
          >
            .uz
          </span>
        )}
      </span>
    </span>
  );
}
