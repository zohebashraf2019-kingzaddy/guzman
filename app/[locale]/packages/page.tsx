/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { SetupFeature } from "@/components/Home";
import { productBySlug, RESOURCES, type ResourceId } from "@/lib/catalog";
import { dict, isLocale } from "@/lib/i18n";
import { formatUSD } from "@/lib/pricing";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "en";
  return pageMeta(l, "/packages", dict(l).packages.title, dict(l).packages.sub);
}

export default async function PackagesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "en";
  const t = dict(l);
  const p = productBySlug("gzm-20x20-package")!;
  return (
    <>
      <div className="wrap py-10">
        <h1 className="h-display text-4xl sm:text-5xl">{t.packages.title}</h1>
        <p className="mt-2 max-w-2xl text-lg text-ink/75">{t.packages.sub}</p>
        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <img src="/gzm/tent-backyard.jpg" alt={t.hero.altDay} className="w-full rounded-3xl object-cover" />
          <div>
            <h2 className="h-display text-3xl">{p.name[l]}</h2>
            <p className="mt-1"><span className="font-display text-4xl font-extrabold">{formatUSD(p.priceCents, l)}</span> <span className="text-ink/70">{p.unit[l]}</span></p>
            <p className="mt-3 text-ink/80">{p.description[l]}</p>
            <ul className="mt-4 divide-y divide-ink/10 border-y border-ink/10">
              {(Object.entries(p.components) as [ResourceId, number][]).map(([r, n]) => (
                <li key={r} className="flex justify-between py-2"><span>{n} × {RESOURCES[r][l]}</span><span className="text-sm font-semibold text-bronze">{t.common.included}</span></li>
              ))}
              <li className="flex justify-between py-2"><span>{l === "es" ? "Cambio a 4 mesas redondas de 60 pulg." : "Swap to 4 × 60 in round tables"}</span><span className="font-semibold">+{formatUSD(1600, l)}</span></li>
            </ul>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href={`/${l}/rentals/${p.slug}`} className="btn-gold">{t.rentals.details}</Link>
              <Link href={`/${l}/plan`} className="btn-line">{t.hero.build}</Link>
            </div>
            <p className="mt-4 text-sm text-ink/65">{t.packages.seasonal}</p>
          </div>
        </div>
      </div>
      <SetupFeature />
    </>
  );
}
