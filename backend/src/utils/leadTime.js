// Online (public/customer) bookings need at least 1 hour lead time
// (owner rule, Dec 12 2026). Pickup date is date-only (YYYY-MM-DD) and
// time is separate ("h:mm AM/PM"); both are wall-clock America/New_York.
// The date-only value itself is never shifted: it is combined with the
// time in New York only to compare against now (see PR #66 date handling).
const LEAD_TIME_MESSAGE =
  "For pickups within 1 hour, please call us at (202) 951-7172 and we'll help you book.";
const LEAD_TIME_MS = 1 * 60 * 60 * 1000;
const TIME_ZONE = "America/New_York";

function partsInTimeZone(date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type) => Number(parts.find((p) => p.type === type)?.value);
  return { year: get("year"), month: get("month"), day: get("day"), hour: get("hour") % 24, minute: get("minute") };
}

// Instant for a New York wall-clock date + time, or null if unparseable.
// Accepts "h:mm AM/PM" and 24-hour "HH:mm"; date may be a Date (stored
// date-only values are UTC midnight, so read them back in UTC).
function pickupInstant(date, time) {
  let dateStr = date;
  if (date instanceof Date) {
    if (Number.isNaN(date.getTime())) return null;
    dateStr = date.toISOString().slice(0, 10);
  }
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(dateStr || "").trim());
  const timeMatch = /^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i.exec(String(time || "").trim());
  if (!dateMatch || !timeMatch) return null;
  let hour = Number(timeMatch[1]);
  const minute = Number(timeMatch[2]);
  const suffix = timeMatch[3] && timeMatch[3].toUpperCase();
  if (suffix === "PM" && hour < 12) hour += 12;
  if (suffix === "AM" && hour === 12) hour = 0;
  if (hour > 23 || minute > 59) return null;
  const wallAsUtc = Date.UTC(Number(dateMatch[1]), Number(dateMatch[2]) - 1, Number(dateMatch[3]), hour, minute);
  let instant = wallAsUtc;
  for (let i = 0; i < 2; i++) {
    const p = partsInTimeZone(new Date(instant));
    const zonedAsUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
    instant = wallAsUtc - (zonedAsUtc - instant);
  }
  return new Date(instant);
}

// True when the pickup is in the past or less than 1 hour from now.
function isWithinLeadTime(date, time, now = new Date()) {
  const pickup = pickupInstant(date, time);
  if (!pickup) return false;
  return pickup.getTime() < now.getTime() + LEAD_TIME_MS;
}

module.exports = { LEAD_TIME_MESSAGE, LEAD_TIME_MS, pickupInstant, isWithinLeadTime };
