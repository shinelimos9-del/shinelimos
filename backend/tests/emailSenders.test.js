// Professional sender routing + review email tests.
// Run: node --test tests/emailSenders.test.js (from backend/).
// emailService requires nodemailer; stub it if node_modules is absent.
const Module = require("node:module");
const originalLoad = Module._load;
Module._load = function (request, ...args) {
  if (request === "nodemailer") {
    return { createTransport: () => ({ sendMail: async () => ({ response: "ok" }) }) };
  }
  return originalLoad.call(this, request, ...args);
};

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { resolveChannel } = require("../src/utils/emailService");
const { buildReviewEmail } = require("../src/services/reviewEmail");

const ENV = {
  EMAIL_HOST: "smtp.hostinger.com",
  EMAIL_PORT: "465",
  EMAIL_SECURE: "true",
  BOOKING_EMAIL_USER: "booking@shinelimos.com",
  BOOKING_EMAIL_PASS: "x",
  DISPATCH_EMAIL_USER: "dispatch@shinelimos.com",
  DISPATCH_EMAIL_PASS: "y",
  EMAIL_USER: "fallback@example.com",
  EMAIL_PASS: "z",
};

describe("resolveChannel", () => {
  it("booking: From Shine Limos <booking@>, reply-to support@", () => {
    const r = resolveChannel("booking", ENV);
    assert.equal(r.from, '"Shine Limos" <booking@shinelimos.com>');
    assert.equal(r.replyTo, "support@shinelimos.com");
    assert.equal(r.host, "smtp.hostinger.com");
    assert.equal(r.port, 465);
    assert.equal(r.secure, true);
  });
  it("dispatch: From Shine Limos Dispatch <dispatch@>", () => {
    const r = resolveChannel("dispatch", ENV);
    assert.equal(r.from, '"Shine Limos Dispatch" <dispatch@shinelimos.com>');
    assert.equal(r.replyTo, "dispatch@shinelimos.com");
  });
  it("unknown/default channel falls back to booking", () => {
    assert.equal(resolveChannel(undefined, ENV).channel, "booking");
    assert.equal(resolveChannel("nope", ENV).channel, "booking");
  });
  it("unset channel vars fall back to EMAIL_USER", () => {
    const r = resolveChannel("dispatch", { EMAIL_USER: "fallback@example.com" });
    assert.equal(r.user, "fallback@example.com");
    assert.equal(r.host, null);
  });
});

describe("buildReviewEmail", () => {
  it("includes Google + Yelp links, deduped recipients, no price", () => {
    const email = buildReviewEmail({
      contact_details: {
        booker: { first_name: "Michael", email: "m@example.com" },
        passenger: { first_name: "Michael", email: "m@example.com" },
      },
    });
    assert.deepEqual(email.recipients, ["m@example.com"]);
    assert.match(email.html, /g\.page\/r\/CeQ4pKwwZis_EBE\/review/);
    assert.match(email.html, /yelp\.to\/X04cle8ooL/);
    assert.match(email.html, /Hi Michael/);
    assert.doesNotMatch(email.html, /\$\d/);
  });
});
