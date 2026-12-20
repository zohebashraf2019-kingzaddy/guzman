"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { AGREEMENT_VERSION, signatureValid } from "@/lib/agreement";
import { productBySlug } from "@/lib/catalog";
import { useDemo } from "@/lib/demoStore";
import { fmt } from "@/lib/i18n";
import { formatUSD, subtotalCents } from "@/lib/pricing";
import { useCart, useContactDraft, useHydrated, type EventInfo } from "@/lib/store";
import { isPastDate, isValidISODate, nextSaturday, todayLA, toMinutes } from "@/lib/time";
import { AgreementSign } from "./Agreement";
import { CartLines, Totals, UndoBar, eventSummaryLines } from "./Cart";
import { QtyStepper, SeatHelper } from "./Shop";
import { lp, useCatalog, useLocale, useOverrides, useT } from "./hooks";

const STEP_KEYS = ["type", "date", "location", "guests", "setting", "surface", "equipment", "review", "contact"] as const;
type Errors = Record<string, string>;

function validateStep(i: number, e: EventInfo, linesOk: boolean, t: ReturnType<typeof useT>): Errors {
  const er: Errors = {};
  if (i === 0 && !e.eventType) er.eventType = t.plan.err.required;
  if (i === 1) {
    if (!e.date) er.date = t.plan.err.required;
    else if (!isValidISODate(e.date)) er.date = t.plan.err.badDate;
    else if (isPastDate(e.date)) er.date = t.plan.err.pastDate;
    if (!e.startTime) er.startTime = t.plan.err.required;
    if (!e.endTime) er.endTime = t.plan.err.required;
    if (e.startTime && e.endTime && !e.multiDay && toMinutes(e.endTime, 0) <= toMinutes(e.startTime, 0)) er.endTime = t.plan.err.timeOrder;
    if (e.multiDay) {
      if (!e.endDate || !isValidISODate(e.endDate)) er.endDate = t.plan.err.required;
      else if (e.date && e.endDate <= e.date) er.endDate = t.plan.err.endDate;
    }
  }
  if (i === 2) {
    if (!e.city) er.city = t.plan.err.required;
    if (e.zip && !/^\d{5}$/.test(e.zip)) er.zip = t.plan.err.zip;
  }
  if (i === 3 && !(e.guests && e.guests > 0)) er.guests = t.plan.err.guests;
  if (i === 4 && !e.setting) er.setting = t.plan.err.required;
  if (i === 5 && !e.surface) er.surface = t.plan.err.required;
  if (i === 6 && !linesOk) er.items = t.plan.err.items;
  return er;
}

function Choice({ options, value, onChange, name, error }: { options: { id: string; label: string }[]; value?: string; onChange: (v: string) => void; name: string; error?: string }) {
  const id = useId();
  return (
    <div>
      <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label={name} aria-describedby={error ? `${id}-e` : undefined} aria-invalid={!!error}>
        {options.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={value === o.id} onClick={() => onChange(o.id)} className={`min-h-[56px] rounded-2xl border-2 px-4 text-left text-lg font-semibold ${value === o.id ? "border-ink bg-ink text-ivory" : "border-ink/15 hover:border-ink"}`}>
            {o.label}
          </button>
        ))}
      </div>
      {error && <p id={`${id}-e`} className="err" role="alert">{error}</p>}
    </div>
  );
}

function Field({ label, error, children, hint, fieldId }: { label: string; error?: string; children: (props: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => React.ReactNode; hint?: string; fieldId?: string }) {
  const auto = useId();
  const id = fieldId ?? auto;
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      {children({ id, "aria-invalid": !!error, "aria-describedby": error ? `${id}-e` : hint ? `${id}-h` : undefined })}
      {hint && !error && <p id={`${id}-h`} className="mt-1 text-sm text-ink/60">{hint}</p>}
      {error && <p id={`${id}-e`} className="err" role="alert">{error}</p>}
    </div>
  );
}

function QuickRow({ slug }: { slug: string }) {
  const l = useLocale();
  const t = useT();
  const catalog = useCatalog();
  const p = catalog.find((x) => x.slug === slug);
  const lines = useCart((s) => s.lines);
  const { addLine, setQty, removeLine } = useCart.getState();
  if (!p || !p.active) return null;
  const line = lines.find((x) => x.slug === slug);
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 py-3">
      <div>
        <Link href={lp(l, `/rentals/${slug}`)} className="font-semibold hover:underline">{p.name[l]}</Link>
        <p className="text-sm text-ink/65">{formatUSD(p.priceCents, l)} {p.unit[l]}</p>
      </div>
      {line ? (
        <div className="flex items-center gap-2">
          <QtyStepper value={line.qty} onChange={(n) => setQty(line.key, n)} label={`${t.rentals.qty}: ${p.name[l]}`} />
          <button type="button" className="min-h-[44px] px-2 text-sm font-semibold underline" onClick={() => removeLine(line.key)}>{t.cart.remove}</button>
        </div>
      ) : (
        <button type="button" className="btn-line !min-h-[44px] !py-1.5" onClick={() => addLine(slug, 1)}>+ {t.rentals.add}</button>
      )}
    </li>
  );
}

function PackagePick() {
  const t = useT();
  const l = useLocale();
  const o = useOverrides();
  const lines = useCart((s) => s.lines);
  const { addLine, setOptions, removeLine } = useCart.getState();
  const p = productBySlug("gzm-20x20-package")!;
  const line = lines.find((x) => x.slug === p.slug);
  const style = line?.options?.tableStyle;
  return (
    <div className="rounded-3xl border-2 border-ink p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-xl font-bold">{p.name[l]}</h3>
        <p className="font-display text-2xl font-extrabold">{formatUSD(subtotalCents([{ key: "x", slug: p.slug, qty: 1, options: { tableStyle: style ?? "rect" } }], o), l)}</p>
      </div>
      <p className="mt-1 text-ink/75">{p.description[l]}</p>
      <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label={t.setup.tables}>
        {(["rect", "round"] as const).map((s) => (
          <button key={s} type="button" role="radio" aria-checked={style === s} className="chip" onClick={() => (line ? setOptions(line.key, { tableStyle: s }) : addLine(p.slug, 1, { tableStyle: s }))}>
            {s === "rect" ? t.setup.rect : t.setup.round}
          </button>
        ))}
        {line && <button type="button" className="min-h-[44px] px-2 text-sm font-semibold underline" onClick={() => removeLine(line.key)}>{t.cart.remove}</button>}
      </div>
    </div>
  );
}

export function PlanWizard() {
  const t = useT();
  const l = useLocale();
  const h = useHydrated();
  const event = useCart((s) => s.event);
  const setEvent = useCart((s) => s.setEvent);
  const lines = useCart((s) => s.lines);
  const step = useCart((s) => s.planStep);
  const setStep = useCart((s) => s.setPlanStep);
  const { draft, setDraft, reset } = useContactDraft();
  const addRequest = useDemo((s) => s.addRequest);
  const o = useOverrides();
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState<{ ref: string; id: string } | null>(null);
  const headRef = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) return void (first.current = false);
    headRef.current?.focus();
  }, [step]);
  useEffect(() => {
    if (h && !draft.name) setDraft({ language: l });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [h]);

  if (!h) return <p className="py-10">…</p>;

  const variantsOk = lines.every((x) => {
    const p = productBySlug(x.slug);
    return !p?.variant || !!x.options?.[p.variant.id];
  });
  const linesOk = lines.length > 0 && variantsOk;
  const total = STEP_KEYS.length;
  const s = Math.min(step, total - 1);

  const go = (to: number) => {
    setErrors({});
    setStep(Math.max(0, Math.min(total - 1, to)));
  };
  const next = () => {
    const er = validateStep(s, event, linesOk, t);
    setErrors(er);
    if (!Object.keys(er).length) go(s + 1);
  };

  const contactErrors = (): Errors => {
    const er: Errors = {};
    if (!draft.name.trim()) er.name = t.plan.err.required;
    const digits = draft.phone.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
    if ((draft.reply === "text" || draft.reply === "call") && digits.length !== 10) er.phone = t.plan.err.phone;
    if (draft.reply === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email)) er.email = t.plan.err.email;
    if (draft.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email)) er.email = t.plan.err.email;
    if (!draft.address.trim()) er.address = t.plan.err.required;
    if (!draft.ack) er.ack = t.agreement.errAgree;
    if (!signatureValid(draft.signature)) er.signature = t.agreement.errSign;
    return er;
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    for (let i = 0; i < 7; i++) {
      const er = validateStep(i, event, linesOk, t);
      if (Object.keys(er).length) {
        setStep(i);
        setErrors(er);
        return;
      }
    }
    const er = contactErrors();
    setErrors(er);
    if (Object.keys(er).length) {
      document.getElementById(`f-${Object.keys(er)[0]}`)?.focus();
      return;
    }
    // Demo mode: saved on this device only. Contact details are masked before saving.
    const digits = draft.phone.replace(/\D/g, "");
    const masked = draft.reply === "email" ? draft.email.replace(/^(.).*(@.*)$/, "$1•••$2") : `•••-${digits.slice(-4)}`;
    const req = addRequest({
      sample: false,
      language: l,
      eventType: event.eventType,
      date: event.date!,
      endDate: event.multiDay ? event.endDate : undefined,
      startTime: event.startTime,
      endTime: event.endTime,
      city: event.city,
      zip: event.zip,
      guests: event.guests,
      setting: event.setting,
      surface: event.surface,
      contactName: draft.name.trim(),
      contactMasked: masked,
      replyMethod: draft.reply,
      notes: draft.notes,
      setupNotes: draft.setupNotes,
      lines: lines.map((x) => ({ ...x })),
      agreement: { signedName: draft.signature.replace(/\s+/g, " ").trim(), signedAt: Date.now(), version: AGREEMENT_VERSION },
    });
    reset();
    setDone({ ref: req.ref, id: req.id });
    window.scrollTo({ top: 0 });
  };

  if (done)
    return (
      <div className="mt-8 rounded-3xl bg-ivory p-8" role="status">
        <p className="eyebrow">{t.common.demo} · {done.ref}</p>
        <p className="h-display mt-2 text-3xl">{t.form.demoSaved}</p>
        <p className="mt-3 text-ink/75">{t.cart.requestNote}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href={lp(l, `/demo/owner?req=${done.id}`)} className="btn-dark">{t.form.openOwner}</Link>
          <Link href={lp(l, "/my-event")} className="btn-line">{t.cart.title}</Link>
          <button type="button" className="btn-line" onClick={() => (setDone(null), go(0))}>{t.plan.title}</button>
        </div>
      </div>
    );

  const typeOpts = Object.entries(t.plan.types).map(([id, label]) => ({ id, label }));
  const surfaceOpts = Object.entries(t.plan.surfaces).map(([id, label]) => ({ id, label }));

  return (
    <div className="mt-6 grid gap-8 lg:grid-cols-[240px_1fr_320px]">
      {/* Step nav */}
      <nav aria-label={t.plan.title} className="order-2 lg:order-1">
        <ol className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible">
          {STEP_KEYS.map((k, i) => (
            <li key={k} className="shrink-0">
              <button type="button" onClick={() => go(i)} aria-current={i === s ? "step" : undefined} className={`flex min-h-[44px] w-full items-center gap-2 rounded-full px-3 text-left text-sm font-semibold ${i === s ? "bg-ink text-ivory" : "hover:bg-ivory"}`}>
                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs ${i === s ? "bg-gold text-ink" : i < s ? "bg-bronze text-white" : "bg-ink/10"}`}>{i + 1}</span>
                {t.plan.steps[k]}
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <form className="order-1 min-w-0 lg:order-2" onSubmit={s === total - 1 ? submit : (e) => (e.preventDefault(), next())} noValidate>
        <p className="text-sm font-semibold text-bronze">{fmt(t.plan.stepOf, { n: s + 1, t: total })}</p>
        <h2 ref={headRef} tabIndex={-1} className="h-display mt-1 text-3xl outline-none">
          {[t.plan.typeQ, t.plan.dateQ, t.plan.locQ, t.plan.guestsQ, t.plan.settingQ, t.plan.surfaceQ, t.plan.equipQ, t.plan.steps.review, t.plan.contactQ][s]}
        </h2>
        {Object.keys(errors).length > 0 && <p className="err mt-2" role="alert">{t.form.errorTop}</p>}

        <div className="mt-6 space-y-5">
          {s === 0 && <Choice name={t.plan.steps.type} options={typeOpts} value={event.eventType} onChange={(v) => (setEvent({ eventType: v }), setErrors({}))} error={errors.eventType} />}

          {s === 1 && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t.plan.date} error={errors.date}>
                  {(p) => <input {...p} type="date" className="field" min={todayLA()} value={event.date ?? ""} onChange={(e) => setEvent({ date: e.target.value })} />}
                </Field>
                {event.multiDay && (
                  <Field label={t.plan.endDate} error={errors.endDate}>
                    {(p) => <input {...p} type="date" className="field" min={event.date || todayLA()} value={event.endDate ?? ""} onChange={(e) => setEvent({ endDate: e.target.value })} />}
                  </Field>
                )}
                <Field label={t.plan.start} error={errors.startTime} hint={t.plan.tzNote}>
                  {(p) => <input {...p} type="time" step={900} className="field" value={event.startTime ?? ""} onChange={(e) => setEvent({ startTime: e.target.value })} />}
                </Field>
                <Field label={t.plan.end} error={errors.endTime}>
                  {(p) => <input {...p} type="time" step={900} className="field" value={event.endTime ?? ""} onChange={(e) => setEvent({ endTime: e.target.value })} />}
                </Field>
              </div>
              {!event.date && (
                <button type="button" className="text-sm font-semibold text-bronze underline" onClick={() => setEvent({ date: nextSaturday() })}>
                  {l === "es" ? "Usar el próximo sábado" : "Use next Saturday"}
                </button>
              )}
              <label className="flex min-h-[44px] items-center gap-3">
                <input type="checkbox" className="h-5 w-5 accent-[#100E0A]" checked={!!event.multiDay} onChange={(e) => setEvent({ multiDay: e.target.checked })} />
                {t.plan.multi}
              </label>
              {event.multiDay && <p className="rounded-2xl bg-ivory p-3">{t.plan.multiNote}</p>}
            </>
          )}

          {s === 2 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t.plan.city} error={errors.city}>
                {(p) => (
                  <>
                    <input {...p} className="field" list="cities" value={event.city ?? ""} onChange={(e) => setEvent({ city: e.target.value })} autoComplete="address-level2" />
                    <datalist id="cities">{t.plan.cities.map((c) => <option key={c} value={c} />)}</datalist>
                  </>
                )}
              </Field>
              <Field label={`${t.plan.zip} (${t.form.optional})`} error={errors.zip}>
                {(p) => <input {...p} className="field" inputMode="numeric" maxLength={5} value={event.zip ?? ""} onChange={(e) => setEvent({ zip: e.target.value.replace(/\D/g, "") })} autoComplete="postal-code" />}
              </Field>
            </div>
          )}

          {s === 3 && (
            <div className="max-w-xs">
              <Field label={t.planner.guests} error={errors.guests}>
                {(p) => <input {...p} type="number" inputMode="numeric" min={1} max={2000} className="field text-2xl" value={event.guests ?? ""} onChange={(e) => setEvent({ guests: e.target.value ? Math.max(0, parseInt(e.target.value, 10) || 0) : undefined })} />}
              </Field>
            </div>
          )}

          {s === 4 && <Choice name={t.plan.steps.setting} options={[{ id: "outdoor", label: t.plan.outdoor }, { id: "indoor", label: t.plan.indoor }, { id: "both", label: t.plan.both }]} value={event.setting} onChange={(v) => setEvent({ setting: v as EventInfo["setting"] })} error={errors.setting} />}

          {s === 5 && <Choice name={t.plan.steps.surface} options={surfaceOpts} value={event.surface} onChange={(v) => setEvent({ surface: v })} error={errors.surface} />}

          {s === 6 && (
            <>
              <p className="text-ink/75">{t.plan.equipSub}</p>
              <PackagePick />
              <SeatHelper />
              <section>
                <h3 className="font-display text-lg font-bold">{l === "es" ? "Inflables" : "Inflatables"}</h3>
                <ul className="divide-y divide-ink/10">
                  {["bounce-party-package", "circus-13x13", "palm-13x13", "purple-palace-13x13", "lit-castle-13x13", "mini-combo-dry", "dolphin-15", "palm-wave-16", "redline-rapids-18", "tropical-double-slide"].map((x) => <QuickRow key={x} slug={x} />)}
                </ul>
              </section>
              <section>
                <h3 className="font-display text-lg font-bold">{l === "es" ? "Mesas, sillas y extras" : "Tables, chairs & extras"}</h3>
                <ul className="divide-y divide-ink/10">
                  {["set-rect-8", "set-round-8", "chair-white-plastic", "heater-propane", "cooler", "generator"].map((x) => <QuickRow key={x} slug={x} />)}
                </ul>
              </section>
              {errors.items && <p className="err" role="alert">{errors.items}</p>}
              {!variantsOk && <p className="err" role="alert">{t.rentals.choose}</p>}
              <Link href={lp(l, "/rentals")} className="inline-flex min-h-[44px] items-center font-semibold underline">{t.plan.browseMore}</Link>
            </>
          )}

          {s === 7 && (
            <>
              <section className="rounded-3xl bg-ivory p-4">
                <h3 className="font-semibold">{t.cart.eventInfo}</h3>
                <ul className="mt-1">
                  {eventSummaryLines(event, l).map((x, i) => (
                    <li key={x} className="flex items-center justify-between gap-3 py-0.5">
                      <span>{x}</span>
                      <button type="button" className="min-h-[44px] text-sm font-semibold underline" onClick={() => go([0, 1, 2, 3, 4, 5][i] ?? 0)}>{t.cart.edit}</button>
                    </li>
                  ))}
                </ul>
              </section>
              {lines.length ? <CartLines /> : <p className="err">{t.plan.err.items}</p>}
              <UndoBar />
            </>
          )}

          {s === 8 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t.form.name} error={errors.name} fieldId="f-name">
                {(p) => <input {...p} className="field" autoComplete="name" value={draft.name} onChange={(e) => setDraft({ name: e.target.value })} />}
              </Field>
              <fieldset>
                <legend className="label">{t.form.reply}</legend>
                <div className="flex flex-wrap gap-2" role="radiogroup">
                  {(["text", "call", "email"] as const).map((r) => (
                    <button key={r} type="button" role="radio" aria-checked={draft.reply === r} className="chip" onClick={() => setDraft({ reply: r })}>
                      {r === "text" ? t.form.replyText : r === "call" ? t.form.replyCall : t.form.replyEmail}
                    </button>
                  ))}
                </div>
              </fieldset>
              <Field label={`${t.form.phone}${draft.reply === "email" ? ` (${t.form.optional})` : ""}`} error={errors.phone} fieldId="f-phone">
                {(p) => <input {...p} type="tel" className="field" autoComplete="tel" value={draft.phone} onChange={(e) => setDraft({ phone: e.target.value })} />}
              </Field>
              <Field label={`${t.form.email}${draft.reply !== "email" ? ` (${t.form.optional})` : ""}`} error={errors.email} fieldId="f-email">
                {(p) => <input {...p} type="email" className="field" autoComplete="email" value={draft.email} onChange={(e) => setDraft({ email: e.target.value })} />}
              </Field>
              <fieldset>
                <legend className="label">{t.form.language}</legend>
                <div className="flex gap-2" role="radiogroup">
                  {(["en", "es"] as const).map((x) => (
                    <button key={x} type="button" role="radio" aria-checked={draft.language === x} className="chip" onClick={() => setDraft({ language: x })}>{x === "en" ? t.form.english : t.form.spanish}</button>
                  ))}
                </div>
              </fieldset>
              <div className="sm:col-span-2">
                <Field label={t.form.address} error={errors.address} hint={t.form.addressNote} fieldId="f-address">
                  {(p) => <input {...p} className="field" autoComplete="street-address" value={draft.address} onChange={(e) => setDraft({ address: e.target.value })} />}
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label={`${t.form.setupNotes} (${t.form.optional})`}>
                  {(p) => <textarea {...p} rows={3} className="field" placeholder={t.form.setupPh} value={draft.setupNotes} onChange={(e) => setDraft({ setupNotes: e.target.value })} />}
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label={`${t.form.notes} (${t.form.optional})`}>
                  {(p) => <textarea {...p} rows={3} className="field" value={draft.notes} onChange={(e) => setDraft({ notes: e.target.value })} />}
                </Field>
              </div>
              <div className="sm:col-span-2">
                <AgreementSign
                  agreed={draft.ack}
                  signature={draft.signature}
                  onAgree={(v) => setDraft({ ack: v })}
                  onSign={(v) => setDraft({ signature: v })}
                  errAgree={errors.ack}
                  errSign={errors.signature}
                />
              </div>
              <p className="rounded-2xl bg-ivory p-3 text-sm sm:col-span-2">{t.form.demoSaved}</p>
            </div>
          )}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          {s > 0 && <button type="button" className="btn-line" onClick={() => go(s - 1)}>{t.plan.back}</button>}
          <button type="submit" className="btn-gold text-lg">{s === total - 1 ? t.cart.request : s === 6 ? t.plan.review : t.plan.next}</button>
        </div>
      </form>

      <aside className="order-3 lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-3xl border border-ink/15 p-4">
          <p className="font-semibold">{t.cart.title} · {lines.reduce((a, x) => a + x.qty, 0)} {t.nav.items}</p>
          <ul className="mt-2 space-y-1 text-sm">
            {lines.map((x) => (
              <li key={x.key} className="flex justify-between gap-2">
                <span>{x.qty} × {productBySlug(x.slug)?.name[l]}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4"><Totals /></div>
          <p className="mt-3 text-xs text-ink/65">{t.cart.requestNote}</p>
          <p className="sr-only">{formatUSD(subtotalCents(lines, o), l)}</p>
        </div>
      </aside>
    </div>
  );
}
