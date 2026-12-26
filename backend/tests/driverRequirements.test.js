const test = require("node:test");
const assert = require("node:assert/strict");
const { validateDriverPayload } = require("../src/services/drivers");
const Driver = require("../src/models/driverModel");

const valid = {
  first_name: "Ada",
  last_name: "Driver",
  phone: "555-0100",
  email: "ada@example.com",
};

test("driver requires only first/last name, phone, and email", () => {
  assert.equal(validateDriverPayload(valid), null);
  assert.equal(validateDriverPayload({ ...valid, license_number: "", license_expiry: "" }), null);
  assert.equal(validateDriverPayload({ name: "Ada Driver", phone: valid.phone, email: valid.email }), null);
});

test("driver validation reports each missing required field, not license", () => {
  assert.match(validateDriverPayload({ ...valid, first_name: "" }), /first_name/);
  assert.match(validateDriverPayload({ ...valid, last_name: "" }), /last_name/);
  assert.match(validateDriverPayload({ ...valid, phone: "" }), /phone/);
  assert.match(validateDriverPayload({ ...valid, email: "" }), /email/);
  assert.doesNotMatch(validateDriverPayload({}) || "", /license/);
});

test("driver model requires name, phone, and email; license fields optional", async () => {
  const ok = new Driver({ name: "Ada Driver", phone: valid.phone, email: valid.email });
  await ok.validate();
  assert.equal(ok.license_number, null);
  const bad = new Driver({ name: "Ada Driver", phone: valid.phone });
  await assert.rejects(bad.validate(), /email/);
});
