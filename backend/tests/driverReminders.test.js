// Driver reminder due-logic tests. Run: node --test tests/driverReminders.test.js
// (from backend/). No database or node_modules needed: driverReminders only
// requires the models/email service lazily inside the scheduler tick.
const { describe, it } = require("node:test");
const assert = require("node:assert/strict");

const {
  reminderDecision,
  isReminderCandidate,
  buildDriverReminderEmail,
} = require("../src/services/driverReminders");
const { pickupInstant } = require("../src/utils/leadTime");

const HOUR = 60 * 60 * 1000;
// Sunday Dec 20, 2026, 10:00 AM ET (EST, UTC-5).
const pickup = new Date("2026-12-20T15:00:00.000Z");
const at = (hoursBeforePickup) => new Date(pickup.getTime() - hoursBeforePickup * HOUR);
const decide = (now, sent24hAt = null, sent2hAt = null) =>
  reminderDecision({ pickup, now, sent24hAt, sent2hAt });

describe("reminderDecision due windows", () => {
  it("25h before pickup: nothing due", () => {
    assert.deepEqual(decide(at(25)), { send: null, suppress24h: false });
  });

  it("23h before pickup: 24h reminder only", () => {
    assert.deepEqual(decide(at(23)), { send: "24h", suppress24h: false });
  });

  it("exactly 24h before pickup: 24h reminder due", () => {
    assert.equal(decide(at(24)).send, "24h");
  });

  it("assigned inside 24h (e.g. 10h before): 24h reminder on next tick", () => {
    assert.equal(decide(at(10)).send, "24h");
  });

  it("1.5h before, first seen: 2h only, 24h suppressed", () => {
    assert.deepEqual(decide(at(1.5)), { send: "2h", suppress24h: true });
  });

  it("exactly 2h before: 2h reminder, not 24h", () => {
    assert.deepEqual(decide(at(2)), { send: "2h", suppress24h: true });
  });

  it("1.5h before with 24h already sent: 2h only, nothing to suppress", () => {
    assert.deepEqual(decide(at(1.5), at(23)), { send: "2h", suppress24h: false });
  });

  it("past pickup: nothing, ever", () => {
    assert.deepEqual(decide(at(-1)), { send: null, suppress24h: false });
    assert.deepEqual(decide(pickup), { send: null, suppress24h: false });
  });

  it("flag already set: nothing due again", () => {
    assert.equal(decide(at(23), at(23.5)).send, null);
    assert.equal(decide(at(1.5), at(23), at(1.9)).send, null);
  });
});

const candidateBooking = (overrides = {}) => ({
  booking_status: "confirmed",
  is_draft: false,
  driver_details: { driver_id: "driver-1", driver_name: "Sam Driver" },
  trip_details: [{ date: new Date("2026-12-20T00:00:00.000Z"), start_time: "10:00 AM" }],
  ...overrides,
});

describe("isReminderCandidate", () => {
  it("confirmed and dispatched with a driver are candidates", () => {
    assert.equal(isReminderCandidate(candidateBooking()), true);
    assert.equal(
      isReminderCandidate(candidateBooking({ booking_status: "dispatched" })),
      true
    );
  });

  it("cancelled / completed / pending are not candidates", () => {
    for (const booking_status of ["cancelled", "completed", "pending"]) {
      assert.equal(isReminderCandidate(candidateBooking({ booking_status })), false);
    }
  });

  it("no assigned driver is not a candidate", () => {
    assert.equal(
      isReminderCandidate(candidateBooking({ driver_details: { driver_id: null } })),
      false
    );
    assert.equal(isReminderCandidate(candidateBooking({ driver_details: null })), false);
  });

  it("drafts are not candidates", () => {
    assert.equal(isReminderCandidate(candidateBooking({ is_draft: true })), false);
  });
});

describe("pickup instant is Eastern, DST-aware", () => {
  it("winter date-only + start_time uses EST (UTC-5)", () => {
    const instant = pickupInstant(new Date("2026-12-20T00:00:00.000Z"), "10:00 AM");
    assert.equal(instant.toISOString(), "2026-12-20T15:00:00.000Z");
  });

  it("summer date-only + start_time uses EDT (UTC-4)", () => {
    const instant = pickupInstant(new Date("2026-07-20T00:00:00.000Z"), "10:00 AM");
    assert.equal(instant.toISOString(), "2026-07-20T14:00:00.000Z");
  });
});

describe("buildDriverReminderEmail", () => {
  const booking = {
    ...candidateBooking(),
    trip_details: [
      {
        date: new Date("2026-12-20T00:00:00.000Z"),
        start_time: "10:00 AM",
        pickup_location: "123 Main St",
        dropoff_location: "JFK Terminal 4",
        flight_details: { airline_flight_no: "XX1234" },
      },
    ],
    vehicle_details: { vehicle_name: "Luxury SUV" },
    contact_details: {
      passenger: {
        first_name: "Pat",
        last_name: "Passenger",
        primary_phone: { number: "+1 555-0100" },
      },
    },
    special_requests: "Child seat please",
    pricing_details: { total: 999.99, gratuity: 50 },
  };
  const driver = { name: "Sam Driver", email: "sam@example.com" };

  it("subject and driver-visible body fields", () => {
    const email = buildDriverReminderEmail(booking, driver, "24h", pickup);
    assert.equal(email.to, "sam@example.com");
    assert.equal(
      email.subject,
      "Reminder: pickup in 24 hours \u2014 Sunday, December 20, 2026 10:00 AM ET"
    );
    for (const expected of [
      "Sam Driver",
      "Sunday, December 20, 2026",
      "10:00 AM ET",
      "123 Main St",
      "JFK Terminal 4",
      "Luxury SUV",
      "Pat Passenger",
      "+1 555-0100",
      "Child seat please",
      "https://shinelimos.com/driver-login",
    ]) {
      assert.ok(email.html.includes(expected), `missing: ${expected}`);
    }
  });

  it("never includes price, payment, gratuity or flight details", () => {
    const email = buildDriverReminderEmail(booking, driver, "2h", pickup);
    assert.equal(
      email.subject,
      "Reminder: pickup in 2 hours \u2014 Sunday, December 20, 2026 10:00 AM ET"
    );
    for (const forbidden of ["999", "gratuity", "XX1234"]) {
      assert.ok(!email.html.includes(forbidden), `must not include: ${forbidden}`);
      assert.ok(!email.subject.includes(forbidden), `must not include: ${forbidden}`);
    }
  });
});
