import { describe, expect, it } from "vitest";
import { PRODUCTS, SAMPLE_STOCK, matchesQuery, CATEGORIES } from "@/lib/catalog";
import { expandLines, seatCount, subtotalCents, suggestedSets, formatUSD, type CartLine } from "@/lib/pricing";
import { availableUnits, checkBooking, type BookingLike, type InventoryState } from "@/lib/inventory";
import { isPastDate, todayLA, addDays, nextSaturday, weekday } from "@/lib/time";

const pkgRound: CartLine = { key: "a", slug: "gzm-20x20-package", qty: 1, options: { tableStyle: "round" } };
const circus: CartLine = { key: "b", slug: "circus-13x13", qty: 1 };

describe("catalog", () => {
  it("has unique slugs and integer cents", () => {
    const slugs = PRODUCTS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const p of PRODUCTS) expect(Number.isInteger(p.priceCents)).toBe(true);
  });
  it("every category exists", () => {
    for (const p of PRODUCTS) expect(CATEGORIES.some((c) => c.id === p.category)).toBe(true);
  });
  it("Palm Wave and Mini Combo are correctly classified", () => {
    expect(PRODUCTS.find((p) => p.slug === "palm-wave-16")?.category).toBe("water-slides");
    expect(PRODUCTS.find((p) => p.slug === "mini-combo-dry")?.category).toBe("combos");
  });
  it("finds Spanish search terms", () => {
    const hits = (q: string) => PRODUCTS.filter((p) => matchesQuery(p, q)).map((p) => p.slug);
    expect(hits("sillas")).toContain("chair-white-plastic");
    expect(hits("mesas")).toContain("table-60-round");
    expect(hits("brincolines")).toContain("circus-13x13");
    expect(hits("carpas")).toContain("tent-20x20-high-peak");
  });
});

describe("pricing (acceptance walkthrough)", () => {
  it("package $450 -> round $466 -> + Circus $586", () => {
    expect(subtotalCents([{ ...pkgRound, options: { tableStyle: "rect" } }])).toBe(45000);
    expect(subtotalCents([pkgRound])).toBe(46600);
    expect(subtotalCents([pkgRound, circus])).toBe(58600);
    expect(formatUSD(58600)).toBe("$586");
    expect(formatUSD(1450)).toBe("$14.50");
  });
  it("seats and set suggestion", () => {
    expect(seatCount([pkgRound])).toBe(32);
    expect(suggestedSets(32, 32)).toBe(0);
    expect(suggestedSets(40, 32)).toBe(1);
    expect(suggestedSets(50, 8)).toBe(6);
  });
  it("round upgrade releases rectangular tables", () => {
    const n = expandLines([pkgRound, circus]);
    expect(n["table-60round"]).toBe(4);
    expect(n["table-6ft"]).toBe(0);
    expect(n["chair-plastic"]).toBe(32);
    expect(n["tent-20x20"]).toBe(1);
    expect(n["string-lights"]).toBe(1);
    expect(n["heater-propane"]).toBe(1);
    expect(n["bh-circus"]).toBe(1);
  });
  it("sets combine with loose items", () => {
    const n = expandLines([{ key: "s", slug: "set-rect-8", qty: 2 }, { key: "c", slug: "chair-white-plastic", qty: 3 }]);
    expect(n["chair-plastic"]).toBe(19);
    expect(n["table-6ft"]).toBe(2);
  });
});

describe("inventory", () => {
  const inv: InventoryState = { stock: { ...SAMPLE_STOCK }, maintenance: [], unavailableDates: [], buffers: { setupMin: 120, turnaroundMin: 120 } };
  const date = "2031-06-07";
  const confirmed: BookingLike = { id: "r1", status: "confirmed", date, startTime: "12:00", endTime: "18:00", lines: [pkgRound, circus] };
  const extraChair: BookingLike = { id: "r2", status: "inquiry", date, startTime: "14:00", endTime: "16:00", lines: [{ key: "x", slug: "chair-white-plastic", qty: 1 }] };

  it("inquiries and quotes do not consume stock", () => {
    const q = { ...confirmed, status: "quoted" as const };
    expect(availableUnits("chair-plastic", extraChair, [q], inv)).toBe(32);
  });
  it("blocks one more overlapping chair, offers resin, frees on cancel", () => {
    const r = checkBooking(extraChair, [confirmed, extraChair], inv);
    expect(r.ok).toBe(false);
    expect(r.shortages[0].resource).toBe("chair-plastic");
    expect(r.shortages[0].alternatives[0]).toEqual({ resource: "chair-resin", available: 40 });
    const canceled = { ...confirmed, status: "canceled" as const };
    expect(checkBooking(extraChair, [canceled, extraChair], inv).ok).toBe(true);
  });
  it("buffers make back-to-back bookings overlap; far apart is fine", () => {
    const later = { ...extraChair, startTime: "19:30", endTime: "21:00" };
    expect(checkBooking(later, [confirmed], inv).ok).toBe(false); // 18:00 + 120 turnaround > 19:30 - 120
    const nextDay = { ...extraChair, date: "2031-06-09" };
    expect(checkBooking(nextDay, [confirmed], inv).ok).toBe(true);
  });
  it("expired holds release stock", () => {
    const hold = { ...confirmed, status: "hold" as const, holdExpiresAt: 1000 };
    expect(checkBooking(extraChair, [hold], inv, 2000).ok).toBe(true);
    expect(checkBooking(extraChair, [hold], inv, 500).ok).toBe(false);
  });
  it("maintenance and unavailable dates reduce stock; unknown stock is reported", () => {
    const m = { ...inv, maintenance: [{ id: "m", resource: "chair-plastic" as const, qty: 5, from: date, to: date }] };
    expect(availableUnits("chair-plastic", extraChair, [], m)).toBe(27);
    expect(availableUnits("chair-plastic", extraChair, [], { ...inv, unavailableDates: [date] })).toBe(0);
    const linen: BookingLike = { ...extraChair, lines: [{ key: "l", slug: "linen-rect", qty: 2 }] };
    expect(checkBooking(linen, [], inv).unknown).toContain("linen-rect");
  });
});

describe("time", () => {
  it("rejects past dates in LA", () => {
    const now = new Date("2026-12-17T08:15:00Z"); // 00:15 in LA
    expect(todayLA(now)).toBe("2026-12-17");
    expect(isPastDate("2026-12-16", now)).toBe(true);
    expect(isPastDate("2026-12-17", now)).toBe(false);
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(weekday(nextSaturday(now))).toBe(6);
  });

  it("Package 1 is $170 and adds the chosen bounce house", () => {
    const line: CartLine = { key: "p1", slug: "bounce-party-package", qty: 1, options: { bounceHouse: "palm" } };
    expect(subtotalCents([line])).toBe(17000);
    const n = expandLines([line]);
    expect(n["bh-palm"]).toBe(1);
    expect(n["table-6ft"]).toBe(3);
    expect(n["chair-plastic"]).toBe(24);
  });
  it("Package 2 winter includes sidewalls", () => {
    const n = expandLines([{ key: "p2", slug: "gzm-20x20-package", qty: 1, options: { tableStyle: "rect" } }]);
    expect(n["tent-sidewalls"]).toBe(1);
    expect(n["heater-propane"]).toBe(1);
  });
});
