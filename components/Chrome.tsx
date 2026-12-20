"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BUSINESS, smsHref } from "@/lib/business";
import { CATEGORIES } from "@/lib/catalog";
import { Logo, TentDivider } from "./Brand";
import { BagIcon, CartCount, ChatIcon, PhoneIcon } from "./Header";
import { lp, useLocale, useT } from "./hooks";

/** Mobile action bar. Hides while a form field has focus so it never covers inputs or the keyboard. */
export function MobileBar() {
  const t = useT();
  const l = useLocale();
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const isField = (el: EventTarget | null) => el instanceof HTMLElement && el.matches("input, textarea, select, [contenteditable]");
    const onIn = (e: FocusEvent) => isField(e.target) && setHidden(true);
    const onOut = () => setTimeout(() => setHidden(isField(document.activeElement)), 0);
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    return () => {
      document.removeEventListener("focusin", onIn);
      document.removeEventListener("focusout", onOut);
    };
  }, []);
  return (
    <nav aria-label="Quick actions" className={`mobile-bar on-dark fixed inset-x-0 bottom-0 z-40 border-t border-gold/30 bg-ink pb-[env(safe-area-inset-bottom)] text-ivory md:hidden ${hidden ? "hidden" : ""}`}>
      <ul className="grid grid-cols-3">
        <li>
          <a href={BUSINESS.tel} className="flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-sm font-semibold">
            <PhoneIcon /> {t.bar.call}
          </a>
        </li>
        <li>
          <a href={smsHref(t.home.smsDraft)} className="flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-sm font-semibold">
            <ChatIcon /> {t.bar.text}
          </a>
        </li>
        <li>
          <Link href={lp(l, "/my-event")} className="flex min-h-[56px] flex-col items-center justify-center gap-0.5 bg-gold text-sm font-semibold text-ink">
            <span className="inline-flex items-center"><BagIcon /><CartCount /></span> {t.bar.event}
          </Link>
        </li>
      </ul>
    </nav>
  );
}

export function Footer() {
  const t = useT();
  const l = useLocale();
  const year = new Date().getFullYear();
  return (
    <footer className="on-dark bg-ink pb-24 text-ivory md:pb-0">
      <TentDivider tone="gold" className="pt-10" />
      <div className="wrap grid gap-10 py-10 md:grid-cols-4">
        <div>
          <Link href={lp(l)} aria-label="GZM Party Rentals" onClick={(e) => { if (window.location.pathname.replace(/\/$/, "") === `/${l}`) { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); } }} draggable={false} className="-m-2 inline-flex cursor-pointer rounded-xl p-2"><Logo className="w-[140px]" /></Link>
          <p className="mt-4 text-ivory/80">{t.footer.area}</p>
          <p className="mt-1 text-ivory/80" lang="es">Hablamos español</p>
        </div>
        <div>
          <h2 className="font-display text-lg font-bold text-gold">{t.footer.rentals}</h2>
          <ul className="mt-3 space-y-1">
            {CATEGORIES.map((c) => (
              <li key={c.id}>
                <Link className="inline-flex min-h-[44px] items-center hover:underline" href={c.id === "packages" ? lp(l, "/packages") : lp(l, `/rentals?cat=${c.id}`)}>{c.name[l]}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-display text-lg font-bold text-gold">{t.footer.company}</h2>
          <ul className="mt-3 space-y-1">
            {[
              ["/plan", t.hero.build],
              ["/my-event", t.nav.myEvent],
              ["/gallery", t.nav.gallery],
              ["/faq", t.nav.faq],
              ["/rental-policy", t.nav.policy],
              ["/rental-agreement", t.agreement.nav],
              ["/contact", t.nav.contact],
              ["/demo/owner", t.footer.demo],
            ].map(([h, label]) => (
              <li key={h}><Link className="inline-flex min-h-[44px] items-center hover:underline" href={lp(l, h)}>{label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-display text-lg font-bold text-gold">{t.footer.contact}</h2>
          <ul className="mt-3 space-y-1">
            <li><a className="inline-flex min-h-[44px] items-center hover:underline" href={BUSINESS.tel}>{t.bar.call}: {BUSINESS.phoneDisplay}</a></li>
            <li><a className="inline-flex min-h-[44px] items-center hover:underline" href={smsHref(t.home.smsDraft)}>{t.bar.text}: {BUSINESS.phoneDisplay}</a></li>
            <li><a className="inline-flex min-h-[44px] items-center break-all hover:underline" href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a></li>
            <li><a className="inline-flex min-h-[44px] items-center hover:underline" href={BUSINESS.facebook} target="_blank" rel="noopener">Facebook</a></li>
            <li><a className="inline-flex min-h-[44px] items-center hover:underline" href={BUSINESS.instagram} target="_blank" rel="noopener">Instagram</a></li>
            <li><a className="inline-flex min-h-[44px] items-center hover:underline" href={BUSINESS.google} target="_blank" rel="noopener">{t.home.google}</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ivory/15">
        <div className="wrap flex flex-col gap-2 py-5 text-sm text-ivory/70 sm:flex-row sm:justify-between">
          <p>© {year} GZM Party Rentals · Reno, Nevada. {t.footer.rights}</p>
          <p><a className="hover:underline" href={BUSINESS.originalSite} rel="noopener">gzmpartyrentals.com</a></p>
        </div>
      </div>
    </footer>
  );
}
