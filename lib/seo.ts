import type { Metadata } from "next";
import { BUSINESS } from "./business";
import { dict, type Locale } from "./i18n";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://gzmpartyrentals.com").replace(/\/$/, "");
export const IS_PREVIEW = process.env.NEXT_PUBLIC_SITE_MODE !== "production";

export function pageMeta(locale: Locale, path: string, title?: string, description?: string): Metadata {
  const d = dict(locale);
  const t = title ? `${title} | GZM Party Rentals` : d.meta.title;
  const desc = description || d.meta.description;
  return {
    title: t,
    description: desc,
    metadataBase: new URL(SITE_URL),
    alternates: {
      canonical: `/${locale}${path}`,
      languages: { en: `/en${path}`, es: `/es${path}`, "x-default": `/en${path}` },
    },
    openGraph: { title: t, description: desc, url: `/${locale}${path}`, siteName: "GZM Party Rentals", locale: locale === "es" ? "es_US" : "en_US", type: "website", images: [{ url: "/gzm/tent-backyard.jpg", width: 1310, height: 1018 }] },
    robots: IS_PREVIEW ? { index: false, follow: false } : { index: true, follow: true },
  };
}

/** LocalBusiness with a service area and no street address (none verified). */
export function localBusinessJsonLd(locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${SITE_URL}/#business`,
    name: BUSINESS.name,
    description: dict(locale).meta.description,
    url: `${SITE_URL}/${locale}`,
    telephone: BUSINESS.phoneE164,
    email: BUSINESS.email,
    image: `${SITE_URL}/gzm/tent-backyard.jpg`,
    logo: `${SITE_URL}/gzm/logo-clean.png`,
    knowsLanguage: ["en", "es"],
    areaServed: [
      { "@type": "City", name: "Reno", containedInPlace: { "@type": "State", name: "Nevada" } },
      { "@type": "City", name: "Sparks", containedInPlace: { "@type": "State", name: "Nevada" } },
      { "@type": "AdministrativeArea", name: "Northern Nevada" },
    ],
    sameAs: [BUSINESS.facebook, BUSINESS.instagram],
  };
}
