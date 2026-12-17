import { PrintButton } from "@/components/PrintButton";
import { BUSINESS } from "@/lib/business";
import { POLICY } from "@/lib/content";
import { dict, isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "en";
  return pageMeta(l, "/rental-policy", dict(l).policy.title);
}

export default async function PolicyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "en";
  const t = dict(l);
  return (
    <div className="wrap grid gap-10 py-10 lg:grid-cols-[240px_1fr]">
      <nav aria-label={t.policy.contents} className="no-print lg:sticky lg:top-24 lg:self-start">
        <p className="eyebrow">{t.policy.contents}</p>
        <ol className="mt-2 space-y-0.5 text-sm">
          {POLICY.map((s) => (
            <li key={s.id}><a href={`#${s.id}`} className="inline-flex min-h-[44px] items-center hover:underline">{s.title[l]}</a></li>
          ))}
        </ol>
      </nav>
      <article className="max-w-3xl">
        <h1 className="h-display text-4xl sm:text-5xl">{t.policy.title}</h1>
        <p className="mt-2 font-semibold">{t.policy.updated}</p>
        <div className="mt-4 rounded-2xl border-2 border-bronze bg-ivory p-4">
          <p className="font-semibold">{t.policy.summaryFlag}</p>
          {l === "es" && <p className="mt-2">{t.policy.spanishNote}</p>}
          <div className="no-print mt-3 flex flex-wrap gap-3">
            <a href={BUSINESS.originalPolicy} target="_blank" rel="noopener" className="btn-dark">{t.policy.original} ↗</a>
            <PrintButton label={t.policy.print} />
          </div>
        </div>
        {POLICY.map((s) => (
          <section key={s.id} id={s.id} className="mt-8 scroll-mt-28">
            <h2 className="font-display text-2xl font-bold">
              <a href={`#${s.id}`} className="inline-flex min-h-[44px] items-center hover:underline">{s.title[l]}</a>
            </h2>
            <p className="mt-2 text-lg text-ink/85">{s.body[l]}</p>
            {s.flag && (
              <p className="no-print mt-2 rounded-xl bg-gold/30 px-3 py-2 text-sm">
                <strong>{t.policy.review}:</strong> {s.flag}
              </p>
            )}
          </section>
        ))}
      </article>
    </div>
  );
}
