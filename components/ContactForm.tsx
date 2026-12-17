"use client";
import Link from "next/link";
import { useId, useState } from "react";
import { useDemo } from "@/lib/demoStore";
import { useCart, useHydrated } from "@/lib/store";
import { isPastDate, isValidISODate, todayLA } from "@/lib/time";
import { lp, useLocale, useT } from "./hooks";

type F = { name: string; reply: "text" | "call" | "email"; phone: string; email: string; language: "en" | "es"; subject: string; message: string; date: string; zip: string; guests: string; attach: boolean };

export function ContactForm() {
  const t = useT();
  const l = useLocale();
  const h = useHydrated();
  const lines = useCart((s) => s.lines);
  const addRequest = useDemo((s) => s.addRequest);
  const [f, setF] = useState<F>({ name: "", reply: "text", phone: "", email: "", language: l, subject: "quote", message: "", date: "", zip: "", guests: "", attach: false });
  const [er, setEr] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<string | null>(null);
  const id = useId();
  const set = (p: Partial<F>) => setF((x) => ({ ...x, ...p }));
  const okEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const x: Record<string, string> = {};
    if (!f.name.trim()) x.name = t.plan.err.required;
    const digits = f.phone.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
    if (f.reply !== "email" && digits.length !== 10) x.phone = t.plan.err.phone;
    if (f.reply === "email" && !okEmail(f.email)) x.email = t.plan.err.email;
    if (f.reply !== "email" && f.email && !okEmail(f.email)) x.email = t.plan.err.email;
    if (!f.message.trim()) x.message = t.plan.err.required;
    if (f.date && (!isValidISODate(f.date) || isPastDate(f.date))) x.date = t.plan.err.pastDate;
    if (f.zip && !/^\d{5}$/.test(f.zip)) x.zip = t.plan.err.zip;
    if (f.guests && !(parseInt(f.guests, 10) > 0)) x.guests = t.plan.err.guests;
    setEr(x);
    if (Object.keys(x).length) {
      document.getElementById(`${id}-${Object.keys(x)[0]}`)?.focus();
      return; // data stays in the form
    }
    // Demo mode: nothing is transmitted. A dated message with an attached list shows up in the owner demo.
    if (f.date && f.attach && lines.length) {
      addRequest({
        sample: false,
        language: f.language,
        date: f.date,
        zip: f.zip || undefined,
        guests: f.guests ? parseInt(f.guests, 10) : undefined,
        contactName: f.name.trim(),
        contactMasked: f.reply === "email" ? f.email.replace(/^(.).*(@.*)$/, "$1•••$2") : `•••-${digits.slice(-4)}`,
        replyMethod: f.reply,
        notes: `[${t.form.subjects[f.subject as keyof typeof t.form.subjects]}] ${f.message}`,
        lines: lines.map((z) => ({ ...z })),
      });
    }
    setSent(t.form.demoSaved);
  };

  if (sent)
    return (
      <div className="rounded-3xl bg-ivory p-6" role="status">
        <p className="font-display text-2xl font-bold">{sent}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" className="btn-line" onClick={() => setSent(null)}>{t.plan.back}</button>
          <Link href={lp(l, "/demo/owner")} className="btn-dark">{t.form.openOwner}</Link>
        </div>
      </div>
    );

  const F = (k: keyof F, label: string, input: React.ReactNode) => (
    <div>
      <label htmlFor={`${id}-${k}`} className="label">{label}</label>
      {input}
      {er[k] && <p id={`${id}-${k}-e`} className="err" role="alert">{er[k]}</p>}
    </div>
  );
  const a = (k: keyof F) => ({ id: `${id}-${k}`, "aria-invalid": !!er[k], "aria-describedby": er[k] ? `${id}-${k}-e` : undefined });

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      {Object.keys(er).length > 0 && <p className="err sm:col-span-2" role="alert">{t.form.errorTop}</p>}
      {F("name", t.form.name, <input {...a("name")} className="field" autoComplete="name" value={f.name} onChange={(e) => set({ name: e.target.value })} />)}
      <fieldset>
        <legend className="label">{t.form.reply}</legend>
        <div className="flex flex-wrap gap-2" role="radiogroup">
          {(["text", "call", "email"] as const).map((r) => (
            <button key={r} type="button" role="radio" aria-checked={f.reply === r} className="chip" onClick={() => set({ reply: r })}>
              {r === "text" ? t.form.replyText : r === "call" ? t.form.replyCall : t.form.replyEmail}
            </button>
          ))}
        </div>
      </fieldset>
      {F("phone", `${t.form.phone}${f.reply === "email" ? ` (${t.form.optional})` : ""}`, <input {...a("phone")} type="tel" className="field" autoComplete="tel" value={f.phone} onChange={(e) => set({ phone: e.target.value })} />)}
      {F("email", `${t.form.email}${f.reply !== "email" ? ` (${t.form.optional})` : ""}`, <input {...a("email")} type="email" className="field" autoComplete="email" value={f.email} onChange={(e) => set({ email: e.target.value })} />)}
      <fieldset>
        <legend className="label">{t.form.language}</legend>
        <div className="flex gap-2" role="radiogroup">
          {(["en", "es"] as const).map((x) => (
            <button key={x} type="button" role="radio" aria-checked={f.language === x} className="chip" onClick={() => set({ language: x })}>{x === "en" ? t.form.english : t.form.spanish}</button>
          ))}
        </div>
      </fieldset>
      {F("subject", t.form.subject, (
        <select {...a("subject")} className="field" value={f.subject} onChange={(e) => set({ subject: e.target.value })}>
          {Object.entries(t.form.subjects).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      ))}
      <div className="sm:col-span-2">{F("message", t.form.message, <textarea {...a("message")} rows={5} className="field" value={f.message} onChange={(e) => set({ message: e.target.value })} />)}</div>
      {F("date", `${t.form.eventDate} (${t.form.optional})`, <input {...a("date")} type="date" min={h ? todayLA() : undefined} className="field" value={f.date} onChange={(e) => set({ date: e.target.value })} />)}
      <div className="grid grid-cols-2 gap-4">
        {F("zip", `${t.form.zip} (${t.form.optional})`, <input {...a("zip")} inputMode="numeric" maxLength={5} className="field" value={f.zip} onChange={(e) => set({ zip: e.target.value.replace(/\D/g, "") })} />)}
        {F("guests", `${t.form.guests} (${t.form.optional})`, <input {...a("guests")} type="number" min={1} inputMode="numeric" className="field" value={f.guests} onChange={(e) => set({ guests: e.target.value })} />)}
      </div>
      {h && lines.length > 0 && (
        <label className="flex min-h-[44px] items-center gap-3 sm:col-span-2">
          <input type="checkbox" className="h-5 w-5 accent-[#100E0A]" checked={f.attach} onChange={(e) => set({ attach: e.target.checked })} />
          {t.form.attach} ({lines.reduce((s, x) => s + x.qty, 0)} {t.nav.items})
        </label>
      )}
      <div className="sm:col-span-2">
        <button type="submit" className="btn-gold text-lg">{t.form.send}</button>
        <p className="mt-2 text-sm text-ink/65">{t.form.demoSaved}</p>
      </div>
    </form>
  );
}
