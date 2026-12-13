const test = require("node:test");
const assert = require("node:assert/strict");
const { applyPaymentSuccess, applyPaymentFailure } = require("../src/utils/paymentStatus");

test("payment success confirms a pending booking", () => {
  const booking = { status: "pending", payment_status: "pending" };
  applyPaymentSuccess(booking);
  assert.equal(booking.payment_status, "completed");
  assert.equal(booking.status, "confirmed");
});

test("payment success does not resurrect a cancelled booking", () => {
  const booking = { status: "cancelled", payment_status: "pending" };
  applyPaymentSuccess(booking);
  assert.equal(booking.status, "cancelled");
});

test("payment failure leaves booking unconfirmed", () => {
  const booking = { status: "pending", payment_status: "requested" };
  applyPaymentFailure(booking);
  assert.equal(booking.payment_status, "failed");
  assert.equal(booking.status, "pending");
});

test("payment failure does not undo a completed payment", () => {
  const booking = { status: "confirmed", payment_status: "completed" };
  applyPaymentFailure(booking);
  assert.equal(booking.payment_status, "completed");
  assert.equal(booking.status, "confirmed");
});
