import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/ProductDetail";
import { PRODUCTS, productBySlug } from "@/lib/catalog";
import { isLocale, LOCALES } from "@/lib/i18n";
import { formatUSD } from "@/lib/pricing";
import { pageMeta, SITE_URL } from "@/lib/seo";

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => PRODUCTS.map((p) => ({ locale, slug: p.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const l = isLocale(locale) ? locale : "en";
  const p = productBySlug(slug);
  if (!p) return {};
  return pageMeta(l, `/rentals/${slug}`, p.name[l], `${p.name[l]} — ${formatUSD(p.priceCents, l)} ${p.unit[l]}. ${p.description[l]}`.slice(0, 160));
}

export default async function ProductPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const l = isLocale(locale) ? locale : "en";
  const p = productBySlug(slug);
  if (!p) notFound();
  // Truthful product data: a starting price offered for rent, no ratings or stock claims.
  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name[l],
    description: p.description[l],
    url: `${SITE_URL}/${l}/rentals/${p.slug}`,
    offers: { "@type": "Offer", priceCurrency: "USD", price: (p.priceCents / 100).toFixed(2), businessFunction: "http://purl.org/goodrelations/v1#LeaseOut", seller: { "@id": `${SITE_URL}/#business` } },
  };
  return (
    <>
      <ProductDetail slug={slug} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
