import { ContactForm } from "@/components/ContactForm";
import { CopyButton, SmsWithCopy } from "@/components/Lists";
import { TentDivider } from "@/components/Brand";
import { BUSINESS } from "@/lib/business";
import { dict, isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "en";
  return pageMeta(l, "/contact", dict(l).nav.contact, dict(l).contact.sub);
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "en";
  const t = dict(l);
  return (
    <div className="wrap grid gap-10 py-10 lg:grid-cols-[1fr_380px]">
      <div>
        <h1 className="h-display text-4xl sm:text-5xl">{t.contact.title}</h1>
        <p className="mt-2 text-lg text-ink/75">{t.contact.sub}</p>
        <div className="mt-8"><ContactForm /></div>
      </div>
      <aside className="space-y-4 lg:pt-20">
        <div className="on-dark rounded-3xl bg-ink p-6 text-ivory">
          <h2 className="font-display text-xl font-bold text-gold">{t.contact.direct}</h2>
          <ul className="mt-4 space-y-3">
            <li><a href={BUSINESS.tel} className="btn-gold w-full">{t.bar.call} {BUSINESS.phoneDisplay}</a></li>
            <li className="flex flex-wrap gap-2 [&_.btn-line]:border-ivory/70 [&_.btn-line]:text-ivory"><SmsWithCopy body={t.home.smsDraft} label={`${t.bar.text} GZM`} dark={false} /></li>
            <li><a href={`mailto:${BUSINESS.email}`} className="break-all font-semibold underline">{BUSINESS.email}</a></li>
            <li className="[&_.btn-line]:border-ivory/70 [&_.btn-line]:text-ivory"><CopyButton text={BUSINESS.phoneDisplay} label={t.contact.copyNum} /></li>
          </ul>
          <div className="mt-5 flex flex-wrap gap-4 text-sm">
            <a href={BUSINESS.facebook} target="_blank" rel="noopener" className="underline">Facebook</a>
            <a href={BUSINESS.instagram} target="_blank" rel="noopener" className="underline">Instagram</a>
            <a href={BUSINESS.google} target="_blank" rel="noopener" className="underline">{t.home.google}</a>
          </div>
        </div>
        <div className="rounded-3xl bg-ivory p-6">
          <TentDivider className="mb-3 !justify-start" />
          <h2 className="font-display text-xl font-bold">{t.contact.area}</h2>
          <p className="mt-1 text-ink/75">{t.contact.areaTxt}</p>
        </div>
      </aside>
    </div>
  );
}
