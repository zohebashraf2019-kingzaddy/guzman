"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useMemo, useState } from "react";
import { CATEGORIES, matchesQuery, type CategoryId } from "@/lib/catalog";
import { fmt } from "@/lib/i18n";
import { smsHref } from "@/lib/business";
import { useCart, useHydrated } from "@/lib/store";
import { formatDate } from "@/lib/time";
import { ProductCard } from "./Shop";
import { lp, useCatalog, useLocale, useT } from "./hooks";

export function PopularRentals() {
  const catalog = useCatalog();
  const items = catalog.filter((p) => p.active && p.featured).slice(0, 4);
  return (
    <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((p) => (
        <ProductCard key={p.slug} p={p} />
      ))}
    </div>
  );
}

export function CopyButton({ text, label, className = "btn-line" }: { text: string; label: string; className?: string }) {
  const t = useT();
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
        } catch {
          const ta = document.createElement("textarea");
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          ta.remove();
        }
        setOk(true);
        setTimeout(() => setOk(false), 2000);
      }}
    >
      {ok ? `✓ ${t.common.copied}` : label}
      <span className="sr-only" aria-live="polite">{ok ? t.common.copied : ""}</span>
    </button>
  );
}

/** sms: link with an encoded draft plus a copy fallback for desktops without a messaging app. */
export function SmsWithCopy({ body, label, dark = true }: { body: string; label: string; dark?: boolean }) {
  const l = useLocale();
  return (
    <span className="inline-flex flex-wrap gap-2">
      <a href={smsHref(body)} className={dark ? "btn-dark" : "btn-gold"}>{label}</a>
      <CopyButton text={`${body}\n(775) 895-1228`} label={l === "es" ? "Copiar mensaje" : "Copy message"} />
    </span>
  );
}

type Sort = "featured" | "low" | "high";

export function RentalsBrowser() {
  const t = useT();
  const l = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const catalog = useCatalog();
  const event = useCart((s) => s.event);
  const h = useHydrated();
  const id = useId();
  const cat = (sp.get("cat") as CategoryId | null) ?? "";
  const sort = (sp.get("sort") as Sort | null) ?? "featured";
  const [q, setQ] = useState(sp.get("q") ?? "");
  const [drawer, setDrawer] = useState(false);

  const update = (patch: Record<string, string>) => {
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) v ? next.set(k, v) : next.delete(k);
    const s = next.toString();
    router.replace(`${pathname}${s ? `?${s}` : ""}`, { scroll: false });
  };
  // Keep search in the URL so Back restores it.
  useEffect(() => {
    const tm = setTimeout(() => {
      if ((sp.get("q") ?? "") !== q) update({ q });
    }, 250);
    return () => clearTimeout(tm);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);
  useEffect(() => setQ(sp.get("q") ?? ""), [sp]);

  const active = catalog.filter((p) => p.active);
  const searched = active.filter((p) => matchesQuery(p, q));
  const counts = useMemo(() => Object.fromEntries(CATEGORIES.map((c) => [c.id, searched.filter((p) => p.category === c.id).length])), [searched]);
  let items = searched.filter((p) => !cat || p.category === cat);
  if (sort === "low") items = [...items].sort((a, b) => a.priceCents - b.priceCents);
  if (sort === "high") items = [...items].sort((a, b) => b.priceCents - a.priceCents);
  if (sort === "featured") items = [...items].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
  const filtered = !!(cat || q || sort !== "featured");

  const Filters = (
    <div className="space-y-6">
      <fieldset>
        <legend className="label">{t.rentals.category}</legend>
        <div className="flex flex-col gap-1" role="radiogroup">
          {[{ id: "", name: { en: t.rentals.all, es: t.rentals.all } }, ...CATEGORIES].map((c) => (
            <button
              key={c.id || "all"}
              type="button"
              role="radio"
              aria-checked={cat === c.id}
              onClick={() => update({ cat: c.id })}
              className={`flex min-h-[44px] items-center justify-between rounded-xl px-3 text-left font-medium ${cat === c.id ? "bg-ink text-ivory" : "hover:bg-ivory"}`}
            >
              <span>{c.name[l]}</span>
              <span className={`text-sm ${cat === c.id ? "text-gold" : "text-ink/55"}`}>{c.id ? counts[c.id] : searched.length}</span>
            </button>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor={`${id}-sort`} className="label">{t.rentals.sort}</label>
        <select id={`${id}-sort`} className="field" value={sort} onChange={(e) => update({ sort: e.target.value === "featured" ? "" : e.target.value })}>
          <option value="featured">{t.rentals.sortFeatured}</option>
          <option value="low">{t.rentals.sortLow}</option>
          <option value="high">{t.rentals.sortHigh}</option>
        </select>
      </div>
      {filtered && (
        <button type="button" className="btn-line w-full" onClick={() => (setQ(""), router.replace(pathname, { scroll: false }))}>
          {t.rentals.clear}
        </button>
      )}
    </div>
  );

  return (
    <div className="mt-6 grid gap-8 lg:grid-cols-[250px_1fr]">
      <aside className="hidden lg:block" aria-label={t.rentals.filters}>{Filters}</aside>
      <div className="min-w-0">
        <nav aria-label={t.rentals.category} className="-mx-4 mb-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
          <ul className="flex gap-2">
            {[{ id: "", name: { en: t.rentals.all, es: t.rentals.all }, thumb: "" }, ...CATEGORIES].map((c) => (
              <li key={c.id || "all"} className="shrink-0">
                <button
                  type="button"
                  aria-pressed={cat === c.id}
                  onClick={() => update({ cat: c.id })}
                  className={`flex min-h-[52px] items-center gap-2 rounded-full border py-1 pl-1 pr-4 text-sm font-semibold ${cat === c.id ? "border-ink bg-ink text-ivory" : "border-ink/15 bg-white hover:border-ink"} ${c.id ? "" : "pl-4"}`}
                >
                  {c.thumb && <img src={c.thumb} alt="" className="h-10 w-10 rounded-full bg-white object-contain p-0.5" loading="lazy" />}
                  {c.name[l]}
                  <span className={cat === c.id ? "text-gold" : "text-ink/50"}>{c.id ? counts[c.id] : searched.length}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <label htmlFor={`${id}-q`} className="sr-only">{t.rentals.search}</label>
            <input id={`${id}-q`} type="search" className="field !pl-10" placeholder={t.rentals.searchPh} value={q} onChange={(e) => setQ(e.target.value)} />
            <svg className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/50" width="18" height="18" viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-4-4" />
            </svg>
          </div>
          <button type="button" className="btn-line lg:hidden" aria-expanded={drawer} aria-controls={`${id}-drawer`} onClick={() => setDrawer(true)}>
            {t.rentals.filters}{cat ? " · 1" : ""}
          </button>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
          <p aria-live="polite" className="font-semibold">{(items.length === 1 ? t.rentals.result1 : fmt(t.rentals.results, { n: items.length }))}</p>
          <p className="text-ink/70">
            {h && event.date ? (
              <>
                {fmt(t.rentals.forDate, { date: formatDate(event.date, l) })}
                {event.guests ? ` · ${fmt(t.rentals.forGuests, { n: event.guests })}` : ""} ·{" "}
              </>
            ) : (
              <>{t.rentals.noDate} · </>
            )}
            <Link href={lp(l, "/plan")} className="font-semibold underline">{t.rentals.changeDate}</Link>
          </p>
        </div>
        {items.length === 0 ? (
          <div className="mt-8 rounded-3xl bg-ivory p-8 text-center">
            <p className="font-display text-2xl font-bold">{t.rentals.empty}</p>
            <p className="mx-auto mt-2 max-w-md text-ink/70">{t.rentals.emptySub}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button type="button" className="btn-dark" onClick={() => (setQ(""), router.replace(pathname, { scroll: false }))}>{t.rentals.clear}</button>
              <a href={smsHref(`${l === "es" ? "Hola GZM, busco" : "Hi GZM, I’m looking for"}: ${q}`)} className="btn-line">{t.bar.text} GZM</a>
            </div>
          </div>
        ) : !filtered ? (
          <div className="mt-6 space-y-12">
            {CATEGORIES.map((c) => {
              const group = items.filter((p) => p.category === c.id);
              if (!group.length) return null;
              return (
                <section key={c.id} aria-labelledby={`${id}-${c.id}`}>
                  <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-ink pb-2">
                    <div className="flex items-center gap-3">
                      <img src={c.thumb} alt="" className="h-12 w-12 rounded-xl border border-ink/10 bg-white object-contain p-0.5" loading="lazy" />
                      <div>
                        <h2 id={`${id}-${c.id}`} className="font-display text-2xl font-bold">{c.name[l]}</h2>
                        <p className="text-sm text-ink/65">{c.blurb[l]}</p>
                      </div>
                    </div>
                    <button type="button" className="min-h-[44px] text-sm font-semibold underline underline-offset-4" onClick={() => update({ cat: c.id })}>
                      {(group.length === 1 ? t.rentals.result1 : fmt(t.rentals.results, { n: group.length }))} →
                    </button>
                  </div>
                  <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {group.map((p) => (
                      <ProductCard key={p.slug} p={p} />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((p) => (
              <ProductCard key={p.slug} p={p} />
            ))}
          </div>
        )}
      </div>
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-labelledby={`${id}-dt`} id={`${id}-drawer`} onKeyDown={(e) => e.key === "Escape" && setDrawer(false)}>
          <button type="button" className="absolute inset-0 bg-ink/50" aria-label={t.nav.close} onClick={() => setDrawer(false)} />
          <div className="absolute inset-y-0 right-0 flex w-[min(92vw,380px)] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-ink/10 p-4">
              <h2 id={`${id}-dt`} className="font-display text-xl font-bold">{t.rentals.filters}</h2>
              <button type="button" className="btn-line !px-4" onClick={() => setDrawer(false)} autoFocus>{t.nav.close}</button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">{Filters}</div>
            <div className="border-t border-ink/10 p-4">
              <button type="button" className="btn-gold w-full" onClick={() => setDrawer(false)}>{t.rentals.showResults} ({items.length})</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
