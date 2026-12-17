import { PRODUCTS, type Product, type ResourceId } from "./catalog";

export type CartLine = {
  key: string;
  slug: string;
  qty: number;
  /** e.g. { tableStyle: "round" } */
  options?: Record<string, string>;
  /** Free-text color preference, subject to GZM confirmation. */
  colorPref?: string;
};

export type PriceOverrides = Record<string, { priceCents?: number; active?: boolean; featured?: boolean }>;

export function effectiveProduct(slug: string, overrides?: PriceOverrides): Product | undefined {
  const p = PRODUCTS.find((x) => x.slug === slug);
  if (!p) return undefined;
  const o = overrides?.[slug];
  return o ? { ...p, priceCents: o.priceCents ?? p.priceCents, active: o.active ?? p.active, featured: o.featured ?? p.featured } : p;
}

export function lineExtraCents(p: Product, line: CartLine) {
  if (!p.variant) return 0;
  const chosen = p.variant.options.find((o) => o.id === line.options?.[p.variant!.id]);
  // Upgrade is charged once per package unit.
  return chosen ? chosen.extraCents * line.qty : 0;
}

export function lineTotalCents(line: CartLine, overrides?: PriceOverrides) {
  const p = effectiveProduct(line.slug, overrides);
  if (!p) return 0;
  return p.priceCents * line.qty + lineExtraCents(p, line);
}

export function subtotalCents(lines: CartLine[], overrides?: PriceOverrides) {
  return lines.reduce((s, l) => s + lineTotalCents(l, overrides), 0);
}

export function needsVariant(p: Product, line?: Pick<CartLine, "options">) {
  return !!p.variant && !line?.options?.[p.variant.id];
}

/** Physical components for one line, after variant swaps. */
export function expandLine(line: CartLine): Partial<Record<ResourceId, number>> {
  const p = PRODUCTS.find((x) => x.slug === line.slug);
  if (!p) return {};
  const per: Partial<Record<ResourceId, number>> = { ...p.components };
  if (p.variant) {
    const chosen = p.variant.options.find((o) => o.id === line.options?.[p.variant!.id]);
    if (chosen?.replaces) for (const [r, n] of Object.entries(chosen.replaces)) per[r as ResourceId] = (per[r as ResourceId] ?? 0) - (n ?? 0);
    if (chosen?.adds) for (const [r, n] of Object.entries(chosen.adds)) per[r as ResourceId] = (per[r as ResourceId] ?? 0) + (n ?? 0);
  }
  const out: Partial<Record<ResourceId, number>> = {};
  for (const [r, n] of Object.entries(per)) out[r as ResourceId] = (n ?? 0) * line.qty;
  return out;
}

/** Combines sets, packages and loose items into one physical need list. Zero entries are kept so a swap shows as 0. */
export function expandLines(lines: CartLine[]): Partial<Record<ResourceId, number>> {
  const out: Partial<Record<ResourceId, number>> = {};
  for (const l of lines) {
    const p = PRODUCTS.find((x) => x.slug === l.slug);
    // Surface released components (e.g. rectangular tables after the round upgrade) as explicit zeros.
    if (p) for (const r of Object.keys(p.components)) out[r as ResourceId] = out[r as ResourceId] ?? 0;
    for (const [r, n] of Object.entries(expandLine(l))) out[r as ResourceId] = (out[r as ResourceId] ?? 0) + (n ?? 0);
  }
  return out;
}

export function seatCount(lines: CartLine[]) {
  return lines.reduce((s, l) => s + (PRODUCTS.find((p) => p.slug === l.slug)?.seats ?? 0) * l.qty, 0);
}

/** Eight-chair sets suggested to close a seating gap. Never infers tent capacity. */
export function suggestedSets(guests: number, seats: number) {
  if (!guests || guests <= seats) return 0;
  return Math.ceil((guests - seats) / 8);
}

export function formatUSD(cents: number, locale: "en" | "es" = "en") {
  const whole = cents % 100 === 0;
  return new Intl.NumberFormat(locale === "es" ? "es-US" : "en-US", { style: "currency", currency: "USD", minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 }).format(cents / 100);
}
