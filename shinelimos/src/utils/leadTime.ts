// Online bookings need at least 2 hours lead time (owner rule, Dec 12 2026).
// All pickup dates/times are wall-clock in America/New_York: the date field
// is date-only (YYYY-MM-DD) and the time field is separate ("h:mm AM/PM").
export const LEAD_TIME_MESSAGE =
  "For pickups within 2 hours, please call us at (202) 951-7172 and we'll help you book.";

export const LEAD_TIME_MS = 2 * 60 * 60 * 1000;
const TIME_ZONE = "America/New_York";

type ZonedParts = { year: number; month: number; day: number; hour: number; minute: number };

function partsInTimeZone(date: Date): ZonedParts {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { year: get("year"), month: get("month"), day: get("day"), hour: get("hour") % 24, minute: get("minute") };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Today (YYYY-MM-DD) in America/New_York, for date input min values. */
export function todayInNewYork(now: Date = new Date()): string {
  const p = partsInTimeZone(now);
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`;
}

/** Default pickup: now + 2 hours, rounded up to the next 15 minutes (NY time). */
export function getDefaultPickup(now: Date = new Date()): { date: string; time: string } {
  const quarterMs = 15 * 60 * 1000;
  const target = new Date(Math.ceil((now.getTime() + LEAD_TIME_MS) / quarterMs) * quarterMs);
  const p = partsInTimeZone(target);
  const suffix = p.hour >= 12 ? "PM" : "AM";
  const hour12 = p.hour % 12 === 0 ? 12 : p.hour % 12;
  return {
    date: `${p.year}-${pad(p.month)}-${pad(p.day)}`,
    time: `${hour12}:${pad(p.minute)} ${suffix}`,
  };
}

/**
 * Instant for a NY wall-clock date + time, or null if unparseable.
 * Accepts "h:mm AM/PM" (TimePicker) and 24-hour "HH:mm".
 */
export function pickupInstant(date: string, time: string): Date | null {
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec((date || "").trim());
  const timeMatch = /^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i.exec((time || "").trim());
  if (!dateMatch || !timeMatch) return null;
  let hour = Number(timeMatch[1]);
  const minute = Number(timeMatch[2]);
  const suffix = timeMatch[3]?.toUpperCase();
  if (suffix === "PM" && hour < 12) hour += 12;
  if (suffix === "AM" && hour === 12) hour = 0;
  if (hour > 23 || minute > 59) return null;
  const wallAsUtc = Date.UTC(Number(dateMatch[1]), Number(dateMatch[2]) - 1, Number(dateMatch[3]), hour, minute);
  // Offset between NY wall clock and UTC at that moment (refined once for DST edges).
  let instant = wallAsUtc;
  for (let i = 0; i < 2; i++) {
    const p = partsInTimeZone(new Date(instant));
    const zonedAsUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
    instant = wallAsUtc - (zonedAsUtc - instant);
  }
  return new Date(instant);
}

/** True when the pickup is in the past or less than 2 hours from now. */
export function isWithinLeadTime(date: string, time: string, now: Date = new Date()): boolean {
  const pickup = pickupInstant(date, time);
  if (!pickup) return false;
  return pickup.getTime() < now.getTime() + LEAD_TIME_MS;
}
