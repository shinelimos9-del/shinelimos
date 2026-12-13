// Booking status transitions for Stripe payment outcomes.
// Success: paid in full -> confirmed immediately (unless already
// dispatched/completed/cancelled). Failure/cancel: not confirmed.
function applyPaymentSuccess(booking) {
  booking.payment_status = "completed";
  if (!["cancelled", "completed", "dispatched"].includes(booking.status)) {
    booking.status = "confirmed";
  }
  return booking;
}

function applyPaymentFailure(booking) {
  if (booking.payment_status !== "completed") {
    booking.payment_status = "failed";
  }
  if (booking.status === "confirmed" && booking.payment_status !== "completed") {
    booking.status = "pending";
  }
  return booking;
}

module.exports = { applyPaymentSuccess, applyPaymentFailure };
