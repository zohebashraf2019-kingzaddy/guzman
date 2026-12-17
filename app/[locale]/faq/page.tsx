import Link from "next/link";
import { FAQ } from "@/lib/content";
import { dict, isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "en";
  return pageMeta(l, "/faq", dict(l).faq.title);
}

export default async function FaqPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "en";
  const t = dict(l);
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q[l], acceptedAnswer: { "@type": "Answer", text: f.a[l] } })) };
  return (
    <div className="wrap max-w-3xl py-10">
      <h1 className="h-display text-4xl sm:text-5xl">{t.faq.title}</h1>
      <div className="mt-8 divide-y divide-ink/10 border-y border-ink/10">
        {FAQ.map((f) => (
          <details key={f.id} id={f.id} className="group py-1">
            <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
              {f.q[l]}
              <span aria-hidden className="text-2xl text-bronze group-open:rotate-45">+</span>
            </summary>
            <p className="pb-5 text-ink/80">{f.a[l]}</p>
          </details>
        ))}
      </div>
      <Link href={`/${l}/rental-policy`} className="btn-dark mt-8">{t.faq.full}</Link>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </div>
  );
}
