// Date helpers. All event dates are calendar dates in America/Los_Angeles,
// stored as "YYYY-MM-DD" with times as "HH:MM".

export const TZ = "America/Los_Angeles";

/** Today's calendar date in Los Angeles as YYYY-MM-DD. */
export function todayLA(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  return parts; // en-CA formats as YYYY-MM-DD
}

export function isValidISODate(s: string | undefined | null): s is string {
  if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export function isPastDate(s: string, now: Date = new Date()) {
  return s < todayLA(now);
}

export function addDays(s: string, n: number) {
  const [y, m, d] = s.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  return dt.toISOString().slice(0, 10);
}

/** Day of week 0=Sun for a calendar date. */
export function weekday(s: string) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function nextSaturday(now: Date = new Date()) {
  const t = todayLA(now);
  const wd = weekday(t);
  return addDays(t, ((6 - wd + 7) % 7) || 7);
}

export function toMinutes(time: string | undefined, fallback: number) {
  if (!time || !/^\d{2}:\d{2}$/.test(time)) return fallback;
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

/** Minutes since a fixed epoch for a naive LA wall-clock date+time. Good enough for overlap math. */
export function wallMinutes(date: string, time: string | undefined, fallback: number) {
  const [y, m, d] = date.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 60000 + toMinutes(time, fallback);
}

export function formatDate(s: string | undefined, locale: "en" | "es", opts: Intl.DateTimeFormatOptions = { weekday: "short", month: "short", day: "numeric", year: "numeric" }) {
  if (!s || !isValidISODate(s)) return "";
  const [y, m, d] = s.split("-").map(Number);
  return new Intl.DateTimeFormat(locale === "es" ? "es-US" : "en-US", { ...opts, timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d)));
}

export function formatTime(t: string | undefined, locale: "en" | "es") {
  if (!t || !/^\d{2}:\d{2}$/.test(t)) return "";
  const [h, m] = t.split(":").map(Number);
  return new Intl.DateTimeFormat(locale === "es" ? "es-US" : "en-US", { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(new Date(Date.UTC(2000, 0, 1, h, m)));
}
