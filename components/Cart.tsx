"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RESOURCES, productBySlug, type ResourceId } from "@/lib/catalog";
import { mailtoHref, smsHref } from "@/lib/business";
import { dict, fmt, type Locale } from "@/lib/i18n";
import { effectiveProduct, formatUSD, lineTotalCents, subtotalCents, type CartLine, type PriceOverrides } from "@/lib/pricing";
import { useCart, useHydrated, type EventInfo } from "@/lib/store";
import { formatDate, formatTime } from "@/lib/time";
import { CopyButton } from "./Lists";
import { Amount, ProductMedia, QtyStepper, SeatHelper } from "./Shop";
import { lp, useLocale, useOverrides, useT } from "./hooks";

export function eventSummaryLines(e: EventInfo, l: Locale) {
  const t = dict(l);
  const out: string[] = [];
  if (e.eventType) out.push(`${t.plan.steps.type}: ${t.plan.types[e.eventType as keyof typeof t.plan.types] ?? e.eventType}`);
  if (e.date) out.push(`${t.plan.date}: ${formatDate(e.date, l)}${e.multiDay && e.endDate ? ` – ${formatDate(e.endDate, l)}` : ""}${e.startTime ? `, ${formatTime(e.startTime, l)}–${formatTime(e.endTime, l)}` : ""}`);
  if (e.city || e.zip) out.push(`${t.plan.steps.location}: ${[e.city, e.zip].filter(Boolean).join(" ")}`);
  if (e.guests) out.push(`${t.planner.guests}: ${e.guests}`);
  if (e.setting) out.push(`${t.plan.steps.setting}: ${e.setting === "indoor" ? t.plan.indoor : e.setting === "outdoor" ? t.plan.outdoor : t.plan.both}`);
  if (e.surface) out.push(`${t.plan.steps.surface}: ${t.plan.surfaces[e.surface as keyof typeof t.plan.surfaces] ?? e.surface}`);
  return out;
}

export function summaryText(e: EventInfo, lines: CartLine[], l: Locale, o?: PriceOverrides) {
  const t = dict(l);
  const rows = lines.map((x) => {
    const p = effectiveProduct(x.slug, o)!;
    const opt = p.variant ? p.variant.options.find((v) => v.id === x.options?.[p.variant!.id]) : undefined;
    return `• ${x.qty} × ${p.name[l]}${opt ? ` (${opt.label[l]})` : ""}${x.colorPref ? ` [${p.bannerOption ? "Banner: " : ""}${x.colorPref}]` : ""} — ${formatUSD(lineTotalCents(x, o), l)}`;
  });
  return [
    `GZM Party Rentals — ${t.cart.estimateTitle}`,
    ...eventSummaryLines(e, l),
    "",
    ...rows,
    "",
    `${t.cart.subtotal}: ${formatUSD(subtotalCents(lines, o), l)}`,
    `${Object.values(t.cart.pending).join(", ")}: ${t.cart.pendingVal}`,
  ].join("\n");
}

export function CartLines({ editable = true }: { editable?: boolean }) {
  const t = useT();
  const l = useLocale();
  const o = useOverrides();
  const lines = useCart((s) => s.lines);
  const { setQty, removeLine, setOptions, setColor } = useCart.getState();
  return (
    <ul className="divide-y divide-ink/10">
      {lines.map((x) => {
        const p = effectiveProduct(x.slug, o);
        if (!p) return null;
        const chosen = p.variant?.options.find((v) => v.id === x.options?.[p.variant!.id]);
        return (
          <li key={x.key} className="grid grid-cols-[72px_1fr] gap-4 py-4 sm:grid-cols-[96px_1fr_auto]">
            <div className="h-[72px] w-[72px] overflow-hidden rounded-xl bg-ivory sm:h-24 sm:w-24">
              <ProductMedia p={p} className="h-full w-full" />
            </div>
            <div className="min-w-0">
              <Link href={lp(l, `/rentals/${p.slug}`)} className="inline-flex min-h-[44px] items-center font-display text-lg font-bold hover:underline">{p.name[l]}</Link>
              <p className="text-sm text-ink/65">{formatUSD(p.priceCents, l)} {t.cart.each} · {p.unit[l]}</p>
              {p.variant && (
                <fieldset className="mt-2">
                  <legend className="text-sm font-semibold">{p.variant.label[l]}</legend>
                  <div className="mt-1 flex flex-wrap gap-2" role="radiogroup">
                    {p.variant.options.map((v) => (
                      <button key={v.id} type="button" role="radio" aria-checked={chosen?.id === v.id} disabled={!editable} className="chip !min-h-[44px] text-left" onClick={() => setOptions(x.key, { [p.variant!.id]: v.id })}>
                        {v.label[l]}
                      </button>
                    ))}
                  </div>
                  {!chosen && <p className="err" role="alert">{t.rentals.choose}</p>}
                </fieldset>
              )}
              {p.category === "packages" && (
                <ul className="mt-2 grid gap-x-4 text-sm text-ink/75 sm:grid-cols-2">
                  {(Object.entries(p.components) as [ResourceId, number][])
                    .map(([r, n]) => (chosen?.replaces?.[r] ? [r, n - (chosen.replaces[r] ?? 0)] : [r, n]) as [ResourceId, number])
                    .concat(Object.entries(chosen?.adds ?? {}) as [ResourceId, number][])
                    .filter(([, n]) => n > 0)
                    .map(([r, n]) => (
                      <li key={r}>✓ {n * x.qty} × {RESOURCES[r][l]} <span className="text-bronze">· {t.cart.included}</span></li>
                    ))}
                </ul>
              )}
              {(p.colorPreference || p.bannerOption) && (
                <label className="mt-2 block text-sm">
                  <span className="font-semibold">{p.bannerOption ? t.rentals.banner : t.rentals.colorPref}</span>
                  <input className="field mt-1 !min-h-[44px]" value={x.colorPref ?? ""} placeholder={p.bannerOption ? t.rentals.bannerPh : t.rentals.colorPh} onChange={(e) => setColor(x.key, e.target.value)} disabled={!editable} maxLength={60} />
                </label>
              )}
              {editable && (
                <div className="mt-3 flex flex-wrap items-center gap-3 sm:hidden">
                  <QtyStepper value={x.qty} onChange={(n) => setQty(x.key, n)} label={`${t.rentals.qty}: ${p.name[l]}`} />
                  <button type="button" className="min-h-[44px] px-2 text-sm font-semibold underline" onClick={() => removeLine(x.key)}>{t.cart.remove}</button>
                </div>
              )}
            </div>
            <div className="col-span-2 flex items-center justify-between gap-3 sm:col-span-1 sm:flex-col sm:items-end">
              {editable && (
                <div className="hidden items-center gap-3 sm:flex">
                  <QtyStepper value={x.qty} onChange={(n) => setQty(x.key, n)} label={`${t.rentals.qty}: ${p.name[l]}`} />
                </div>
              )}
              <Amount cents={lineTotalCents(x, o)} className="font-display text-xl font-bold" />
              {editable && <button type="button" className="hidden min-h-[44px] px-2 text-sm font-semibold underline sm:block" onClick={() => removeLine(x.key)}>{t.cart.remove}</button>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function UndoBar() {
  const t = useT();
  const l = useLocale();
  const last = useCart((s) => s.lastRemoved);
  const undo = useCart((s) => s.undoRemove);
  if (!last) return null;
  const p = productBySlug(last.line.slug);
  return (
    <div role="status" className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-char px-4 py-2 text-ivory">
      <span>{fmt(t.cart.removed, { name: p?.name[l] ?? "" })}</span>
      <button type="button" className="min-h-[44px] px-3 font-semibold text-gold underline" onClick={undo}>{t.cart.undo}</button>
    </div>
  );
}

export function Totals() {
  const t = useT();
  const o = useOverrides();
  const lines = useCart((s) => s.lines);
  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between gap-3 border-b border-ink/15 pb-3">
        <span className="font-semibold">{t.cart.subtotal}</span>
        <Amount cents={subtotalCents(lines, o)} className="font-display text-3xl font-extrabold" />
      </div>
      <div>
        <p className="text-sm font-semibold">{t.cart.pendingTitle}</p>
        <ul className="mt-1 space-y-1 text-sm">
          {Object.values(t.cart.pending).map((label) => (
            <li key={label} className="flex justify-between gap-3">
              <span>{label}</span>
              <span className="text-ink/60">{t.cart.pendingVal}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const ADDONS = ["heater-propane", "cooler", "generator", "linen-rect", "umbrella-9ft"];

export function MyEvent() {
  const t = useT();
  const l = useLocale();
  const o = useOverrides();
  const router = useRouter();
  const h = useHydrated();
  const lines = useCart((s) => s.lines);
  const event = useCart((s) => s.event);
  const add = useCart((s) => s.addLine);
  const setStep = useCart((s) => s.setPlanStep);
  if (!h) return <p className="py-10">…</p>;
  const text = summaryText(event, lines, l, o);
  const needsChoice = lines.some((x) => {
    const p = productBySlug(x.slug);
    return p?.variant && !x.options?.[p.variant.id];
  });

  if (!lines.length)
    return (
      <div className="mt-8 rounded-3xl bg-ivory p-10 text-center">
        <p className="font-display text-2xl font-bold">{t.cart.empty}</p>
        <p className="mt-2 text-ink/70">{t.cart.emptySub}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link href={lp(l, "/packages")} className="btn-gold">{t.nav.packages}</Link>
          <Link href={lp(l, "/rentals")} className="btn-line">{t.hero.browse}</Link>
        </div>
      </div>
    );

  const info = eventSummaryLines(event, l);
  return (
    <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
      <div>
        <div className="print-only mb-4">
          <p className="font-display text-2xl font-bold">GZM Party Rentals — {t.cart.estimateTitle}</p>
          <p>(775) 895-1228 · gzmpartyrentals@icloud.com</p>
        </div>
        <section className="rounded-3xl bg-ivory p-4" aria-labelledby="ev-h">
          <div className="flex items-center justify-between gap-3">
            <h2 id="ev-h" className="font-semibold">{t.cart.eventInfo}</h2>
            <Link href={lp(l, "/plan")} className="no-print min-h-[44px] content-center text-sm font-semibold underline" onClick={() => setStep(1)}>{t.cart.edit}</Link>
          </div>
          {info.length ? <ul className="mt-1 text-sm">{info.map((x) => <li key={x}>{x}</li>)}</ul> : <p className="text-sm text-ink/70">{t.rentals.noDate}</p>}
        </section>
        <CartLines />
        <UndoBar />
        <div className="no-print mt-6">
          <SeatHelper />
        </div>
        <section className="no-print mt-8" aria-labelledby="addon-h">
          <h2 id="addon-h" className="font-display text-xl font-bold">{t.cart.addons}</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {ADDONS.map((s) => effectiveProduct(s, o)!)
              .filter((p) => p.active && !lines.some((x) => x.slug === p.slug))
              .map((p) => (
                <li key={p.slug}>
                  <button type="button" className="chip" onClick={() => add(p.slug, 1)}>+ {p.name[l]} · {formatUSD(p.priceCents, l)}</button>
                </li>
              ))}
          </ul>
        </section>
      </div>
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-3xl border-2 border-ink p-5">
          <Totals />
          <button
            type="button"
            className="btn-gold no-print mt-5 w-full text-lg"
            disabled={needsChoice}
            onClick={() => {
              setStep(event.eventType && event.date && event.guests ? 7 : 0);
              router.push(lp(l, "/plan"));
            }}
          >
            {t.cart.checkoutCta} →
          </button>
          <p className="mt-2 text-xs text-ink/65">{t.cart.checkoutSteps}</p>
          {needsChoice && <p className="err">{t.rentals.choose}</p>}
          <p className="mt-3 text-sm text-ink/75">{t.cart.requestNote}</p>
          <div className="no-print mt-4 grid grid-cols-2 gap-2">
            <CopyButton text={text} label={t.cart.copy} className="btn-line !px-3 text-sm" />
            <button type="button" className="btn-line !px-3 text-sm" onClick={() => window.print()}>{t.cart.print}</button>
            <a className="btn-line !px-3 text-sm" href={smsHref(text)}>{t.cart.textDraft}</a>
            <a className="btn-line !px-3 text-sm" href={mailtoHref(`${t.cart.estimateTitle} — GZM`, text)}>{t.cart.emailDraft}</a>
          </div>
        </div>
      </aside>
    </div>
  );
}
