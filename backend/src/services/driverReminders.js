// Driver reminder emails (owner-approved Dec 15, 2026).
//
// Any confirmed/dispatched booking with an assigned driver gets a reminder
// email 24 hours before pickup and again 2 hours before pickup. A plain
// setInterval scheduler (no new dependency) ticks every 5 minutes; each tick
// is wrapped so a reminder failure can never crash the API.
//
// Pickup is trip_details[0] -- the same segment the driver portal and the
// driver assignment email use. Its date is stored date-only (UTC midnight)
// and start_time is a separate America/New_York wall-clock string, so the
// pickup instant is built with the existing DST-aware pickupInstant helper
// and never from the server timezone.
//
// Idempotency: driver_reminder_24h_sent_at / driver_reminder_2h_sent_at on
// the booking start null. A reminder is claimed with one atomic
// findOneAndUpdate whose filter requires the flag to still be null (plus the
// same driver, status, date and time that were just read); the email is sent
// only when that update claims the booking. If sending fails the claim is
// cleared (only if it still holds our claim timestamp) so the next tick
// retries. Driver reassignment and pickup date/time changes clear both
// flags (see services/booking.js); an unchanged re-save does not.
//
// Models and the email service are required lazily inside the tick so the
// pure due-logic and email builder below can be unit-tested with plain
// `node --test` and no database or node_modules.

const { pickupInstant } = require("../utils/leadTime");
const { formatTripDateEastern } = require("../utils/confirmationCode");

const REMINDER_INTERVAL_MS = 5 * 60 * 1000;
const REMINDER_FIRST_RUN_DELAY_MS = 30 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const DRIVER_PORTAL_URL = "https://shinelimos.com/driver-login";
const ELIGIBLE_BOOKING_STATUSES = ["confirmed", "dispatched"];

const FLAG_BY_KIND = {
  "24h": "driver_reminder_24h_sent_at",
  "2h": "driver_reminder_2h_sent_at",
};

// Which reminder (if any) is due for one pickup at `now`.
//   24h window: pickup - 24h <= now < pickup - 2h
//   2h window:  pickup - 2h  <= now < pickup
// Never after pickup. First seen inside the 2h window: send only the 2h
// reminder and mark the 24h one suppressed so it is never sent late.
function reminderDecision({ pickup, now, sent24hAt, sent2hAt }) {
  const none = { send: null, suppress24h: false };
  if (!pickup || !now) return none;
  const pickupMs = pickup.getTime();
  const nowMs = now.getTime();
  if (Number.isNaN(pickupMs) || Number.isNaN(nowMs)) return none;
  if (nowMs >= pickupMs) return none;
  if (nowMs >= pickupMs - 2 * HOUR_MS) {
    if (sent2hAt) return none;
    return { send: "2h", suppress24h: !sent24hAt };
  }
  if (nowMs >= pickupMs - 24 * HOUR_MS) {
    if (sent24hAt) return none;
    return { send: "24h", suppress24h: false };
  }
  return none;
}

// Booking-level eligibility, before the driver record (and its email) is
// loaded. Cancelled/completed/pending bookings, drafts and bookings with no
// assigned driver never get reminders. There is no no-show status in the
// booking_status enum, so nothing extra to exclude there.
function isReminderCandidate(booking) {
  if (!booking || booking.is_draft) return false;
  if (!ELIGIBLE_BOOKING_STATUSES.includes(booking.booking_status)) return false;
  if (!booking.driver_details || !booking.driver_details.driver_id) return false;
  const trip = Array.isArray(booking.trip_details) ? booking.trip_details[0] : null;
  return Boolean(trip && trip.date && trip.start_time);
}

function escapeHtml(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatPickupTimeEastern(pickup) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(pickup);
}

// Reminder email. Field visibility mirrors the driver portal / assignment
// email allowlist (services/driverPortal.js): passenger name and phone and
// special_requests are driver-visible there, flight details are not, so
// flight is omitted here too. Price, payment and gratuity are never included.
function buildDriverReminderEmail(booking, driver, kind, pickup) {
  const trip = booking.trip_details[0] || {};
  const contact = booking.contact_details || {};
  const passenger = contact.passenger || {};
  const passengerName = [passenger.first_name, passenger.last_name]
    .filter(Boolean)
    .join(" ")
    .trim();
  const passengerPhone =
    passenger.primary_phone && passenger.primary_phone.number
      ? passenger.primary_phone.number
      : "";
  const vehicleName =
    booking.vehicle_details && booking.vehicle_details.vehicle_name
      ? booking.vehicle_details.vehicle_name
      : "";
  const driverName =
    [driver.first_name, driver.last_name].filter(Boolean).join(" ").trim() ||
    (booking.driver_details && booking.driver_details.driver_name) ||
    "Driver";
  const dateStr = formatTripDateEastern(trip.date);
  const timeStr = formatPickupTimeEastern(pickup);
  const hoursLabel = kind === "24h" ? "24 hours" : "2 hours";

  const rows = [
    ["Pickup date", dateStr],
    ["Pickup time", `${timeStr} ET`],
    ["Pickup location", trip.pickup_location || ""],
    ["Drop-off location", trip.dropoff_location || ""],
    ["Vehicle", vehicleName],
    ["Passenger", passengerName],
    ["Passenger phone", passengerPhone],
    ["Notes", booking.special_requests || ""],
  ].filter(([, value]) => String(value).trim() !== "");

  const rowsHtml = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#555;">${escapeHtml(label)}</td>` +
        `<td style="padding:6px 0;"><strong>${escapeHtml(value)}</strong></td></tr>`
    )
    .join("");

  return {
    to: driver.email,
    subject: `Reminder: pickup in ${hoursLabel} \u2014 ${dateStr} ${timeStr} ET`,
    html:
      `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;">` +
      `<h2 style="color:#1a1a2e;">Pickup reminder \u2014 in ${hoursLabel}</h2>` +
      `<p>Hi ${escapeHtml(driverName)},</p>` +
      `<p>This is a reminder of your upcoming Shine Limos pickup on ` +
      `<strong>${escapeHtml(dateStr)}</strong> at <strong>${escapeHtml(timeStr)} ET</strong>.</p>` +
      `<table style="border-collapse:collapse;margin:16px 0;">${rowsHtml}</table>` +
      `<p><a href="${DRIVER_PORTAL_URL}" ` +
      `style="display:inline-block;background:#1a1a2e;color:#fff;padding:12px 24px;` +
      `text-decoration:none;border-radius:6px;">Open Driver Portal</a></p>` +
      `<p style="color:#666;font-size:14px;">Or go to ${DRIVER_PORTAL_URL} and sign in with this email address.</p>` +
      `</div>`,
  };
}

async function clearReminderClaim(Booking, bookingId, kind, claimAt, suppressed24h) {
  const flag = FLAG_BY_KIND[kind];
  const clear = { [flag]: null };
  if (suppressed24h) clear[FLAG_BY_KIND["24h"]] = null;
  // Only clear the claim this tick made. If a reassignment/reschedule reset
  // the flags, or another tick claimed a fresh reminder, leave those alone.
  await Booking.updateOne({ _id: bookingId, [flag]: claimAt }, { $set: clear });
}

async function sendDueReminder(Booking, Driver, sendEmail, booking, now) {
  const trip = booking.trip_details[0];
  const pickup = pickupInstant(trip.date, trip.start_time);
  const decision = reminderDecision({
    pickup,
    now,
    sent24hAt: booking.driver_reminder_24h_sent_at,
    sent2hAt: booking.driver_reminder_2h_sent_at,
  });
  if (!decision.send) return "none";

  const driver = await Driver.findById(booking.driver_details.driver_id)
    .select("first_name last_name email")
    .lean();
  // No driver record or no email: send nothing and claim nothing, so the
  // reminder can still go out on a later tick if an email is added.
  if (!driver || !driver.email) return "none";

  const kind = decision.send;
  const flag = FLAG_BY_KIND[kind];
  const claimAt = now;
  const claimSet = { [flag]: claimAt };
  if (decision.suppress24h) claimSet[FLAG_BY_KIND["24h"]] = claimAt;

  // Atomic claim: exactly one tick/instance can move the flag from null.
  // The driver/status/date/time in the filter also stop a stale snapshot
  // from emailing the previous driver after a reassignment or reschedule.
  const claimed = await Booking.findOneAndUpdate(
    {
      _id: booking._id,
      [flag]: null,
      booking_status: { $in: ELIGIBLE_BOOKING_STATUSES },
      is_draft: { $ne: true },
      "driver_details.driver_id": booking.driver_details.driver_id,
      "trip_details.0.date": trip.date,
      "trip_details.0.start_time": trip.start_time,
    },
    { $set: claimSet },
    { new: true }
  ).lean();
  if (!claimed) return "none";

  try {
    const email = buildDriverReminderEmail(booking, driver, kind, pickup);
    const result = await sendEmail(email.to, email.subject, email.html);
    // emailService reports failure as { success: false } instead of throwing.
    if (result && result.success === false) {
      throw new Error(result.error || "sendEmail reported failure");
    }
  } catch (err) {
    console.error(
      `Driver reminder ${kind} failed for booking ${booking._id}:`,
      err && err.message ? err.message : err
    );
    await clearReminderClaim(Booking, booking._id, kind, claimAt, decision.suppress24h);
    return "failed";
  }
  return "sent";
}

// One scheduler tick. Exported for tests/manual runs; the scheduler below is
// the only production caller.
async function runDriverReminders(now = new Date()) {
  const Booking = require("../models/bookingModel");
  const Driver = require("../models/driverModel");
  const { sendEmail } = require("../utils/emailService");

  // Broad date pre-filter (stored dates are date-only UTC midnight); the
  // exact Eastern pickup instant and due windows are checked per booking.
  const from = new Date(now.getTime() - 2 * 24 * HOUR_MS);
  const to = new Date(now.getTime() + 2 * 24 * HOUR_MS);
  const bookings = await Booking.find({
    booking_status: { $in: ELIGIBLE_BOOKING_STATUSES },
    is_draft: { $ne: true },
    "driver_details.driver_id": { $ne: null },
    "trip_details.0.date": { $gte: from, $lte: to },
    $or: [
      { driver_reminder_24h_sent_at: null },
      { driver_reminder_2h_sent_at: null },
    ],
  }).lean();

  let sent = 0;
  for (const booking of bookings) {
    if (!isReminderCandidate(booking)) continue;
    try {
      const outcome = await sendDueReminder(Booking, Driver, sendEmail, booking, now);
      if (outcome === "sent") sent += 1;
    } catch (err) {
      // One bad booking must not stop the rest of the tick.
      console.error(
        `Driver reminder tick failed for booking ${booking._id}:`,
        err && err.message ? err.message : err
      );
    }
  }
  return sent;
}

let reminderTickRunning = false;
let reminderSchedulerStarted = false;

async function reminderTick() {
  if (reminderTickRunning) return;
  reminderTickRunning = true;
  try {
    await runDriverReminders();
  } catch (err) {
    console.error(
      "Driver reminder tick failed:",
      err && err.message ? err.message : err
    );
  } finally {
    reminderTickRunning = false;
  }
}

// Start after the database is ready (see backend/index.js). First run about
// 30 seconds after startup, then every 5 minutes.
function startDriverReminderScheduler() {
  if (reminderSchedulerStarted) return;
  reminderSchedulerStarted = true;
  const firstRun = setTimeout(reminderTick, REMINDER_FIRST_RUN_DELAY_MS);
  const interval = setInterval(reminderTick, REMINDER_INTERVAL_MS);
  if (typeof firstRun.unref === "function") firstRun.unref();
  if (typeof interval.unref === "function") interval.unref();
  console.log("Driver reminder scheduler started (every 5 minutes)");
}

module.exports = {
  reminderDecision,
  isReminderCandidate,
  buildDriverReminderEmail,
  runDriverReminders,
  startDriverReminderScheduler,
};
