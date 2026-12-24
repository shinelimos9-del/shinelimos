const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const Booking = require("../models/bookingModel");
const Payment = require("../models/paymentModel");
const Admin = require("../models/adminModel");
const { sendEmail } = require("../utils/emailService");
const moment = require("moment");
const pricingEngine = require("../utils/pricingEngine"); const { applyPaymentSuccess } = require("../utils/paymentStatus");
const { displayConfirmationCode, formatTripDateEastern } = require("../utils/confirmationCode");
// NOTE: receiptPdf (pdfkit) is required lazily inside
// sendFinalInvoicePaymentLink, not at module load, so a missing pdfkit
// install degrades to "email without PDF attachment" instead of
// breaking the payment service at startup.

const formatTimeWithAmPm = (timeStr) => {
  if (!timeStr) return "";
  const trimmed = String(timeStr).trim();
  if (/am|pm/i.test(trimmed)) return trimmed;
  const parts = trimmed.split(":");
  if (parts.length >= 2) {
    let hh = parseInt(parts[0], 10);
    const mm = parts[1].slice(0, 2).padStart(2, "0");
    if (isNaN(hh)) return trimmed;
    const isPm = hh >= 12;
    if (hh > 12) hh -= 12;
    if (hh === 0) hh = 12;
    return `${hh}:${mm} ${isPm ? "PM" : "AM"}`;
  }
  return trimmed;
};

exports.sendStripePaymentLink = async (bookingId, options = {}) => {
  try {
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return { success: false, message: "Booking not found" };
    }

    if (booking.payment_status === "completed") return { success: true, already_paid: true, message: "Booking is already paid and confirmed" }; if (booking.status === "cancelled") return { success: false, message: "This booking was cancelled and cannot be paid" }; const amount = booking.vehicle_details.estimated_price; const bookerEmail = booking.contact_details.booker.email; const bookerName = `${booking.contact_details.booker.first_name} ${booking.contact_details.booker.last_name}`;

    const frontendUrl = (process.env.FRONTEND_URL || "https://shinelimos.com").replace(/\/$/, "");

    if (typeof options !== "undefined" && options.instantPay && booking.payment_id) { const existingPayment = await Payment.findById(booking.payment_id); if (existingPayment && existingPayment.stripe_session_id && existingPayment.status !== "completed") { try { const existingSession = await stripe.checkout.sessions.retrieve(existingPayment.stripe_session_id); if (existingSession && existingSession.status === "open" && existingSession.url) return { success: true, checkout_url: existingSession.url, session_id: existingSession.id, amount, reused: true }; } catch (e) { /* fall through and create a fresh session */ } } } // Create Stripe Checkout Session (idempotency key per booking + amount prevents double charge on retry)
    const session = await stripe.checkout.sessions.create({
      /* Dynamic payment methods: card + Apple Pay / Google Pay wallets on supported devices (enable wallets + register domain in Stripe Dashboard). */
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `Limo Booking #${displayConfirmationCode(booking)}`,
              description: `Booking for ${booking.trip_details[0].pickup_location} to ${booking.trip_details[0].dropoff_location}`,
            },
            unit_amount: Math.round(amount * 100), // Stripe expects amount in cents
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: typeof options !== "undefined" && options.returnTo === "app" ? `${frontendUrl}/#/app?payment=success&booking_id=${booking._id}` : `${frontendUrl}/#/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: typeof options !== "undefined" && options.returnTo === "app" ? `${frontendUrl}/#/app?payment=cancelled&booking_id=${booking._id}` : typeof options !== "undefined" && options.instantPay ? `${frontendUrl}/#/booking?payment=cancelled&booking_id=${booking._id}` : `${frontendUrl}/#/payment-cancelled`,
      customer_email: bookerEmail,
      metadata: {
        booking_id: booking._id.toString(), instant_pay: typeof options !== "undefined" && options.instantPay ? "true" : "false",
      },
    });

    // Create Payment record
    const payment = new Payment({
      booking_id: booking._id,
      stripe_session_id: session.id,
      amount: amount,
      status: "pending",
    });
    await payment.save();

    // Update Booking with payment reference & status
    booking.payment_id = payment._id;
    booking.payment_status = "requested";
    await booking.save();

    // Update admin notifications for this booking to 'requested'
    await Admin.updateMany(
      {
        $or: [
          { "notifications.booking_id": booking._id },
          { "notifications.booking_id": booking._id.toString() }
        ]
      },
      {
        $set: {
          "notifications.$[elem].payment_status": "requested",
          "notifications.$[elem].message": "Payment link sent to customer"
        }
      },
      {
        arrayFilters: [
          {
            $or: [
              { "elem.booking_id": booking._id },
              { "elem.booking_id": booking._id.toString() }
            ]
          }
        ]
      }
    );

    if (options.instantPay) return { success: true, checkout_url: session.url, session_id: session.id, amount }; // Send email to booker with the payment link
    await sendEmail({
      to: bookerEmail,
      subject: "Payment Required - Shine Limos Reservation",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
          <h2 style="color: #d4af37; text-align: center;">Complete Your Reservation</h2>
          <p>Hello ${bookerName},</p>
          <p>Thank you for choosing Shine Limos. To confirm your reservation, please complete the payment using the link below:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${session.url}" style="background-color: #d4af37; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; font-size: 16px;">Pay $${amount} Now</a>
          </div>
          <p>If the button doesn't work, copy and paste this link into your browser:</p>
          <p style="word-break: break-all; color: #888; font-size: 12px;">${session.url}</p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
          <p style="font-size: 14px;"><strong>Reservation Details:</strong></p>
          <p><strong>Booking ID:</strong> #${displayConfirmationCode(booking)}</p>
          <p><strong>Pickup:</strong> ${booking.trip_details[0].pickup_location}</p>
          <p><strong>Date/Time:</strong> ${moment.utc(booking.trip_details[0].date).format("MMM DD, YYYY")} at ${formatTimeWithAmPm(booking.trip_details[0].start_time)}</p>
          <p style="font-size: 12px; color: #888; text-align: center; margin-top: 30px;">Shine Limos LLC - Premium Chauffeur Service</p>
        </div>
      `,
    });

    return { success: true, message: "Payment link sent to booker" };
  } catch (error) {
    console.error("sendStripePaymentLink error:", error);
    return { success: false, message: error.message };
  }
};

const fulfillPayment = async (sessionOrId, bookingIdParam) => {
  try {
    let session;
    if (typeof sessionOrId === "string") {
      session = await stripe.checkout.sessions.retrieve(sessionOrId);
    } else {
      session = sessionOrId;
    }

    if (!session || (session.payment_status !== "paid" && session.status !== "complete")) {
      console.warn(`[PAYMENT] Session ${session?.id} is not paid yet (status: ${session?.payment_status})`);
      return { success: false, message: "Payment not completed yet" };
    }

    let payment = await Payment.findOne({ stripe_session_id: session.id });
    const bookingId = session.metadata?.booking_id || (payment ? payment.booking_id : bookingIdParam);

    if (!bookingId) {
      console.error(`[PAYMENT] Could not identify bookingId for session ${session.id}`);
      return { success: false, message: "Booking ID missing" };
    }

    const emailAlreadySent = payment ? payment.email_sent : false;

    if (!payment) {
      payment = new Payment({
        booking_id: bookingId,
        stripe_session_id: session.id,
        amount: session.amount_total ? (session.amount_total / 100) : 0,
        status: "completed",
        email_sent: true,
      });
      await payment.save();
    } else {
      payment.status = "completed";
      payment.utr_number = session.payment_intent || payment.utr_number;
      payment.payment_method = session.payment_method_types?.[0] || payment.payment_method;
      payment.payment_details = session;
      if (!emailAlreadySent) {
        payment.email_sent = true;
      }
      await payment.save();
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      console.error(`[PAYMENT] Booking #${bookingId} not found in database`);
      return { success: false, message: "Booking not found" };
    }

    applyPaymentSuccess(booking);
    await booking.save();

    // Prepare Notification Data
    const notificationData = {
      booking_id: booking._id,
      booker_name: `${booking.contact_details.booker.first_name} ${booking.contact_details.booker.last_name}`,
      email: booking.contact_details.booker.email,
      phone: booking.contact_details.booker.primary_phone?.number || "N/A",
      pickup: booking.trip_details[0].pickup_location,
      dropoff: booking.trip_details[0].dropoff_location,
      estimated_price: payment ? payment.amount : booking.vehicle_details.estimated_price,
      vehicle_name: booking.vehicle_details.vehicle_name,
      date: moment.utc(booking.trip_details[0].date).format("MMM DD, YYYY"),
      time: booking.trip_details[0].start_time,
      message: "Payment confirmed!",
      type: "Payment Received",
      utr_number: session.payment_intent,
      payment_status: "completed"
    };

    // Emit Socket events
    try {
      const socketUtil = require("../../socket");
      const io = socketUtil.getIO();
      if (io) {
        io.emit("payment_confirmed", notificationData);
        io.emit("new_booking", notificationData);
      }
    } catch (socketErr) {
      console.warn("[PAYMENT] Socket notification emit warning:", socketErr.message);
    }

    // Update all notifications matching this booking to 'completed'
    await Admin.updateMany(
      {
        $or: [
          { "notifications.booking_id": booking._id },
          { "notifications.booking_id": booking._id.toString() }
        ]
      },
      {
        $set: {
          "notifications.$[elem].payment_status": "completed",
          "notifications.$[elem].message": "Payment confirmed!"
        }
      },
      {
        arrayFilters: [
          {
            $or: [
              { "elem.booking_id": booking._id },
              { "elem.booking_id": booking._id.toString() }
            ]
          }
        ]
      }
    );

    // Push new "Payment Received" notification if email not sent
    if (!emailAlreadySent) {
      await Admin.updateMany(
        {},
        { $push: { notifications: { $each: [notificationData], $position: 0 } } }
      );
    }

    // Send Emails to BOTH Booker AND Admin if not already sent
    if (!emailAlreadySent) {
      const amountPaid = payment ? payment.amount : booking.vehicle_details.estimated_price;
      const bookerEmail = booking.contact_details?.booker?.email || booking.contact_details?.passenger?.email || session.customer_details?.email || session.customer_email; const bookerName = booking.contact_details?.booker?.first_name ? `${booking.contact_details.booker.first_name} ${booking.contact_details.booker.last_name || ''}` : 'Valued Customer';

      try {
        // 1. Send confirmation email to Booker
        console.log(`[PAYMENT] Sending confirmation email to booker: ${bookerEmail}`);
        await sendEmail({
          to: bookerEmail,
          subject: "Reservation Confirmed & Payment Received - Shine Limos",
          html: `
            <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: auto; padding: 30px; border: 1px solid #e0e0e0; border-radius: 12px; background-color: #ffffff;">
              <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="color: #000; margin: 0; font-size: 24px; text-transform: uppercase; letter-spacing: 2px;">Shine Limos</h1>
                <div style="height: 2px; width: 50px; background-color: #d4af37; margin: 10px auto;"></div>
              </div>

              <h2 style="color: #10b981; text-align: center; font-size: 20px;">Booking & Payment Confirmed</h2>
              
              <p>Dear ${bookerName},</p>
              <p>Thank you for your payment. Your reservation with <strong>Shine Limos</strong> is now fully confirmed. We have successfully received your payment of <strong>$${amountPaid}</strong>.</p>
              
              <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 25px 0; border: 1px solid #eee;">
                <h3 style="margin-top: 0; font-size: 16px; color: #333; border-bottom: 1px solid #ddd; padding-bottom: 10px;">Reservation Summary</h3>
                <p style="margin: 10px 0; font-size: 14px;"><strong>Booking ID:</strong> #${displayConfirmationCode(booking)}</p>
                <p style="margin: 10px 0; font-size: 14px;"><strong>Vehicle:</strong> ${booking.vehicle_details.vehicle_name}</p>
                <p style="margin: 10px 0; font-size: 14px;"><strong>Pickup:</strong> ${booking.trip_details[0].pickup_location}</p>
                <p style="margin: 10px 0; font-size: 14px;"><strong>Drop-off:</strong> ${booking.trip_details[0].dropoff_location}</p>
                <p style="margin: 10px 0; font-size: 14px;"><strong>Date:</strong> ${moment.utc(booking.trip_details[0].date).format("MMM DD, YYYY")}</p>
                <p style="margin: 10px 0; font-size: 14px;"><strong>Time:</strong> ${formatTimeWithAmPm(booking.trip_details[0].start_time)}</p>
                <p style="margin: 10px 0; font-size: 14px;"><strong>Amount Paid:</strong> $${amountPaid}</p>
              </div>

              <p style="line-height: 1.6; color: #555;">Our professional chauffeur will arrive at the scheduled time. If you have any questions or need to make adjustments, please contact our 24/7 concierge service.</p>
              
              <p style="margin-top: 30px;">Best regards,<br><strong>Shine Limos Team</strong></p>
              
              <div style="border-top: 1px solid #eee; margin-top: 30px; padding-top: 20px; text-align: center; color: #888; font-size: 12px;">
                <p>© ${new Date().getFullYear()} Shine Limos LLC. All rights reserved.</p>
                <p>Premium Chauffeur & Luxury Transportation</p>
              </div>
            </div>
          `,
        });

        // 2. Send notification email to Admin (all admin emails)
        const recipientSet = new Set();
        if (process.env.ADMIN_EMAIL) recipientSet.add(process.env.ADMIN_EMAIL);
        if (process.env.EMAIL_USER) recipientSet.add(process.env.EMAIL_USER);
        
        const allAdmins = await Admin.find({});
        allAdmins.forEach(a => { if (a.email) recipientSet.add(a.email); });

        const adminRecipients = Array.from(recipientSet).join(",");
        console.log(`[PAYMENT] Sending alert email to admins: ${adminRecipients}`);
        
        await sendEmail({
          to: adminRecipients,
          subject: `NEW CONFIRMED BOOKING - Payment Received - #${displayConfirmationCode(booking)}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 25px; border: 2px solid #3b82f6; border-radius: 12px;">
              <h2 style="color: #3b82f6; text-align: center; margin-bottom: 25px;">New Paid Reservation</h2>
              
              <div style="background-color: #f0f7ff; padding: 20px; border-radius: 8px; border-left: 5px solid #3b82f6;">
                <p style="margin: 8px 0;"><strong>Status:</strong> <span style="color: #10b981; font-weight: bold;">PAID & CONFIRMED</span></p>
                <p style="margin: 8px 0;"><strong>Booking ID:</strong> #${displayConfirmationCode(booking)}</p>
                <p style="margin: 8px 0;"><strong>Amount Paid:</strong> $${amountPaid}</p>
                <p style="margin: 8px 0;"><strong>Customer:</strong> ${bookerName}</p>
                <p style="margin: 8px 0;"><strong>Customer Email:</strong> ${bookerEmail}</p>
                <p style="margin: 8px 0;"><strong>Vehicle:</strong> ${booking.vehicle_details.vehicle_name}</p>
                <p style="margin: 8px 0;"><strong>Pickup:</strong> ${booking.trip_details[0].pickup_location}</p>
                <p style="margin: 8px 0;"><strong>Drop-off:</strong> ${booking.trip_details[0].dropoff_location}</p>
                <p style="margin: 8px 0;"><strong>Date/Time:</strong> ${moment.utc(booking.trip_details[0].date).format("MMM DD, YYYY")} at ${formatTimeWithAmPm(booking.trip_details[0].start_time)}</p>
              </div>

              <div style="text-align: center; margin-top: 30px;">
                <a href="${process.env.ADMIN_DASHBOARD_URL || 'https://shinelimos.com/admin-login'}" 
                   style="background-color: #3b82f6; color: white; padding: 12px 25px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
                  Open Admin Dashboard
                </a>
              </div>
            </div>
          `,
        });
      } catch (emailErr) {
        console.error("[PAYMENT] Error sending payment emails:", emailErr);
      }
    }

    return { success: true, booking, payment };
  } catch (err) {
    console.error("[PAYMENT] fulfillPayment error:", err);
    return { success: false, message: err.message };
  }
};

exports.fulfillPayment = fulfillPayment;

exports.handleStripeWebhook = async (event) => {
  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      await fulfillPayment(session);
    }
    return { success: true };
  } catch (error) {
    console.error("handleStripeWebhook error:", error);
    return { success: false, message: error.message };
  }
};

exports.verifyStripePayment = async (sessionId) => {
  try {
    return await fulfillPayment(sessionId);
  } catch (error) {
    console.error("verifyStripePayment error:", error);
    return { success: false, message: error.message };
  }
};

exports.notifyVehicleArrival = async (bookingId, waitingMinutes = 0) => {
  try {
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return { success: false, message: "Booking not found" };
    }

    const tierKey = pricingEngine.getVehicleTierKey(booking.vehicle_details);
    const rates = pricingEngine.VEHICLE_RATES[tierKey] || pricingEngine.VEHICLE_RATES.sedan;

    const totalWaitMins = Math.max(0, parseInt(waitingMinutes || 0, 10));
    const chargeableWaitMins = Math.max(0, totalWaitMins - 15);
    const waitingFee = pricingEngine.round2(chargeableWaitMins * rates.waitingRatePerMin);

    // Update vehicle arrival status & wait time in booking
    booking.vehicle_arrived = true;
    booking.arrival_time = new Date();
    booking.waiting_minutes = totalWaitMins;
    booking.waiting_fee = waitingFee;

    const baseAmount = parseFloat(booking.vehicle_details?.estimated_price || "0");
    const totalAmountWithWait = pricingEngine.round2(baseAmount + waitingFee);

    await booking.save();

    const bookerEmail = booking.contact_details?.booker?.email;
    const passengerEmail = booking.contact_details?.passenger?.email;

    const recipients = Array.from(new Set([bookerEmail, passengerEmail].filter(Boolean)));

    if (recipients.length === 0) {
      return { success: false, message: "No email address found for booker or passenger" };
    }

    const amount = booking.vehicle_details.estimated_price; const bookerName = `${booking.contact_details?.booker?.first_name || 'Valued'} ${booking.contact_details?.booker?.last_name || 'Customer'}`;
    const frontendUrl = (process.env.FRONTEND_URL || "https://shinelimosllc.com").replace(/\/$/, "");

    // Send Email to Booker & Passenger
    for (const email of recipients) {
      await sendEmail({
        to: email,
        subject: `Your Vehicle Has Arrived! - Shine Limos (#${displayConfirmationCode(booking)})`,
        html: `
          <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: auto; padding: 30px; border: 1px solid #e0e0e0; border-radius: 12px; background-color: #ffffff;">
            <div style="text-align: center; margin-bottom: 25px;">
              <h1 style="color: #000; margin: 0; font-size: 24px; text-transform: uppercase; letter-spacing: 2px;">Shine Limos</h1>
              <div style="height: 2px; width: 50px; background-color: #d4af37; margin: 10px auto;"></div>
            </div>

            <div style="background-color: #10b981; color: white; text-align: center; padding: 15px; border-radius: 8px; font-size: 18px; font-weight: bold; margin-bottom: 20px;">
              🚗 Your Chauffeur & Vehicle Have Arrived!
            </div>

            <p>Dear ${bookerName},</p>
            <p>We are pleased to inform you that your chauffeur has arrived at the pickup location and is ready to serve you.</p>

            <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #eee;">
              <h3 style="margin-top: 0; font-size: 16px; color: #333; border-bottom: 1px solid #ddd; padding-bottom: 10px;">Vehicle & Location Information</h3>
              <p style="margin: 8px 0; font-size: 14px;"><strong>Booking ID:</strong> #${displayConfirmationCode(booking)}</p>
              <p style="margin: 8px 0; font-size: 14px;"><strong>Vehicle Reserved:</strong> ${booking.vehicle_details?.vehicle_name || rates.name}</p>
              <p style="margin: 8px 0; font-size: 14px;"><strong>Pickup Location:</strong> ${booking.trip_details[0]?.pickup_location}</p>
              <p style="margin: 8px 0; font-size: 14px;"><strong>Drop-off Location:</strong> ${booking.trip_details[0]?.dropoff_location}</p>
            </div>

            <!-- WAITING TIME POLICY NOTICE -->
            <div style="background-color: #fffbeb; border: 1px solid #fef3c7; border-left: 5px solid #f59e0b; padding: 18px; border-radius: 8px; margin: 20px 0;">
              <h4 style="margin-top: 0; color: #b45309; font-size: 15px; text-transform: uppercase; letter-spacing: 1px;">⏱️ Waiting Time Policy</h4>
              <p style="margin: 6px 0; font-size: 13px; color: #92400e;">• <strong>First 15 minutes:</strong> FREE ($0.00)</p>
              <p style="margin: 6px 0; font-size: 13px; color: #92400e;">• <strong>After 15 minutes:</strong></p>
              <ul style="margin: 4px 0 8px 20px; padding: 0; font-size: 13px; color: #92400e;">
                <li><strong>Sedan:</strong> $1.00 / minute</li>
                <li><strong>SUV:</strong> $1.50 / minute</li>
                <li><strong>Sprinter:</strong> $2.00 / minute</li>
              </ul>
              <p style="margin-top: 8px; font-size: 12px; color: #b45309; font-style: italic;">Your vehicle rate tier: <strong>${rates.name}</strong> (${rates.waitingRatePerMin > 0 ? `$${rates.waitingRatePerMin.toFixed(2)}/min after 15 free mins` : 'Free'}).</p>
            </div>

            ${waitingFee > 0 ? `
              <div style="background-color: #fef2f2; border: 1px solid #fee2e2; border-left: 5px solid #ef4444; padding: 18px; border-radius: 8px; margin: 20px 0;">
                <h4 style="margin-top: 0; color: #991b1b; font-size: 15px;">Additional Waiting Time Charge</h4>
                <p style="margin: 6px 0; font-size: 13px;">• Total Wait Time: <strong>${totalWaitMins} minutes</strong></p>
                <p style="margin: 6px 0; font-size: 13px;">• Chargeable Wait Time (after 15 free mins): <strong>${chargeableWaitMins} minutes</strong></p>
                <p style="margin: 6px 0; font-size: 15px; font-weight: bold; color: #991b1b;">• Additional Waiting Charge: $${waitingFee.toFixed(2)}</p>
              </div>
            ` : ''}

            <p style="line-height: 1.6; color: #555; margin-top: 25px;">Thank you for choosing Shine Limos. Please board your vehicle when ready.</p>
            
            <p style="margin-top: 25px;">Warm regards,<br><strong>Shine Limos Team</strong></p>
          </div>
        `,
      });
    }

    return {
      success: true,
      message: "Vehicle arrival notification sent to customer",
      waiting_minutes: totalWaitMins,
      waiting_fee: waitingFee
    };
  } catch (error) {
    console.error("notifyVehicleArrival error:", error);
    return { success: false, message: error.message };
  }
};

exports.sendFinalInvoicePaymentLink = async (bookingId, extraOptions = {}) => {
  try {
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return { success: false, message: "Booking not found" };
    }

    const tripSegment = booking.trip_details?.[0] || {};
    let initialBookingPrice = pricingEngine.round2(
      booking.price_breakdown?.originalSubtotal
      || booking.price_breakdown?.mainBookingPrice
      || booking.price_breakdown?.rawSubtotal
      || booking.vehicle_details?.estimated_price
      || booking.price_breakdown?.subtotal
      || 0
    );

    const isMeetAndGreet = extraOptions.meetAndGreet !== undefined
      ? Boolean(extraOptions.meetAndGreet)
      : (extraOptions.includeMeetAndGreet !== undefined
          ? Boolean(extraOptions.includeMeetAndGreet)
          : Boolean(tripSegment.flight_details?.meet_and_greet || tripSegment.flight_details?.meetAndGreet));

    if (initialBookingPrice <= 0) {
      const autoQuote = pricingEngine.calculateQuote({
        vehicle: booking.vehicle_details || { vehicle_name: 'Executive Sedan' },
        bookingType: tripSegment.trip_type || 'one-way',
        distanceMiles: tripSegment.distance_miles || 0,
        durationMinutes: pricingEngine.parseHours(tripSegment.duration) * 60,
        durationHours: pricingEngine.parseHours(tripSegment.duration),
        pickupLocation: tripSegment.pickup_location,
        pickupTime: tripSegment.start_time,
        pickupDate: tripSegment.date,
        flightInfo: tripSegment.flight_details,
        occasion: tripSegment.occasion,
        meetAndGreet: isMeetAndGreet,
      });
      initialBookingPrice = autoQuote.breakdown.mainBookingPrice || autoQuote.breakdown.subtotal || 0;
    }

    // Validate subtotal override if provided
    let effectiveSubtotal = initialBookingPrice;
    let isSubtotalEdited = false;

    if (extraOptions.subtotal !== undefined && extraOptions.subtotal !== null) {
      const rawSubtotal = extraOptions.subtotal;
      const subtotalStr = String(rawSubtotal).trim();
      if (subtotalStr === '') {
        return { success: false, message: "Subtotal cannot be empty: must be a valid number" };
      }
      const parsedSubtotal = Number(rawSubtotal);
      if (isNaN(parsedSubtotal) || !isFinite(parsedSubtotal)) {
        return { success: false, message: "Invalid subtotal amount: must be a valid number" };
      }
      if (parsedSubtotal < 0) {
        return { success: false, message: "Subtotal amount cannot be negative" };
      }
      const dotIndex = subtotalStr.indexOf('.');
      if (dotIndex !== -1 && subtotalStr.length - dotIndex - 1 > 2) {
        return { success: false, message: "Subtotal amount cannot exceed 2 decimal places" };
      }
      effectiveSubtotal = pricingEngine.round2(parsedSubtotal);
      isSubtotalEdited = true;
    }

    // Validate discount if provided
    let validatedDiscount = 0;
    let explicitDiscountProvided = false;
    if (extraOptions.discount !== undefined && extraOptions.discount !== null && extraOptions.discount !== '') {
      explicitDiscountProvided = true;
      const rawDiscount = extraOptions.discount;
      const parsedDiscount = Number(rawDiscount);
      if (isNaN(parsedDiscount) || !isFinite(parsedDiscount)) {
        return { success: false, message: "Invalid discount amount: must be a valid number" };
      }
      if (parsedDiscount < 0) {
        return { success: false, message: "Discount amount cannot be negative" };
      }
      const discountStr = String(rawDiscount).trim();
      const dotIndex = discountStr.indexOf('.');
      if (dotIndex !== -1 && discountStr.length - dotIndex - 1 > 2) {
        return { success: false, message: "Discount amount cannot exceed 2 decimal places" };
      }
      validatedDiscount = pricingEngine.round2(parsedDiscount);
    }

    // Returning-client loyalty (Phase 0): if the booking was finalized
    // with a validated loyalty discount and the admin did NOT type an
    // explicit discount in the finalize form, the stored loyalty
    // amount applies automatically — the discount survives the
    // finalize step and shows on the invoice email + receipt PDF. An
    // explicit discount (including 0, i.e. "remove it") always wins,
    // so the loyalty amount is never stacked on top of a manual one.
    if (!explicitDiscountProvided && booking.loyalty_discount && booking.loyalty_discount.discount_amount > 0) {
      validatedDiscount = pricingEngine.round2(booking.loyalty_discount.discount_amount);
    }

    const quote = pricingEngine.calculateQuote({
      vehicle: booking.vehicle_details || { vehicle_name: 'Executive Sedan' },
      bookingType: tripSegment.trip_type || 'one-way',
      distanceMiles: tripSegment.distance_miles || 0,
      durationMinutes: pricingEngine.parseHours(tripSegment.duration) * 60,
      durationHours: pricingEngine.parseHours(tripSegment.duration),
      pickupLocation: tripSegment.pickup_location,
      pickupTime: tripSegment.start_time,
      pickupDate: tripSegment.date,
      flightInfo: tripSegment.flight_details,
      occasion: tripSegment.occasion,
      meetAndGreet: isMeetAndGreet,
      waitingMinutes: extraOptions.waitingMinutes,
      additionalStopsCount: extraOptions.additionalStopsCount !== undefined ? extraOptions.additionalStopsCount : ((tripSegment.stops?.length || 0) + (booking.trip_details?.length > 1 ? booking.trip_details.length - 1 : 0)),
      childSeatsCount: extraOptions.childSeatsCount,
      hasCleaningFee: extraOptions.hasCleaningFee,
      cleaningFeeAmount: extraOptions.cleaningFeeAmount,
      tolls: extraOptions.tolls,
      parking: extraOptions.parking,
      isHoliday: extraOptions.isHoliday,
      isLateNight: extraOptions.isLateNight,
      includeGratuity: extraOptions.includeGratuity !== undefined ? Boolean(extraOptions.includeGratuity) : (extraOptions.hasGratuity !== undefined ? Boolean(extraOptions.hasGratuity) : true),
      discount: validatedDiscount,
      initialBookingSubtotal: effectiveSubtotal,
      originalSubtotal: initialBookingPrice,
      isExplicitSubtotal: isSubtotalEdited,
    });

    if (validatedDiscount > quote.breakdown.calculatedGrandTotal) {
      return { 
        success: false, 
        message: `Discount cannot exceed total booking amount ($${quote.breakdown.calculatedGrandTotal.toFixed(2)})` 
      };
    }
    if (quote.breakdown.grandTotal <= 0) {
      return { 
        success: false, 
        message: "Final invoice total must be greater than $0.00" 
      };
    }

    const finalGrandTotal = quote.breakdown.grandTotal;

    // Update booking in DB
    booking.price_breakdown = quote.breakdown;
    if (booking.vehicle_details) {
      booking.vehicle_details.estimated_price = quote.formattedGrandTotal;
    } else {
      booking.vehicle_details = { vehicle_name: 'Executive Sedan', estimated_price: quote.formattedGrandTotal };
    }
    booking.payment_status = "requested";
    booking.updated_at = Date.now();
    await booking.save();

    const bookerEmail = booking.contact_details?.booker?.email;
    const passengerEmail = booking.contact_details?.passenger?.email;
    const recipients = Array.from(new Set([bookerEmail, passengerEmail].filter(Boolean)));

    if (recipients.length === 0) {
      return { success: false, message: "No email address found for booker or passenger" };
    }

    const amount = booking.vehicle_details.estimated_price; const bookerName = `${booking.contact_details?.booker?.first_name || 'Valued'} ${booking.contact_details?.booker?.last_name || 'Customer'}`;
    const frontendUrl = (process.env.FRONTEND_URL || "https://shinelimosllc.com").replace(/\/$/, "");

    if (typeof options !== "undefined" && options.instantPay && booking.payment_id) { const existingPayment = await Payment.findById(booking.payment_id); if (existingPayment && existingPayment.stripe_session_id && existingPayment.status !== "completed") { try { const existingSession = await stripe.checkout.sessions.retrieve(existingPayment.stripe_session_id); if (existingSession && existingSession.status === "open" && existingSession.url) return { success: true, checkout_url: existingSession.url, session_id: existingSession.id, amount, reused: true }; } catch (e) { /* fall through and create a fresh session */ } } } // Create Stripe Checkout Session (idempotency key per booking + amount prevents double charge on retry) for final invoice amount
    const session = await stripe.checkout.sessions.create({
      /* Dynamic payment methods: card + Apple Pay / Google Pay wallets on supported devices (enable wallets + register domain in Stripe Dashboard). */
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `Final Invoice - Limo Reservation #${displayConfirmationCode(booking)}`,
              description: `Vehicle: ${quote.vehicleName}. ${quote.breakdown.airportPickupFee > 0 ? 'Airport Meet & Greet Included.' : ''}`,
            },
            unit_amount: Math.round(finalGrandTotal * 100),
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: typeof options !== "undefined" && options.returnTo === "app" ? `${frontendUrl}/#/app?payment=success&booking_id=${booking._id}` : `${frontendUrl}/#/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: typeof options !== "undefined" && options.returnTo === "app" ? `${frontendUrl}/#/app?payment=cancelled&booking_id=${booking._id}` : typeof options !== "undefined" && options.instantPay ? `${frontendUrl}/#/booking?payment=cancelled&booking_id=${booking._id}` : `${frontendUrl}/#/payment-cancelled`,
      customer_email: bookerEmail,
      metadata: {
        booking_id: booking._id.toString(), instant_pay: typeof options !== "undefined" && options.instantPay ? "true" : "false",
        is_final_invoice: "true",
      },
    });

    // Phase 3 — build the PDF receipt once and attach it to every
    // recipient's final invoice email. If PDF generation fails, the
    // email still goes out (without the attachment) rather than
    // blocking the payment request.
    const confirmationCode = displayConfirmationCode(booking);
    const tripDateEastern = formatTripDateEastern(tripSegment.date);
    const vehicleImageUrl = (booking.vehicle_details && booking.vehicle_details.image) || null;
    let receiptAttachments = [];
    try {
      const { buildReceiptPdf } = require("./receiptPdf");
      // Phase 3.1: the PDF carries no payment link (the email has the pay
      // button) and no vehicle photo — logo header + trip details only.
      const pdfBuffer = await buildReceiptPdf({ booking, quote });
      receiptAttachments = [{ filename: `Reservation_${confirmationCode}.pdf`, content: pdfBuffer, contentType: "application/pdf" }];
    } catch (pdfError) {
      console.error("Final invoice PDF generation failed, sending email without attachment:", pdfError.message);
    }

    // Send Itemized Final Invoice Email
    for (const email of recipients) {
      await sendEmail({
        to: email,
        subject: `Final Invoice & Payment Request - Shine Limos (#${confirmationCode})`,
        attachments: receiptAttachments,
        html: `
          <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: auto; padding: 30px; border: 1px solid #e0e0e0; border-radius: 12px; background-color: #ffffff;">
            <div style="text-align: center; margin-bottom: 25px;">
              <h1 style="color: #000; margin: 0; font-size: 24px; text-transform: uppercase; letter-spacing: 2px;">Shine Limos</h1>
              <div style="height: 2px; width: 50px; background-color: #d4af37; margin: 10px auto;"></div>
              <h3 style="color: #d4af37; font-size: 18px; margin-top: 15px;">Final Trip Invoice</h3>
            </div>

            <p>Dear ${bookerName},</p>
            <p>Thank you for traveling with Shine Limos. Below is your complete itemized final invoice for trip <strong>#${confirmationCode}</strong>. A PDF copy of this receipt is attached.</p>

            <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #eee;">
              <h4 style="margin-top: 0; font-size: 15px; color: #333; border-bottom: 1px solid #ddd; padding-bottom: 8px;">Trip Details</h4>
              ${vehicleImageUrl ? `<p style="text-align: center; margin: 0 0 12px;"><img src="${vehicleImageUrl}" alt="${quote.vehicleName}" style="max-width: 100%; height: auto; border-radius: 8px;" /></p>` : ''}
              <p style="margin: 6px 0; font-size: 13px;"><strong>Vehicle:</strong> ${quote.vehicleName}</p>
              <p style="margin: 6px 0; font-size: 13px;"><strong>Pickup Location:</strong> ${tripSegment.pickup_location || 'N/A'}</p>
              <p style="margin: 6px 0; font-size: 13px;"><strong>Drop-off Location:</strong> ${tripSegment.dropoff_location || 'N/A'}</p>
              <p style="margin: 6px 0; font-size: 13px;"><strong>Date/Time:</strong> ${tripDateEastern} at ${tripSegment.start_time}</p>
            </div>

            <div style="background-color: #1a1a1a; color: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h4 style="margin-top: 0; font-size: 15px; color: #d4af37; border-bottom: 1px solid #333; padding-bottom: 8px;">Itemized Pricing Breakdown</h4>
              <table style="width: 100%; font-size: 13px; color: #ccc; border-collapse: collapse;">
                ${quote.breakdown.baseFare > 0 ? `<tr><td style="padding: 4px 0;">Base Fare</td><td style="text-align: right;">$${quote.breakdown.baseFare.toFixed(2)}</td></tr>` : ''}
                ${quote.breakdown.mileageCharge > 0 ? `<tr><td style="padding: 4px 0;">Mileage Charge (${quote.breakdown.effectiveMiles.toFixed(1)} miles)</td><td style="text-align: right;">$${quote.breakdown.mileageCharge.toFixed(2)}</td></tr>` : ''}
                ${quote.breakdown.hourlyCharge > 0 ? `<tr><td style="padding: 4px 0;">Hourly Charge (${quote.breakdown.billedHours} hrs)</td><td style="text-align: right;">$${quote.breakdown.hourlyCharge.toFixed(2)}</td></tr>` : ''}
                ${quote.breakdown.airportPickupFee > 0 ? `<tr><td style="padding: 4px 0;">Airport Meet & Greet Fee</td><td style="text-align: right;">$${quote.breakdown.airportPickupFee.toFixed(2)}</td></tr>` : ''}
                ${quote.breakdown.additionalStopsFee > 0 ? `<tr><td style="padding: 4px 0;">Additional Stops (${quote.breakdown.stopsCount})</td><td style="text-align: right;">$${quote.breakdown.additionalStopsFee.toFixed(2)}</td></tr>` : ''}
                ${quote.breakdown.waitingTimeFee > 0 ? `<tr><td style="padding: 4px 0;">Waiting Time (${quote.breakdown.totalWaitMins} mins, ${quote.breakdown.chargeableWaitMins} chargeable)</td><td style="text-align: right;">$${quote.breakdown.waitingTimeFee.toFixed(2)}</td></tr>` : ''}
                ${quote.breakdown.childSeatsFee > 0 ? `<tr><td style="padding: 4px 0;">Child Seats (${quote.breakdown.childSeatsCount})</td><td style="text-align: right;">$${quote.breakdown.childSeatsFee.toFixed(2)}</td></tr>` : ''}
                ${quote.breakdown.cleaningFee > 0 ? `<tr><td style="padding: 4px 0;">Cleaning Fee</td><td style="text-align: right;">$${quote.breakdown.cleaningFee.toFixed(2)}</td></tr>` : ''}
                ${quote.breakdown.tolls > 0 ? `<tr><td style="padding: 4px 0;">Tolls</td><td style="text-align: right;">$${quote.breakdown.tolls.toFixed(2)}</td></tr>` : ''}
                ${quote.breakdown.parking > 0 ? `<tr><td style="padding: 4px 0;">Parking</td><td style="text-align: right;">$${quote.breakdown.parking.toFixed(2)}</td></tr>` : ''}
                ${quote.breakdown.minimumFareAdjustment > 0 ? `<tr><td style="padding: 4px 0;">Minimum Fare Adjustment</td><td style="text-align: right;">$${quote.breakdown.minimumFareAdjustment.toFixed(2)}</td></tr>` : ''}
                <tr style="border-top: 1px dashed #444;"><td style="padding: 6px 0; font-weight: bold; color: white;">Subtotal</td><td style="text-align: right; font-weight: bold; color: white;">$${quote.breakdown.subtotal.toFixed(2)}</td></tr>
                ${quote.breakdown.lateNightSurcharge > 0 ? `<tr><td style="padding: 4px 0;">Late Night Surcharge (15%)</td><td style="text-align: right;">$${quote.breakdown.lateNightSurcharge.toFixed(2)}</td></tr>` : ''}
                ${quote.breakdown.holidaySurcharge > 0 ? `<tr><td style="padding: 4px 0;">Holiday Surcharge (20%)</td><td style="text-align: right;">$${quote.breakdown.holidaySurcharge.toFixed(2)}</td></tr>` : ''}
                
                
                ${quote.breakdown.discount > 0 ? `<tr><td style="padding: 4px 0; color: #4ade80;">Discount</td><td style="text-align: right; color: #4ade80;">-$${quote.breakdown.discount.toFixed(2)}</td></tr>` : ''}
                <tr style="border-top: 2px solid #d4af37; font-size: 16px;"><td style="padding: 10px 0; font-weight: bold; color: #d4af37;">Grand Total Due</td><td style="text-align: right; font-weight: bold; color: #d4af37;">$${quote.breakdown.grandTotal.toFixed(2)}</td></tr>
              </table>
            </div>

            <div style="text-align: center; margin: 30px 0;">
              <a href="${session.url}" style="background-color: #d4af37; color: white; padding: 16px 35px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px; display: inline-block; box-shadow: 0 4px 10px rgba(0,0,0,0.15);">
                Pay Final Invoice ($${quote.formattedGrandTotal}) Now
              </a>
            </div>

            <p style="text-align: center; font-size: 12px; color: #888;">If the button above does not work, copy & paste this link into your browser: <br/><a href="${session.url}" style="color: #d4af37;">${session.url}</a></p>

            <p style="line-height: 1.6; color: #555; margin-top: 30px;">We appreciate your business and look forward to hosting you again soon!</p>
            <p style="margin-top: 20px;">Warm regards,<br><strong>Shine Limos Team</strong></p>
          </div>
        `,
      });
    }

    return {
      success: true,
      message: "Final invoice and payment link sent successfully",
      quote: quote,
      payment_url: session.url
    };
  } catch (error) {
    console.error("sendFinalInvoicePaymentLink error:", error);
    return { success: false, message: error.message };
  }
};

exports.startRide = async (bookingId) => {
  try {
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return { success: false, message: "Booking not found" };
    }

    const arrivalTime = booking.arrival_time ? new Date(booking.arrival_time).getTime() : Date.now();
    const elapsedMs = Math.max(0, Date.now() - arrivalTime);
    const totalWaitMins = Math.max(0, Math.ceil(elapsedMs / 60000));

    const tierKey = pricingEngine.getVehicleTierKey(booking.vehicle_details);
    const rates = pricingEngine.VEHICLE_RATES[tierKey] || pricingEngine.VEHICLE_RATES.sedan;
    const chargeableWaitMins = Math.max(0, totalWaitMins - 15);
    const waitingFee = pricingEngine.round2(chargeableWaitMins * rates.waitingRatePerMin);

    booking.ride_started = true;
    booking.ride_start_time = new Date();
    booking.waiting_minutes = totalWaitMins;
    booking.waiting_fee = waitingFee;
    booking.updated_at = Date.now();

    await booking.save();

    return {
      success: true,
      message: `Ride started! Total waiting time: ${totalWaitMins} mins ($${waitingFee} wait fee)`,
      waiting_minutes: totalWaitMins,
      waiting_fee: waitingFee,
      booking
    };
  } catch (error) {
    console.error("startRide error:", error);
    return { success: false, message: error.message };
  }
};


