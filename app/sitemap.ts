import type { MetadataRoute } from "next";
import { PRODUCTS } from "@/lib/catalog";
import { SITE_URL } from "@/lib/seo";

const PATHS = ["", "/rentals", "/packages", "/gallery", "/plan", "/contact", "/rental-policy", "/rental-agreement", "/faq"];

export default function sitemap(): MetadataRoute.Sitemap {
  const all = [...PATHS, ...PRODUCTS.filter((p) => p.active).map((p) => `/rentals/${p.slug}`)];
  return all.map((path) => ({
    url: `${SITE_URL}/en${path}`,
    alternates: { languages: { en: `${SITE_URL}/en${path}`, es: `${SITE_URL}/es${path}` } },
  }));
}
