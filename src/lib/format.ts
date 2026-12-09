// Money is stored as integer kobo (₦1 = 100 kobo) to avoid floating-point errors.
const LAGOS_OFFSET_MS = 60 * 60 * 1000; // Africa/Lagos is UTC+1 all year, no daylight saving

export function formatNaira(kobo: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(kobo / 100);
}

export function nairaToKobo(naira: number): number {
  return Math.round(naira * 100);
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Wall-clock date in Lagos as "YYYY-MM-DD". */
export function todayLagos(now: Date = new Date()): string {
  return isoDateFromUtcFields(new Date(now.getTime() + LAGOS_OFFSET_MS));
}

function isoDateFromUtcFields(d: Date): string {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
}

/** Adds calendar months to an ISO date, clamping to the end of the month (31 Jan + 1 month = 28/29 Feb). */
export function addMonthsClamped(isoDay: string, months: number): string {
  const [y, m, d] = isoDay.split("-").map(Number);
  const total = m - 1 + months;
  const year = y + Math.floor(total / 12);
  const monthIndex = ((total % 12) + 12) % 12;
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const day = Math.min(d, daysInMonth);
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function daysBetween(fromIso: string, toIso: string): number {
  const a = Date.UTC(...(fromIso.split("-").map((v, i) => (i === 1 ? Number(v) - 1 : Number(v))) as [number, number, number]));
  const b = Date.UTC(...(toIso.split("-").map((v, i) => (i === 1 ? Number(v) - 1 : Number(v))) as [number, number, number]));
  return Math.round((b - a) / 86400000);
}

export function formatDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-NG", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatDateTime(d: Date): string {
  return d.toLocaleString("en-NG", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Africa/Lagos",
  });
}
