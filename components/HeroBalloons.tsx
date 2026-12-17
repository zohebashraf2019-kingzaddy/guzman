"use client";
import { useEffect, useRef } from "react";

const COLORS = ["#FFCB38", "#F5B800", "#FFE08A", "#C9962B"];

/** Gold balloons drifting up behind the hero text. Decorative: never blocks clicks,
 *  stays still under reduced motion, pauses when the tab is hidden. */
export function HeroBalloons({ count = 7 }: { count?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const g = c.getContext("2d");
    if (!g) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    type B = { x: number; y: number; s: number; vy: number; ph: number; sw: number; col: string };
    let W = 0, H = 0, raf = 0, last = 0, running = true;
    let parts: B[] = [];
    const make = (fresh: boolean): B => {
      const s = rnd(18, 32);
      return { x: rnd(0, W), y: fresh ? rnd(0, H) : H + s * 3, s, vy: rnd(14, 24), ph: rnd(0, 6.28), sw: rnd(8, 16), col: COLORS[Math.floor(Math.random() * COLORS.length)] };
    };
    const size = () => {
      const r = c.getBoundingClientRect(), d = window.devicePixelRatio || 1;
      W = r.width; H = r.height;
      c.width = W * d; c.height = H * d;
      g.setTransform(d, 0, 0, d, 0, 0);
      parts = Array.from({ length: W < 500 ? 4 : count }, () => make(true));
    };
    const balloon = (p: B, t: number) => {
      const x = p.x + Math.sin(t / 1600 + p.ph) * p.sw, y = p.y, s = p.s;
      g.globalAlpha = 0.5;
      g.strokeStyle = "rgba(255,250,239,.4)"; g.lineWidth = 1;
      g.beginPath(); g.moveTo(x, y + s * 1.15); g.bezierCurveTo(x - 6, y + s * 1.6, x + 6, y + s * 2.1, x - 2, y + s * 2.8); g.stroke();
      g.fillStyle = p.col;
      g.beginPath(); g.ellipse(x, y, s * 0.82, s, 0, 0, 6.283); g.fill();
      g.beginPath(); g.moveTo(x - 4, y + s * 1.12); g.lineTo(x + 4, y + s * 1.12); g.lineTo(x, y + s * 0.95); g.fill();
      g.fillStyle = "rgba(255,255,255,.5)";
      g.beginPath(); g.ellipse(x - s * 0.32, y - s * 0.38, s * 0.16, s * 0.28, -0.5, 0, 6.283); g.fill();
      g.globalAlpha = 1;
    };
    const draw = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
      g.clearRect(0, 0, W, H);
      parts.forEach((p, i) => {
        if (!reduce) { p.y -= p.vy * dt; if (p.y < -p.s * 3) parts[i] = make(false); }
        balloon(parts[i], t);
      });
    };
    const loop = (t: number) => { if (running) draw(t); raf = requestAnimationFrame(loop); };
    const onVis = () => { running = !document.hidden; last = performance.now(); };
    const ro = new ResizeObserver(size);
    ro.observe(c);
    size();
    if (reduce) draw(0); else raf = requestAnimationFrame(loop);
    document.addEventListener("visibilitychange", onVis);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener("visibilitychange", onVis); };
  }, [count]);
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}
