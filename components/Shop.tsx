"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useId, useState } from "react";
import type { Product } from "@/lib/catalog";
import { fmt } from "@/lib/i18n";
import { formatUSD, seatCount, suggestedSets } from "@/lib/pricing";
import { useCart, useHydrated } from "@/lib/store";
import { Illustration } from "./Illustration";
import { lp, useLocale, useT } from "./hooks";

export function QtyStepper({ value, onChange, label, min = 1, max = 999 }: { value: number; onChange: (n: number) => void; label: string; min?: number; max?: number }) {
  const id = useId();
  return (
    <div className="inline-flex items-center rounded-full border border-ink/25" role="group" aria-labelledby={id}>
      <span id={id} className="sr-only">{label}</span>
      <button type="button" className="h-11 w-11 rounded-full text-xl font-bold hover:bg-ivory disabled:opacity-40" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={`− ${label}`}>
        −
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}
        aria-label={label}
        onChange={(e) => {
          const n = parseInt(e.target.value, 10);
          if (!Number.isNaN(n)) onChange(Math.max(min, Math.min(max, n)));
        }}
        className="h-11 w-12 bg-transparent text-center font-semibold [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
      />
      <button type="button" className="h-11 w-11 rounded-full text-xl font-bold hover:bg-ivory disabled:opacity-40" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={`+ ${label}`}>
        +
      </button>
    </div>
  );
}

/** Amount that animates only when it changes. */
export function Amount({ cents, className = "" }: { cents: number; className?: string }) {
  const l = useLocale();
  return (
    <span className={`inline-block overflow-hidden align-bottom ${className}`} aria-live="polite">
      <span key={cents} className="amount-anim">{formatUSD(cents, l)}</span>
    </span>
  );
}

export function AddToEvent({ p, compact = false }: { p: Product; compact?: boolean }) {
  const t = useT();
  const l = useLocale();
  const add = useCart((s) => s.addLine);
  const [qty, setQty] = useState(1);
  const [variant, setVariant] = useState<string | undefined>(undefined);
  const [color, setColor] = useState("");
  const [done, setDone] = useState(false);
  const [err, setErr] = useState(false);
  const gid = useId();
  const submit = () => {
    if (p.variant && !variant) {
      setErr(true);
      return;
    }
    add(p.slug, qty, p.variant && variant ? { [p.variant.id]: variant } : undefined, color.trim() || undefined);
    setDone(true);
    setTimeout(() => setDone(false), 2200);
  };
  return (
    <div className="space-y-3">
      {p.variant && (
        <fieldset aria-describedby={err ? `${gid}-e` : undefined}>
          <legend className="label">{p.variant.label[l]}</legend>
          <div className="flex flex-wrap gap-2" role="radiogroup">
            {p.variant.options.map((o) => (
              <button key={o.id} type="button" role="radio" aria-checked={variant === o.id} className="chip !text-left" onClick={() => (setVariant(o.id), setErr(false))}>
                {o.label[l]}
              </button>
            ))}
          </div>
          {err && <p id={`${gid}-e`} className="err" role="alert">{t.rentals.choose}</p>}
        </fieldset>
      )}
      {p.colorPreference && !compact && (
        <div>
          <label htmlFor={`${gid}-c`} className="label">{t.rentals.colorPref}</label>
          <input id={`${gid}-c`} className="field" value={color} onChange={(e) => setColor(e.target.value)} placeholder={t.rentals.colorPh} maxLength={60} />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <QtyStepper value={qty} onChange={setQty} label={`${t.rentals.qty}: ${p.name[l]}`} max={p.category === "packages" ? 3 : 999} />
        <button type="button" className={done ? "btn-dark" : "btn-gold"} onClick={submit}>
          {done ? `✓ ${t.rentals.added}` : t.rentals.add}
        </button>
      </div>
      <p className="sr-only" aria-live="polite">{done ? `${p.name[l]} — ${t.rentals.added}` : ""}</p>
    </div>
  );
}

export function ProductMedia({ p, className = "" }: { p: Product; className?: string }) {
  const l = useLocale();
  const m = p.media[0];
  if (!m) return <Illustration category={p.category} className={className} label={p.name[l]} />;
  const src = m.kind === "photo" ? m.src : m.poster;
  return <img src={src} alt={m.alt[l]} className={`object-cover ${className}`} loading="lazy" decoding="async" />;
}

export function ProductCard({ p }: { p: Product }) {
  const t = useT();
  const l = useLocale();
  return (
    <article className="card group flex flex-col overflow-hidden">
      <Link href={lp(l, `/rentals/${p.slug}`)} className="block aspect-[4/3] overflow-hidden bg-ivory" tabIndex={-1} aria-hidden>
        <ProductMedia p={p} className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]" />
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-display text-lg font-bold leading-tight">
          <Link href={lp(l, `/rentals/${p.slug}`)} className="inline-flex min-h-[44px] items-center hover:underline">{p.name[l]}</Link>
        </h3>
        <p className="mt-1 text-ink/70">
          <span className="text-sm">{t.rentals.from} </span>
          <span className="font-display text-xl font-bold text-ink">{formatUSD(p.priceCents, l)}</span>
          <span className="text-sm"> {p.unit[l]}</span>
        </p>
        <div className="mt-auto pt-4">
          <AddToEvent p={p} compact />
          <Link href={lp(l, `/rentals/${p.slug}`)} className="mt-2 inline-flex min-h-[44px] items-center text-sm font-semibold underline underline-offset-4">
            {t.rentals.details}
          </Link>
        </div>
      </div>
    </article>
  );
}

/** Running seat count with a plain-language shortfall. Asks before adding anything. */
export function SeatHelper({ dark = false }: { dark?: boolean }) {
  const t = useT();
  const lines = useCart((s) => s.lines);
  const guests = useCart((s) => s.event.guests) ?? 0;
  const add = useCart((s) => s.addLine);
  const h = useHydrated();
  if (!h) return null;
  const seats = seatCount(lines);
  const n = suggestedSets(guests, seats);
  return (
    <div className={`rounded-2xl p-4 ${dark ? "bg-char text-ivory" : "bg-ivory"}`}>
      <p className="font-semibold" aria-live="polite">
        {guests ? fmt(t.setup.seatsOf, { seats, guests }) : `${seats} ${t.setup.seats}`}
      </p>
      {n > 0 && (
        <div className="mt-2">
          <p>{fmt(t.setup.shortfall, { seats, guests, n, cover: n * 8 })}</p>
          <button type="button" className={`${dark ? "btn-gold" : "btn-dark"} mt-3`} onClick={() => add("set-rect-8", n)}>
            {fmt(t.setup.addSets, { n })} · {formatUSD(2000 * n)}
          </button>
        </div>
      )}
      <p className={`mt-2 text-sm ${dark ? "text-ivory/70" : "text-ink/65"}`}>{t.setup.noTentNote}</p>
    </div>
  );
}
