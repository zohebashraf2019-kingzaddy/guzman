"use client";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { PENDING_OFFERS, PRODUCTS, RESOURCES, RESOURCE_GROUPS, productBySlug, type ResourceId } from "@/lib/catalog";
import { POLICY } from "@/lib/content";
import { requestTotal, useDemo, type DemoRequest } from "@/lib/demoStore";
import { availableUnits, checkBooking, isHoldExpired, type CheckResult, type RequestStatus } from "@/lib/inventory";
import { GALLERY_VIDEOS } from "@/lib/media";
import { expandLines, formatUSD, lineTotalCents } from "@/lib/pricing";
import { useHydrated } from "@/lib/store";
import { addDays, formatDate, formatTime, todayLA } from "@/lib/time";

const STATUS: Record<RequestStatus, { label: string; cls: string }> = {
  inquiry: { label: "Inquiry", cls: "bg-ivory text-ink border-ink/20" },
  quoted: { label: "Quoted", cls: "bg-sky-50 text-sky-900 border-sky-300" },
  hold: { label: "Hold", cls: "bg-gold/40 text-ink border-gold" },
  confirmed: { label: "Confirmed", cls: "bg-emerald-50 text-emerald-900 border-emerald-400" },
  delivered: { label: "Delivered", cls: "bg-violet-50 text-violet-900 border-violet-300" },
  returned: { label: "Returned", cls: "bg-zinc-100 text-zinc-700 border-zinc-300" },
  canceled: { label: "Canceled", cls: "bg-red-50 text-red-900 border-red-300" },
};
const NEXT: Record<RequestStatus, RequestStatus[]> = {
  inquiry: ["quoted", "hold", "canceled"],
  quoted: ["hold", "canceled"],
  hold: ["confirmed", "quoted", "canceled"],
  confirmed: ["delivered", "canceled"],
  delivered: ["returned"],
  returned: [],
  canceled: ["inquiry"],
};
const ACTION: Partial<Record<RequestStatus, string>> = { quoted: "Mark quoted", hold: "Place hold", confirmed: "Confirm booking", delivered: "Mark delivered", returned: "Mark returned", canceled: "Cancel", inquiry: "Reopen as inquiry" };

function Badge({ s, expired }: { s: RequestStatus; expired?: boolean }) {
  return <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold ${STATUS[s].cls}`}>{expired ? "Hold expired" : STATUS[s].label}</span>;
}

function when(r: DemoRequest) {
  return `${formatDate(r.date, "en")}${r.endDate ? ` – ${formatDate(r.endDate, "en")}` : ""}${r.startTime ? ` · ${formatTime(r.startTime, "en")}–${formatTime(r.endTime, "en")}` : ""}`;
}

function CheckMessage({ msg, check }: { msg?: string; check?: CheckResult }) {
  if (!msg && !check?.unknown.length) return null;
  return (
    <div role="alert" className={`mt-3 rounded-2xl p-3 text-sm ${msg ? "border border-red-300 bg-red-50 text-red-900" : "bg-ivory"}`}>
      {msg && <p className="font-semibold">{msg}</p>}
      {check?.shortages.map((s) => (
        <div key={s.resource} className="mt-1">
          <p>
            {RESOURCES[s.resource].en}: need {s.need}, only {s.available} free for this window.
          </p>
          {s.alternatives.length > 0 && (
            <p className="text-red-900/80">
              Alternatives: {s.alternatives.map((a) => `${RESOURCES[a.resource].en} (${a.available === null ? "Ask GZM" : `${a.available} free`})`).join(", ")}
            </p>
          )}
        </div>
      ))}
      {check && check.unknown.length > 0 && <p className="mt-1">Stock unknown (Ask GZM): {check.unknown.map((r) => RESOURCES[r].en).join(", ")}.</p>}
    </div>
  );
}

function RequestDetail({ r }: { r: DemoRequest }) {
  const { transition, setDeposit, addRequest, requests, inv, overrides, holdHours } = useDemo();
  const router = useRouter();
  const path = usePathname();
  const [msg, setMsg] = useState<{ text?: string; check?: CheckResult; ok?: string }>({});
  const now = Date.now();
  const expired = isHoldExpired(r, now);
  const needs = expandLines(r.lines);
  useEffect(() => setMsg({}), [r.id]);

  const act = (to: RequestStatus) => {
    const res = transition(r.id, to);
    setMsg(res.ok ? { ok: `Status updated to ${STATUS[to].label}.`, check: res.check } : { text: res.message, check: res.check });
  };
  const overlap = () => {
    const n = addRequest({
      sample: true,
      language: "en",
      date: r.date,
      endDate: r.endDate,
      startTime: r.startTime,
      endTime: r.endTime,
      city: r.city,
      guests: 1,
      contactName: "Sample — overlap test",
      contactMasked: "•••-0199",
      replyMethod: "text",
      notes: "Fictional test: one more white plastic chair in the same window.",
      lines: [{ key: "ov", slug: "chair-white-plastic", qty: 1 }],
    });
    router.replace(`${path}?req=${n.id}`, { scroll: false });
  };

  return (
    <div className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-ink/60">{r.ref}{r.sample ? " · fictional sample" : " · submitted in this browser"}</p>
          <h2 className="font-display text-2xl font-bold">{r.contactName}</h2>
          <p className="text-sm text-ink/70">Reply by {r.replyMethod} · {r.contactMasked} · Language: {r.language === "es" ? "Español" : "English"}</p>
        </div>
        <Badge s={r.status} expired={expired} />
      </div>
      <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
        <div><dt className="font-semibold">When</dt><dd>{when(r)}</dd></div>
        <div><dt className="font-semibold">Where</dt><dd>{[r.city, r.zip].filter(Boolean).join(" ") || "—"}</dd></div>
        <div><dt className="font-semibold">Event</dt><dd>{r.eventType ?? "—"} · {r.guests ?? "?"} guests</dd></div>
        <div><dt className="font-semibold">Setting / surface</dt><dd>{r.setting ?? "—"} · {r.surface ?? "—"}</dd></div>
        {r.status === "hold" && r.holdExpiresAt && <div><dt className="font-semibold">Hold expires</dt><dd>{new Date(r.holdExpiresAt).toLocaleString("en-US", { timeZone: "America/Los_Angeles" })} ({holdHours}h rule)</dd></div>}
      </dl>
      {r.agreement && (
        <p className="mt-3 rounded-xl border border-green-700/30 bg-green-50 p-3 text-sm text-green-900">
          ✓ Rental Agreement signed electronically by <strong>{r.agreement.signedName}</strong> on {new Date(r.agreement.signedAt).toLocaleString("en-US", { timeZone: "America/Los_Angeles" })} (version {r.agreement.version})
        </p>
      )}
      {(r.notes || r.setupNotes) && <p className="mt-3 rounded-xl bg-ivory p-3 text-sm">{[r.setupNotes, r.notes].filter(Boolean).join(" — ")}</p>}

      <h3 className="mt-5 font-semibold">Items</h3>
      <ul className="mt-1 divide-y divide-ink/10 text-sm">
        {r.lines.map((x) => {
          const p = productBySlug(x.slug);
          const opt = p?.variant?.options.find((o) => o.id === x.options?.[p.variant!.id]);
          return (
            <li key={x.key} className="flex justify-between gap-3 py-1.5">
              <span>{x.qty} × {p?.name.en}{opt ? ` — ${opt.label.en}` : ""}{x.colorPref ? ` [${p?.bannerOption ? "character banner" : "color pref"}: ${x.colorPref}]` : ""}</span>
              <span className="font-semibold">{formatUSD(lineTotalCents(x, overrides))}</span>
            </li>
          );
        })}
        <li className="flex justify-between py-2 font-bold"><span>Equipment subtotal (estimate)</span><span>{formatUSD(requestTotal(r, overrides))}</span></li>
      </ul>
      <p className="text-xs text-ink/60">Delivery, setup, pickup, taxes, waiver and deposit are not calculated in the demo.</p>

      <h3 className="mt-5 font-semibold">Equipment needed vs. free in this window (sample stock)</h3>
      <ul className="mt-1 grid gap-1 text-sm sm:grid-cols-2">
        {(Object.entries(needs) as [ResourceId, number][]).map(([res, n]) => {
          const a = availableUnits(res, r, requests, inv, { excludeId: r.id, now });
          const short = a !== null && a < n;
          return (
            <li key={res} className={`flex justify-between gap-2 rounded-lg px-2 py-1 ${short ? "bg-red-50 text-red-900" : "bg-ivory"}`}>
              <span>{RESOURCES[res].en}</span>
              <span className="font-semibold">{n} / {a === null ? "Ask GZM" : `${a} free`}</span>
            </li>
          );
        })}
      </ul>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {r.status === "hold" && (
          <label className="flex min-h-[44px] items-center gap-2 rounded-full border border-ink/20 px-4 text-sm font-semibold">
            <input type="checkbox" className="h-5 w-5 accent-[#100E0A]" checked={!!r.depositPaid} onChange={(e) => setDeposit(r.id, e.target.checked)} />
            Simulated deposit received
          </label>
        )}
        {NEXT[r.status].map((to) => (
          <button key={to} type="button" className={to === "canceled" ? "btn-line" : "btn-dark"} onClick={() => act(to)}>
            {ACTION[to]}
          </button>
        ))}
        {expired && <button type="button" className="btn-line" onClick={() => act("quoted")}>Release expired hold</button>}
      </div>
      {msg.ok && <p role="status" className="mt-3 rounded-2xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-900">{msg.ok}</p>}
      <CheckMessage msg={msg.text} check={msg.check} />
      {(r.status === "confirmed" || r.status === "hold") && (
        <button type="button" className="mt-4 min-h-[44px] text-sm font-semibold underline" onClick={overlap}>
          Test: create one more overlapping white-chair request →
        </button>
      )}
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer font-semibold">History</summary>
        <ul className="mt-1 space-y-0.5 text-ink/70">
          {r.history.map((h, i) => <li key={i}>{new Date(h.at).toLocaleString("en-US", { timeZone: "America/Los_Angeles" })} — {h.text}</li>)}
        </ul>
      </details>
    </div>
  );
}

function Checklist({ r }: { r: DemoRequest }) {
  const needs = expandLines(r.lines);
  return (
    <div className="card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-ink/60">Delivery checklist · {r.ref}</p>
          <h2 className="font-display text-2xl font-bold">{r.contactName}</h2>
          <p className="text-sm">{when(r)} · {[r.city, r.zip].filter(Boolean).join(" ")} · surface: {r.surface ?? "—"}</p>
        </div>
        <button type="button" className="btn-dark no-print" onClick={() => window.print()}>Print checklist</button>
      </div>
      {RESOURCE_GROUPS.map((g) => {
        const rows = g.items.filter((x) => x in needs);
        if (!rows.length) return null;
        return (
          <section key={g.id} className="mt-4">
            <h3 className="border-b border-ink pb-1 font-display text-lg font-bold">{g.name.en}</h3>
            <ul>
              {rows.map((x) => (
                <li key={x} className={`flex items-center justify-between border-b border-ink/10 py-2 ${needs[x] ? "" : "text-ink/50"}`}>
                  <span className="flex items-center gap-3">
                    <span aria-hidden className="inline-block h-5 w-5 rounded border-2 border-ink/50" />
                    {RESOURCES[x].en}
                    {!needs[x] && <span className="text-xs">(released by upgrade)</span>}
                  </span>
                  <span className="font-display text-xl font-bold" data-testid={`check-${x}`}>{needs[x]}</span>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      {r.lines.some((x) => x.colorPref) && <p className="mt-3 text-sm">Customer preferences (color / character banner): {r.lines.filter((x) => x.colorPref).map((x) => `${productBySlug(x.slug)?.name.en}: ${x.colorPref}`).join("; ")}</p>}
      <p className="mt-4 text-sm text-ink/60">Packages and table sets are expanded into physical pieces. Sample data only.</p>
    </div>
  );
}

function Calendar({ onPick }: { onPick: (id: string) => void }) {
  const { requests, inv, toggleUnavailable } = useDemo();
  const [month, setMonth] = useState(() => todayLA().slice(0, 7));
  const first = `${month}-01`;
  const [y, m] = month.split("-").map(Number);
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const lead = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const shift = (n: number) => {
    const d = new Date(Date.UTC(y, m - 1 + n, 1));
    setMonth(d.toISOString().slice(0, 7));
  };
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between">
        <button type="button" className="btn-line !px-4" onClick={() => shift(-1)} aria-label="Previous month">←</button>
        <h2 className="font-display text-xl font-bold">{formatDate(first, "en", { month: "long", year: "numeric" })}</h2>
        <button type="button" className="btn-line !px-4" onClick={() => shift(1)} aria-label="Next month">→</button>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs font-semibold text-ink/60">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <div key={d}>{d}</div>)}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {Array.from({ length: lead }).map((_, i) => <div key={`l${i}`} />)}
        {Array.from({ length: days }).map((_, i) => {
          const d = addDays(first, i);
          const evs = requests.filter((r) => r.date <= d && (r.endDate || r.date) >= d && r.status !== "canceled");
          const blocked = inv.unavailableDates.includes(d);
          return (
            <div key={d} className={`min-h-[84px] rounded-lg border p-1 text-left text-xs ${blocked ? "border-red-300 bg-red-50" : "border-ink/10"} ${d === todayLA() ? "ring-2 ring-gold" : ""}`}>
              <div className="flex items-center justify-between">
                <span className="font-bold">{i + 1}</span>
                <button type="button" className="rounded px-1 text-[10px] underline" onClick={() => toggleUnavailable(d)} aria-label={`${blocked ? "Unblock" : "Block"} ${d}`}>
                  {blocked ? "unblock" : "block"}
                </button>
              </div>
              {evs.map((r) => (
                <button key={r.id} type="button" onClick={() => onPick(r.id)} className={`mt-0.5 block w-full truncate rounded border px-1 text-left ${STATUS[r.status].cls}`}>
                  {r.contactName.replace("Sample — ", "")}
                </button>
              ))}
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-ink/60">Blocked dates make every item unavailable for that day.</p>
    </div>
  );
}

function Inventory() {
  const { inv, setStock, setBuffers, addMaintenance, removeMaintenance, holdHours, setHoldHours, requests } = useDemo();
  const [date, setDate] = useState(todayLA());
  const [m, setM] = useState<{ resource: ResourceId; qty: number; from: string; to: string; note: string }>({ resource: "chair-plastic", qty: 1, from: todayLA(), to: todayLA(), note: "" });
  const ids = Object.keys(RESOURCES) as ResourceId[];
  return (
    <div className="space-y-6">
      <div className="card p-4">
        <div className="flex flex-wrap items-end gap-4">
          <label className="text-sm font-semibold">Check date<input type="date" className="field mt-1" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <label className="text-sm font-semibold">Setup buffer (min)<input type="number" min={0} step={15} className="field mt-1 w-32" value={inv.buffers.setupMin} onChange={(e) => setBuffers({ setupMin: Math.max(0, +e.target.value) })} /></label>
          <label className="text-sm font-semibold">Turnaround buffer (min)<input type="number" min={0} step={15} className="field mt-1 w-32" value={inv.buffers.turnaroundMin} onChange={(e) => setBuffers({ turnaroundMin: Math.max(0, +e.target.value) })} /></label>
          <label className="text-sm font-semibold">Hold length (hours)<input type="number" min={1} className="field mt-1 w-28" value={holdHours} onChange={(e) => setHoldHours(+e.target.value)} /></label>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead><tr className="border-b border-ink text-left"><th className="py-2">Item (illustrative stock)</th><th>Stock</th><th>Unknown</th><th>Free on {formatDate(date, "en", { month: "short", day: "numeric" })}</th></tr></thead>
            <tbody>
              {ids.map((r) => {
                const s = inv.stock[r];
                const a = availableUnits(r, { date }, requests, inv);
                return (
                  <tr key={r} className="border-b border-ink/10">
                    <td className="py-1.5">{RESOURCES[r].en}</td>
                    <td><input type="number" min={0} aria-label={`Stock for ${RESOURCES[r].en}`} className="field !min-h-[44px] w-24 !py-1" disabled={s === null} value={s ?? ""} onChange={(e) => setStock(r, Math.max(0, parseInt(e.target.value || "0", 10)))} /></td>
                    <td><input type="checkbox" aria-label={`Stock unknown for ${RESOURCES[r].en}`} className="h-5 w-5 accent-[#100E0A]" checked={s === null} onChange={(e) => setStock(r, e.target.checked ? null : 0)} /></td>
                    <td className="font-semibold">{a === null ? "Ask GZM" : a}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <div className="card p-4">
        <h2 className="font-display text-xl font-bold">Maintenance blocks</h2>
        <form className="mt-3 flex flex-wrap items-end gap-3" onSubmit={(e) => (e.preventDefault(), addMaintenance({ ...m, qty: Math.max(1, m.qty) }))}>
          <label className="text-sm font-semibold">Item
            <select className="field mt-1" value={m.resource} onChange={(e) => setM({ ...m, resource: e.target.value as ResourceId })}>{ids.map((r) => <option key={r} value={r}>{RESOURCES[r].en}</option>)}</select>
          </label>
          <label className="text-sm font-semibold">Qty<input type="number" min={1} className="field mt-1 w-20" value={m.qty} onChange={(e) => setM({ ...m, qty: +e.target.value })} /></label>
          <label className="text-sm font-semibold">From<input type="date" className="field mt-1" value={m.from} onChange={(e) => setM({ ...m, from: e.target.value })} /></label>
          <label className="text-sm font-semibold">To<input type="date" className="field mt-1" value={m.to} min={m.from} onChange={(e) => setM({ ...m, to: e.target.value })} /></label>
          <label className="text-sm font-semibold">Note<input className="field mt-1" value={m.note} onChange={(e) => setM({ ...m, note: e.target.value })} /></label>
          <button className="btn-dark" type="submit">Add block</button>
        </form>
        <ul className="mt-3 text-sm">
          {inv.maintenance.map((x) => (
            <li key={x.id} className="flex items-center justify-between border-b border-ink/10 py-1.5">
              <span>{x.qty} × {RESOURCES[x.resource].en} · {x.from} → {x.to} {x.note && `· ${x.note}`}</span>
              <button type="button" className="min-h-[44px] px-2 font-semibold underline" onClick={() => removeMaintenance(x.id)}>Remove</button>
            </li>
          ))}
          {!inv.maintenance.length && <li className="text-ink/60">No maintenance blocks.</li>}
        </ul>
      </div>
    </div>
  );
}

function Listings() {
  const { overrides, setOverride } = useDemo();
  return (
    <div className="card overflow-x-auto p-4">
      <table className="w-full min-w-[640px] text-sm">
        <thead><tr className="border-b border-ink text-left"><th className="py-2">Listing</th><th>Rate (USD)</th><th>Active</th><th>Featured</th></tr></thead>
        <tbody>
          {PRODUCTS.map((p) => {
            const o = overrides[p.slug] ?? {};
            const price = o.priceCents ?? p.priceCents;
            return (
              <tr key={p.slug} className="border-b border-ink/10">
                <td className="py-1.5"><Link href={`/en/rentals/${p.slug}`} className="hover:underline">{p.name.en}</Link></td>
                <td><input type="number" min={0} step="0.5" aria-label={`Rate for ${p.name.en}`} className="field !min-h-[44px] w-28 !py-1" value={(price / 100).toString()} onChange={(e) => setOverride(p.slug, { priceCents: Math.round(Math.max(0, parseFloat(e.target.value || "0")) * 100) })} /></td>
                <td><input type="checkbox" aria-label={`Active: ${p.name.en}`} className="h-5 w-5 accent-[#100E0A]" checked={o.active ?? p.active} onChange={(e) => setOverride(p.slug, { active: e.target.checked })} /></td>
                <td><input type="checkbox" aria-label={`Featured: ${p.name.en}`} className="h-5 w-5 accent-[#100E0A]" checked={o.featured ?? !!p.featured} onChange={(e) => setOverride(p.slug, { featured: e.target.checked })} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="mt-3 text-xs text-ink/60">Edits apply to the customer pages in this browser only. Overnight charges stay disabled until confirmed.</p>
    </div>
  );
}

function Review() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="card p-4">
        <h2 className="font-display text-xl font-bold">Listings to verify</h2>
        <ul className="mt-2 space-y-2 text-sm">
          {PRODUCTS.filter((p) => p.verification.length || p.media.some((m) => !m.verified)).map((p) => (
            <li key={p.slug}><strong>{p.name.en}:</strong> {[...p.verification, ...p.media.filter((m) => m.note).map((m) => m.note!)].join(" ")}</li>
          ))}
        </ul>
      </section>
      <div className="space-y-4">
        <section className="card p-4">
          <h2 className="font-display text-xl font-bold">Offers hidden from customers</h2>
          <ul className="mt-2 space-y-2 text-sm">{PENDING_OFFERS.map((o) => <li key={o.id}><strong>{o.name}</strong> — {o.detail} <em>{o.issue}</em></li>)}</ul>
        </section>
        <section className="card p-4">
          <h2 className="font-display text-xl font-bold">Policy & FAQ conflicts</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {POLICY.filter((p) => p.flag).map((p) => <li key={p.id}>{p.flag}</li>)}
            <li>Old FAQ refund, fee and damage language conflicts with the April 7, 2026 terms. Choose one set before launch.</li>
            <li>Exact owner-supplied legal text is needed for the policy page; it currently shows a labeled summary.</li>
            <li>Spanish legal translation pending owner review.</li>
          </ul>
        </section>
        <section className="card p-4">
          <h2 className="font-display text-xl font-bold">Media permissions</h2>
          <ul className="mt-2 space-y-1 text-sm">{GALLERY_VIDEOS.map((v) => <li key={v.id}><strong>{v.title.en}:</strong> {v.permission}</li>)}</ul>
        </section>
      </div>
    </div>
  );
}

const TABS = ["Requests", "Calendar", "Inventory", "Listings & rates", "Checklist", "Owner review"] as const;

export function OwnerDemo() {
  const h = useHydrated();
  const { seed, reset, requests, overrides } = useDemo();
  const sp = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const [tab, setTab] = useState<(typeof TABS)[number]>("Requests");
  const [filter, setFilter] = useState<RequestStatus | "all">("all");
  useEffect(() => {
    if (h) seed();
  }, [h, seed]);
  const reqId = sp.get("req");
  const sorted = useMemo(() => [...requests].sort((a, b) => b.createdAt - a.createdAt), [requests]);
  const selected = sorted.find((r) => r.id === reqId) ?? sorted[0];
  const pick = (id: string) => router.replace(`${path}?req=${id}`, { scroll: false });
  if (!h) return <p className="py-10">Loading demo…</p>;

  return (
    <div>
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-dashed border-bronze bg-ivory p-4">
        <p className="text-sm">
          <strong className="mr-2 rounded bg-bronze px-2 py-0.5 text-white">DEMO</strong>
          Fictional data, stored only in this browser. Not connected to real inventory, payments or messages. Stock numbers are illustrative.
        </p>
        <button type="button" className="btn-line" onClick={() => confirm("Reset the demo to its sample data?") && (reset(), router.replace(path))}>Reset demo</button>
      </div>
      <div className="no-print mt-5 flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Owner sections">
        {TABS.map((x) => (
          <button key={x} type="button" role="tab" aria-selected={tab === x} onClick={() => setTab(x)} className={`min-h-[44px] shrink-0 rounded-full px-4 font-semibold ${tab === x ? "bg-ink text-ivory" : "bg-ivory hover:bg-gold/40"}`}>
            {x}
          </button>
        ))}
      </div>

      <div className="mt-5" role="tabpanel" aria-label={tab}>
        {tab === "Requests" && (
          <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
            <div className="no-print">
              <label className="label" htmlFor="flt">Status</label>
              <select id="flt" className="field" value={filter} onChange={(e) => setFilter(e.target.value as RequestStatus | "all")}>
                <option value="all">All ({requests.length})</option>
                {(Object.keys(STATUS) as RequestStatus[]).map((s) => <option key={s} value={s}>{STATUS[s].label} ({requests.filter((r) => r.status === s).length})</option>)}
              </select>
              <ul className="mt-3 space-y-2">
                {sorted.filter((r) => filter === "all" || r.status === filter).map((r) => (
                  <li key={r.id}>
                    <button type="button" onClick={() => pick(r.id)} aria-current={selected?.id === r.id} className={`w-full rounded-2xl border p-3 text-left ${selected?.id === r.id ? "border-ink bg-ivory" : "border-ink/10 hover:border-ink/40"}`}>
                      <span className="flex items-center justify-between gap-2"><span className="font-semibold">{r.contactName}</span><Badge s={r.status} expired={isHoldExpired(r, Date.now())} /></span>
                      <span className="mt-0.5 block text-sm text-ink/70">{when(r)}</span>
                      <span className="block text-sm text-ink/70">{r.lines.reduce((s, x) => s + x.qty, 0)} items · {formatUSD(requestTotal(r, overrides))} · {r.language.toUpperCase()}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div>{selected ? <RequestDetail r={selected} /> : <p>No requests yet.</p>}</div>
          </div>
        )}
        {tab === "Calendar" && <Calendar onPick={(id) => (pick(id), setTab("Requests"))} />}
        {tab === "Inventory" && <Inventory />}
        {tab === "Listings & rates" && <Listings />}
        {tab === "Checklist" && (
          <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
            <div className="no-print">
              <label className="label" htmlFor="ck">Request</label>
              <select id="ck" className="field" value={selected?.id} onChange={(e) => pick(e.target.value)}>
                {sorted.map((r) => <option key={r.id} value={r.id}>{r.ref} · {r.contactName} · {STATUS[r.status].label}</option>)}
              </select>
            </div>
            {selected && <Checklist r={selected} />}
          </div>
        )}
        {tab === "Owner review" && <Review />}
      </div>
    </div>
  );
}

export { checkBooking };
