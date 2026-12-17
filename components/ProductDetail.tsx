"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useState } from "react";
import { RESOURCES, categoryName, type ResourceId } from "@/lib/catalog";
import { formatUSD } from "@/lib/pricing";
import { AddToEvent, ProductCard } from "./Shop";
import { Illustration } from "./Illustration";
import { lp, useCatalog, useLocale, useT } from "./hooks";

export function ProductDetail({ slug }: { slug: string }) {
  const t = useT();
  const l = useLocale();
  const catalog = useCatalog();
  const p = catalog.find((x) => x.slug === slug)!;
  const [i, setI] = useState(0);
  const m = p.media[i];
  const related = catalog.filter((x) => x.active && x.slug !== p.slug && (x.category === p.category || x.featured)).slice(0, 3);

  return (
    <div className="wrap py-8">
      <nav aria-label="Breadcrumb" className="text-sm">
        <Link href={lp(l, `/rentals?cat=${p.category}`)} className="inline-flex min-h-[44px] items-center font-semibold underline underline-offset-4">← {categoryName(p.category, l)}</Link>
      </nav>
      <div className="mt-2 grid gap-10 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <div className="overflow-hidden rounded-3xl border border-ink/10 bg-ivory">
            {!m ? (
              <figure>
                <Illustration category={p.category} className="aspect-[4/3] w-full" label={p.name[l]} />
                <figcaption className="px-4 py-2 text-sm text-ink/65">{t.product.illustration}</figcaption>
              </figure>
            ) : m.kind === "photo" ? (
              <img src={m.src} alt={m.alt[l]} className={`aspect-[4/3] w-full ${m.cutout ? "bg-white object-contain p-6" : "object-cover"}`} />
            ) : (
              <video className="mx-auto aspect-[9/16] max-h-[640px] bg-ink object-contain" src={m.src} poster={m.poster} controls playsInline muted preload="none" aria-label={m.alt[l]}>
                {m.captions && <track kind="captions" src={m.captions.en} srcLang="en" label="English" default={l === "en"} />}
                {m.captions && <track kind="captions" src={m.captions.es} srcLang="es" label="Español" default={l === "es"} />}
              </video>
            )}
          </div>
          {p.media.length > 1 && (
            <div className="mt-3 flex gap-2" role="group" aria-label="Media">
              {p.media.map((x, k) => (
                <button key={k} type="button" aria-pressed={k === i} onClick={() => setI(k)} className={`h-16 w-16 overflow-hidden rounded-xl border border-ink/10 bg-white ring-2 ${k === i ? "ring-ink" : "ring-transparent"}`}>
                  <img src={x.kind === "photo" ? x.src : x.poster} alt={`${x.alt[l]}${x.kind === "video" ? " (video)" : ""}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
          {m && !(m.kind === "photo" && m.cutout) && <p className="mt-2 text-sm text-ink/60">{t.product.photoNote}</p>}

          <section className="mt-8">
            <h2 className="font-display text-2xl font-bold">{t.product.setupQs}</h2>
            {p.setupQuestions.length ? (
              <ul className="mt-3 space-y-2">
                {p.setupQuestions.map((q) => (
                  <li key={q} className="flex gap-3 rounded-2xl bg-ivory p-3">
                    <span aria-hidden className="text-bronze">◆</span>
                    {t.product.q[q]}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-ink/70">{t.product.sizeUnknown}</p>
            )}
          </section>
        </div>

        <div id="add" className="lg:sticky lg:top-24 lg:self-start">
          <p className="eyebrow">{categoryName(p.category, l)}</p>
          <h1 className="h-display mt-1 text-4xl">{p.name[l]}</h1>
          <p className="mt-2">
            <span className="text-sm text-ink/70">{t.rentals.from} </span>
            <span className="font-display text-3xl font-extrabold">{formatUSD(p.priceCents, l)}</span>
            <span className="text-ink/70"> {p.unit[l]}</span>
          </p>
          <p className="mt-4 text-lg text-ink/85">{p.description[l]}</p>

          {p.category === "packages" && (
            <section className="mt-5 rounded-2xl border border-ink/10 p-4">
              <h2 className="font-semibold">{t.product.included}</h2>
              <ul className="mt-2 space-y-1">
                {(Object.entries(p.components) as [ResourceId, number][]).map(([r, n]) => (
                  <li key={r} className="flex justify-between gap-3">
                    <span>{n} × {RESOURCES[r][l]}</span>
                    <span className="text-sm font-semibold text-bronze">{t.common.included}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <dl className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-ivory p-3">
              <dt className="text-sm font-semibold">{t.product.size}</dt>
              <dd className="mt-0.5">{p.unitSize?.[l] ?? t.product.sizeUnknown}</dd>
            </div>
            <div className="rounded-2xl bg-ivory p-3">
              <dt className="text-sm font-semibold">{t.product.clearance}</dt>
              <dd className="mt-0.5 text-sm">{t.product.clearanceTxt}</dd>
            </div>
          </dl>

          <div className="mt-6 rounded-3xl border-2 border-ink p-4">
            <AddToEvent p={p} />
          </div>
          <p className="mt-3 text-sm text-ink/65">{t.cart.requestNote}</p>
        </div>
      </div>

      <section className="mt-16" aria-labelledby="rel-h">
        <h2 id="rel-h" className="h-display text-3xl">{t.product.related}</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((x) => (
            <ProductCard key={x.slug} p={x} />
          ))}
        </div>
      </section>

      {/* Mobile sticky add action, sits above the action bar */}
      <div className="no-print fixed inset-x-0 bottom-[56px] z-30 border-t border-ink/10 bg-white/95 px-4 py-2 backdrop-blur md:hidden">
        <a href="#add" className="btn-gold w-full">{t.rentals.add} · {formatUSD(p.priceCents, l)}</a>
      </div>
    </div>
  );
}
