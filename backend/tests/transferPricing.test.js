// Transfer price test (Amjad, Jan 2, 2027): point-to-point fares -10%,
// hourly and admin explicit subtotals unchanged.
const test = require("node:test");
const assert = require("node:assert");
const { calculateQuote, TRANSFER_PRICE_FACTOR } = require("../src/utils/pricingEngine");

const base = { bookingType: "one-way", pickupTime: "10:00 AM", pickupDate: "2027-01-04" };
const total = (o) => calculateQuote({ ...base, ...o }).breakdown.grandTotal;

test("factor is 0.90", () => assert.strictEqual(TRANSFER_PRICE_FACTOR, 0.9));

// Minimum fares scale too: sedan $94 -> $84.60 pre-fold.
test("sedan minimum-fare transfer: $116.18 -> $104.57", () =>
  assert.strictEqual(total({ vehicle: "sedan", distanceMiles: 10, durationMinutes: 20 }), 104.57));
test("SUV minimum-fare transfer: $135.96 -> $122.36", () =>
  assert.strictEqual(total({ vehicle: "suv", distanceMiles: 5, durationMinutes: 15 }), 122.36));
test("First Class minimum-fare transfer: $154.50 -> $139.05", () =>
  assert.strictEqual(total({ vehicle: { vehicle_name: "Mercedes-Benz S-Class" }, distanceMiles: 10, durationMinutes: 20 }), 139.05));
test("Sprinter minimum-fare transfer: $309.00 -> $278.10", () =>
  assert.strictEqual(total({ vehicle: "sprinter", distanceMiles: 15, durationMinutes: 40 }), 278.1));

// Above the floor: sedan 30mi/50min was $160.00 pre-fold ($197.76 all-in).
test("above-floor sedan transfer scales 10%", () =>
  assert.strictEqual(total({ vehicle: "sedan", distanceMiles: 30, durationMinutes: 50 }), 177.98));

// Admin DB rates are scaled too (factor applies after rate lookup).
test("admin DB rate override still gets the cut", () =>
  assert.strictEqual(total({
    vehicle: { vehicle_name: "Executive Sedan", price: { base_price: 25, price_per_mile: 3.25, price_per_minute: 0.75, price_per_hour: 64.725 } },
    distanceMiles: 10, durationMinutes: 20,
  }), 104.57));

// Hourly unchanged.
test("hourly sedan 2h still $160", () =>
  assert.strictEqual(total({ vehicle: "sedan", bookingType: "hourly", durationHours: 2 }), 160));
test("hourly SUV 2h still $189.99", () =>
  assert.strictEqual(total({ vehicle: "suv", bookingType: "hourly", durationHours: 2 }), 189.99));
test("hourly First Class 2h still $271.92", () =>
  assert.strictEqual(total({ vehicle: { vehicle_name: "Mercedes-Benz S-Class" }, bookingType: "hourly", durationHours: 2 }), 271.92));

// Admin explicit subtotal exempt (no double cut on finalize).
test("explicit admin subtotal exempt", () =>
  assert.strictEqual(total({ vehicle: "sedan", subtotal: 94 }), 116.18));
