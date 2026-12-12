// Regression test: trip dates showing one day early.
//
// The booking form sends the picked calendar date as "YYYY-MM-DD" and it
// is stored (Mongoose Date) at UTC midnight, with the pickup time kept
// separately in start_time. Formatting that instant in America/New_York
// (or any timezone west of UTC) renders the previous day, so every
// display must format the date in UTC. Run with:
//   TZ=America/New_York node tests/tripDate.test.js
const assert = require("assert");
const moment = require("moment");
const { formatTripDateEastern } = require("../src/utils/confirmationCode");

// Bookings reported broken: Dec 15, 2026 and Jan 6, 2027 showed as
// Dec 14 / Jan 5 in the driver portal and admin Booking Details.
for (const [stored, expected] of [
  ["2026-12-15T00:00:00.000Z", "Dec 15, 2026"],
  ["2027-01-06T00:00:00.000Z", "Jan 6, 2027"],
]) {
  assert.strictEqual(formatTripDateEastern(stored), expected, stored);
  // The moment.utc(...) displays (emails, invoice, CSV) agree.
  assert.strictEqual(moment.utc(stored).format("MMM D, YYYY"), expected, stored);
}

// Date-only string input (as sent by the booking form) is not shifted.
assert.strictEqual(formatTripDateEastern("2026-12-15"), "Dec 15, 2026");

console.log("tripDate: all assertions passed");
