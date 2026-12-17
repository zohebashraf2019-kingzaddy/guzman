"use client";
import { useParams } from "next/navigation";
import { dict, type Locale } from "@/lib/i18n";
import { useDemo } from "@/lib/demoStore";
import { PRODUCTS } from "@/lib/catalog";
import { effectiveProduct } from "@/lib/pricing";

export function useLocale(): Locale {
  const p = useParams<{ locale?: string }>();
  return p?.locale === "es" ? "es" : "en";
}
export function useT() {
  return dict(useLocale());
}
export const lp = (l: Locale, path = "") => `/${l}${path}`;

/** Catalog with the owner demo's rate / active / featured edits applied (same browser only). */
export function useCatalog() {
  const overrides = useDemo((s) => s.overrides);
  return PRODUCTS.map((p) => effectiveProduct(p.slug, overrides)!);
}
export function useOverrides() {
  return useDemo((s) => s.overrides);
}
