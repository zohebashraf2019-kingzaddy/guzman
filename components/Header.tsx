"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BUSINESS } from "@/lib/business";
import { CATEGORIES } from "@/lib/catalog";
import { useCart, useHydrated } from "@/lib/store";
import { Logo } from "./Brand";
import { lp, useCatalog, useLocale, useT } from "./hooks";

export function LangSwitch({ className = "" }: { className?: string }) {
  const l = useLocale();
  const path = usePathname() || "/en";
  const router = useRouter();
  const go = (to: "en" | "es") => {
    if (to === l) return;
    document.cookie = `gzm-lang=${to}; path=/; max-age=31536000; samesite=lax`;
    const rest = path.replace(/^\/(en|es)/, "");
    router.push(`/${to}${rest}${window.location.search}${window.location.hash}`, { scroll: false });
  };
  return (
    <div className={`inline-flex rounded-full border border-current/30 p-0.5 text-sm ${className}`} role="group" aria-label="Language / Idioma">
      {(["en", "es"] as const).map((x) => (
        <button key={x} type="button" lang={x} aria-pressed={l === x} onClick={() => go(x)} className={`min-h-[44px] min-w-[44px] rounded-full px-3 font-semibold ${l === x ? "bg-gold text-ink" : "opacity-80 hover:opacity-100"}`}>
          {x === "en" ? "English" : "Español"}
        </button>
      ))}
    </div>
  );
}

export function CartCount() {
  const lines = useCart((s) => s.lines);
  const h = useHydrated();
  const n = h ? lines.reduce((s, l) => s + l.qty, 0) : 0;
  return (
    <span aria-hidden={n === 0} className={`ml-1 inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-xs font-bold ${n ? "bg-gold text-ink" : "bg-ink/10 text-ink/60"}`}>
      {n}
    </span>
  );
}

export function Header() {
  const t = useT();
  const l = useLocale();
  const path = usePathname();
  const [mega, setMega] = useState(false);
  const [mobile, setMobile] = useState(false);
  const megaRef = useRef<HTMLDivElement>(null);
  const catalog = useCatalog();
  const lines = useCart((s) => s.lines);
  const h = useHydrated();
  const count = h ? lines.reduce((s, x) => s + x.qty, 0) : 0;

  useEffect(() => {
    setMega(false);
    setMobile(false);
  }, [path]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && (setMega(false), setMobile(false));
    const onClick = (e: MouseEvent) => megaRef.current && !megaRef.current.contains(e.target as Node) && setMega(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  const links = [
    { href: "/packages", label: t.nav.packages },
    { href: "/gallery", label: t.nav.gallery },
    { href: "/faq", label: t.nav.faq },
    { href: "/rental-policy", label: t.nav.policy },
    { href: "/contact", label: t.nav.contact },
  ];
  const active = (href: string) => path?.startsWith(lp(l, href));
  const counts = (id: string) => catalog.filter((p) => p.active && p.category === id).length;

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-full focus:bg-gold focus:px-4 focus:py-2 focus:font-semibold">
        {t.nav.skip}
      </a>
      {/* Service strip */}
      <div className="on-dark bg-ink text-ivory">
        <div className="wrap flex min-h-[44px] items-center justify-between gap-3 text-sm">
          <p className="hidden truncate md:block">
            <span className="text-gold">●</span> {t.strip.area} · <span lang="es">{t.strip.spanish}</span>
          </p>
          <p className="truncate md:hidden" lang="es">{t.strip.spanish}</p>
          <div className="flex items-center gap-2">
            <LangSwitch />
            <a href={BUSINESS.tel} className="hidden min-h-[44px] items-center gap-1.5 px-2 font-semibold text-gold hover:underline sm:inline-flex">
              <PhoneIcon /> {BUSINESS.phoneDisplay}
            </a>
          </div>
        </div>
      </div>
      {/* Masthead */}
      <header className="sticky top-0 z-40 border-b border-ink/10 bg-white/95 backdrop-blur-sm supports-[backdrop-filter]:bg-white/90">
        <div className="wrap flex h-[72px] items-center justify-between gap-4">
          <Link
            href={lp(l)}
            scroll
            draggable={false}
            className="-ml-2 flex h-[72px] shrink-0 cursor-pointer items-center rounded-xl px-2 hover:bg-ivory/70"
            aria-label={`GZM Party Rentals — ${t.nav.home}`}
            onClick={(e) => {
              // Already on the homepage: Next won't navigate, so scroll back to the top ourselves.
              if (window.location.pathname.replace(/\/$/, "") === lp(l)) {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
              setMobile(false);
            }}
          >
            <Logo className="w-[84px] sm:w-[96px]" priority />
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            <div ref={megaRef} className="relative">
              <button
                type="button"
                aria-expanded={mega}
                aria-controls="mega"
                onClick={() => setMega((v) => !v)}
                className={`inline-flex min-h-[44px] items-center gap-1 rounded-full px-3.5 font-semibold hover:bg-ivory ${active("/rentals") ? "text-bronze" : ""}`}
              >
                {t.nav.rentals}
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden className={mega ? "rotate-180" : ""}>
                  <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="2" fill="none" />
                </svg>
              </button>
              {mega && (
                <div id="mega" className="absolute left-1/2 top-full mt-2 w-[760px] -translate-x-1/2 rounded-3xl border border-ink/10 bg-white p-5 shadow-2xl">
                  <ul className="grid grid-cols-3 gap-3">
                    {CATEGORIES.map((c) => (
                      <li key={c.id}>
                        <Link href={c.id === "packages" ? lp(l, "/packages") : lp(l, `/rentals?cat=${c.id}`)} className="group flex items-center gap-3 rounded-2xl p-2 hover:bg-ivory">
                          <span className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-ink/10 bg-white">
                            <img src={c.thumb} alt="" className="h-full w-full bg-white object-contain p-1" loading="lazy" />
                          </span>
                          <span>
                            <span className="block font-semibold group-hover:underline">{c.name[l]}</span>
                            <span className="block text-sm text-ink/65">{counts(c.id)} · {c.blurb[l]}</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 flex justify-between border-t border-ink/10 pt-4">
                    <Link href={lp(l, "/rentals")} className="font-semibold underline underline-offset-4">{t.nav.allRentals}</Link>
                    <Link href={lp(l, "/plan")} className="font-semibold text-bronze underline underline-offset-4">{t.hero.build} →</Link>
                  </div>
                </div>
              )}
            </div>
            {links.map((x) => (
              <Link key={x.href} href={lp(l, x.href)} aria-current={active(x.href) ? "page" : undefined} className={`inline-flex min-h-[44px] items-center rounded-full px-3.5 font-semibold hover:bg-ivory ${active(x.href) ? "text-bronze" : ""}`}>
                {x.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link href={lp(l, "/my-event")} className="btn-gold !px-4" aria-label={`${t.nav.myEvent}, ${count} ${t.nav.items}`}>
              <BagIcon /> <span className="hidden sm:inline">{t.nav.myEvent}</span>
              <CartCount />
            </Link>
            <button type="button" className="btn-line !px-4 lg:hidden" aria-expanded={mobile} aria-controls="mobile-nav" onClick={() => setMobile((v) => !v)}>
              {mobile ? t.nav.close : t.nav.menu}
            </button>
          </div>
        </div>
        {mobile && (
          <nav id="mobile-nav" aria-label="Mobile" className="max-h-[calc(100vh-120px)] overflow-y-auto border-t border-ink/10 bg-white lg:hidden">
            <div className="wrap py-4">
              <p className="eyebrow mb-2">{t.nav.rentals}</p>
              <ul className="grid grid-cols-2 gap-2">
                {CATEGORIES.map((c) => (
                  <li key={c.id}>
                    <Link href={c.id === "packages" ? lp(l, "/packages") : lp(l, `/rentals?cat=${c.id}`)} className="flex min-h-[56px] items-center gap-2 rounded-xl bg-ivory p-1.5 pr-3 font-semibold">
                      <img src={c.thumb} alt="" className="h-11 w-11 shrink-0 rounded-lg bg-white object-contain p-0.5" loading="lazy" />
                      {c.name[l]}
                    </Link>
                  </li>
                ))}
              </ul>
              <ul className="mt-4 divide-y divide-ink/10">
                <li><Link href={lp(l, "/rentals")} className="flex min-h-[48px] items-center font-semibold">{t.nav.allRentals}</Link></li>
                {links.map((x) => (
                  <li key={x.href}><Link href={lp(l, x.href)} className="flex min-h-[48px] items-center font-semibold">{x.label}</Link></li>
                ))}
              </ul>
            </div>
          </nav>
        )}
      </header>
    </>
  );
}

export function PhoneIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden fill="currentColor">
      <path d="M6.6 10.8a15.1 15.1 0 006.6 6.6l2.2-2.2a1 1 0 011-.25 11.4 11.4 0 003.6.57 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.25 1z" />
    </svg>
  );
}
export function BagIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      <path d="M3 10 L7 5 L12 9 L17 5 L21 10 V20 H3 Z" />
    </svg>
  );
}
export function ChatIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      <path d="M4 5h16v11H9l-5 4z" />
    </svg>
  );
}
