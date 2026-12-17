import { PlanWizard } from "@/components/Plan";
import { dict, isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "en";
  return pageMeta(l, "/plan", dict(l).plan.title);
}

export default async function PlanPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = dict(isLocale(locale) ? locale : "en");
  return (
    <div className="wrap py-10">
      <h1 className="h-display text-4xl sm:text-5xl">{t.plan.title}</h1>
      <PlanWizard />
    </div>
  );
}
