/* eslint-disable @next/next/no-img-element */
/** Original castle logo, cut out on a transparent background so it sits on white or black without a box. */
export function Logo({ className = "w-[112px]", priority = false }: { className?: string; priority?: boolean }) {
  return (
    <img
      src="/gzm/logo-clean.png"
      alt="GZM Party Rentals"
      width={611}
      height={465}
      draggable={false}
      className={`pointer-events-none block h-auto select-none ${className}`}
      fetchPriority={priority ? "high" : "auto"}
    />
  );
}

/** Three-peak tent line inspired by the logo. Decorative. */
export function TentDivider({ className = "", tone = "bronze" }: { className?: string; tone?: "bronze" | "gold" | "ink" }) {
  const color = tone === "gold" ? "#FFCB38" : tone === "ink" ? "#100E0A" : "#805311";
  return (
    <div className={`flex justify-center ${className}`} aria-hidden="true">
      <svg viewBox="0 0 240 28" width="240" height="28" fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M2 26 H58 L78 14 L94 26 L120 3 L146 26 L162 14 L182 26 H238" />
        <circle cx="120" cy="3" r="1.6" fill={color} stroke="none" />
      </svg>
    </div>
  );
}
