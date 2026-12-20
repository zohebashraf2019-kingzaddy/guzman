/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { SetupFeature } from "@/components/Home";
import { AddToEvent } from "@/components/Shop";
import { productBySlug, RESOURCES, type Locale, type ResourceId } from "@/lib/catalog";
import { dict, isLocale } from "@/lib/i18n";
import { formatUSD } from "@/lib/pricing";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "en";
  return pageMeta(l, "/packages", dict(l).packages.title, dict(l).packages.sub);
}

const DEALS: { slug: string; image: string; badge: "deal" | "winter"; contain?: boolean; extra?: { en: string; es: string }[] }[] = [
  {
    slug: "bounce-party-package",
    image: "/gzm/products/bounce-party-package.jpg",
    badge: "deal",
    contain: true,
    extra: [{ en: "1 × 13×13 bounce house of your choice", es: "1 × brincolín de 13×13 a tu elección" }],
  },
  { slug: "gzm-20x20-package", image: "/gzm/real/tent-day.jpg", badge: "winter" },
  { slug: "set-rect-8", image: "/gzm/real/table-set-8.jpg", badge: "deal" },
];

function DealCard({ slug, image, badge, contain, extra, l }: (typeof DEALS)[number] & { l: Locale }) {
  const t = dict(l);
  const p = productBySlug(slug)!;
  const rows: string[] = [
    ...(extra ?? []).map((x) => x[l]),
    ...(Object.entries(p.components) as [ResourceId, number][]).map(([r, n]) => `${n} × ${RESOURCES[r][l]}`),
  ];
  if (slug === "gzm-20x20-package") rows.push(l === "es" ? "Propano incluido para el calentador" : "Propane included for the heater");
  return (
    <article className="card flex flex-col overflow-hidden">
      <div className="relative aspect-[4/3] overflow-hidden bg-white">
        <img src={image} alt={p.name[l]} className={`h-full w-full ${contain ? "object-contain p-4" : "object-cover"}`} loading="lazy" />
        <span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] ${badge === "winter" ? "bg-ink text-ivory" : "bg-gold text-ink"}`}>
          {badge === "winter" ? `❄ ${t.packages.winter}` : t.packages.deal}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 border-t border-ink/5 p-5">
        <h2 className="font-display text-2xl font-bold leading-tight">{p.name[l]}</h2>
        <p>
          <span className="font-display text-4xl font-extrabold">{formatUSD(p.priceCents, l)}</span>{" "}
          <span className="text-ink/70">{p.unit[l]}</span>
        </p>
        <div>
          <p className="text-sm font-semibold">{t.packages.includes}</p>
          <ul className="mt-1 divide-y divide-ink/10 border-y border-ink/10 text-[15px]">
            {rows.map((r) => (
              <li key={r} className="flex items-center gap-2 py-1.5"><span className="text-bronze" aria-hidden>✓</span>{r}</li>
            ))}
          </ul>
        </div>
        <div className="mt-auto pt-2">
          <AddToEvent p={p} compact />
          <Link href={`/${l}/rentals/${p.slug}`} className="mt-3 inline-flex min-h-[44px] items-center text-sm font-semibold underline">{t.rentals.details}</Link>
        </div>
      </div>
    </article>
  );
}

export default async function PackagesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "en";
  const t = dict(l);
  return (
    <>
      <div className="wrap py-10">
        <h1 className="h-display text-4xl sm:text-5xl">{t.packages.title}</h1>
        <p className="mt-2 max-w-2xl text-lg text-ink/75">{t.packages.sub}</p>
        <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {DEALS.map((d) => <DealCard key={d.slug} {...d} l={l} />)}
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-ivory p-5">
          <div>
            <p className="font-semibold">{t.packages.more}</p>
            <p className="mt-1 text-sm text-ink/70">
              {t.packages.agreementNote}{" "}
              <Link href={`/${l}/rental-agreement`} className="font-semibold underline">{t.agreement.nav}</Link>
            </p>
          </div>
          <Link href={`/${l}/contact`} className="btn-line">{t.packages.ask}</Link>
        </div>
      </div>
      <SetupFeature />
    </>
  );
}
