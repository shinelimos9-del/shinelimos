const nodemailer = require("nodemailer");

// Professional senders (Dec 19, 2026, Amjad approved):
//   booking@shinelimos.com  — customer confirmation/receipt/reminder/review
//   dispatch@shinelimos.com — driver assignment/reminders (no price, ever)
// Customer replies go to support@shinelimos.com.
//
// Production env (Hostinger backend, set by Amjad — never in code):
//   EMAIL_HOST=smtp.hostinger.com
//   EMAIL_PORT=465
//   EMAIL_SECURE=true
//   BOOKING_EMAIL_USER=booking@shinelimos.com
//   BOOKING_EMAIL_PASS=$<booking mailbox password, set in hPanel>
//   DISPATCH_EMAIL_USER=dispatch@shinelimos.com
//   DISPATCH_EMAIL_PASS=$<dispatch mailbox password, set in hPanel>
//   ADMIN_EMAIL=$<where admin alerts go>
// Fallback: if the channel vars are unset, EMAIL_USER/EMAIL_PASS are used
// (previous Gmail/Hostinger behaviour), so nothing breaks before env is set.
const CHANNELS = {
  booking: {
    fromName: "Shine Limos",
    userEnv: "BOOKING_EMAIL_USER",
    passEnv: "BOOKING_EMAIL_PASS",
    defaultReplyTo: "support@shinelimos.com",
  },
  dispatch: {
    fromName: "Shine Limos Dispatch",
    userEnv: "DISPATCH_EMAIL_USER",
    passEnv: "DISPATCH_EMAIL_PASS",
    defaultReplyTo: "dispatch@shinelimos.com",
  },
};

function resolveChannel(channel, env = process.env) {
  const config = CHANNELS[channel] || CHANNELS.booking;
  const user = env[config.userEnv] || env.EMAIL_USER;
  const pass = env[config.passEnv] || env.EMAIL_PASS;
  return {
    channel: CHANNELS[channel] ? channel : "booking",
    fromName: config.fromName,
    from: `"${config.fromName}" <${user}>`,
    replyTo: config.defaultReplyTo,
    user,
    pass,
    host: env.EMAIL_HOST || null,
    port: Number(env.EMAIL_PORT || 465),
    secure: env.EMAIL_SECURE !== "false",
  };
}

const transporters = new Map();
function transporterFor(resolved) {
  const key = `${resolved.channel}:${resolved.host || "gmail"}:${resolved.user}`;
  if (!transporters.has(key)) {
    transporters.set(
      key,
      resolved.host
        ? nodemailer.createTransport({
            host: resolved.host,
            port: resolved.port,
            secure: resolved.secure,
            auth: { user: resolved.user, pass: resolved.pass },
          })
        : nodemailer.createTransport({
            service: "gmail",
            auth: { user: resolved.user, pass: resolved.pass },
          })
    );
  }
  return transporters.get(key);
}

const LOGO_HEADER = `<div style="background:#000;padding:20px;text-align:center;"><a href="https://shinelimos.com"><img src="https://shinelimos.com/logo/logo.webp" alt="Shine Limos" width="180" style="display:block;margin:0 auto;max-width:180px;height:auto;border:0;" /></a></div>`;
function withLogoHeader(html) { if (!html || html.includes("logo/logo.webp")) return html; const m = html.match(/<body[^>]*>/i); return m ? html.replace(m[0], m[0] + LOGO_HEADER) : LOGO_HEADER + html; }
exports.withLogoHeader = withLogoHeader;
exports.resolveChannel = resolveChannel;

exports.sendEmail = async ({ to, subject, html, attachments, channel, replyTo }) => {
  try {
    const resolved = resolveChannel(channel);
    const mailOptions = {
      from: resolved.from,
      replyTo: replyTo || resolved.replyTo,
      to,
      subject,
      html: withLogoHeader(html),
    };
    if (Array.isArray(attachments) && attachments.length > 0) {
      mailOptions.attachments = attachments;
    }
    const info = await transporterFor(resolved).sendMail(mailOptions);
    console.log("Email sent: " + info.response);
    return { success: true, info };
  } catch (error) {
    console.error("Email send error:", error);
    return { success: false, error: error.message };
  }
};
