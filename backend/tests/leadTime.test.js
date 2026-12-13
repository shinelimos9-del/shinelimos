const test = require("node:test");
const assert = require("node:assert/strict");
const { LEAD_TIME_MESSAGE, isWithinLeadTime, pickupInstant } = require("../src/utils/leadTime");

// Sat Dec 12 2026, 6:30 PM America/New_York (EST, UTC-5) = 23:30 UTC.
const now = new Date("2026-12-12T23:30:00Z");

test("lead-time message is the owner call-us message", () => {
  assert.equal(LEAD_TIME_MESSAGE, "For pickups within 1 hour, please call us at (202) 951-7172 and we'll help you book.");
});

test("past pickup same day is within lead time (the reported bug)", () => {
  assert.equal(isWithinLeadTime("2026-12-12", "6:00 PM", now), true);
});

test("pickup 30 minutes ahead is within lead time", () => {
  assert.equal(isWithinLeadTime("2026-12-12", "7:00 PM", now), true);
});

test("pickup exactly 1 hour ahead is allowed", () => {
  assert.equal(isWithinLeadTime("2026-12-12", "7:30 PM", now), false);
});

test("pickup next day is allowed", () => {
  assert.equal(isWithinLeadTime("2026-12-13", "6:00 AM", now), false);
});

test("date-only + time combine in America/New_York, not UTC", () => {
  assert.equal(pickupInstant("2026-12-12", "6:00 PM").toISOString(), "2026-12-12T23:00:00.000Z");
  // Summer (EDT, UTC-4):
  assert.equal(pickupInstant("2026-07-12", "6:00 PM").toISOString(), "2026-07-12T22:00:00.000Z");
});

test("24-hour time and stored UTC-midnight date are accepted", () => {
  assert.equal(isWithinLeadTime(new Date("2026-12-12T00:00:00Z"), "18:00", now), true);
});

test("unparseable date/time does not block here (required-field validation handles it)", () => {
  assert.equal(isWithinLeadTime("", "", now), false);
});
