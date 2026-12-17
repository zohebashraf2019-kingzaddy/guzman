import { MyEvent } from "@/components/Cart";
import { dict, isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "en";
  return { ...pageMeta(l, "/my-event", dict(l).cart.title), robots: { index: false, follow: false } };
}

export default async function MyEventPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = dict(isLocale(locale) ? locale : "en");
  return (
    <div className="wrap py-10">
      <h1 className="h-display text-4xl sm:text-5xl">{t.cart.title}</h1>
      <MyEvent />
    </div>
  );
}
