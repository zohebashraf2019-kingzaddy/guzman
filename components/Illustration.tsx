import type React from "react";
import type { CategoryId } from "@/lib/catalog";

/** Intentional category illustrations for items without a verified photo. Line art on ivory, gold accent. */
export function Illustration({ category, label, className = "" }: { category: CategoryId; label?: string; className?: string }) {
  const s = { stroke: "#100E0A", strokeWidth: 3, fill: "none", strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const g = "#FFCB38";
  const art: Record<CategoryId, React.ReactElement> = {
    "bounce-houses": (
      <g {...s}>
        <rect x="40" y="70" width="120" height="70" rx="10" fill={g} />
        <path d="M40 70 V45 M160 70 V45 M100 70 V35" />
        <path d="M30 45 L40 25 L50 45 Z M150 45 L160 25 L170 45 Z M90 35 L100 12 L110 35 Z" fill="#fff" />
        <path d="M78 140 V100 a22 22 0 0 1 44 0 V140" fill="#fff" />
        <path d="M60 150 H140" />
      </g>
    ),
    combos: (
      <g {...s}>
        <rect x="25" y="65" width="90" height="75" rx="10" fill={g} />
        <path d="M25 65 V45 M115 65 V45 M15 45 L25 25 L35 45 Z M105 45 L115 25 L125 45 Z" />
        <path d="M115 75 C150 80 165 120 178 140 H120 V100" fill="#fff" />
        <path d="M50 140 V105 a20 20 0 0 1 40 0 V140" fill="#fff" />
      </g>
    ),
    "water-slides": (
      <g {...s}>
        <path d="M40 140 V40 H80 V140" fill={g} />
        <path d="M80 50 C120 55 140 110 175 140 H110" fill="#fff" />
        <path d="M120 150 q10 -8 20 0 q10 8 20 0 q10 -8 20 0" />
        <path d="M48 60 H72 M48 80 H72 M48 100 H72 M48 120 H72" />
      </g>
    ),
    tents: (
      <g {...s}>
        <path d="M20 70 L70 60 L100 15 L130 60 L180 70 Z" fill="#fff" />
        <path d="M30 70 V145 M170 70 V145 M100 15 V145" />
        <path d="M45 85 q10 6 20 0 q10 6 20 0 q10 6 20 0 q10 6 20 0 q10 6 20 0" stroke={"#805311"} />
        <circle cx="100" cy="15" r="3" fill={g} />
      </g>
    ),
    packages: (
      <g {...s}>
        <path d="M20 60 L70 52 L100 15 L130 52 L180 60 Z" fill="#fff" />
        <path d="M30 60 V145 M170 60 V145" />
        <rect x="60" y="100" width="80" height="10" rx="3" fill={g} />
        <path d="M70 110 V140 M130 110 V140 M50 95 V140 M150 95 V140" />
      </g>
    ),
    "tables-chairs": (
      <g {...s}>
        <rect x="45" y="70" width="110" height="12" rx="4" fill={g} />
        <path d="M60 82 V140 M140 82 V140" />
        <path d="M18 60 V140 M18 100 H42 V140 M42 100 V80" />
        <path d="M182 60 V140 M182 100 H158 V140 M158 100 V80" />
      </g>
    ),
    linens: (
      <g {...s}>
        <path d="M35 60 H165 L175 140 H25 Z" fill="#fff" />
        <path d="M35 60 Q100 75 165 60" fill={g} />
        <path d="M60 85 L55 140 M100 88 V140 M140 85 L145 140" />
      </g>
    ),
    extras: (
      <g {...s}>
        <rect x="35" y="75" width="80" height="60" rx="8" fill={g} />
        <path d="M35 92 H115 M60 75 V65 H90 V75" />
        <path d="M150 40 V140 M120 60 Q150 25 180 60 Z" fill="#fff" />
      </g>
    ),
    heating: (
      <g {...s}>
        <path d="M70 30 H130 L120 45 H80 Z" fill={g} />
        <path d="M100 45 V130 M75 140 H125 L118 130 H82 Z" />
        <path d="M92 70 q8 -10 0 -18 M108 70 q8 -10 0 -18" stroke="#805311" />
      </g>
    ),
  };
  return (
    <svg viewBox="0 0 200 160" className={className} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <rect width="200" height="160" fill="#FFFAEF" />
      {art[category]}
    </svg>
  );
}
