"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";

const SLIDES = [
  { src: "/gzm/hero-estate.jpg", pos: "object-[62%_55%]" },
  { src: "/gzm/real/tent-day.jpg", pos: "object-[50%_58%]" },
  { src: "/gzm/hero-lawn.jpg", pos: "object-[58%_55%]" },
];

/** Full-width photo banner behind the homepage headline. The two real GZM setup photos
 *  crossfade slowly with a gentle zoom. Holds on the first photo under reduced motion. */
export function HeroBanner({ alt }: { alt: string }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % SLIDES.length), 7000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <div className="absolute inset-0 overflow-hidden bg-ink">
      {SLIDES.map((s, n) => (
        <img
          key={s.src}
          src={s.src}
          alt={n === 0 ? alt : ""}
          aria-hidden={n === 0 ? undefined : true}
          fetchPriority={n === 0 ? "high" : "low"}
          loading={n === 0 ? "eager" : "lazy"}
          className={`hero-slide absolute inset-0 h-full w-full object-cover ${s.pos} transition-opacity duration-[1600ms] ease-out ${i === n ? "opacity-100" : "opacity-0"}`}
        />
      ))}
      {/* Darkening so the headline reads like the old site, plus a warm vignette for a richer look */}
      <div className="absolute inset-0 bg-ink/45" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(16,14,10,.55)_100%)]" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink/70 to-transparent" />
    </div>
  );
}
