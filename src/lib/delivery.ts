import { formatDate, formatDateTime } from "./format";

export const CUTOFF_LABEL = "Friday 7pm (Lagos time)";

export type DeliveryOption = {
  date: string; // ISO date of the Saturday
  label: string; // e.g. "Sat 12 Dec 2026"
  cutoffAt: Date; // Friday 19:00 Africa/Lagos, i.e. 18:00 UTC
  cutoffLabel: string;
};

/**
 * Upcoming Saturdays a customer can still choose.
 * Rule: a delivery request must be made by Friday 7pm for that Saturday.
 * After the cut-off, the next Saturday is offered instead.
 */
export function deliveryOptions(now: Date = new Date(), count = 4): DeliveryOption[] {
  const lagosNow = new Date(now.getTime() + 60 * 60 * 1000);
  const base = Date.UTC(lagosNow.getUTCFullYear(), lagosNow.getUTCMonth(), lagosNow.getUTCDate());
  const daysToSaturday = (6 - new Date(base).getUTCDay() + 7) % 7;

  const options: DeliveryOption[] = [];
  for (let k = 0; options.length < count && k < count + 4; k++) {
    const saturday = new Date(base + (daysToSaturday + 7 * k) * 86_400_000);
    const cutoffAt = new Date(saturday.getTime() - 86_400_000 + 18 * 3_600_000); // Friday 19:00 WAT
    if (cutoffAt.getTime() > now.getTime()) {
      const date = saturday.toISOString().slice(0, 10);
      options.push({
        date,
        label: formatDate(date),
        cutoffAt,
        cutoffLabel: formatDateTime(cutoffAt),
      });
    }
  }
  return options;
}

export function isAllowedDeliveryDate(date: string, now: Date = new Date()): boolean {
  return deliveryOptions(now, 6).some((o) => o.date === date);
}
