const bcrypt = require("bcryptjs");
const Driver = require("../models/driverModel");

// Phase 2: only these fields may be written from an admin payload, and
// the password hash is never returned. `password` in a payload is
// hashed into password_hash; an empty/absent password leaves the
// existing hash untouched. `has_login` tells the admin UI whether this
// driver can log in yet, without exposing the hash.
// Drivers require only first/last name, phone, and email. License
// number/expiry are optional and stored as null when blank.
const DRIVER_WRITABLE = ["name", "phone", "email", "license_number", "license_expiry", "status", "notes", "photo"];

function sanitizeDriver(driver) {
  if (!driver) return driver;
  const obj = typeof driver.toObject === "function" ? driver.toObject() : { ...driver };
  const has_login = Boolean(obj.password_hash);
  delete obj.password_hash;
  delete obj.password;
  return { ...obj, has_login };
}

function driverNameParts(payload) {
  const first = String(payload?.first_name ?? payload?.firstName ?? "").trim();
  const last = String(payload?.last_name ?? payload?.lastName ?? "").trim();
  if (first || last) return { first, last };
  const parts = String(payload?.name ?? "").trim().split(/\s+/).filter(Boolean);
  return { first: parts[0] || "", last: parts.slice(1).join(" ") };
}

async function applyDriverPayload(doc, payload) {
  for (const key of DRIVER_WRITABLE) {
    if (payload[key] !== undefined) doc[key] = payload[key];
  }
  const { first, last } = driverNameParts(payload);
  if (first || last) doc.name = [first, last].filter(Boolean).join(" ");
  for (const key of ["name", "phone", "email", "license_number"]) {
    if (typeof doc[key] === "string") doc[key] = doc[key].trim();
  }
  if (!doc.license_number) doc.license_number = null;
  if (!doc.license_expiry) doc.license_expiry = null;
  if (payload.password !== undefined && String(payload.password).trim() !== "") {
    doc.password_hash = await bcrypt.hash(String(payload.password), 10);
  }
  doc.updated_at = Date.now();
  return doc;
}

const DRIVER_STATUS = ["active", "inactive"];

function validateDriverPayload(payload) {
  const { first, last } = driverNameParts(payload);
  const missing = [];
  if (!first) missing.push("first_name");
  if (!last) missing.push("last_name");
  for (const key of ["phone", "email"]) {
    if (!payload || payload[key] === undefined || String(payload[key]).trim() === "") missing.push(key);
  }
  if (missing.length) return `Missing fields: ${missing.join(", ")}`;
  if (payload.status && !DRIVER_STATUS.includes(payload.status)) {
    return `Invalid status: ${payload.status}. Expected one of: ${DRIVER_STATUS.join(", ")}`;
  }
  return null;
}

exports.validateDriverPayload = validateDriverPayload;

exports.getAllDrivers = async (onlyActive = false) => {
  try {
    const filter = onlyActive ? { status: "active" } : {};
    const drivers = await Driver.find(filter).sort({ name: 1 });
    return { success: true, drivers: drivers.map(sanitizeDriver) };
  } catch (error) {
    console.log("getAllDrivers error:", error);
    return { success: false, message: error.message || error };
  }
};

exports.addDriver = async (payload) => {
  try {
    const error = validateDriverPayload(payload);
    if (error) return { success: false, message: error };
    const driver = new Driver();
    await applyDriverPayload(driver, payload);
    await driver.save();
    return { success: true, message: "Driver added successfully", driver: sanitizeDriver(driver) };
  } catch (error) {
    console.log("addDriver error:", error);
    return { success: false, message: error.message || error };
  }
};

exports.updateDriver = async (id, payload) => {
  try {
    const driver = await Driver.findById(id);
    if (!driver) return { success: false, message: "Driver not found" };
    // Full admin edits must keep first/last name, phone, and email.
    // Partial updates (e.g. the status toggle) validate against the
    // merged record, so they need not resend those fields and license
    // fields may be cleared.
    const touchesRequired = ["name", "first_name", "firstName", "last_name", "lastName", "phone", "email"].some(
      (key) => payload[key] !== undefined
    );
    const merged = touchesRequired
      ? {
          name: driver.name,
          phone: driver.phone,
          email: driver.email,
          ...payload,
        }
      : {
          name: "Partial Update",
          phone: driver.phone || "partial",
          email: driver.email || "partial@example.com",
          status: payload.status,
        };
    const error = validateDriverPayload(merged);
    if (error) return { success: false, message: error };
    await applyDriverPayload(driver, payload);
    await driver.save();
    return { success: true, message: "Driver updated successfully", driver: sanitizeDriver(driver) };
  } catch (error) {
    console.log("updateDriver error:", error);
    return { success: false, message: error.message || error };
  }
};

exports.deleteDriver = async (id) => {
  try {
    // Hard delete. The admin UI warns if the driver is referenced by
    // an upcoming booking.
    const driver = await Driver.findByIdAndDelete(id);
    if (!driver) return { success: false, message: "Driver not found" };
    return { success: true, message: "Driver deleted successfully" };
  } catch (error) {
    console.log("deleteDriver error:", error);
    return { success: false, message: error.message || error };
  }
};
