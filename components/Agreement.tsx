"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AGREEMENT, AGREEMENT_META } from "@/lib/agreement";
import type { Locale } from "@/lib/catalog";
import { lp, useLocale, useT } from "./hooks";

export function AgreementText({ l, headingLevel = 2 }: { l: Locale; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <div className="space-y-6">
      {AGREEMENT.map((s) => (
        <section key={s.id} id={`ag-${s.id}`} className="scroll-mt-28">
          <H className="font-display text-xl font-bold">{s.title[l]}</H>
          <ul className="mt-2 list-disc space-y-2 pl-5 text-ink/85">
            {s.points.map((p, i) => <li key={i}>{p[l]}</li>)}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** Read-and-sign block used in the last step of Build My Party. */
export function AgreementSign({
  agreed,
  signature,
  onAgree,
  onSign,
  errAgree,
  errSign,
}: {
  agreed: boolean;
  signature: string;
  onAgree: (v: boolean) => void;
  onSign: (v: string) => void;
  errAgree?: string;
  errSign?: string;
}) {
  const t = useT();
  const l = useLocale();
  const box = useRef<HTMLDivElement>(null);
  const [read, setRead] = useState(agreed);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const check = () => el.scrollTop + el.clientHeight >= el.scrollHeight - 24 && setRead(true);
    check();
    el.addEventListener("scroll", check, { passive: true });
    return () => el.removeEventListener("scroll", check);
  }, []);
  const today = new Intl.DateTimeFormat(l === "es" ? "es-US" : "en-US", { dateStyle: "long", timeZone: "America/Los_Angeles" }).format(new Date());

  return (
    <section aria-labelledby="ag-h" className="rounded-3xl border-2 border-ink p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="ag-h" className="font-display text-xl font-bold">{t.agreement.heading}</h3>
        <Link href={lp(l, "/rental-agreement")} target="_blank" className="text-sm font-semibold underline">{t.agreement.openFull} ↗</Link>
      </div>
      <p className="mt-1 text-sm text-ink/70">{AGREEMENT_META.intro[l]}</p>
      <div ref={box} tabIndex={0} role="region" aria-label={t.agreement.heading} className="mt-3 max-h-72 overflow-y-auto rounded-2xl border border-ink/15 bg-ivory p-4 text-[15px]">
        <p className="font-semibold">{AGREEMENT_META.title[l]}</p>
        <p className="mb-4 text-xs text-ink/60">{AGREEMENT_META.version[l]}</p>
        <AgreementText l={l} headingLevel={3} />
      </div>
      {!read && <p className="mt-2 text-sm font-semibold text-bronze">↓ {t.agreement.scrollHint}</p>}
      <label className={`mt-4 flex items-start gap-3 ${read ? "" : "opacity-50"}`}>
        <input
          id="f-ack"
          type="checkbox"
          className="mt-1 h-5 w-5 shrink-0 accent-[#100E0A]"
          disabled={!read}
          checked={agreed}
          onChange={(e) => onAgree(e.target.checked)}
          aria-invalid={!!errAgree}
          aria-describedby={errAgree ? "ack-e" : undefined}
        />
        <span className="font-semibold">{t.agreement.agree}</span>
      </label>
      {errAgree && <p id="ack-e" className="err" role="alert">{errAgree}</p>}
      <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <label htmlFor="f-signature" className="label">{t.agreement.sign}</label>
          <input
            id="f-signature"
            className="field font-display text-xl italic"
            autoComplete="name"
            value={signature}
            onChange={(e) => onSign(e.target.value)}
            aria-invalid={!!errSign}
            aria-describedby={errSign ? "sig-e" : "sig-h"}
          />
          {errSign ? <p id="sig-e" className="err" role="alert">{errSign}</p> : <p id="sig-h" className="mt-1 text-xs text-ink/60">{t.agreement.signHint}</p>}
        </div>
        <p className="text-sm sm:pb-7"><span className="font-semibold">{t.agreement.date}:</span> {today}</p>
      </div>
    </section>
  );
}
