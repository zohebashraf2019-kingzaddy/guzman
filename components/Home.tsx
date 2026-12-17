"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { productBySlug } from "@/lib/catalog";
import { fmt } from "@/lib/i18n";
import { lineTotalCents } from "@/lib/pricing";
import { useCart, useHydrated } from "@/lib/store";
import { isPastDate, isValidISODate, nextSaturday, todayLA } from "@/lib/time";
import { Amount, SeatHelper } from "./Shop";
import { lp, useLocale, useOverrides, useT } from "./hooks";

/** True when the visitor prefers reduced motion or has data saver on. */
export function useQuietMedia() {
  const [quiet, setQuiet] = useState(true);
  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sd = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    setQuiet(rm || sd);
  }, []);
  return quiet;
}

export function HeroMedia() {
  const t = useT();
  const [view, setView] = useState<"day" | "night" | "video">("day");
  const quiet = useQuietMedia();
  const views = [
    { id: "day" as const, label: t.hero.day, thumb: "/gzm/tent-backyard.jpg" },
    { id: "night" as const, label: t.hero.night, thumb: "/gzm/tent-night.jpg" },
    { id: "video" as const, label: t.hero.video, thumb: "/gzm/video/dolphin-poster.jpg" },
  ];
  return (
    <div className="relative h-full min-h-[300px] bg-char">
      {view === "day" && <img src="/gzm/tent-backyard.jpg" alt={t.hero.altDay} className="absolute inset-0 h-full w-full object-cover object-[35%_50%]" fetchPriority="high" />}
      {view === "night" && <img src="/gzm/tent-night.jpg" alt={t.hero.altNight} className="absolute inset-0 h-full w-full object-cover object-[50%_55%]" />}
      {view === "video" && (
        <video
          className="absolute inset-0 h-full w-full object-contain"
          src="/gzm/video/dolphin.mp4"
          poster="/gzm/video/dolphin-poster.jpg"
          muted
          playsInline
          loop
          autoPlay={!quiet}
          controls
          preload="none"
          aria-label={t.hero.video}
        >
          <track kind="captions" src="/gzm/video/dolphin.en.vtt" srcLang="en" label="English" default />
          <track kind="captions" src="/gzm/video/dolphin.es.vtt" srcLang="es" label="Español" />
        </video>
      )}
      <div className="absolute bottom-3 left-3 right-3 flex gap-2" role="group" aria-label={t.hero.viewLabel}>
        {views.map((v) => (
          <button key={v.id} type="button" aria-label={v.label} aria-pressed={view === v.id} onClick={() => setView(v.id)} className={`flex min-h-[48px] min-w-[48px] items-center gap-2 rounded-full bg-ink/85 p-1 sm:pr-3 text-sm font-semibold text-ivory ring-2 backdrop-blur ${view === v.id ? "ring-gold" : "ring-transparent hover:ring-ivory/60"}`}>
            <img src={v.thumb} alt="" className="h-10 w-10 rounded-full object-cover" loading="lazy" />
            <span className="hidden sm:inline">{v.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function PlannerBar() {
  const t = useT();
  const l = useLocale();
  const router = useRouter();
  const event = useCart((s) => s.event);
  const setEvent = useCart((s) => s.setEvent);
  const setStep = useCart((s) => s.setPlanStep);
  const h = useHydrated();
  const [where, setWhere] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const id = useId();
  useEffect(() => {
    if (h) setWhere(event.zip || event.city || "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [h]);
  const minDate = h ? todayLA() : undefined;
  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (event.date && (!isValidISODate(event.date) || isPastDate(event.date))) return setErr(t.plan.err.pastDate);
    const w = where.trim();
    setEvent(/^\d{5}$/.test(w) ? { zip: w } : w ? { city: w } : {});
    setStep(0);
    router.push(lp(l, "/plan"));
  };
  return (
    <form onSubmit={onSubmit} className="wrap relative z-10 -mt-px" aria-label={t.planner.show}>
      <div className="grid gap-3 rounded-b-3xl border border-t-0 border-ink/10 bg-ivory p-4 shadow-sm md:grid-cols-[1fr_1fr_0.7fr_auto] md:items-end md:p-5">
        <div>
          <label htmlFor={`${id}-d`} className="label">{t.planner.date}</label>
          <input
            id={`${id}-d`}
            type="date"
            className="field"
            min={minDate}
            value={h ? event.date ?? "" : ""}
            aria-invalid={!!err}
            aria-describedby={err ? `${id}-e` : undefined}
            onChange={(e) => (setEvent({ date: e.target.value }), setErr(null))}
          />
          {!event.date && h && (
            <button type="button" className="mt-1 text-sm font-semibold text-bronze underline underline-offset-2" onClick={() => setEvent({ date: nextSaturday() })}>
              {l === "es" ? "Próximo sábado" : "Next Saturday"}
            </button>
          )}
        </div>
        <div>
          <label htmlFor={`${id}-w`} className="label">{t.planner.where}</label>
          <input id={`${id}-w`} className="field" value={where} onChange={(e) => setWhere(e.target.value)} placeholder={t.planner.wherePh} autoComplete="postal-code" />
        </div>
        <div>
          <label htmlFor={`${id}-g`} className="label">{t.planner.guests}</label>
          <input
            id={`${id}-g`}
            type="number"
            inputMode="numeric"
            min={1}
            max={2000}
            className="field"
            value={h && event.guests ? event.guests : ""}
            placeholder={t.planner.guestsPh}
            onChange={(e) => setEvent({ guests: e.target.value ? Math.max(0, parseInt(e.target.value, 10) || 0) : undefined })}
          />
        </div>
        <button type="submit" className="btn-dark h-[48px]">{t.planner.show}</button>
        {err && <p id={`${id}-e`} className="err md:col-span-4" role="alert">{err}</p>}
      </div>
    </form>
  );
}

const SPOTS = [
  { id: "tent", x: 30, y: 20 },
  { id: "lights", x: 70, y: 31 },
  { id: "heater", x: 54, y: 38 },
  { id: "seating", x: 63, y: 57 },
] as const;

export function SetupFeature() {
  const t = useT();
  const l = useLocale();
  const overrides = useOverrides();
  const [sel, setSel] = useState<(typeof SPOTS)[number]["id"]>("tent");
  const lines = useCart((s) => s.lines);
  const add = useCart((s) => s.addLine);
  const setOptions = useCart((s) => s.setOptions);
  const h = useHydrated();
  const pkgLine = h ? lines.find((x) => x.slug === "gzm-20x20-package") : undefined;
  const [style, setStyle] = useState<"rect" | "round">("rect");
  const current = (pkgLine?.options?.tableStyle as "rect" | "round" | undefined) ?? style;
  const p = productBySlug("gzm-20x20-package")!;
  const price = lineTotalCents({ key: "x", slug: p.slug, qty: 1, options: { tableStyle: current } }, overrides);
  const pick = (s: "rect" | "round") => (pkgLine ? setOptions(pkgLine.key, { tableStyle: s }) : setStyle(s));
  const spot = t.setup.hotspots[sel];

  return (
    <section className="bg-ink py-16 text-ivory on-dark" aria-labelledby="setup-h">
      <div className="wrap grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-start">
        <div>
          <p className="eyebrow !text-gold">{t.setup.listTitle}</p>
          <h2 id="setup-h" className="h-display mt-2 text-4xl sm:text-5xl">{t.setup.title}</h2>
          <p className="mt-2 text-ivory/80">{t.setup.sub}</p>
          <figure className="mt-6">
            <div className="relative overflow-hidden rounded-3xl">
              <img src="/gzm/tent-night.jpg" alt={t.hero.altNight} className="w-full" loading="lazy" />
              {SPOTS.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  aria-label={`${i + 1}. ${t.setup.hotspots[s.id].t}`}
                  aria-pressed={sel === s.id}
                  onClick={() => setSel(s.id)}
                  style={{ left: `${s.x}%`, top: `${s.y}%` }}
                  className={`absolute hidden h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 font-display text-lg font-extrabold sm:flex ${sel === s.id ? "border-ink bg-gold text-ink" : "hotspot-pulse border-gold bg-ink/80 text-gold"}`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <figcaption className="mt-2 text-sm text-ivory/70">{t.setup.example}</figcaption>
          </figure>
        </div>
        <div className="space-y-4 lg:pt-24">
          <ol className="grid gap-2 sm:grid-cols-2" aria-label={t.setup.listTitle}>
            {SPOTS.map((s, i) => (
              <li key={s.id}>
                <button type="button" aria-pressed={sel === s.id} onClick={() => setSel(s.id)} className={`flex min-h-[52px] w-full items-center gap-3 rounded-2xl border px-3 text-left font-semibold ${sel === s.id ? "border-gold bg-gold text-ink" : "border-ivory/20 hover:border-ivory/60"}`}>
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-display font-extrabold ${sel === s.id ? "bg-ink text-gold" : "bg-gold text-ink"}`}>{i + 1}</span>
                  {t.setup.hotspots[s.id].t}
                </button>
              </li>
            ))}
          </ol>
          <div className="rounded-2xl border border-ivory/15 p-4" aria-live="polite">
            <p className="font-display text-xl font-bold text-gold">{spot.t}</p>
            <p className="mt-1 text-ivory/85">{spot.d}</p>
          </div>
          <div className="rounded-3xl bg-ivory p-5 text-ink">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-display text-xl font-bold">{p.name[l]}</h3>
              <p className="text-right">
                <Amount cents={price} className="font-display text-3xl font-extrabold" />
                <span className="block text-sm text-ink/65">{t.setup.oneDay}</span>
              </p>
            </div>
            <fieldset className="mt-3">
              <legend className="label">{t.setup.tables}</legend>
              <div className="flex flex-wrap gap-2" role="radiogroup">
                <button type="button" role="radio" aria-checked={current === "rect"} className="chip" onClick={() => pick("rect")}>{t.setup.rect}</button>
                <button type="button" role="radio" aria-checked={current === "round"} className="chip" onClick={() => pick("round")}>{t.setup.round}</button>
              </div>
            </fieldset>
            <div className="mt-4 flex flex-wrap gap-2">
              {pkgLine ? (
                <Link href={lp(l, "/my-event")} className="btn-dark">✓ {t.setup.added}</Link>
              ) : (
                <button type="button" className="btn-gold" onClick={() => add(p.slug, 1, { tableStyle: current })}>{t.setup.start}</button>
              )}
              <Link href={lp(l, "/packages")} className="btn-line">{t.setup.viewPackage}</Link>
            </div>
            <div className="mt-4"><SeatHelper /></div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function VideoClip({ src, poster, title, captions }: { src: string; poster: string; title: string; captions?: { en: string; es: string } }) {
  const [broken, setBroken] = useState(false);
  return (
    <figure className="overflow-hidden rounded-2xl bg-ink">
      {broken ? (
        <img src={poster} alt={title} className="aspect-[9/16] w-full object-contain" loading="lazy" onError={(e) => ((e.target as HTMLImageElement).style.display = "none")} />
      ) : (
        <video className="aspect-[9/16] w-full object-contain" src={src} poster={poster} controls playsInline muted preload="none" aria-label={title} onError={() => setBroken(true)}>
          {captions && <track kind="captions" src={captions.en} srcLang="en" label="English" />}
          {captions && <track kind="captions" src={captions.es} srcLang="es" label="Español" />}
        </video>
      )}
      <figcaption className="px-3 py-2 text-sm text-ivory/85">{title}</figcaption>
    </figure>
  );
}

export function useFmt() {
  return fmt;
}
