const mongoose = require("mongoose");
const Booking = require("../models/bookingModel");
const Driver = require("../models/driverModel");
const Vehicle = require("../models/vehiclesModels");
const { syncVehicleDefaults } = require("./vehicleDefaults");
const Admin = require("../models/adminModel");
const moment = require("moment");
const socketUtil = require("../../socket");
const { sendEmail } = require("../utils/emailService");
const { displayConfirmationCode, formatTripDateEastern } = require("../utils/confirmationCode");
const pricingEngine = require("../utils/pricingEngine");
const loyalty = require("./loyalty"); const { LEAD_TIME_MESSAGE, isWithinLeadTime } = require("../utils/leadTime");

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

// Helper to notify admin via socket and save to DB
const notifyAdmin = async (booking, type = "Booking", message = "New booking received!") => {
	try {
		const notificationData = {
			booking_id: booking._id,
			booker_name: `${booking.contact_details.booker.first_name} ${booking.contact_details.booker.last_name}`,
			email: booking.contact_details.booker.email,
			phone: booking.contact_details.booker.primary_phone.number,
			pickup: booking.trip_details[0].pickup_location,
			dropoff: booking.trip_details[0].dropoff_location,
			estimated_price: booking.vehicle_details.estimated_price,
			vehicle_name: booking.vehicle_details.vehicle_name,
			date: moment.utc(booking.trip_details[0].date).format("MMM DD, YYYY"),
			time: formatTimeWithAmPm(booking.trip_details[0].start_time),
			message: message,
			type: type,
			payment_status: booking.payment_status || "Pending"
		};

		// 1. Emit real-time notification
		const io = socketUtil.getIO();
		io.emit(type === "Payment Request" ? "payment_request" : "new_booking", notificationData);

		// 2. Save notification to all admins in the database
		// Also update any existing notifications for this booking to avoid duplicates or status mismatch
		await Admin.updateMany(
			{ "notifications.booking_id": booking._id },
			{ $set: { "notifications.$[elem].payment_status": notificationData.payment_status } },
			{ arrayFilters: [{ "elem.booking_id": booking._id }] }
		);

		await Admin.updateMany(
			{}, 
			{ $push: { notifications: { $each: [notificationData], $position: 0 } } }
		);

		// 3. Send email to admin if it's a payment request
		if (type === "Payment Request") {
			const adminList = await Admin.find({});
			const adminEmails = adminList.map(a => a.email);
			
			const adminDashboardUrl = process.env.ADMIN_DASHBOARD_URL || "https://shinelimosllc.com/admin-login";
			
			for (const email of adminEmails) {
				await sendEmail({
					to: email,
					subject: `Payment Request - Booking #${displayConfirmationCode(booking)}`,
					html: `
						<div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
							<h2 style="color: #d4af37; text-align: center;">Payment Request Received</h2>
							<p>A new payment request has been made for booking <strong>#${displayConfirmationCode(booking)}</strong>.</p>
							<hr style="border: 0; border-top: 1px solid #eee;" />
							<div style="margin: 20px 0;">
								<p><strong>Booker:</strong> ${notificationData.booker_name}</p>
								<p><strong>Email:</strong> ${notificationData.email}</p>
								<p><strong>Amount:</strong> $${notificationData.estimated_price}</p>
								<p><strong>Vehicle:</strong> ${notificationData.vehicle_name}</p>
							</div>
							<div style="text-align: center; margin-top: 30px;">
								<a href="${adminDashboardUrl}" style="background-color: #d4af37; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">View Booking & Send Payment Link</a>
							</div>
							<p style="font-size: 12px; color: #888; text-align: center; margin-top: 30px;">This is an automated notification from Shine Limos.</p>
						</div>
					`
				});
			}
		}

	} catch (err) {
		console.log("Admin notification error:", err.message);
	}
};

// Reused by the GNet farm-in service so GNet trips get the same admin
// socket feed + admin notifications as website bookings.
exports.notifyAdmin = notifyAdmin;

// Helper to extract numeric hours from duration string (e.g., "2 hours" -> 2)
const parseDurationToHours = (durationStr) => {
	if (!durationStr) return 0;
	const match = durationStr.match(/(\d+)/);
	return match ? parseInt(match[1]) : 0;
};

// Helper to extract numeric minutes from duration (e.g., "2 hours" -> 120)
const parseDurationToMinutes = (durationStr) => {
	if (!durationStr) return 0;
	const hours = parseDurationToHours(durationStr);
	return hours * 60;
};

const axios = require("axios");

// Helper to get coordinates from address details using Mapbox Geocoding API
const getCoordsFromAddressMapbox = async (loc, details) => {
	// If frontend already provided coordinates, use them directly for accurate pin drop
	if (details && details.lat && details.lng) {
		console.log(`[Mapbox Geocoding] Using provided coordinates: ${details.lat}, ${details.lng}`);
		return { lat: details.lat, lng: details.lng };
	}

	const token = process.env.MAPBOX_ACCESS_TOKEN;
	if (!token) {
		console.log("MAPBOX_ACCESS_TOKEN is missing in environment variables");
		return null;
	}
	try {
		// Construct query from address details
		// Priority order: street address parts first, then city/state/zip
		const uniqueQueryParts = [...new Set([
			details.flat_no,
			details.area,
			details.landmark,
			details.city,
			details.state,
			details.postal_code
		])].filter(Boolean);
		
		// If we have specific address details, prioritize those over the generic city name
		let query = uniqueQueryParts.length > 0 ? uniqueQueryParts.join(", ") : loc;
		
		// Mapbox Geocoding Specific: If it's a known airport name, we can improve accuracy
		if (loc.includes("Dulles") || loc.includes("IAD")) {
			query = "Dulles International Airport, VA, 20166";
		} else if (loc.includes("Reagan") || loc.includes("DCA")) {
			query = "Ronald Reagan Washington National Airport, VA, 22202";
		} else if (loc.includes("Washington") && loc.includes("D.C.")) {
			// Ensure DC center is targeted correctly if no specific address
			if (uniqueQueryParts.length <= 3) { // Just city/state/zip
				query = "Washington, D.C., 20001";
			}
		}
		console.log(`[Mapbox Geocoding] Searching for: "${query}" (Original: "${loc}")`);
		
		const response = await axios.get(`https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json`, {
			params: {
				access_token: token,
				limit: 1,
				types: 'address,poi,postcode,place,locality'
			}
		});

		if (response.data && response.data.features && response.data.features.length > 0) {
			const [lng, lat] = response.data.features[0].center;
			console.log(`[Mapbox Geocoding] Found coordinates for "${query}": ${lat}, ${lng}`);
			
			return { lat, lng };
		}

		// Fallback: Try with the original location string if structured query failed
		if (queryParts.length > 0 && loc && loc !== query) {
			console.log(`[Mapbox Geocoding] Retrying with original location: "${loc}"`);
			const fallbackResponse = await axios.get(`https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(loc)}.json`, {
				params: {
					access_token: token,
					limit: 1,
					types: 'address,poi,postcode,place,locality'
				}
			});

			if (fallbackResponse.data && fallbackResponse.data.features && fallbackResponse.data.features.length > 0) {
				const [lng, lat] = fallbackResponse.data.features[0].center;
				console.log(`[Mapbox Geocoding] Found coordinates for fallback "${loc}": ${lat}, ${lng}`);
				return { lat, lng };
			}
		}

		console.log(`[Mapbox Geocoding] No results found for: "${query}" or "${loc}"`);
		return null;
	} catch (error) {
		console.log(`Mapbox Geocoding error:`, error.message);
		return null;
	}
};

// Pickup date/time are America/New_York wall time; convert to a UTC ISO
// instant for Mapbox depart_at (future traffic estimate).
const pickupDepartAtISO = (dateStr, timeStr) => {
	const dm = String(dateStr || '').match(/(\d{4})-(\d{2})-(\d{2})/);
	const tm = String(timeStr || '').trim().toUpperCase().match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/);
	if (!dm || !tm) return null;
	let hour = parseInt(tm[1], 10);
	if (tm[3] === 'PM' && hour !== 12) hour += 12;
	if (tm[3] === 'AM' && hour === 12) hour = 0;
	const wallAsUTC = Date.UTC(+dm[1], +dm[2] - 1, +dm[3], hour, +tm[2]);
	let utc = wallAsUTC;
	for (let i = 0; i < 2; i++) {
		const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date(utc));
		const g = (t) => +parts.find((x) => x.type === t).value;
		const shownAsUTC = Date.UTC(g('year'), g('month') - 1, g('day'), g('hour') % 24, g('minute'));
		utc += wallAsUTC - shownAsUTC;
	}
	return new Date(utc).toISOString();
};

// Road route via Mapbox: driving-traffic with depart_at gives expected
// minutes for the pickup time and duration_typical (normal minutes).
// Falls back to plain driving + the peak-hour model in pricingEngine.
const getRouteMapbox = async (waypoints, segment = {}) => {
	const fallback = { miles: 10, normalMinutes: 0, expectedMinutes: 0, trafficSource: 'none' };
	const token = process.env.MAPBOX_ACCESS_TOKEN;
	const valid = (Array.isArray(waypoints) ? waypoints : []).filter(w => w && typeof w.lat === 'number' && typeof w.lng === 'number');
	if (!token || valid.length < 2) return fallback;
	const coords = valid.map(w => `${w.lng},${w.lat}`).join(';');
	const departAt = pickupDepartAtISO(segment.date, segment.start_time || segment.time);
	const tryProfile = async (profile, params) => {
		const r = await axios.get(`https://api.mapbox.com/directions/v5/mapbox/${profile}/${coords}`, { params: { access_token: token, overview: 'simplified', ...params } });
		return r.data && r.data.routes && r.data.routes[0];
	};
	try {
		let route = null, source = 'mapbox-traffic';
		try { route = await tryProfile('driving-traffic', departAt ? { depart_at: departAt } : {}); } catch (e) { console.log('[Mapbox Traffic] fallback:', e.message); }
		if (!route) { route = await tryProfile('driving', {}); source = 'peak-model'; }
		if (!route) return fallback;
		const miles = route.distance / 1609.34;
		const expected = (route.duration || 0) / 60;
		const typical = route.duration_typical ? route.duration_typical / 60 : 0;
		if (source === 'mapbox-traffic' && typical > 0) {
			console.log(`[Mapbox Traffic] ${miles.toFixed(2)} mi normal ${typical.toFixed(0)} min expected ${expected.toFixed(0)} min depart ${departAt || 'now'}`);
			return { miles, normalMinutes: typical, expectedMinutes: expected, trafficSource: source };
		}
		// No typical time: treat route time as normal, peak model adds delay.
		const normal = typical || expected;
		const delay = pricingEngine.peakTrafficDelayMinutes(normal, segment.date, segment.start_time || segment.time);
		console.log(`[Mapbox Route] ${miles.toFixed(2)} mi normal ${normal.toFixed(0)} min peak-model delay ${delay.toFixed(0)} min`);
		return { miles, normalMinutes: normal, expectedMinutes: normal + delay, trafficSource: delay > 0 ? 'peak-model' : 'none' };
	} catch (error) {
		console.log('Mapbox Directions error:', error.message);
		return fallback;
	}
};

// Shared trip validation for initiateBooking and the quote-only
// endpoint: same trip shape, same rules (trip details are required;
// an hourly duration cannot exceed 12 hours, and hourly trips start
// at 2 hours — a 1-hour hourly request is rejected, not silently
// billed at the floor). Returns an error message string, or null
// when the trip data is valid.
// Note: no per-vehicle check here — no vehicle is known on this
// path yet (vehicles are priced after validation). The engine bills
// every hourly tier at the 2-hour floor.
const validateTripData = (tripData, options = {}) => {
	if (!Array.isArray(tripData) || tripData.length === 0) {
		return "Trip details are required";
	}

	for (const segment of tripData) {
		if (!(options && options.skipLeadTime) && segment.date && (segment.start_time || segment.time) && isWithinLeadTime(segment.date, segment.start_time || segment.time)) { throw new Error(LEAD_TIME_MESSAGE); } const durationHours = parseDurationToHours(segment.duration);
		if (durationHours > 12) {
			return "Hourly duration cannot exceed 12 hours";
		}
		const tripType = String(segment.trip_type || "").toLowerCase();
		const isHourly = tripType === "hourly" || tripType === "as-directed" || tripType === "as directed";
		if (isHourly && durationHours > 0 && durationHours < 2) {
			return "Hourly bookings start at 2 hours";
		}
	}

	return null;
};

// Shared trip processing: geocode pickup/drop-off (+ stops) with
// Mapbox and measure the multi-stop road distance. Read-only work on
// the request data — it writes nothing to the database.
const processTripSegments = async (tripData) => {
// 1. Process trip data with accurate Mapbox distance calculation
	return await Promise.all(tripData.map(async (segment) => {
		// Get coordinates for pickup
		const pickupCoords = await getCoordsFromAddressMapbox(segment.pickup_location, segment.pickup_details);

		// Geocode intermediate stops if present
		const rawStops = Array.isArray(segment.stops) ? segment.stops : [];
		const processedStops = await Promise.all(rawStops.map(async (stop) => {
			const stopLocation = typeof stop === 'string' ? stop : (stop.location || stop.address || "");
			const stopDetails = typeof stop === 'object' ? (stop.details || {}) : {};
			const stopCoords = await getCoordsFromAddressMapbox(stopLocation, stopDetails);
			return {
				location: stopLocation,
				details: {
					...stopDetails,
					latitude: stopCoords ? stopCoords.lat : 0,
					longitude: stopCoords ? stopCoords.lng : 0
				},
				coords: stopCoords
			};
		}));

		// Get coordinates for dropoff (hourly trips have no destination,
		// so skip the lookup entirely instead of geocoding an empty address)
		const dropoffCoords = segment.dropoff_location ? await getCoordsFromAddressMapbox(segment.dropoff_location, segment.dropoff_details) : null;

		// Calculate multi-stop road distance
		const waypoints = [pickupCoords, ...processedStops.map(s => s.coords), dropoffCoords].filter(Boolean);
		const route = await getRouteMapbox(waypoints, segment);

		return {
			...segment,
			pickup_details: {
				...segment.pickup_details,
				latitude: pickupCoords ? pickupCoords.lat : 0,
				longitude: pickupCoords ? pickupCoords.lng : 0
			},
			stops: processedStops.map(s => ({ location: s.location, details: s.details })),
			dropoff_details: {
				...segment.dropoff_details,
				latitude: dropoffCoords ? dropoffCoords.lat : 0,
				longitude: dropoffCoords ? dropoffCoords.lng : 0
			},
			distance_miles: route.miles,
			route_normal_minutes: route.normalMinutes,
			route_expected_minutes: route.expectedMinutes,
			route_traffic_source: route.trafficSource
		};
	}));

	
};

// Shared vehicle pricing: filter the fleet by passenger/luggage
// capacity and price every suitable vehicle with the Instant Quote
// Pricing Engine (pricingEngine.calculateQuote). The quote and the
// booking run this same code, so quote prices always match booking
// prices exactly (same rates, with gratuity and fees folded into the one all-in price).
//
// loyalty is the validated result from loyalty.validateLoyalty
// ({ applied, code }) — optional. When applied, every vehicle gets
// 10% off its calculated grand total: the discount is computed once on
// the summed whole-trip total (not per segment, so rounding stays
// exact) and written into the returned price_breakdown as `discount`,
// with grandTotal reduced. The pre-discount total stays visible as
// calculatedGrandTotal/originalGrandTotal, so the UI, the receipt and
// the final invoice can all show the discount as its own line.
const priceTripVehicles = async (processedTripData, loyaltyValidation, options = {}) => {
// 3. Get total passengers and luggage from all segments
	let totalPass = 0;
	let totalLuggage = 0;
	processedTripData.forEach(segment => {
		totalPass = Math.max(totalPass, parseInt(segment.total_passengers || 0));
		totalLuggage = Math.max(totalLuggage, parseInt(segment.total_luggage || 0));
	});

	// Find suitable vehicles
	const vehicles = await syncVehicleDefaults(await Vehicle.find({}));
	const suitableVehicles = vehicles.filter(v => 
		parseInt(v.passenger_capacity) >= totalPass &&
		parseInt(v.luggage_capacity) >= totalLuggage
	);

	const loyaltyApplied = Boolean(loyaltyValidation && loyaltyValidation.applied);

	// Calculate pricing for each vehicle using Instant Quote Pricing Engine
	const vehiclesWithPrice = await Promise.all(suitableVehicles.map(async (vehicle) => {
		let totalPrice = 0;
		let lastQuote = null;
		let quotesTrafficAdjustment = 0;
		let quotesTrafficDelay = 0;

		for (const segment of processedTripData) {
			if (!(options && options.skipLeadTime) && segment.date && (segment.start_time || segment.time) && isWithinLeadTime(segment.date, segment.start_time || segment.time)) { throw new Error(LEAD_TIME_MESSAGE); } const durationHours = parseDurationToHours(segment.duration);
			const durationMinutes = parseDurationToMinutes(segment.duration);
			const distanceMiles = segment.distance_miles || 0;

			const quote = pricingEngine.calculateQuote({
				vehicle: vehicle,
				bookingType: processedTripData.length > 1 && String(segment.trip_type || "").toLowerCase().includes("round") ? "One Way" : segment.trip_type,
				distanceMiles: distanceMiles,
				durationMinutes: durationMinutes,
				normalDurationMinutes: segment.route_normal_minutes || 0,
				expectedDurationMinutes: segment.route_expected_minutes || 0,
				trafficSource: segment.route_traffic_source || 'none',
				durationHours: durationHours,
				pickupLocation: segment.pickup_location,
				pickupTime: segment.start_time,
				pickupDate: segment.date,
				flightInfo: segment.flight_details,
				occasion: segment.occasion,
				additionalStopsCount: (segment.stops?.length || 0) + (processedTripData.some((s) => s.leg === "return") ? 0 : Math.max(0, processedTripData.length - 1)),
			});

			lastQuote = quote;
			quotesTrafficAdjustment += quote.breakdown.trafficAdjustment || 0;
			quotesTrafficDelay += quote.breakdown.trafficDelayMinutes || 0;
			totalPrice += quote.breakdown.grandTotal;
		}

		totalPrice = pricingEngine.round2(totalPrice);
		const discountAmount = loyaltyApplied ? loyalty.discountFor(totalPrice) : 0;
		const finalEstimatedPrice = pricingEngine.round2(totalPrice - discountAmount).toFixed(2);
		console.log(`[Pricing Engine] Total Estimated Price for ${vehicle.vehicle_name}: $${finalEstimatedPrice}${loyaltyApplied ? ` (loyalty discount -$${discountAmount.toFixed(2)})` : ""}`);

		// The breakdown carries the whole-trip totals: the engine's
		// per-segment breakdown is the last segment only, so the
		// discount, the pre-discount total and the reduced total are
		// patched in here (exact for single-segment trips, which is
		// every real quote/booking flow).
		const breakdown = lastQuote ? {
			...lastQuote.breakdown,
			trafficAdjustment: pricingEngine.round2(quotesTrafficAdjustment),
			trafficDelayMinutes: quotesTrafficDelay,
			calculatedGrandTotal: totalPrice,
			originalGrandTotal: totalPrice,
			discount: discountAmount,
			grandTotal: pricingEngine.round2(totalPrice - discountAmount),
		} : null;

		return {
			_id: vehicle._id,
			vehicle_name: vehicle.vehicle_name,
			vehicle_class_name: vehicle.vehicle_class_name,
			description: vehicle.discription || vehicle.description || '',
			discription: vehicle.discription || vehicle.description || '',
			image: vehicle.image,
			images: Array.isArray(vehicle.images) && vehicle.images.length ? vehicle.images : [vehicle.image].filter(Boolean),
			passenger_capacity: vehicle.passenger_capacity,
			luggage_capacity: vehicle.luggage_capacity,
			estimated_price: finalEstimatedPrice,
			price_breakdown: breakdown,
			loyalty_discount: discountAmount,
		};
	}));

	return vehiclesWithPrice;
};

exports.initiateBooking = async (tripData, loyaltyInput, options = {}) => {
	try {
		const validationError = validateTripData(tripData, options);
		if (validationError) return { success: false, message: validationError };

		// Loyalty is validated here when a code + email are supplied
		// (homepage quick-quote arrival); without an email the code
		// cannot qualify yet and pricing stays at full price — the
		// discount is re-validated at finalize with the booker email.
		const loyaltyValidation = await loyalty.validateLoyalty(
			loyaltyInput && loyaltyInput.code,
			loyaltyInput && loyaltyInput.email
		);

		// 1. Process trip data with accurate Mapbox distance calculation
		const processedTripData = await processTripSegments(tripData);

		// 2. Save initial trip details
		const booking = new Booking({ trip_details: processedTripData, is_draft: true });
		const savedBooking = await booking.save();

		// 3. Price every suitable vehicle with the Instant Quote Pricing Engine
		const vehiclesWithPrice = await priceTripVehicles(processedTripData, loyaltyValidation);

		return { 
			success: true, 
			booking_id: savedBooking._id, 
			available_vehicles: vehiclesWithPrice,
			route: processedTripData[0] ? { distance_miles: processedTripData[0].distance_miles, normal_minutes: processedTripData[0].route_normal_minutes, expected_minutes: processedTripData[0].route_expected_minutes, traffic_source: processedTripData[0].route_traffic_source } : null,
			loyalty: { ...loyaltyValidation, note: loyalty.loyaltyNote(loyaltyValidation) },
		};
	} catch (error) {
		console.log("initiateBooking error:", error);
		return { success: false, message: error.message || error };
	}
};

// Quote-only: same trip processing + pricing as initiateBooking, but
// it NEVER creates a Booking row, never notifies admin and never sends
// an email. Powers the homepage quick quote: visitors see real
// per-vehicle prices before starting a booking.
// loyaltyInput is { code, email } — both optional. A code without the
// booking email cannot be validated, so the quote stays at full price
// with a note; the discount is only shown once the code + email check
// out, and it is re-validated at finalize either way.
exports.getQuote = async (tripData, loyaltyInput, options = {}) => {
	try {
		const validationError = validateTripData(tripData, options);
		if (validationError) return { success: false, message: validationError };

		const loyaltyValidation = await loyalty.validateLoyalty(
			loyaltyInput && loyaltyInput.code,
			loyaltyInput && loyaltyInput.email
		);

		const processedTripData = await processTripSegments(tripData);
		const vehiclesWithPrice = await priceTripVehicles(processedTripData, loyaltyValidation);

		return {
			success: true,
			available_vehicles: vehiclesWithPrice,
			route: processedTripData[0] ? { distance_miles: processedTripData[0].distance_miles, normal_minutes: processedTripData[0].route_normal_minutes, expected_minutes: processedTripData[0].route_expected_minutes, traffic_source: processedTripData[0].route_traffic_source } : null,
			loyalty: { ...loyaltyValidation, note: loyalty.loyaltyNote(loyaltyValidation) },
		};
	} catch (error) {
		console.log("getQuote error:", error);
		return { success: false, message: error.message || error };
	}
};

exports.finalizeBooking = async (bookingId, vehicleDetails, contactDetails, specialRequests, loyaltyCode) => {
	try {
		// Load the draft first: the price is recomputed server-side from
		// the STORED trip details + the chosen vehicle, never trusted
		// from the client. A loyalty code is only honoured when the
		// code matches AND the booker email has a prior completed
		// booking (the current booking excluded, so a booking can never
		// qualify off itself). An invalid code or a first-time email
		// simply books at full price — the booking is never blocked.
		const draftBooking = await Booking.findById(bookingId);
		if (!draftBooking) return { success: false, message: "Booking not found" };

		const bookerEmail = (contactDetails && contactDetails.booker && contactDetails.booker.email) || "";
		const loyaltyValidation = await loyalty.validateLoyalty(loyaltyCode, bookerEmail, bookingId);

		let finalVehicleDetails = vehicleDetails;
		let finalPriceBreakdown = null;
		let loyaltyDiscountRecord = null;

		try {
			const vehicleId = vehicleDetails && vehicleDetails.vehicle_id;
			if (vehicleId) {
				const dbVehicle = await Vehicle.findById(vehicleId);
				if (dbVehicle && draftBooking.trip_details && draftBooking.trip_details.length > 0) {
					const repriced = await priceTripVehicles(draftBooking.trip_details, loyaltyValidation);
					const match = repriced.find((v) => String(v._id) === String(vehicleId));
					if (match) {
						finalVehicleDetails = {
							vehicle_id: dbVehicle._id,
							vehicle_name: dbVehicle.vehicle_name,
							image: dbVehicle.image,
							estimated_price: Number(match.estimated_price),
						};
						finalPriceBreakdown = match.price_breakdown;
						if (loyaltyValidation.applied && match.loyalty_discount > 0) {
							loyaltyDiscountRecord = {
								code: loyaltyValidation.code,
								discount_amount: match.loyalty_discount,
								percent: loyalty.LOYALTY_PERCENT,
								applied_at: new Date(),
							};
						}
					} else {
						console.log(`[LOYALTY] finalize: vehicle ${vehicleId} not in repriced list, keeping client price without discount`);
					}
				}
			}
		} catch (repriceError) {
			// Never fail a booking on the re-price: fall back to the
			// client-supplied details at full price and log it.
			console.log(`[LOYALTY] finalize: server re-price failed (${repriceError.message}), keeping client price without discount`);
			finalVehicleDetails = vehicleDetails;
			finalPriceBreakdown = null;
			loyaltyDiscountRecord = null;
		}

		const updateData = {
			vehicle_details: finalVehicleDetails,
			contact_details: contactDetails,
			special_requests: specialRequests,
			booking_status: "pending",
			is_draft: false,
			updated_at: Date.now()
		};
		if (finalPriceBreakdown) updateData.price_breakdown = finalPriceBreakdown;
		if (loyaltyDiscountRecord) updateData.loyalty_discount = loyaltyDiscountRecord;

		// If booker is also the passenger, sync booker info to passenger info if not provided
		if (contactDetails.booker && contactDetails.booker.is_passenger) {
			if (!contactDetails.passenger || !contactDetails.passenger.first_name) {
				updateData.contact_details.passenger = {
					first_name: contactDetails.booker.first_name,
					last_name: contactDetails.booker.last_name,
					email: contactDetails.booker.email,
					primary_phone: contactDetails.booker.primary_phone,
					secondary_phone: contactDetails.booker.secondary_phone
				};
			}
		}

		const updated = await Booking.findByIdAndUpdate(
			bookingId,
			updateData,
			{ new: true }
		);
		if (!updated) return { success: false, message: "Booking not found" };

		// Notify admin via socket
		notifyAdmin(updated);

		// Send Booking Received confirmation email to Booker
		try {
			const bookerEmail = updated.contact_details?.booker?.email;
			const bookerName = `${updated.contact_details?.booker?.first_name || 'Valued'} ${updated.contact_details?.booker?.last_name || 'Customer'}`;
			
			const confirmationCode = displayConfirmationCode(updated);
			if (bookerEmail) {
				console.log(`[BOOKING] Sending initial booking confirmation email to booker: ${bookerEmail}`);
				await sendEmail({
					to: bookerEmail,
					subject: `Reservation Request Received - Shine Limos (#${confirmationCode})`,
					html: `
						<div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: auto; padding: 30px; border: 1px solid #e0e0e0; border-radius: 12px; background-color: #ffffff;">
							<div style="text-align: center; margin-bottom: 30px;">
								<h1 style="color: #000; margin: 0; font-size: 24px; text-transform: uppercase; letter-spacing: 2px;">Shine Limos</h1>
								<div style="height: 2px; width: 50px; background-color: #d4af37; margin: 10px auto;"></div>
							</div>

							<h2 style="color: #000; text-align: center; font-size: 20px;">Reservation Request Received</h2>
							
							<p>Dear ${bookerName},</p>
							<p>Thank you for choosing <strong>Shine Limos</strong>. We have successfully received your reservation request (<strong>#${confirmationCode}</strong>). Our dispatch team is reviewing your trip details and will send you a payment link shortly to finalize your reservation.</p>
							
							<div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 25px 0; border: 1px solid #eee;">
								<h3 style="margin-top: 0; font-size: 16px; color: #333; border-bottom: 1px solid #ddd; padding-bottom: 10px;">Trip Summary</h3>
								<p style="margin: 10px 0; font-size: 14px;"><strong>Booking Ref:</strong> #${confirmationCode}</p>
								<p style="margin: 10px 0; font-size: 14px;"><strong>Vehicle Requested:</strong> ${updated.vehicle_details?.vehicle_name || 'N/A'}</p>
								<p style="margin: 10px 0; font-size: 14px;"><strong>Pickup:</strong> ${updated.trip_details[0]?.pickup_location}</p>
								<p style="margin: 10px 0; font-size: 14px;"><strong>Drop-off:</strong> ${updated.trip_details[0]?.dropoff_location}</p>
								<p style="margin: 10px 0; font-size: 14px;"><strong>Date & Time:</strong> ${moment.utc(updated.trip_details[0]?.date).format("MMM DD, YYYY")} at ${formatTimeWithAmPm(updated.trip_details[0]?.start_time)}</p>
								<p style="margin: 10px 0; font-size: 14px;"><strong>Estimated Price:</strong> $${updated.vehicle_details?.estimated_price || 'N/A'}</p>
							</div>

							<p style="line-height: 1.6; color: #555;">If you have any questions or immediate changes, please call our 24/7 dispatch line at <strong>+1 (202) 951-7172</strong> or reply to this email.</p>
							
							<p style="margin-top: 30px;">Warm regards,<br><strong>Shine Limos Team</strong></p>
							
							<div style="border-top: 1px solid #eee; margin-top: 30px; padding-top: 20px; text-align: center; color: #888; font-size: 12px;">
								<p>© ${new Date().getFullYear()} Shine Limos LLC. All rights reserved.</p>
							</div>
						</div>
					`
				});
			}

			// Send notification email to Admin as well
			const adminEmail = process.env.ADMIN_EMAIL || process.env.EMAIL_USER;
			if (adminEmail) {
				console.log(`[BOOKING] Sending new booking notification email to admin: ${adminEmail}`);
				await sendEmail({
					to: adminEmail,
					subject: `🚨 New Reservation Request Received (#${confirmationCode})`,
					html: `
						<div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: auto; padding: 30px; border: 1px solid #e0e0e0; border-radius: 12px; background-color: #ffffff;">
							<div style="text-align: center; margin-bottom: 20px;">
								<h1 style="color: #000; margin: 0; font-size: 24px; text-transform: uppercase; letter-spacing: 2px;">Shine Limos Admin</h1>
								<div style="height: 2px; width: 50px; background-color: #d4af37; margin: 10px auto;"></div>
							</div>

							<h2 style="color: #d4af37; text-align: center; font-size: 20px;">New Booking Request Received!</h2>
							
							<div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #eee;">
								<h3 style="margin-top: 0; font-size: 16px; color: #333; border-bottom: 1px solid #ddd; padding-bottom: 10px;">Booking Details</h3>
								<p style="margin: 8px 0; font-size: 14px;"><strong>Booking Ref:</strong> #${confirmationCode}</p>
								<p style="margin: 8px 0; font-size: 14px;"><strong>Booker Name:</strong> ${bookerName}</p>
								<p style="margin: 8px 0; font-size: 14px;"><strong>Booker Email:</strong> ${bookerEmail || 'N/A'}</p>
								<p style="margin: 8px 0; font-size: 14px;"><strong>Phone:</strong> ${updated.contact_details?.booker?.primary_phone?.number || 'N/A'}</p>
								<p style="margin: 8px 0; font-size: 14px;"><strong>Vehicle Requested:</strong> ${updated.vehicle_details?.vehicle_name || 'N/A'}</p>
								<p style="margin: 8px 0; font-size: 14px;"><strong>Pickup:</strong> ${updated.trip_details[0]?.pickup_location}</p>
								<p style="margin: 8px 0; font-size: 14px;"><strong>Drop-off:</strong> ${updated.trip_details[0]?.dropoff_location}</p>
								<p style="margin: 8px 0; font-size: 14px;"><strong>Date & Time:</strong> ${moment.utc(updated.trip_details[0]?.date).format("MMM DD, YYYY")} at ${formatTimeWithAmPm(updated.trip_details[0]?.start_time)}</p>
								<p style="margin: 8px 0; font-size: 14px;"><strong>Estimated Price:</strong> $${updated.vehicle_details?.estimated_price || 'N/A'}</p>
							</div>

							<div style="text-align: center; margin-top: 25px;">
								<a href="${process.env.ADMIN_DASHBOARD_URL || 'https://shinelimosllc.com/admin-login'}" style="background-color: #d4af37; color: #ffffff; padding: 12px 25px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">View in Admin Panel</a>
							</div>
						</div>
					`
				});
			}
		} catch (mailErr) {
			console.error("[BOOKING] Error sending initial booking email:", mailErr.message);
		}

		return { success: true, message: "Booking finalized successfully", booking: updated };
	} catch (error) {
		console.log("finalizeBooking error:", error);
		return { success: false, message: error.message || error };
	}
};

exports.createBooking = async (bookingData, options = {}) => {
	try {
		if (Array.isArray(bookingData?.trip_details)) {
			for (const segment of bookingData.trip_details) {
				if (!(options && options.skipLeadTime) && segment.date && (segment.start_time || segment.time) && isWithinLeadTime(segment.date, segment.start_time || segment.time)) { throw new Error(LEAD_TIME_MESSAGE); } const durationHours = parseDurationToHours(segment.duration);
				if (durationHours > 12) {
					return { success: false, message: "Hourly duration cannot exceed 12 hours" };
				}
				const tripType = String(segment.trip_type || "").toLowerCase();
				const isHourly = tripType === "hourly" || tripType === "as-directed" || tripType === "as directed";
				if (isHourly && durationHours > 0 && durationHours < 2) {
					return { success: false, message: "Hourly bookings start at 2 hours" };
				}
			}
		}

		const booking = new Booking(bookingData);
		const saved = await booking.save();
		return { success: true, message: "Booking created successfully", booking: saved };
	} catch (error) {
		console.log("createBooking error:", error);
		return { success: false, message: error.message || error };
	}
};

exports.getAllBookings = async () => {
	try {
		const bookings = await Booking.find({ is_draft: { $ne: true }, $or: [{ "vehicle_details.vehicle_name": { $exists: true, $ne: "" } }, { "contact_details.booker.email": { $exists: true, $ne: "" } }] }).populate("vehicle_details.vehicle_id").populate("driver_details.driver_id");
		return { success: true, bookings };
	} catch (error) {
		console.log("getAllBookings error:", error);
		return { success: false, message: error.message || error };
	}
};

exports.getTodayBookings = async () => {
	try {
		const todayStart = moment().startOf('day').toDate();
		const todayEnd = moment().endOf('day').toDate();
		
		const bookings = await Booking.find({
			created_at: { $gte: todayStart, $lte: todayEnd },
			is_draft: { $ne: true },
			$or: [{ "vehicle_details.vehicle_name": { $exists: true, $ne: "" } }, { "contact_details.booker.email": { $exists: true, $ne: "" } }]
		}).sort({ created_at: -1 });

		return { success: true, bookings };
	} catch (error) {
		console.log("getTodayBookings error:", error);
		return { success: false, message: error.message || error };
	}
};

exports.requestPayment = async (bookingId, options = {}) => {
	try {
		const booking = await Booking.findById(bookingId);
		if (!booking) {
			return { success: false, message: "Booking not found" };
		}

		if (options.instantPay) { const paymentService = require("./payment"); return paymentService.sendStripePaymentLink(bookingId, { instantPay: true }); } booking.payment_status = "requested"; booking.payment_status = "requested";
		await booking.save();

		// Notify admin
		await notifyAdmin(booking, "Payment Request", "Customer requested to make a payment");

		return { success: true, message: "Payment request sent to admin" };
	} catch (error) {
		console.log("requestPayment error:", error);
		return { success: false, message: error.message || error };
	}
};

const BOOKING_STATUSES = ["pending", "confirmed", "dispatched", "completed", "cancelled"];

exports.updateBookingStatus = async (id, status) => {
	try {
		if (!BOOKING_STATUSES.includes(status)) {
			return { success: false, message: `Invalid booking status: ${status}. Expected one of: ${BOOKING_STATUSES.join(", ")}` };
		}
		const updated = await Booking.findByIdAndUpdate(
			id,
			{ booking_status: status, updated_at: Date.now() },
			{ new: true, runValidators: true }
		);
		if (!updated) return { success: false, message: "Booking not found" };
		if (status === "completed") {
			try {
				const { sendReviewEmailOnce } = require("./reviewEmail");
				await sendReviewEmailOnce(updated);
			} catch (error) {
				console.error("updateBookingStatus: review email failed, status update kept:", error.message);
			}
		}
		return { success: true, message: `Booking ${status} successfully`, booking: updated };
	} catch (error) {
		console.log("updateBookingStatus error:", error);
		return { success: false, message: error.message || error };
	}
};

// Admin reschedule: change the date and/or time of the SAME booking.
// A customer asks to move a trip; Amjad accepts; the admin edits the
// date/time here instead of deleting and re-creating the booking.
// Only trip_details[0].date and trip_details[0].start_time change —
// price, vehicle, locations, driver assignment and booking_status are
// untouched. The assigned driver sees the new date/time automatically:
// the driver portal/app read this same record live via toDriverTrip()
// (driverPortal.js), so there is no separate driver-side sync.
// Completed or cancelled bookings cannot be rescheduled.
// Customer email (booker + passenger, deduped, no price) follows the
// Phase 3.1 pattern: a failed send never rolls back the save.
function isValidCalendarDate(value) {
	if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
	const [y, m, d] = value.split("-").map(Number);
	const parsed = new Date(value);
	return (
		!isNaN(parsed.getTime()) &&
		parsed.getUTCFullYear() === y &&
		parsed.getUTCMonth() + 1 === m &&
		parsed.getUTCDate() === d
	);
}

// Accepts the two formats the booking form produces: 24h "14:30" (native
// time input) or 12h "2:30 PM" (TimePicker). Returns the stored 12h
// form ("2:30 PM"), or null when invalid.
function normalizeStartTime(value) {
	if (typeof value !== "string") return null;
	const trimmed = value.trim();
	const match24 = trimmed.match(/^([01]?\d|2[0-3]):([0-5]\d)$/);
	if (match24) return formatTimeWithAmPm(trimmed);
	const match12 = trimmed.match(/^(1[0-2]|0?[1-9]):([0-5]\d)\s*(AM|PM)$/i);
	if (match12) {
		const h = parseInt(match12[1], 10);
		return `${h}:${match12[2]} ${match12[3].toUpperCase()}`;
	}
	return null;
}

async function sendRescheduleEmail(booking, oldDateStr, oldTimeStr, newDateStr, newTimeStr) {
	const booker = (booking.contact_details && booking.contact_details.booker) || {};
	const passenger = (booking.contact_details && booking.contact_details.passenger) || {};
	const recipients = Array.from(new Set([booker.email, passenger.email].filter(Boolean)));
	if (recipients.length === 0) {
		console.error("reschedule: no customer email on file for schedule notification");
		return false;
	}
	const trip = (booking.trip_details && booking.trip_details[0]) || {};
	const code = displayConfirmationCode(booking);
	const html = `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
      <h2 style="color: #111; text-align: center;">Shine Limos — Your Booking Has Been Rescheduled</h2>
      <p>Hi ${[booker.first_name, booker.last_name].filter(Boolean).join(" ") || "there"},</p>
      <p>Your booking has been moved to a new date and time, as requested. No action is needed from you.</p>
      <table style="width: 100%; border-collapse: collapse;">
        <tr><td style="padding: 6px 0; font-weight: bold;">Confirmation:</td><td style="padding: 6px 0;">#${code}</td></tr>
        <tr><td style="padding: 6px 0; font-weight: bold;">Previous date &amp; time:</td><td style="padding: 6px 0;">${oldDateStr} at ${oldTimeStr}</td></tr>
        <tr><td style="padding: 6px 0; font-weight: bold;">New date &amp; time:</td><td style="padding: 6px 0;">${newDateStr} at ${newTimeStr}</td></tr>
        <tr><td style="padding: 6px 0; font-weight: bold;">Vehicle:</td><td style="padding: 6px 0;">${(booking.vehicle_details && booking.vehicle_details.vehicle_name) || ""}</td></tr>
        <tr><td style="padding: 6px 0; font-weight: bold;">Pickup:</td><td style="padding: 6px 0;">${trip.pickup_location || ""}</td></tr>
        <tr><td style="padding: 6px 0; font-weight: bold;">Drop-off:</td><td style="padding: 6px 0;">${trip.dropoff_location || ""}</td></tr>
      </table>
      <p style="text-align: center; margin: 20px 0;"><a href="https://shinelimos.com/my-booking" style="display: inline-block; background-color: #111; color: #ffffff; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: bold;">View your trip</a></p>
      <p>If this new time does not work for you, please reply to this email or call us at (202) 951-7172.</p>
      <p style="font-size: 11px; color: #999; text-align: center;">&copy; ${new Date().getFullYear()} Shine Limos LLC. All rights reserved.</p>
    </div>`;
	let sentAny = false;
	for (const email of recipients) {
		try {
			const result = await sendEmail({ to: email, subject: "Your Shine Limos booking has been rescheduled", html });
			if (result && result.success !== false) sentAny = true;
		} catch (error) {
			console.error("reschedule: customer notification failed:", error.message);
		}
	}
	return sentAny;
}

exports.updateBookingSchedule = async (id, date, startTime) => {
	try {
		if (!isValidCalendarDate(date)) {
			return { success: false, message: "Invalid date. Expected a real date in YYYY-MM-DD format." };
		}
		const normalizedTime = normalizeStartTime(startTime);
		if (!normalizedTime) {
			return { success: false, message: "Invalid start time. Expected HH:MM (24-hour) or h:MM AM/PM." };
		}
		const booking = await Booking.findById(id);
		if (!booking) return { success: false, message: "Booking not found" };
		if (booking.booking_status === "completed" || booking.booking_status === "cancelled") {
			return { success: false, message: `A ${booking.booking_status} booking cannot be rescheduled.` };
		}
		const trip = (booking.trip_details && booking.trip_details[0]) || null;
		if (!trip) return { success: false, message: "Booking has no trip details to reschedule." };
		const oldDateStr = formatTripDateEastern(trip.date);
		const oldTimeStr = formatTimeWithAmPm(trip.start_time);
    const scheduleChanged = !trip.date || trip.date.toISOString().slice(0, 10) !== date || oldTimeStr !== normalizedTime;
		// Store the date exactly as the booking form does: Mongoose casts
		// a YYYY-MM-DD string to a Date at UTC midnight, matching creation.
		trip.date = new Date(date);
		trip.start_time = normalizedTime;
    if (scheduleChanged) {
      // Pickup moved: both driver reminders must be re-evaluated for the new time. An unchanged re-save leaves the flags (and any reminder already sent) untouched.
      booking.driver_reminder_24h_sent_at = null;
      booking.driver_reminder_2h_sent_at = null;
    }
		booking.updated_at = Date.now();
		const updated = await booking.save();
		const newDateStr = formatTripDateEastern(updated.trip_details[0].date);
		const newTimeStr = formatTimeWithAmPm(updated.trip_details[0].start_time);
		let notificationSent = false;
		try {
			notificationSent = await sendRescheduleEmail(updated, oldDateStr, oldTimeStr, newDateStr, newTimeStr);
		} catch (emailError) {
			console.error("reschedule: customer notification failed, schedule update kept:", emailError.message);
		}
		return {
			success: true,
			message: "Booking rescheduled successfully",
			booking: updated,
			notification_sent: notificationSent,
			notification_error: notificationSent ? undefined : "Customer email could not be sent.",
		};
	} catch (error) {
		console.log("updateBookingSchedule error:", error);
		return { success: false, message: error.message || error };
	}
};

// Phase 1: assign (or unassign, with driver_id: null) a driver to a booking.
// Stores the driver's name AND phone as snapshots on the booking so
// history — and the customer-facing driver display — survives a later
// driver rename, phone change or delete.
// Phase 2: assigning also sets driver_status to "assigned" and emails
// the driver their trip details (no price in that email, ever). The
// email is best-effort: if the sender is not configured, assignment
// still succeeds and the result says email_sent: false instead of
// failing the whole assignment.
exports.assignDriverToBooking = async (id, driverId) => {
	try {
		if (!driverId) {
			const updated = await Booking.findByIdAndUpdate(
				id,
				{ driver_details: { driver_id: null, driver_name: "", driver_phone: "" }, driver_status: null, driver_reminder_24h_sent_at: null, driver_reminder_2h_sent_at: null, updated_at: Date.now() },
				{ new: true }
			);
			if (!updated) return { success: false, message: "Booking not found" };
			return { success: true, message: "Driver unassigned successfully", booking: updated };
		}
		const driver = await Driver.findById(driverId);
		if (!driver) return { success: false, message: "Driver not found" };
    const existingBooking = await Booking.findById(id).select("driver_details.driver_id").lean();
    if (!existingBooking) return { success: false, message: "Booking not found" };
    const previousDriverId = existingBooking.driver_details && existingBooking.driver_details.driver_id ? String(existingBooking.driver_details.driver_id) : null;
    // Reassignment clears both driver reminder flags below so the new driver gets their own 24h/2h reminders; re-saving the same driver leaves the flags (and any reminder already sent) untouched.
    const driverChanged = previousDriverId !== String(driver._id);
		const updated = await Booking.findByIdAndUpdate(
			id,
			{ driver_details: { driver_id: driver._id, driver_name: driver.name, driver_phone: driver.phone }, driver_status: "assigned", ...(driverChanged ? { driver_reminder_24h_sent_at: null, driver_reminder_2h_sent_at: null } : {}), updated_at: Date.now() },
			{ new: true }
		);
		if (!updated) return { success: false, message: "Booking not found" };
		let emailResult = { sent: false, reason: "Email not attempted." };
		try {
			const { sendDriverAssignmentEmail } = require("./driverPortal");
			emailResult = await sendDriverAssignmentEmail(updated, driver);
		} catch (emailError) {
			console.error("Driver assignment email error:", emailError);
			emailResult = { sent: false, reason: emailError.message || "Email sender error." };
		}
		return {
			success: true,
			message: `Driver ${driver.name} assigned successfully`,
			booking: updated,
			email_sent: emailResult.sent,
			email_error: emailResult.sent ? undefined : emailResult.reason,
		};
	} catch (error) {
		console.log("assignDriverToBooking error:", error);
		return { success: false, message: error.message || error };
	}
};

// Phase 2 — customer booking lookup. The customer enters their booking
// ID (confirmation number) + the email they booked with; the email must
// match the booker email on the booking, otherwise nothing is returned.
// Returns trip + assigned driver name/phone only — no payment details,
// no price breakdown. This is the customer-facing surface where the
// assigned driver appears after assignment.
exports.getCustomerBooking = async (bookingId, email) => {
	try {
		if (!bookingId || !email) return { success: false, message: "Booking ID and email are required." };
		// Phase 2.1 — accept the short confirmation code customers actually
		// see. The admin UI displays #{bookingId.slice(-8)} (the LAST 8 hex
		// chars of the Mongo ObjectId), and MyBooking's placeholder shows
		// that short code — but findById() throws "Cast to ObjectId failed"
		// for an 8-char string. So: a leading '#' and whitespace are
		// stripped; a full 24-char ObjectId hex keeps the findById path;
		// an 8-char hex suffix is resolved to the booking whose _id string
		// ends with it (aggregation over _id only, never the whole
		// collection into memory). A suffix matching more than one booking
		// is ambiguous and returns "Booking not found" rather than guessing.
		const cleanId = String(bookingId).trim().replace(/^#/, "");
		let booking = null;
		// Phase 3 — the short confirmation code (e.g. "ZE34") is now the
		// number customers see, so it resolves first, case-insensitively.
		// The full-ObjectId and 8-char-suffix paths below stay as fallbacks
		// for older bookings and links.
		if (/^[A-HJ-NP-Z2-9]{4}$/i.test(cleanId)) {
			booking = await Booking.findOne({ confirmation_code: cleanId.toUpperCase() }).exec();
			if (!booking) return { success: false, message: "Booking not found." };
		} else if (/^[0-9a-fA-F]{24}$/.test(cleanId)) {
			booking = await Booking.findById(cleanId).exec();
		} else if (/^[0-9a-fA-F]{8}$/.test(cleanId)) {
			const matches = await Booking.aggregate([
				{ $match: { $expr: { $regexMatch: { input: { $toString: "$_id" }, regex: cleanId + "$", options: "i" } } } },
				{ $project: { _id: 1 } },
				{ $limit: 2 },
			]).exec();
			if (matches && matches.length === 1) {
				booking = await Booking.findById(matches[0]._id).exec();
			} else {
				return { success: false, message: "Booking not found." };
			}
		} else {
			return { success: false, message: "Booking not found." };
		}
		if (!booking) return { success: false, message: "Booking not found." };
		const bookerEmail = booking.contact_details && booking.contact_details.booker && booking.contact_details.booker.email;
		if (!bookerEmail || String(bookerEmail).trim().toLowerCase() !== String(email).trim().toLowerCase()) {
			return { success: false, message: "Booking not found." };
		}
		const trip = (booking.trip_details && booking.trip_details[0]) || {};
		return {
			success: true,
			booking: {
				booking_id: String(booking._id),
				confirmation_code: booking.confirmation_code || null,
				date: trip.date || null,
				start_time: trip.start_time || "",
				pickup_location: trip.pickup_location || "",
				dropoff_location: trip.dropoff_location || "",
				vehicle_name: (booking.vehicle_details && booking.vehicle_details.vehicle_name) || "",
				booking_status: booking.booking_status || "pending",
				driver_status: booking.driver_status || null,
				driver_name: (booking.driver_details && booking.driver_details.driver_name) || "",
				driver_phone: (booking.driver_details && booking.driver_details.driver_phone) || "",
			},
		};
	} catch (error) {
		console.log("getCustomerBooking error:", error);
		// Never leak a CastError / server message to the client: an invalid
		// confirmation number is simply "not found".
		if (error && error.name === "CastError") return { success: false, message: "Booking not found." };
		return { success: false, message: "Booking not found." };
	}
};

exports.deleteBooking = async (id) => {
	try {
		const deleted = await Booking.findByIdAndDelete(id);
		if (!deleted) return { success: false, message: "Booking not found" };

		// Remove any associated notifications for this booking across all admin accounts
		await Admin.updateMany(
			{},
			{ $pull: { notifications: { booking_id: id } } }
		);

		return { success: true, message: "Booking deleted successfully", booking: deleted };
	} catch (error) {
		console.log("deleteBooking error:", error);
		return { success: false, message: error.message || error };
	}
};

exports._traffic = { pickupDepartAtISO, getRouteMapbox };
