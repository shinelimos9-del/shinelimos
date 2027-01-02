const assert = require('assert');
const { calculateQuote, peakTrafficDelayMinutes } = require('../src/utils/pricingEngine');
// Dulles -> DC sedan, 31.2 mi. Normal 40 min. Totals include Jan 2 2027 -10% transfer factor.
const base = { vehicle:'sedan', bookingType:'one-way', distanceMiles:31.2, pickupDate:'2027-01-05' }; // Tuesday
const normal = calculateQuote({ ...base, pickupTime:'1:00 PM', normalDurationMinutes:40, expectedDurationMinutes:40 });
assert.strictEqual(normal.breakdown.trafficAdjustment, 0);
assert.strictEqual(normal.breakdown.grandTotal, 140.61);
const peak = calculateQuote({ ...base, pickupTime:'4:30 PM', normalDurationMinutes:40, expectedDurationMinutes:60, trafficSource:'mapbox-traffic' });
assert.strictEqual(peak.breakdown.trafficDelayMinutes, 20);
assert.strictEqual(peak.breakdown.trafficAdjustment, 20); // $1/min all-in
assert.strictEqual(peak.breakdown.grandTotal, 160.61);
// Cap +25%
const jam = calculateQuote({ ...base, pickupTime:'4:30 PM', normalDurationMinutes:40, expectedDurationMinutes:200 });
assert.strictEqual(jam.breakdown.trafficAdjustment, 35.15);
assert.strictEqual(jam.breakdown.trafficCapped, true);
assert.strictEqual(jam.breakdown.grandTotal, 175.76);
// Peak model fallback: weekday 4:30 PM = +40% of normal
assert.strictEqual(peakTrafficDelayMinutes(40,'2027-01-05','4:30 PM'), 16);
assert.strictEqual(peakTrafficDelayMinutes(40,'2027-01-05','1:00 PM'), 0);
assert.strictEqual(peakTrafficDelayMinutes(40,'2027-01-02','4:30 PM'), 0); // Saturday
const model = calculateQuote({ ...base, pickupTime:'4:30 PM', normalDurationMinutes:40 });
assert.strictEqual(model.breakdown.trafficSource, 'peak-model');
assert.strictEqual(model.breakdown.grandTotal, 156.61);
// Hourly exempt, explicit subtotal exempt, no route data = old price
assert.strictEqual(calculateQuote({ vehicle:'suv', bookingType:'hourly', durationHours:2, pickupDate:'2027-01-05', pickupTime:'4:30 PM', normalDurationMinutes:40, expectedDurationMinutes:90 }).breakdown.trafficAdjustment, 0);
assert.strictEqual(calculateQuote({ ...base, pickupTime:'4:30 PM', subtotal:100, normalDurationMinutes:40, expectedDurationMinutes:90 }).breakdown.trafficAdjustment, 0);
assert.strictEqual(calculateQuote({ ...base, pickupTime:'4:30 PM' }).breakdown.grandTotal, 140.61);
console.log('trafficPricing: all pass');
