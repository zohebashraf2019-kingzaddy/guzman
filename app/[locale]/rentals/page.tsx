import { Suspense } from "react";
import { RentalsBrowser } from "@/components/Lists";
import { dict, isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "en";
  return pageMeta(l, "/rentals", dict(l).rentals.title, dict(l).rentals.sub);
}

export default async function RentalsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = dict(isLocale(locale) ? locale : "en");
  return (
    <div className="wrap py-10">
      <h1 className="h-display text-4xl sm:text-5xl">{t.rentals.title}</h1>
      <p className="mt-2 max-w-2xl text-ink/70">{t.rentals.sub}</p>
      <Suspense fallback={<p className="mt-8">…</p>}>
        <RentalsBrowser />
      </Suspense>
    </div>
  );
}
