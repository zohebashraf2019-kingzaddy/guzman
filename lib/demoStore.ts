"use client";
// Owner demo state. Fictional data only, kept in this browser. Never connected to real inventory.
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { SAMPLE_STOCK, type ResourceId } from "./catalog";
import { checkBooking, isHoldExpired, type BookingLike, type InventoryState, type Maintenance, type RequestStatus, type CheckResult } from "./inventory";
import { subtotalCents, type CartLine, type PriceOverrides } from "./pricing";
import { addDays, todayLA, weekday } from "./time";

export type DemoRequest = BookingLike & {
  ref: string;
  createdAt: number;
  sample: boolean;
  language: "en" | "es";
  eventType?: string;
  city?: string;
  zip?: string;
  guests?: number;
  setting?: string;
  surface?: string;
  contactName: string;
  contactMasked: string;
  replyMethod: string;
  notes?: string;
  setupNotes?: string;
  depositPaid?: boolean;
  /** Rental agreement e-signature captured at request time. */
  agreement?: { signedName: string; signedAt: number; version: string };
  history: { at: number; text: string }[];
};

type DemoState = {
  overrides: PriceOverrides;
  inv: InventoryState;
  holdHours: number;
  requests: DemoRequest[];
  seeded: boolean;
  seed: () => void;
  reset: () => void;
  addRequest: (r: Omit<DemoRequest, "id" | "ref" | "createdAt" | "history" | "status"> & { status?: RequestStatus }) => DemoRequest;
  transition: (id: string, to: RequestStatus) => { ok: boolean; message?: string; check?: CheckResult };
  setDeposit: (id: string, paid: boolean) => void;
  setOverride: (slug: string, p: PriceOverrides[string]) => void;
  setStock: (r: ResourceId, n: number | null) => void;
  setBuffers: (b: Partial<InventoryState["buffers"]>) => void;
  toggleUnavailable: (date: string) => void;
  addMaintenance: (m: Omit<Maintenance, "id">) => void;
  removeMaintenance: (id: string) => void;
  setHoldHours: (h: number) => void;
};

const id = () => Math.random().toString(36).slice(2, 10);
const refNo = () => "GZM-" + Math.floor(1000 + Math.random() * 9000);

/** Next weekday (Tue/Wed/Thu) at least `offset` days out, so samples never sit on the weekend walkthrough date. */
function sampleDate(offset: number, wd: number) {
  let d = addDays(todayLA(), offset);
  while (weekday(d) !== wd) d = addDays(d, 1);
  return d;
}

function sampleRequests(): DemoRequest[] {
  const now = Date.now();
  const mk = (p: Partial<DemoRequest> & { lines: CartLine[]; date: string; status: RequestStatus }): DemoRequest => ({
    id: id(),
    ref: refNo(),
    createdAt: now - 86400000 * 2,
    sample: true,
    language: "en",
    contactName: "Sample customer",
    contactMasked: "•••-0100",
    replyMethod: "text",
    history: [{ at: now - 86400000 * 2, text: "Sample request created" }],
    ...p,
  });
  return [
    mk({ status: "confirmed", date: sampleDate(5, 3), startTime: "15:00", endTime: "20:00", eventType: "graduation", city: "Reno", zip: "89502", guests: 24, setting: "outdoor", surface: "grass", contactName: "Sample — Ortega family", language: "es", depositPaid: true, lines: [{ key: "s1", slug: "set-rect-8", qty: 3 }, { key: "s2", slug: "purple-palace-13x13", qty: 1 }], notes: "Fictional sample request." }),
    mk({ status: "quoted", date: sampleDate(9, 4), startTime: "11:00", endTime: "16:00", eventType: "school", city: "Sparks", zip: "89431", guests: 120, setting: "indoor", surface: "indoor", contactName: "Sample — Elementary PTA", replyMethod: "email", contactMasked: "s•••@example.org", lines: [{ key: "s3", slug: "circus-13x13", qty: 1 }, { key: "s4", slug: "mini-combo-dry", qty: 1 }], notes: "Fictional sample request." }),
    mk({ status: "inquiry", date: sampleDate(14, 2), startTime: "10:00", endTime: "14:00", eventType: "corporate", city: "Reno", zip: "89501", guests: 40, setting: "outdoor", surface: "concrete", contactName: "Sample — Team picnic", lines: [{ key: "s5", slug: "tent-20x20-high-peak", qty: 1 }, { key: "s6", slug: "set-round-8", qty: 5 }], notes: "Fictional sample request." }),
  ];
}

const initialInv = (): InventoryState => ({ stock: { ...SAMPLE_STOCK }, maintenance: [], unavailableDates: [], buffers: { setupMin: 120, turnaroundMin: 120 } });

const CONSUMING: RequestStatus[] = ["hold", "confirmed", "delivered"];

export const useDemo = create<DemoState>()(
  persist(
    (set, get) => ({
      overrides: {},
      inv: initialInv(),
      holdHours: 48,
      requests: [],
      seeded: false,
      seed: () => {
        if (!get().seeded) set({ requests: sampleRequests(), seeded: true });
      },
      reset: () => set({ overrides: {}, inv: initialInv(), holdHours: 48, requests: sampleRequests(), seeded: true }),
      addRequest: (r) => {
        const req: DemoRequest = { ...r, status: r.status ?? "inquiry", id: id(), ref: refNo(), createdAt: Date.now(), history: [{ at: Date.now(), text: "Request received (demo)" }] };
        set((s) => ({ requests: [req, ...s.requests], seeded: true }));
        return req;
      },
      transition: (rid, to) => {
        const s = get();
        const req = s.requests.find((r) => r.id === rid);
        if (!req) return { ok: false, message: "Request not found." };
        const now = Date.now();
        let check: CheckResult | undefined;
        if (CONSUMING.includes(to) && !(CONSUMING.includes(req.status) && !isHoldExpired(req, now))) {
          check = checkBooking(req, s.requests, s.inv, now);
          if (!check.ok) return { ok: false, message: "Not enough units for this date and time.", check };
        }
        if (to === "confirmed") {
          if (!req.depositPaid) return { ok: false, message: "Record the simulated deposit before confirming." };
          check = checkBooking(req, s.requests, s.inv, now);
          if (!check.ok) return { ok: false, message: "Availability recheck failed.", check };
        }
        const patch: Partial<DemoRequest> = { status: to };
        if (to === "hold") patch.holdExpiresAt = now + s.holdHours * 3600000;
        if (to !== "hold") patch.holdExpiresAt = undefined;
        set((st) => ({
          requests: st.requests.map((r) => (r.id === rid ? { ...r, ...patch, history: [...r.history, { at: now, text: `Status → ${to}` }] } : r)),
        }));
        return { ok: true, check };
      },
      setDeposit: (rid, paid) =>
        set((s) => ({ requests: s.requests.map((r) => (r.id === rid ? { ...r, depositPaid: paid, history: [...r.history, { at: Date.now(), text: paid ? "Simulated deposit recorded" : "Simulated deposit removed" }] } : r)) })),
      setOverride: (slug, p) => set((s) => ({ overrides: { ...s.overrides, [slug]: { ...s.overrides[slug], ...p } } })),
      setStock: (r, n) => set((s) => ({ inv: { ...s.inv, stock: { ...s.inv.stock, [r]: n } } })),
      setBuffers: (b) => set((s) => ({ inv: { ...s.inv, buffers: { ...s.inv.buffers, ...b } } })),
      toggleUnavailable: (date) =>
        set((s) => ({ inv: { ...s.inv, unavailableDates: s.inv.unavailableDates.includes(date) ? s.inv.unavailableDates.filter((d) => d !== date) : [...s.inv.unavailableDates, date].sort() } })),
      addMaintenance: (m) => set((s) => ({ inv: { ...s.inv, maintenance: [...s.inv.maintenance, { ...m, id: id() }] } })),
      removeMaintenance: (mid) => set((s) => ({ inv: { ...s.inv, maintenance: s.inv.maintenance.filter((m) => m.id !== mid) } })),
      setHoldHours: (h) => set({ holdHours: Math.max(1, h) }),
    }),
    { name: "gzm-owner-demo-v1", storage: createJSONStorage(() => localStorage) },
  ),
);

export const requestTotal = (r: DemoRequest, o?: PriceOverrides) => subtotalCents(r.lines, o);
