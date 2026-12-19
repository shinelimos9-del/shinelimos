// Automatic post-trip review request (Dec 19, 2026, Amjad approved).
// Sent once per booking, from booking@, only after the trip is marked
// completed (driver portal "Trip complete" or admin status -> completed).
// Duplicate prevention: review_email_sent_at is claimed atomically from
// null before sending; on send failure the claim is cleared so a later
// completion action can retry. A failed send never fails the status update.
const { sendEmail } = require("../utils/emailService");

const GOOGLE_REVIEW_URL =
  process.env.GOOGLE_REVIEW_URL || "https://g.page/r/CeQ4pKwwZis_EBE/review";
const YELP_REVIEW_URL =
  process.env.YELP_REVIEW_URL === undefined
    ? "https://yelp.to/X04cle8ooL"
    : process.env.YELP_REVIEW_URL;

function buildReviewEmail(booking) {
  const booker = (booking.contact_details && booking.contact_details.booker) || {};
  const passenger = (booking.contact_details && booking.contact_details.passenger) || {};
  const recipients = Array.from(new Set([booker.email, passenger.email].filter(Boolean)));
  const firstName = booker.first_name || passenger.first_name || "there";
  const yelpLine = YELP_REVIEW_URL
    ? `<p style="text-align:center;">Prefer Yelp? <a href="${YELP_REVIEW_URL}" style="color:#111;font-weight:bold;">Review us on Yelp</a></p>`
    : "";
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
      <h2 style="color: #111; text-align: center;">Thank You for Riding with Shine Limos</h2>
      <p>Hi ${firstName},</p>
      <p>Thank you for choosing Shine Limos. We hope you had a wonderful experience.</p>
      <p>How was your trip? If we earned it, a quick Google review helps our small business grow more than you know — your feedback means a lot to us.</p>
      <p style="text-align: center; margin: 24px 0;"><a href="${GOOGLE_REVIEW_URL}" style="display: inline-block; background-color: #111; color: #ffffff; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: bold;">⭐ Leave a Google Review</a></p>
      ${yelpLine}
      <p>Thank you again for choosing Shine Limos. We look forward to serving you again.</p>
      <p>Best regards,<br><strong>Shine Limos LLC</strong><br>(202) 951-7172 | shinelimos.com</p>
      <p style="font-size: 11px; color: #999; text-align: center;">&copy; ${new Date().getFullYear()} Shine Limos LLC. All rights reserved.</p>
    </div>`;
  return {
    recipients,
    subject: "How was your trip with Shine Limos?",
    html,
  };
}

async function sendReviewEmailOnce(booking) {
  if (!booking || booking.booking_status !== "completed" || booking.review_email_sent_at) {
    return { sent: false, reason: "not-completed-or-already-sent" };
  }
  const email = buildReviewEmail(booking);
  if (email.recipients.length === 0) return { sent: false, reason: "no-recipient" };

  const Booking = require("../models/bookingModel");
  const claimAt = new Date();
  const claimed = await Booking.findOneAndUpdate(
    { _id: booking._id, booking_status: "completed", review_email_sent_at: null },
    { $set: { review_email_sent_at: claimAt } },
    { new: true }
  ).lean();
  if (!claimed) return { sent: false, reason: "already-claimed" };

  let sentAny = false;
  for (const to of email.recipients) {
    try {
      const result = await sendEmail({ to, subject: email.subject, html: email.html, channel: "booking" });
      if (result && result.success !== false) sentAny = true;
    } catch (error) {
      console.error("reviewEmail: send failed:", error.message);
    }
  }
  if (!sentAny) {
    await Booking.updateOne(
      { _id: booking._id, review_email_sent_at: claimAt },
      { $set: { review_email_sent_at: null } }
    );
    return { sent: false, reason: "send-failed" };
  }
  return { sent: true };
}

module.exports = { buildReviewEmail, sendReviewEmailOnce, GOOGLE_REVIEW_URL, YELP_REVIEW_URL };
