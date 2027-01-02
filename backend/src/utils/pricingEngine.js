/**
 * Instant Quote Pricing Engine - ShineLimos LLC
 * Pure, deterministic pricing module enforcing strict calculation order, minimum fares,
 * vehicle rates, airport fees, waiting time rules, child seats, surcharges, gratuity, and credit card processing fee.
 */

/* Honor all landing prices: waive holiday + late-night surcharges only for an exactly 2-hour hourly Sedan/SUV/Sprinter (never First Class) on Dec 24, 25, or 31, 2026. */
const HOLIDAY_SURCHARGE_WAIVER_DATES = new Set(['2026-12-24', '2026-12-25', '2026-12-31']);
const HOLIDAY_SURCHARGE_WAIVER_TIERS = new Set(['sedan', 'suv', 'sprinter']);

function normalizePickupDate(pickupDate) {
  if (!pickupDate) return '';
  if (pickupDate instanceof Date) {
    if (Number.isNaN(pickupDate.getTime())) return '';
    const month = String(pickupDate.getMonth() + 1).padStart(2, '0');
    const day = String(pickupDate.getDate()).padStart(2, '0');
    return pickupDate.getFullYear() + '-' + month + '-' + day;
  }
  const match = String(pickupDate).trim().match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : '';
}

function isHolidaySurchargeWaived(options, tierKey, isHourly) {
  if (!isHourly || !HOLIDAY_SURCHARGE_WAIVER_TIERS.has(tierKey)) return false;
  const vehicle = (options && options.vehicle) || {};
  const vehicleLabel = [typeof vehicle === 'string' ? vehicle : vehicle.name, vehicle.vehicle_name, vehicle.vehicle_class_name, vehicle.category, vehicle.slug, vehicle.label].filter(Boolean).join(' ').toLowerCase();
  if (vehicleLabel.includes('first class') || vehicleLabel.includes('first-class') || vehicleLabel.includes('s-class') || vehicleLabel.includes('sclass')) return false;
  if (!HOLIDAY_SURCHARGE_WAIVER_DATES.has(normalizePickupDate(options && options.pickupDate))) return false;
  return parseHours(options.durationHours || options.duration) === 2;
}
// Vehicle Rates Configuration
const VEHICLE_RATES = {
  sedan: {
    name: "Luxury Sedan",
    baseFare: 25.00,
    perMile: 3.25,
    perMinute: 0.75,
    minimumFare: 94.00,
    hourlyRate: 64.725, // $80/hr all-in one price: 2h base $129.45 + 20% gratuity $25.89 + 3% card $4.66 = $160.00
    minimumHours: 2,
    airportFee: 15.00,
    waitingRatePerMin: 1.00,
    additionalStopRate: 15.00,
  },
  sclass: {
    name: "Mercedes-Benz S-Class",
    baseFare: 25.00,
    perMile: 3.25,
    perMinute: 0.75,
    minimumFare: 125.00,
    hourlyRate: 110.00,
    minimumHours: 2,
    airportFee: 15.00,
    waitingRatePerMin: 1.00,
    additionalStopRate: 15.00,
  },
  suv: {
    name: "Luxury SUV",
    baseFare: 35.00,
    perMile: 4.50,
    perMinute: 1.00,
    minimumFare: 110.00,
    hourlyRate: 76.86, // $95/hr all-in one price: 2h base $153.72 + 20% gratuity $30.74 + 3% card $5.53 = $189.99 (~$190)
    minimumHours: 2,
    airportFee: 20.00,
    waitingRatePerMin: 1.50,
    additionalStopRate: 20.00,
  },
  sprinter: {
    name: "Mercedes Sprinter",
    baseFare: 75.00,
    perMile: 7.00,
    perMinute: 1.50,
    minimumFare: 250.00,
    hourlyRate: 150.00,
    minimumHours: 2,
    airportFee: 25.00,
    waitingRatePerMin: 2.00,
    additionalStopRate: 30.00,
  },
};

/**
 * Safely parse numeric value, guarding against NaN, Infinity, negative values
 */
function safeNumber(val, defaultVal = 0) {
  if (val === null || val === undefined || val === '') return defaultVal;
  const num = Number(val);
  if (isNaN(num) || !isFinite(num) || num < 0) return defaultVal;
  return num;
}

/**
 * Safely parse hours or duration value from string or number (e.g. "3 Hours" -> 3)
 */
function parseHours(val) {
  if (val === null || val === undefined || val === '') return 0;
  if (typeof val === 'number') return safeNumber(val, 0);
  const str = String(val);
  const match = str.match(/(\d+(?:\.\d+)?)/);
  return match ? safeNumber(match[1], 0) : 0;
}

/**
 * Round number to exactly 2 decimal places to prevent floating point inaccuracies
 */
function round2(val) {
  const num = safeNumber(val, 0);
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

/**
 * Determine vehicle tier key ('sedan', 'suv', 'sprinter') from vehicle object or category name
 */
function getVehicleTierKey(vehicle) {
  if (!vehicle) return 'sedan';
  const name = String(vehicle.vehicle_name || vehicle.name || '').toLowerCase();
  const cat = String(vehicle.vehicle_class_name || vehicle.category || '').toLowerCase();
  const slug = String(vehicle.slug || vehicle._id || '').toLowerCase();

  const combined = `${name} ${cat} ${slug}`;

  if (combined.includes('sprinter') || combined.includes('bus') || combined.includes('coach') || combined.includes('30-pax') || combined.includes('50-pax')) {
    return 'sprinter';
  }
  if (combined.includes('suv') || combined.includes('escalade') || combined.includes('suburban') || combined.includes('navigator')) {
    return 'suv';
  }
  if (combined.includes('s-class')) {
    return 'sclass';
  }
  if (combined.includes('sedan') || combined.includes('e-class') || combined.includes('executive')) {
    return 'sedan';
  }

  // Fallback by capacity if available
  const capacity = safeNumber(vehicle.passenger_capacity || vehicle.passengers, 3);
  if (capacity > 7) return 'sprinter';
  if (capacity > 4) return 'suv';
  return 'sedan';
}

/**
 * Check if pick-up address or details indicate an airport pickup
 */
function isAirportPickup(pickupLoc, flightInfo, occasion) {
  if (occasion && String(occasion).toLowerCase().includes('airport')) return true;
  if (flightInfo && (flightInfo.arrival || flightInfo.airline_flight_no)) return true;
  
  const loc = String(pickupLoc || '').toLowerCase();
  const airportKeywords = [
    'airport', 'iad', 'dca', 'bwi', 'dulles', 'reagan', 'national airport',
    'thurgood', 'terminal', 'concourse', 'baggage claim', 'flight'
  ];
  return airportKeywords.some(kw => loc.includes(kw));
}

/**
 * Check if pickup time falls between 10:00 PM (22:00) and 6:00 AM (06:00)
 */
function isLateNightTime(timeStr) {
  if (!timeStr) return false;
  // Handle 24h format (e.g. "01:30" or "04:00") or 12h format (e.g. "02:15 AM", "12:30 AM")
  const str = String(timeStr).trim().toUpperCase();

  // If 12h format
  if (str.includes('AM') || str.includes('PM')) {
    const isAM = str.includes('AM');
    const matches = str.match(/(\d+):(\d+)/);
    if (!matches) return false;
    let hour = parseInt(matches[1], 10);
    if (isAM && hour === 12) hour = 0; // 12:xx AM is 00:xx
    if (!isAM && hour !== 12) hour += 12; // PM
    return hour >= 22 || hour < 6;
  }

  // If 24h format (e.g., "03:45")
  const matches = str.match(/(\d+):(\d+)/);
  if (matches) {
    const hour = parseInt(matches[1], 10);
    return hour >= 22 || hour < 6;
  }

  return false;
}

/**
 * Check if pickup date is a US federal holiday or marked as holiday
 */
function isHolidayDate(dateStr, explicitIsHoliday = false) {
  if (explicitIsHoliday) return true;
  if (!dateStr) return false;

  const dateObj = new Date(dateStr);
  if (isNaN(dateObj.getTime())) return false;

  const month = dateObj.getUTCMonth() + 1; // 1 - 12
  const day = dateObj.getUTCDate();

  // Fixed date holidays
  if (month === 1 && day === 1) return true;   // New Year's Day (Jan 1)
  if (month === 7 && day === 4) return true;   // Independence Day (Jul 4)
  if (month === 11 && day === 11) return true; // Veterans Day (Nov 11)
  if (month === 12 && day === 25) return true; // Christmas Day (Dec 25)
  if (month === 12 && day === 31) return true; // New Year's Eve (Dec 31)

  return false;
}

/**
 * Helper to parse hours from duration string or number
 */
function parseHours(durationStrOrNum) {
  if (typeof durationStrOrNum === 'number') return safeNumber(durationStrOrNum, 0);
  if (!durationStrOrNum) return 0;
  const str = String(durationStrOrNum);
  const match = str.match(/(\d+(?:\.\d+)?)/);
  return match ? safeNumber(parseFloat(match[1]), 0) : 0;
}

/**
 * Safely extract nested pricing fields from vehicle object/snapshot
 */
function getNestedPrice(vehicle, fieldName) {
  if (!vehicle || typeof vehicle !== 'object') return undefined;
  if (vehicle.price_snapshot && vehicle.price_snapshot[fieldName] !== undefined) {
    return vehicle.price_snapshot[fieldName];
  }
  let priceObj = vehicle.price;
  if (typeof priceObj === 'string') {
    try { priceObj = JSON.parse(priceObj); } catch (e) {}
  }
  if (priceObj && typeof priceObj === 'object' && priceObj[fieldName] !== undefined) {
    return priceObj[fieldName];
  }
  if (vehicle[fieldName] !== undefined) {
    return vehicle[fieldName];
  }
  return undefined;
}


/* Fixed price + live traffic adjustment: base price covers distance at
   normal travel time. Expected delay beyond normal adds $1.00/min to the
   one guaranteed all-in price, capped at +25% of the pre-traffic total.
   Hourly (already time-billed) and admin explicit subtotals are exempt. */
/* Transfer price test (Amjad, Jan 2, 2027): point-to-point / airport
   transfer fares are 10% lower. The factor applies to the transfer fare
   itself (base + mileage + time + minimum-fare adjustment, so minimum
   fares scale too: sedan $94 -> $84.60, SUV $110 -> $99, First $125 ->
   $112.50, Sprinter $250 -> $225 pre-fold) regardless of whether rates
   come from admin DB records or tier defaults. Hourly bookings and
   admin explicit subtotals are exempt; extras (meet & greet, stops,
   waiting, child seats), surcharge percentages and the $1/min traffic
   adjustment are unchanged. Revert = set factor back to 1.00. */
const TRANSFER_PRICE_FACTOR = 0.90;
const TRAFFIC_RATE_PER_MIN = 1.00;
const TRAFFIC_CAP_RATIO = 0.25;

/* Peak-hour fallback model, used only when no live/typical traffic time is
   available (e.g. Mapbox driving-traffic unavailable): weekday rush hours
   add a share of normal time. Returns delay minutes. */
function peakTrafficDelayMinutes(normalMinutes, pickupDate, pickupTime) {
  const normal = safeNumber(normalMinutes, 0);
  if (!normal || !pickupDate) return 0;
  const d = new Date(String(pickupDate).slice(0, 10) + 'T12:00:00Z');
  if (isNaN(d.getTime())) return 0;
  const dow = d.getUTCDay();
  if (dow === 0 || dow === 6) return 0;
  const m = String(pickupTime || '').trim().toUpperCase().match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/);
  if (!m) return 0;
  let hour = parseInt(m[1], 10);
  if (m[3] === 'PM' && hour !== 12) hour += 12;
  if (m[3] === 'AM' && hour === 12) hour = 0;
  const mins = hour * 60 + parseInt(m[2], 10);
  let factor = 0;
  if (mins >= 420 && mins < 570) factor = 0.30;       // 7:00-9:29 AM
  else if (mins >= 960 && mins < 1140) factor = 0.40; // 4:00-6:59 PM
  else if ((mins >= 390 && mins < 420) || (mins >= 570 && mins < 600) ||
           (mins >= 930 && mins < 960) || (mins >= 1140 && mins < 1170)) factor = 0.15;
  return round2(normal * factor);
}

function trafficAdjustmentFor(options, isHourly, isRoundTrip, hasExplicitSubtotal, preTrafficGrandTotal) {
  const normal = safeNumber(options.normalDurationMinutes ?? options.typicalDurationMinutes, 0);
  let expected = safeNumber(options.expectedDurationMinutes ?? options.trafficDurationMinutes, 0);
  let source = options.trafficSource || (expected > 0 ? 'live' : 'none');
  if (isHourly || hasExplicitSubtotal || !normal) {
    return { normalMinutes: round2(normal), expectedMinutes: round2(expected || normal), delayMinutes: 0, adjustment: 0, capped: false, source: isHourly ? 'hourly' : source };
  }
  if (!expected) {
    const peakDelay = peakTrafficDelayMinutes(normal, options.pickupDate, options.pickupTime);
    expected = normal + peakDelay;
    source = peakDelay > 0 ? 'peak-model' : 'none';
  }
  let delay = Math.max(0, Math.round(expected - normal));
  if (isRoundTrip) delay *= 2;
  const cap = round2(preTrafficGrandTotal * TRAFFIC_CAP_RATIO);
  const adjustment = round2(Math.min(delay * TRAFFIC_RATE_PER_MIN, cap));
  return { normalMinutes: round2(normal), expectedMinutes: round2(expected), delayMinutes: delay, adjustment, capped: adjustment < delay * TRAFFIC_RATE_PER_MIN, source };
}

/**
 * Main Pricing Engine Calculation Function
 *
 * @param {Object} options Calculation parameters:
 *   - vehicle: Object vehicle or vehicle tier string ('sedan'|'suv'|'sprinter')
 *   - bookingType: 'one-way' | 'round-trip' | 'hourly' | 'airport' | 'as-directed' | 'point-to-point'
 *   - distanceMiles: number
 *   - durationMinutes: number
 *   - durationHours: number
 *   - pickupLocation: string
 *   - pickupTime: string (e.g. "02:30 AM" or "14:00")
 *   - pickupDate: string (e.g. "2026-12-25")
 *   - flightInfo: Object
 *   - occasion: string
 *   - waitingMinutes: number
 *   - additionalStopsCount: number
 *   - childSeatsCount: number
 *   - hasCleaningFee: boolean
 *   - cleaningFeeAmount: number
 *   - tolls: number
 *   - parking: number
 *   - isHoliday: boolean
 *   - isLateNight: boolean
 * @returns {Object} Full itemized breakdown and grand total
 */
function calculateQuote(options = {}) {
  const tierKey = typeof options.vehicle === 'string' ? options.vehicle : getVehicleTierKey(options.vehicle);
  const defaultRates = VEHICLE_RATES[tierKey] || VEHICLE_RATES.sedan;

  const baseFareVal = getNestedPrice(options.vehicle, 'base_price');
  const perMileVal = getNestedPrice(options.vehicle, 'price_per_mile');
  const perMinuteVal = getNestedPrice(options.vehicle, 'price_per_minute');
  const minimumFareVal = getNestedPrice(options.vehicle, 'minimum_fare');
  const hourlyRateVal = getNestedPrice(options.vehicle, 'price_per_hour');

  // Database pricing rates with fallback to tier defaults
  const rates = {
    name: options.vehicle?.vehicle_name || options.vehicle?.name || defaultRates.name,
    baseFare: safeNumber(baseFareVal, defaultRates.baseFare),
    perMile: safeNumber(perMileVal, defaultRates.perMile),
    perMinute: safeNumber(perMinuteVal, defaultRates.perMinute),
    minimumFare: safeNumber(minimumFareVal, defaultRates.minimumFare),
    hourlyRate: safeNumber(hourlyRateVal, defaultRates.hourlyRate),
    minimumHours: defaultRates.minimumHours,
    airportFee: defaultRates.airportFee,
    waitingRatePerMin: defaultRates.waitingRatePerMin,
    additionalStopRate: defaultRates.additionalStopRate,
  };

  const rawBookingType = String(options.bookingType || options.type || 'one-way').toLowerCase();
  const isHourly = rawBookingType === 'hourly' || rawBookingType === 'as-directed' || rawBookingType === 'as directed';
  const isRoundTrip = rawBookingType === 'round-trip' || rawBookingType === 'round trip';

  // Check if an initial main booking price from DB is provided or overridden by admin!
  const explicitSubtotal = (options.subtotal !== undefined && options.subtotal !== null && options.subtotal !== '')
    ? options.subtotal
    : options.initialBookingSubtotal;

  const hasInitialBookingPrice = explicitSubtotal !== undefined && explicitSubtotal !== null && explicitSubtotal !== '' && !isNaN(Number(explicitSubtotal)) && Number(explicitSubtotal) > 0;

  let baseFare = 0;
  let mileageCharge = 0;
  let timeCharge = 0;
  let hourlyCharge = 0;
  let billedHours = 0;
  let minimumFareAdjustment = 0;
  let mainBookingPrice = 0;
  let rawSubtotal = 0;

  if (hasInitialBookingPrice) {
    // USE STORED MAIN BOOKING PRICE FROM DATABASE CREATION TIME OR ADMIN OVERRIDE
    mainBookingPrice = safeNumber(explicitSubtotal, 0);
    baseFare = mainBookingPrice;
  } else {
    // Standalone quote calculation for fresh quote widget
    const distanceMiles = safeNumber(options.distanceMiles, 0);
    const durationMinutes = safeNumber(options.durationMinutes, 0);

    baseFare = isHourly ? 0 : rates.baseFare;
    let effectiveMiles = isRoundTrip ? distanceMiles * 2 : distanceMiles;
    mileageCharge = isHourly ? 0 : round2(effectiveMiles * rates.perMile);

    if (isHourly) {
      const inputHours = parseHours(options.durationHours || options.duration);
      billedHours = Math.max(rates.minimumHours, inputHours > 0 ? Math.ceil(inputHours) : rates.minimumHours);
      hourlyCharge = round2(billedHours * rates.hourlyRate);
    } else {
      timeCharge = round2(durationMinutes * rates.perMinute);
    }

    rawSubtotal = baseFare + mileageCharge + timeCharge + hourlyCharge;
    if (!isHourly && rawSubtotal < rates.minimumFare) {
      minimumFareAdjustment = round2(rates.minimumFare - rawSubtotal);
    }
    if (!isHourly) {
      baseFare = round2(baseFare * TRANSFER_PRICE_FACTOR);
      mileageCharge = round2(mileageCharge * TRANSFER_PRICE_FACTOR);
      timeCharge = round2(timeCharge * TRANSFER_PRICE_FACTOR);
      minimumFareAdjustment = round2(minimumFareAdjustment * TRANSFER_PRICE_FACTOR);
      rawSubtotal = round2(baseFare + mileageCharge + timeCharge);
    }
    mainBookingPrice = round2(rawSubtotal + minimumFareAdjustment);
  }

  // 4. Airport Pickup Fee & Meet and Greet
  const isAirport = isAirportPickup(options.pickupLocation, options.flightInfo, options.occasion);
  const isMeetAndGreetSelected = Boolean(
    options.meetAndGreet !== undefined ? options.meetAndGreet :
    options.includeMeetAndGreet !== undefined ? options.includeMeetAndGreet :
    options.flightInfo?.meet_and_greet !== undefined ? options.flightInfo.meet_and_greet :
    options.flightInfo?.meetAndGreet !== undefined ? options.flightInfo.meetAndGreet :
    false
  );
  const airportPickupFee = isMeetAndGreetSelected ? rates.airportFee : 0;

  // 5. Additional Stops Fee
  const stopsCount = safeNumber(options.additionalStopsCount || options.stopsCount, 0);
  const additionalStopsFee = round2(stopsCount * rates.additionalStopRate);

  // 6. Waiting Time Fee (Airport pickups include 60 mins complimentary, standard include 15 mins)
  const totalWaitMins = safeNumber(options.waitingMinutes, 0);
  const complimentaryWaitMins = isAirport ? 60 : 15;
  const chargeableWaitMins = Math.max(0, totalWaitMins - complimentaryWaitMins);
  const waitingTimeFee = round2(chargeableWaitMins * rates.waitingRatePerMin);

  // 7. Child Seats Fee
  const childSeats = safeNumber(options.childSeatsCount || options.childSeats, 0);
  const chargeableChildSeats = Math.max(0, childSeats - 1);
  const childSeatsFee = round2(chargeableChildSeats * 15.00);

  // 8. Cleaning Fee
  const hasCleaning = Boolean(options.hasCleaningFee);
  const cleaningFee = hasCleaning ? Math.max(150.00, safeNumber(options.cleaningFeeAmount, 150.00)) : 0;

  // 9. Tolls & Parking
  const tolls = safeNumber(options.tolls, 0);
  const parking = safeNumber(options.parking, 0);

  // Subtotal = Main Booking Price + Extra Charges
  const subtotal = round2(
    mainBookingPrice +
    airportPickupFee +
    additionalStopsFee +
    waitingTimeFee +
    childSeatsFee +
    cleaningFee +
    tolls +
    parking
  );

  // 10. Late Night & Holiday Surcharges
  const holidaySurchargeWaived = isHolidaySurchargeWaived(options, tierKey, isHourly);
  const lateNightSurchargeWaived = holidaySurchargeWaived;
  const lateNight = lateNightSurchargeWaived ? false : (options.isLateNight !== undefined ? Boolean(options.isLateNight) : isLateNightTime(options.pickupTime));
  const holiday = holidaySurchargeWaived ? false : (options.isHoliday !== undefined ? Boolean(options.isHoliday) : isHolidayDate(options.pickupDate, options.isHoliday));

  const lateNightSurcharge = lateNight ? round2(subtotal * 0.15) : 0;
  const holidaySurcharge = holiday ? round2(subtotal * 0.20) : 0;
  const subtotalWithSurcharges = round2(subtotal + lateNightSurcharge + holidaySurcharge);

  // 11. Gratuity (20% - Optional, default enabled)
  const isGratuityEnabled = options.includeGratuity !== undefined
    ? Boolean(options.includeGratuity)
    : (options.hasGratuity !== undefined ? Boolean(options.hasGratuity) : true);
  const gratuity = isGratuityEnabled ? round2(subtotalWithSurcharges * 0.20) : 0;

  // 12. Credit Card Fee (3%)
  const creditCardFee = round2((subtotalWithSurcharges + gratuity) * 0.03);

  // 13. Grand Total & Custom Adjustment / Discount
  const calculatedGrandTotal = round2(subtotalWithSurcharges + gratuity + creditCardFee);

  // One-price model: gratuity and the credit card fee are never shown as
  // separate lines. They are folded into the presented base fare/subtotal
  // below, so the single price the customer sees is exactly the old all-in
  // total (calculatedGrandTotal), to the cent.
  const foldedGratuityAndCardFee = round2(gratuity + creditCardFee);
  const presentedBaseFare = round2(baseFare + foldedGratuityAndCardFee);
  const presentedSubtotal = round2(subtotal + foldedGratuityAndCardFee);
  const presentedSubtotalWithSurcharges = round2(subtotalWithSurcharges + foldedGratuityAndCardFee);
  const traffic = trafficAdjustmentFor(options, isHourly, isRoundTrip, hasInitialBookingPrice, calculatedGrandTotal);
  const discountInput = safeNumber(options.discount, 0);
  const discount = round2(Math.max(0, Math.min(calculatedGrandTotal + traffic.adjustment, discountInput)));
  const grandTotal = round2(Math.max(0, calculatedGrandTotal + traffic.adjustment - discount));

  return {
    vehicleTier: tierKey,
    vehicleName: rates.name,
    isHourly,
    isRoundTrip,
    isAirportPickup: isAirport,
    meetAndGreetIncluded: isMeetAndGreetSelected,
    billedHours,
    breakdown: {
      originalSubtotal: options.originalSubtotal !== undefined ? round2(options.originalSubtotal) : mainBookingPrice,
      effectiveSubtotal: mainBookingPrice,
      isSubtotalEdited: options.originalSubtotal !== undefined ? Math.abs(round2(options.originalSubtotal) - mainBookingPrice) > 0.001 : Boolean(options.isExplicitSubtotal),
      mainBookingPrice,
      rawSubtotal,
      baseFare: presentedBaseFare,
      mileageCharge,
      effectiveMiles: isRoundTrip ? safeNumber(options.distanceMiles, 0) * 2 : safeNumber(options.distanceMiles, 0),
      timeCharge,
      hourlyCharge,
      airportPickupFee,
      additionalStopsFee,
      stopsCount,
      waitingTimeFee,
      totalWaitMins,
      chargeableWaitMins,
      childSeatsFee,
      childSeatsCount: childSeats,
      cleaningFee,
      tolls,
      parking,
      minimumFare: rates.minimumFare,
      minimumFareAdjustment,
      subtotal: presentedSubtotal,
      lateNightSurcharge,
      isLateNight: lateNight,
      holidaySurcharge,
      isHoliday: holiday,
      holidaySurchargeWaived,
      lateNightSurchargeWaived,
      subtotalWithSurcharges: presentedSubtotalWithSurcharges,
      gratuity: 0,
      includeGratuity: isGratuityEnabled,
      creditCardFee: 0,
      calculatedGrandTotal,
      originalGrandTotal: calculatedGrandTotal,
      discount,
      trafficAdjustment: traffic.adjustment,
      trafficDelayMinutes: traffic.delayMinutes,
      trafficNormalMinutes: traffic.normalMinutes,
      trafficExpectedMinutes: traffic.expectedMinutes,
      trafficCapped: traffic.capped,
      trafficSource: traffic.source,
      preTrafficGrandTotal: calculatedGrandTotal,
      grandTotal,
    },
    formattedGrandTotal: grandTotal.toFixed(2),
  };
}

module.exports = {
  VEHICLE_RATES,
  getVehicleTierKey,
  calculateQuote,
  peakTrafficDelayMinutes,
  trafficAdjustmentFor,
  TRANSFER_PRICE_FACTOR,
  TRAFFIC_RATE_PER_MIN,
  TRAFFIC_CAP_RATIO,
  round2,
  safeNumber,
  parseHours,
  isAirportPickup,
  isLateNightTime,
  isHolidayDate,
  isHolidaySurchargeWaived,
  HOLIDAY_SURCHARGE_WAIVER_DATES,
  HOLIDAY_SURCHARGE_WAIVER_TIERS,
};
