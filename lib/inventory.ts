// Demo availability engine. Illustrative stock only; not connected to real inventory.
import { ALTERNATIVES, type ResourceId } from "./catalog";
import { expandLines, type CartLine } from "./pricing";
import { addDays, wallMinutes } from "./time";

export type RequestStatus = "inquiry" | "quoted" | "hold" | "confirmed" | "delivered" | "returned" | "canceled";

export type BookingLike = {
  id: string;
  status: RequestStatus;
  date: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  holdExpiresAt?: number;
  lines: CartLine[];
};

export type Maintenance = { id: string; resource: ResourceId; qty: number; from: string; to: string; note?: string };

export type InventoryState = {
  stock: Record<ResourceId, number | null>;
  maintenance: Maintenance[];
  unavailableDates: string[];
  buffers: { setupMin: number; turnaroundMin: number };
};

export function isHoldExpired(b: Pick<BookingLike, "status" | "holdExpiresAt">, now: number) {
  return b.status === "hold" && !!b.holdExpiresAt && b.holdExpiresAt <= now;
}

/** Inquiry and Quoted never consume stock. Expired holds are released. */
export function consumesStock(b: Pick<BookingLike, "status" | "holdExpiresAt">, now: number) {
  if (b.status === "hold") return !isHoldExpired(b, now);
  return b.status === "confirmed" || b.status === "delivered";
}

export function bookingWindow(b: Pick<BookingLike, "date" | "endDate" | "startTime" | "endTime">, buffers: InventoryState["buffers"]): [number, number] {
  const start = wallMinutes(b.date, b.startTime, 0) - buffers.setupMin;
  const end = wallMinutes(b.endDate || b.date, b.endTime, 24 * 60 - 1) + buffers.turnaroundMin;
  return [start, end];
}

const overlaps = (a: [number, number], b: [number, number]) => a[0] < b[1] && b[0] < a[1];

function datesInRange(from: string, to: string) {
  const out: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d);
  return out;
}

/** Units of a resource free during a window, excluding one booking (the one being checked). */
export function availableUnits(
  resource: ResourceId,
  target: Pick<BookingLike, "date" | "endDate" | "startTime" | "endTime">,
  bookings: BookingLike[],
  inv: InventoryState,
  opts: { excludeId?: string; now?: number } = {},
): number | null {
  const stock = inv.stock[resource];
  if (stock === null || stock === undefined) return null;
  const now = opts.now ?? Date.now();
  const days = datesInRange(target.date, target.endDate || target.date);
  if (days.some((d) => inv.unavailableDates.includes(d))) return 0;
  const win = bookingWindow(target, inv.buffers);
  let used = 0;
  for (const b of bookings) {
    if (b.id === opts.excludeId || !consumesStock(b, now)) continue;
    if (!overlaps(win, bookingWindow(b, inv.buffers))) continue;
    used += expandLines(b.lines)[resource] ?? 0;
  }
  for (const m of inv.maintenance) {
    if (m.resource !== resource) continue;
    const mw: [number, number] = [wallMinutes(m.from, "00:00", 0), wallMinutes(m.to, "23:59", 0)];
    if (overlaps(win, mw)) used += m.qty;
  }
  return Math.max(0, stock - used);
}

export type Shortage = { resource: ResourceId; need: number; available: number; alternatives: { resource: ResourceId; available: number | null }[] };
export type CheckResult = { ok: boolean; shortages: Shortage[]; unknown: ResourceId[] };

export function checkBooking(b: BookingLike, bookings: BookingLike[], inv: InventoryState, now = Date.now()): CheckResult {
  const needs = expandLines(b.lines);
  const shortages: Shortage[] = [];
  const unknown: ResourceId[] = [];
  for (const [r, n] of Object.entries(needs) as [ResourceId, number][]) {
    if (!n) continue;
    const avail = availableUnits(r, b, bookings, inv, { excludeId: b.id, now });
    if (avail === null) {
      unknown.push(r);
      continue;
    }
    if (avail < n) {
      shortages.push({
        resource: r,
        need: n,
        available: avail,
        alternatives: (ALTERNATIVES[r] ?? []).map((alt) => ({ resource: alt, available: availableUnits(alt, b, bookings, inv, { excludeId: b.id, now }) })),
      });
    }
  }
  return { ok: shortages.length === 0, shortages, unknown };
}
