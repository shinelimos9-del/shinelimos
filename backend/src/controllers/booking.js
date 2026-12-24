const bookingService = require("../services/booking"); const jwt = require("jsonwebtoken"); const isAdminRequest = (req) => { try { const auth = req.headers && req.headers.authorization; if (!auth || !auth.startsWith("Bearer ") || !process.env.SECRET_KEY) return false; jwt.verify(auth.slice(7), process.env.SECRET_KEY); return true; } catch { return false; } };

exports.create_newBooking = async (req, res) => {
	try {
		const payload = req.body;

		// 1. Step 1: Only trip_details are provided
		if (payload.trip_details && !payload.vehicle_details && !payload.contact_details) {
			const result = await bookingService.initiateBooking(payload.trip_details, {
				code: payload.loyalty_code,
				email: payload.email, }, { skipLeadTime: isAdminRequest(req), customerId: (await customerRoutes.currentCustomer(req).catch(()=>null))?._id });
			
			if (!result.success) return res.status(400).json(result);
			return res.status(201).json(result);
		}

		// 2. Step 2: Finalize booking with booking_id, vehicle_details, and contact_details
		if (payload.booking_id && payload.vehicle_details && payload.contact_details) {
			const result = await bookingService.finalizeBooking(
				payload.booking_id, 
				payload.vehicle_details, 
				payload.contact_details,
				payload.special_requests,
				payload.loyalty_code
			);
			if (!result.success) return res.status(400).json(result);
			return res.status(200).json(result);
		}

		// 3. Fallback: Full booking in one go
		if (!payload.trip_details || !payload.vehicle_details || !payload.contact_details) {
			return res.status(400).json({ 
				success: false, 
				message: "Missing required sections for full booking: trip_details, vehicle_details, or contact_details" 
			});
		}

		const result = await bookingService.createBooking(payload, { skipLeadTime: isAdminRequest(req) });
		if (!result.success) return res.status(400).json(result);
		return res.status(201).json(result);
	} catch (error) {
		console.log("create_newBooking controller error:", error);
		return res.status(500).json({ success: false, message: "Internal server error" });
	}
};

exports.get_quote = async (req, res) => {
	try {
		const tripDetails = req.body ? req.body.trip_details : undefined;
		if (!tripDetails) return res.status(400).json({ success: false, message: "trip_details are required" });

		// Quote-only: same trip processing + pricing as a booking, but
		// no Booking row is created and no email is sent. Public by
		// design — the homepage quick quote needs prices before any
		// contact details exist. An optional loyalty_code + email are
		// accepted: the code only discounts when the email has a prior
		// completed booking; anything else quotes at full price.
		const result = await bookingService.getQuote(tripDetails, {
			code: req.body ? req.body.loyalty_code : undefined,
			email: req.body ? req.body.email : undefined, }, { skipLeadTime: isAdminRequest(req) });
		
		if (!result.success) return res.status(400).json(result);
		return res.status(200).json(result);
	} catch (error) {
		console.log("get_quote controller error:", error);
		return res.status(500).json({ success: false, message: "Internal server error" });
	}
};

exports.request_payment = async (req, res) => {
	try {
		const { booking_id } = req.body;
		if (!booking_id) return res.status(400).json({ success: false, message: "booking_id is required" });
		
		const result = await bookingService.requestPayment(booking_id, { instantPay: !!(req.body && req.body.instant_pay), returnTo: req.body && req.body.return_to });
		if (!result.success) return res.status(400).json(result);
		return res.status(200).json(result);
	} catch (error) {
		console.log("request_payment controller error:", error);
		return res.status(500).json({ success: false, message: "Internal server error" });
	}
};

exports.get_allBookings = async (req, res) => {
	try {
		const result = await bookingService.getAllBookings();
		return res.status(200).json(result);
	} catch (error) {
		console.log("get_allBookings controller error:", error);
		return res.status(500).json({ success: false, message: "Internal server error" });
	}
};

exports.get_todayBookings = async (req, res) => {
	try {
		const result = await bookingService.getTodayBookings();
		return res.status(200).json(result);
	} catch (error) {
		console.log("get_todayBookings controller error:", error);
		return res.status(500).json({ success: false, message: "Internal server error" });
	}
};

exports.update_bookingStatus = async (req, res) => {
	try {
		const { id } = req.params;
		const { status } = req.body;
		if (!status) return res.status(400).json({ success: false, message: "Status is required" });
		
		const result = await bookingService.updateBookingStatus(id, status);
		if (!result.success) return res.status(400).json(result);
		return res.status(200).json(result);
	} catch (error) {
		console.log("update_bookingStatus controller error:", error);
		return res.status(500).json({ success: false, message: "Internal server error" });
	}
};

exports.update_bookingSchedule = async (req, res) => {
	try {
		const { id } = req.params;
		const { date, start_time } = req.body || {};
		if (!date || !start_time) return res.status(400).json({ success: false, message: "Date and start time are required" });

		const result = await bookingService.updateBookingSchedule(id, date, start_time);
		if (!result.success) return res.status(400).json(result);
		return res.status(200).json(result);
	} catch (error) {
		console.log("update_bookingSchedule controller error:", error);
		return res.status(500).json({ success: false, message: "Internal server error" });
	}
};

exports.assign_driver = async (req, res) => {
	try {
		const { id } = req.params;
		if (!id) return res.status(400).json({ success: false, message: "Booking ID is required" });
		// driver_id may be null/empty to unassign.
		const result = await bookingService.assignDriverToBooking(id, req.body ? req.body.driver_id : null);
		if (!result.success) return res.status(400).json(result);
		return res.status(200).json(result);
	} catch (error) {
		console.log("assign_driver controller error:", error);
		return res.status(500).json({ success: false, message: "Internal server error" });
	}
};

exports.get_customer_booking = async (req, res) => {
	try {
		const result = await bookingService.getCustomerBooking(req.params.id, req.query ? req.query.email : undefined);
		if (!result.success) return res.status(404).json(result);
		return res.status(200).json(result);
	} catch (error) {
		console.log("get_customer_booking controller error:", error);
		return res.status(500).json({ success: false, message: "Internal server error" });
	}
};

exports.delete_booking = async (req, res) => {
	try {
		const { id } = req.params;
		if (!id) return res.status(400).json({ success: false, message: "Booking ID is required" });

		const result = await bookingService.deleteBooking(id);
		if (!result.success) return res.status(404).json(result);
		return res.status(200).json(result);
	} catch (error) {
		console.log("delete_booking controller error:", error);
		return res.status(500).json({ success: false, message: "Internal server error" });
	}
};
const customerRoutes = require("../routes/customer"); 
