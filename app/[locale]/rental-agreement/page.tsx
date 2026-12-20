import Link from "next/link";
import { AgreementText } from "@/components/Agreement";
import { PrintButton } from "@/components/PrintButton";
import { AGREEMENT_META } from "@/lib/agreement";
import { dict, isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "en";
  return pageMeta(l, "/rental-agreement", dict(l).agreement.heading, dict(l).agreement.sub);
}

export default async function AgreementPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "en";
  const t = dict(l);
  return (
    <div className="wrap py-10">
      <article className="mx-auto max-w-3xl">
        <p className="eyebrow">GZM Party Rentals</p>
        <h1 className="h-display text-4xl sm:text-5xl">{t.agreement.heading}</h1>
        <p className="mt-2 text-sm text-ink/60">{AGREEMENT_META.version[l]}</p>
        <p className="mt-4 text-lg text-ink/80">{AGREEMENT_META.intro[l]}</p>
        <div className="no-print mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-ivory p-4">
          <p className="flex-1 text-sm">{t.agreement.pageNote}</p>
          <PrintButton label={t.agreement.print} />
          <Link href={`/${l}/plan`} className="btn-gold">{t.hero.build}</Link>
        </div>
        <div className="mt-8">
          <AgreementText l={l} />
        </div>
        <div className="mt-10 grid gap-6 border-t border-ink/15 pt-6 sm:grid-cols-2">
          <p>{t.agreement.signedAs}: ______________________</p>
          <p>{t.agreement.date}: ______________________</p>
        </div>
      </article>
    </div>
  );
}
