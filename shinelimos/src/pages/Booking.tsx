import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { PageHero, GoldButton, GoldDivider } from "../components/ui";
import FareBreakdown from "../components/FareBreakdown";
import SectionBackground from "../components/SectionBackground";
import TimePicker, { formatTimeWithAmPm } from "../components/TimePicker";
import { initiateBooking, finalizeBooking, requestPayment, getQuote } from "../utils/api";
import AddressSearch from "../components/AddressSearch"; import { LEAD_TIME_MESSAGE, getDefaultPickup, isWithinLeadTime, todayInNewYork } from "../utils/leadTime";

const BG = "/images/pexels-photo-8605325.webp";
import { CheckCircle, ArrowRight, ArrowLeft, MapPin, Calendar, Users, Car, User, Mail, Phone, Clock, Trash2, Plus, Briefcase, Download, Plane, Globe, X, CreditCard, Loader2 } from "lucide-react";
import SEO from "../components/SEO";
import { COMPANY } from "../data"; import { displayVehicleImage, displayVehicleDescription, displayVehicleName, vehicleExamples } from "../utils/vehicleDisplay";

const STEPS = ["Trip Itinerary", "Vehicle Selection", "Contact Info", "Summary"];


interface LocationDetails {
  flat_no: string;
  area: string;
  landmark: string;
  postal_code: string;
  city: string;
  state: string;
  lat?: number;
  lng?: number;
}

interface FlightInfo {
  international: boolean;
  domestic: boolean;
  departure: boolean;
  arrival: boolean;
  airline_flight_no: string;
  meet_and_greet?: boolean;
}

interface StopLocation {
  id: number;
  address: string;
  details: LocationDetails;
}

interface Segment {
  id: number;
  date: string;
  time: string;
  duration: string;
  pickup: string;
  pickup_details: LocationDetails;
  stops?: StopLocation[];
  dropoff: string;
  dropoff_details: LocationDetails;
  comments: string;
  total_passengers: string;
  total_luggage: string;
  flight_info?: FlightInfo;
}

interface Vehicle {
  _id: string;
  vehicle_name: string; vehicle_class_name?: string; description?: string; discription?: string; images?: string[];
  image: string;
  passenger_capacity: number;
  luggage_capacity: number;
  estimated_price: string;
  price_breakdown?: any;
}

interface BookingData {
  type: string;
  pax: number;
  bags: number;
  bagSize: string;
  occasion: string;
  segments: Segment[];
  vehicle_id: string;
  vehicle_details: any;
  firstName: string;
  lastName: string;
  company: string;
  email: string;
  primaryPhone: string;
  primaryPhoneType: string;
  secondaryPhone: string;
  secondaryPhoneType: string;
  isPassenger: boolean;
  passengerFirstName: string;
  passengerLastName: string;
  passengerEmail: string;
  passengerPhone: string;
  passengerPrimaryPhoneType: string;
  passengerSecondaryPhone: string;
  passengerSecondaryPhoneType: string;
  notes: string;
  marketingConsent: boolean;
}

export default function Booking() {
  const [params] = useSearchParams();
  const [step, setStep] = useState(0);
  // The booking jumps straight to Contact Info when the customer
  // arrived from the homepage quick quote (?vehicle=<id>) with a
  // vehicle preselected — the trip summary now follows the form
  // as the final step.
  // Guards the quote-arrival auto-advance below so it runs exactly once.
  const autoAdvanceTried = useRef(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(params.get("payment") === "cancelled" ? "Payment was cancelled - your booking is not confirmed and you have not been charged. Please complete your booking again or call (202) 951-7172." : null);
  const [loading, setLoading] = useState(false);
  const [bookingId, setBookingId] = useState<string | null>(null);
  // The booking record finalizeBooking returns — the confirmation
  // screen shows its price.
  const [finalizedBooking, setFinalizedBooking] = useState<any>(null);
  const [availableVehicles, setAvailableVehicles] = useState<Vehicle[]>([]);
  const [activeFlightSegmentId, setActiveFlightSegmentId] = useState<number | null>(null);
  const [paymentRequested, setPaymentRequested] = useState(false);
  const [requestingPayment, setRequestingPayment] = useState(false);
  // Step 1 indicative fare (item 22): the cheapest vehicle from a
  // quote-only request (POST /bookings/quote — creates no Booking
  // row, sends no email), shown on Step 1 once the trip is complete
  // enough to price. Cleared whenever the trip changes.
  const [step1Quote, setStep1Quote] = useState<{ fromPrice: string; vehicleName: string; vehicleCount: number } | null>(null);
  const [step1QuoteLoading, setStep1QuoteLoading] = useState(false);
  // Trip key of the last Step 1 quote, so the same trip is never
  // quoted twice; and whether any step-0 quote has already run this
  // session (item 25 — see next()).
  const step1QuoteKey = useRef("");
  const hasQuotedOnce = useRef(false);

  // `loading` drives the Continue/Confirm button feedback (item 20):
  // while a quote or confirmation is in flight the buttons show a
  // spinner and are disabled, so a tap always gets instant feedback.

  const defaultPickup = getDefaultPickup(); const initialData: BookingData = {
    type: (params.get("type") || "one-way") as string,
    pax: Number(params.get("pax")) || 2,
    bags: 0,
    bagSize: "",
    occasion: "",
    segments: [
      {
        id: 1,
        date: params.get("date") || defaultPickup.date,
        time: params.get("time") || defaultPickup.time,
        duration: (() => { const d = params.get("duration"); if (!d) return params.get("type") === "hourly" ? "2 hours" : ""; return /hour/.test(d) ? d : d + (d === "1" ? " hour" : " hours"); })(),
        pickup: params.get("pickup") || "",
        pickup_details: { 
          flat_no: "", 
          area: "", 
          landmark: "", 
          postal_code: params.get("pickup_zip") || "", 
          city: params.get("pickup_city") || "",
          state: params.get("pickup_state") || "",
          lat: Number(params.get("pickup_lat")) || undefined,
          lng: Number(params.get("pickup_lng")) || undefined
        },
        dropoff: params.get("dropoff") || "",
        dropoff_details: { 
          flat_no: "", 
          area: "", 
          landmark: "", 
          postal_code: params.get("dropoff_zip") || "", 
          city: params.get("dropoff_city") || "",
          state: params.get("dropoff_state") || "",
          lat: Number(params.get("dropoff_lat")) || undefined,
          lng: Number(params.get("dropoff_lng")) || undefined
        },
        comments: "",
        total_passengers: String(Number(params.get("pax")) || 2),
        total_luggage: "0",
        flight_info: { international: false, domestic: false, departure: false, arrival: Boolean(params.get("flight")), airline_flight_no: (params.get("flight") || "").toUpperCase(), meet_and_greet: false }
      }
    ],
    vehicle_id: params.get("vehicle") || "",
    vehicle_details: null,
    firstName: "",
    lastName: "",
    company: "",
    email: "",
    primaryPhone: "",
    primaryPhoneType: "Cellular",
    secondaryPhone: "",
    secondaryPhoneType: "Home",
    isPassenger: true,
    passengerFirstName: "",
    passengerLastName: "",
    passengerEmail: "",
    passengerPhone: "",
    passengerPrimaryPhoneType: "Cellular",
    passengerSecondaryPhone: "",
    passengerSecondaryPhoneType: "Home",
    notes: "",
    marketingConsent: false,
  };

  const [data, setData] = useState<BookingData>(initialData);

  useEffect(() => {
    document.title = "Book Your Chauffeur | ShineLimos LLC";
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step, done]);

  const selectedVehicle: Vehicle | null = data.vehicle_details ?? availableVehicles.find((v) => v._id === data.vehicle_id) ?? null;
  // `update` accepts a plain value or an updater function. Segment
  // edits (round 2) use the updater form so an address lookup that
  // resolves after a later edit can never clobber it with stale
  // segments — each edit maps over the latest state.
  const update = (k: keyof BookingData, v: any) => {
    setError(null);
    setData((prev) => ({ ...prev, [k]: typeof v === "function" ? v((prev as any)[k]) : v } as BookingData));
  };

  // Picking a vehicle just selects it — hourly duration is already
  // pre-selected at 2 hours and applies to every vehicle.
  const selectVehicle = (vehicle: Vehicle) => {
    setError(null);
    setData((prev) => ({ ...prev, vehicle_id: vehicle._id, vehicle_details: vehicle } as BookingData));
  };
  
  // The trip shape the backend prices (POST /bookings and POST
  // /bookings/quote share it, so quote prices always match booking
  // prices). Used by step 0 Continue (initiateBooking) and by the
  // Step 1 indicative fare (getQuote, item 22).
  const buildTripDetails = () => {
    return data.segments.map((s: Segment, legIndex: number) => ({
      trip_type: data.type === "hourly" ? "Hourly" : data.type === "round-trip" && data.segments.length < 2 ? "Round Trip" : "One Way",
 leg: data.type === "round-trip" ? (legIndex === 0 ? "outbound" : "return") : undefined,
      occasion: data.occasion || "Business",
      total_passengers: s.total_passengers || String(data.pax),
      total_luggage: s.total_luggage || String(data.bags),
      date: s.date,
      start_time: s.time,
      duration: s.duration,
      pickup_location: s.pickup,
      pickup_details: s.pickup_details,
      stops: (s.stops || []).filter(st => st.address.trim() !== "").map(st => ({
        location: st.address,
        details: st.details
      })),
      dropoff_location: s.dropoff,
      dropoff_details: s.dropoff_details,
      comment: s.comments || "",
      flight_details: s.flight_info || { international: false, domestic: false, departure: false, arrival: false, airline_flight_no: "", meet_and_greet: false },
    }));
  };

  const next = async () => {
    if (step === 0) {
      if (!data.type) {
        setError("Please select a Trip Type.");
        return;
      }
      const isHourly = data.type === "hourly";
 if (data.type === "round-trip" && data.segments.length < 2) { setError("Please add the return trip details."); return; }
 if (data.type === "round-trip" && new Date(data.segments[1].date + "T" + data.segments[1].time) <= new Date(data.segments[0].date + "T" + data.segments[0].time)) { setError("Return date and time must be after the outbound trip."); return; }
      for (let i = 0; i < data.segments.length; i++) {
        const seg = data.segments[i];
        if (!seg.date || !seg.time || !seg.pickup || (!isHourly && !seg.dropoff)) {
          setError(`Please fill in Date, Start Time, Pick-up${isHourly ? "" : ", and Drop-off"} for Segment ${i + 1}.`);
          return;
        }
        if (isWithinLeadTime(seg.date, seg.time)) {
          setError(LEAD_TIME_MESSAGE);
          return;
        }
      }

      setError(null);
      setLoading(true);
      // Minimum visible feedback (item 20, round 2): the Continue
      // button must show its spinner long enough to be seen — a fast
      // quote used to resolve before the loading state ever painted.
      const loadingSince = Date.now();
      try {
        const tripDetails = buildTripDetails();

        const result = await initiateBooking(tripDetails);
        if (!result.success) {
          setError(result.message || "Unable to fetch vehicles.");
          return;
        }

        setBookingId(result.booking_id);
        setAvailableVehicles(result.available_vehicles || []);
        // Keep a vehicle preselected from the URL (?vehicle=<id>, set
        // by the homepage quick quote's "Book this car") when it is
        // one of the priced vehicles — exactly as if the customer had
        // clicked its card. A FLEET slug from the old booking widget
        // never matches an _id, so the normal flow is unaffected.
        // When a quoted vehicle preselects, jump straight to Contact
        // Info (step 2) — trip and vehicle are already chosen, like
        // Blacklane/Bookinglane — instead of re-confirming them.
        const preselected = (result.available_vehicles || []).find(
          (v: any) => v._id === data.vehicle_id
        );
        setData((current) => ({
          ...current,
          vehicle_id: preselected ? preselected._id : "",
          vehicle_details: preselected || null,
        }));
        // Auto-jump straight to Contact Info only on the FIRST quote
        // of the session (the homepage quick-quote arrival, where the
        // vehicle was preselected from the URL). On any later re-quote
        // the visitor has edited the trip after a vehicle was priced,
        // so always land on Vehicle Selection with the new totals
        // (item 25) instead of jumping past it.
        if (preselected && !hasQuotedOnce.current) {
          setStep(2);
        } else {
          setStep((s: number) => Math.min(STEPS.length - 1, s + 1));
        }
        hasQuotedOnce.current = true;
      } catch (err: any) {
        setError(err?.response?.data?.message || err?.message || "Could not connect to the booking service.");
      } finally {
        const elapsed = Date.now() - loadingSince;
        if (elapsed < 600) await new Promise((r) => setTimeout(r, 600 - elapsed));
        setLoading(false);
      }
      return;
    }

    if (step === 1) {
      if (!data.vehicle_id) {
        setError("Please select a vehicle to continue.");
        return;
      }
    }

    // Contact Info is mandatory: do not advance to the Summary
    // until the booker's name, email and primary phone are filled
    // (and, when booking for someone else, the passenger's name
    // and phone too). Same check as Confirm (submit) below.
    if (step === 2) {
      const contactError = validateContact();
      if (contactError) {
        setError(contactError);
        return;
      }
    }

    setError(null);
    setStep((s: number) => Math.min(STEPS.length - 1, s + 1));
  };

  // Quote arrivals: if the URL carries a chosen vehicle and a complete
  // trip, run step 0 once on mount so the customer lands straight on
  // Contact Info (Blacklane/Bookinglane-style) instead of the prefilled
  // trip form. On any failure the form stays put with the error.
  useEffect(() => {
    if (autoAdvanceTried.current) return;
    const seg = data.segments[0];
    const isHourlyArrival = (params.get("type") || "") === "hourly";
    if (!params.get("vehicle") || !seg?.pickup || (!isHourlyArrival && !seg?.dropoff) || !seg?.date || !seg?.time) return;
    autoAdvanceTried.current = true;
    void next();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Step 1 indicative fare (item 22): once the first segment is
  // complete enough to price (pickup + drop-off picked from the
  // list, date, time), fetch a quote-only price and show the
  // cheapest vehicle as "from $X". Debounced so typing never fires
  // a request per keystroke; quote-only creates no Booking row and
  // sends no email. Requiring a selected address (lat/lng present)
  // means a half-typed address can never show a wrong price.
  useEffect(() => {
    if (step !== 0) {
      setStep1QuoteLoading(false);
      return;
    }
    // Quote arrivals (?vehicle=) price through initiateBooking in
    // the auto-advance above — never double-quote them here.
    if (params.get("vehicle")) return;
    const seg = data.segments[0];
    const isHourly = data.type === "hourly";
    const ready =
      data.type &&
      seg?.date &&
      seg?.time &&
      seg?.pickup &&
      seg.pickup_details?.lat != null &&
      (isHourly || (seg?.dropoff && seg.dropoff_details?.lat != null)) &&
      seg.date >= todayInNewYork() && !isWithinLeadTime(seg.date, seg.time);
    if (!ready) {
      step1QuoteKey.current = "";
      setStep1Quote(null);
      setStep1QuoteLoading(false);
      return;
    }
    // Price-relevant fields only (occasion affects airport pricing,
    // stops and luggage affect the total).
    const key = JSON.stringify([
      data.type,
      data.occasion,
      seg.date,
      seg.time,
      seg.duration,
      seg.pickup,
      seg.dropoff,
      seg.total_passengers,
      seg.total_luggage,
      seg.pickup_details?.lat,
      seg.pickup_details?.lng,
      seg.dropoff_details?.lat,
      seg.dropoff_details?.lng,
      (seg.stops || []).map((st: StopLocation) => st.address),
    ]);
    if (key === step1QuoteKey.current) return;
    // Show the "Calculating your fare…" box at once (round 2): the
    // 700ms debounce + API round-trip used to leave Step 1 with no
    // price and no loading state at all.
    setStep1QuoteLoading(true);
    const t = setTimeout(async () => {
      try {
        const result = await getQuote(buildTripDetails());
        if (!result.success || !result.available_vehicles?.length) {
          console.warn("Step 1 indicative quote returned no vehicles:", result?.message);
          setStep1Quote(null);
          return;
        }
        const cheapest = result.available_vehicles.reduce((a: any, b: any) =>
          Number(a.estimated_price) <= Number(b.estimated_price) ? a : b
        );
        step1QuoteKey.current = key;
        setStep1Quote({
          fromPrice: Number(cheapest.estimated_price).toFixed(2),
          vehicleName: cheapest.vehicle_name,
          vehicleCount: result.available_vehicles.length,
        });
      } catch (err) {
        // Log instead of swallowing (round 2): a failed Step 1 quote
        // used to leave no price and no trace of why.
        console.warn("Step 1 indicative quote failed:", err);
        setStep1Quote(null);
      } finally {
        setStep1QuoteLoading(false);
      }
    }, 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, data.type, data.segments]);
  
  const prev = () => {
    setError(null);
    setStep((s: number) => Math.max(0, s - 1));
  };

  const isValidPhone = (phone: string) => {
    const digits = phone.replace(/\D/g, "");
    return digits.length === 10;
  };

  // Contact Info is mandatory (booker + passenger when booking for
  // someone else). Returns the message to show, or null when the
  // contact details are complete. Used by both Continue (step 2)
  // and Confirm (submit) so the two can never drift apart.
  // Required: first name, a valid email, a valid 10-digit US
  // primary phone. Last name stays optional (no * in the form) and
  // so does the secondary phone; when one is entered it must be a
  // valid 10-digit number.
  const validateContact = (): string | null => {
    if (!data.firstName?.trim() || !data.email?.trim() || !data.primaryPhone?.trim()) {
      return "Please enter your name, email, and primary phone number.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
      return "Please enter a valid email address.";
    }
    if (!isValidPhone(data.primaryPhone)) {
      return "Please enter a valid 10-digit US primary phone number.";
    }
    if (data.secondaryPhone && !isValidPhone(data.secondaryPhone)) {
      return "Please enter a valid 10-digit US secondary phone number.";
    }
    if (!data.isPassenger) {
      if (!data.passengerFirstName?.trim() || !data.passengerPhone?.trim()) {
        return "Please enter the passenger's first name and phone number.";
      }
      if (!isValidPhone(data.passengerPhone)) {
        return "Please enter a valid 10-digit US passenger phone number.";
      }
      if (data.passengerSecondaryPhone && !isValidPhone(data.passengerSecondaryPhone)) {
        return "Please enter a valid 10-digit US passenger secondary phone number.";
      }
    }
    return null;
  };

  const submit = async () => {
    if (!bookingId) {
      setError("Unable to confirm booking. Please restart the booking flow.");
      return;
    }
    const contactError = validateContact();
    if (contactError) {
      setError(contactError);
      return;
    }

    if (!data.vehicle_details) {
      setError("Please select a vehicle before confirming.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const contact_details = {
        booker: {
          first_name: data.firstName,
          last_name: data.lastName,
          company: data.company,
          email: data.email,
          primary_phone: {
            number: data.primaryPhone,
            type: data.primaryPhoneType,
          },
          secondary_phone: {
            number: data.secondaryPhone,
            type: data.secondaryPhoneType,
          },
          is_passenger: data.isPassenger,
        },
        passenger: data.isPassenger
          ? {
              first_name: data.firstName,
              last_name: data.lastName,
              email: data.email,
              primary_phone: {
                number: data.primaryPhone,
                type: data.primaryPhoneType,
              },
              secondary_phone: {
                number: data.secondaryPhone,
                type: data.secondaryPhoneType,
              },
            }
          : {
              first_name: data.passengerFirstName,
              last_name: data.passengerLastName,
              email: data.passengerEmail,
              primary_phone: {
                number: data.passengerPhone,
                type: data.passengerPrimaryPhoneType,
              },
              secondary_phone: {
                number: data.passengerSecondaryPhone,
                type: data.passengerSecondaryPhoneType,
              },
            },
        marketing_consent: data.marketingConsent,
      };

      const result = await finalizeBooking({
        booking_id: bookingId,
        vehicle_details: data.vehicle_details,
        contact_details,
        special_requests: data.notes,
      });

      if (!result.success) {
        setError(result.message || "Booking confirmation failed.");
        return;
      }

      setFinalizedBooking(result.booking || null); try { const payment = await requestPayment(bookingId, true); if (payment && payment.checkout_url) { window.location.href = payment.checkout_url; return; } if (payment && payment.already_paid) { setDone(true); return; } setError((payment && payment.message) || "Payment could not be started. Your booking is saved but not confirmed - please try paying again or call (202) 951-7172."); } catch (paymentErr: any) { setError(paymentErr?.response?.data?.message || "Payment could not be started. Your booking is saved but not confirmed - please try paying again or call (202) 951-7172."); }
      setDone(true);

      // Google Ads "Booking Request" conversion: fires once when the booking
      // request is finalized (confirmation screen). Draft creation at step 1
      // must never count: abandoned sessions are not leads.
      //
      // send_to MUST match the label Google Ads shows for the "Booking
      // Request" action (ID 7907320982): Ads > Goals > Conversions >
      // Booking Request > Tag setup. A wrong label is the #1 reason an
      // event that fires in the browser never appears in Ads. The label
      // below was recorded from that screen when the action was created
      // Nov 17, 2026 (see google-ads-leads-campaign/build-spec.md).
      // transaction_id dedupes: one booking can only ever count once
      // (the action is Count One), even if the event is sent twice.
      if (typeof window !== "undefined" && typeof window.gtag === "function") {
        window.gtag("event", "conversion", {
          send_to: "AW-17781178463/zyehCJbJwLodEN-A3Z5C",
          transaction_id: bookingId,
        });
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Booking confirmation failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleRequestPayment = async () => {
    if (!bookingId) return;
    
    setRequestingPayment(true);
    setError(null);
    try {
      const result = await requestPayment(bookingId, true); if (result.checkout_url) { window.location.href = result.checkout_url; return; }
      if (result.success) {
        setPaymentRequested(true);
      } else {
        setError(result.message || "Failed to send payment request.");
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Could not connect to the payment service.");
    } finally {
      setRequestingPayment(false);
    }
  };

  const handleDownloadInvoice = () => {
    const invBreakdown = finalizedBooking?.vehicle_details?.price_breakdown ?? selectedVehicle?.price_breakdown;
    const invMoney = (n: any) => `$${Number(n || 0).toFixed(2)}`;
    const invFareRows = invBreakdown?.grandTotal != null ? `
            <div class="row"><div class="label">Base fare:</div><div class="val">${invMoney(invBreakdown.subtotal ?? invBreakdown.grandTotal)}</div></div>
            
            
            ${Number(invBreakdown.lateNightSurcharge) > 0 ? `<div class="row"><div class="label">Late-night surcharge:</div><div class="val">${invMoney(invBreakdown.lateNightSurcharge)}</div></div>` : ''}
            ${Number(invBreakdown.holidaySurcharge) > 0 ? `<div class="row"><div class="label">Holiday surcharge:</div><div class="val">${invMoney(invBreakdown.holidaySurcharge)}</div></div>` : ''}
            ${Number(invBreakdown.discount) > 0 ? `<div class="row"><div class="label">Discount:</div><div class="val">-${invMoney(invBreakdown.discount)}</div></div>` : ''}
            <div class="row"><div class="label">Total:</div><div class="val" style="font-weight:bold; color:#d4af37; font-size:18px;">${invMoney(invBreakdown.grandTotal)}</div></div>` : `<div class="row"><div class="label">Vehicle Estimate:</div><div class="val" style="font-weight:bold; color:#d4af37; font-size:18px;">$${(finalizedBooking?.vehicle_details?.estimated_price ?? selectedVehicle?.estimated_price) || "0.00"}</div></div>`;
    const html = `
      <html>
        <head>
          <title>Invoice - #${bookingId || 'PENDING'}</title>
          <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 40px; color: #333; line-height: 1.6; max-width: 800px; margin: auto; }
            h1 { color: #d4af37; margin-bottom: 5px; }
            .header { border-bottom: 2px solid #d4af37; padding-bottom: 20px; margin-bottom: 20px; text-align: center; }
            .section { margin-bottom: 30px; }
            .section h2 { font-size: 18px; border-bottom: 1px solid #eee; padding-bottom: 10px; color: #555; text-transform: uppercase; letter-spacing: 1px; }
            .row { display: flex; justify-content: space-between; margin-bottom: 8px; }
            .label { font-weight: bold; width: 35%; color: #666; }
            .val { width: 65%; font-weight: 500; }
            .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; text-align: center; font-size: 12px; color: #888; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>ShineLimos LLC</h1>
            <p style="margin:0; color:#666;">Premium Chauffeur Service</p>
            <h3 style="margin-top:20px;">Booking Invoice</h3>
            <p><strong>Confirmation Number:</strong> #${bookingId || 'PENDING'}</p>
            <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
          </div>
          
          <div class="section">
            <h2>Contact Information</h2>
            <div class="row"><div class="label">Booker Name:</div><div class="val">${data.firstName} ${data.lastName}</div></div>
            <div class="row"><div class="label">Email:</div><div class="val">${data.email}</div></div>
            <div class="row"><div class="label">Primary Phone:</div><div class="val">+1 ${data.primaryPhone} (${data.primaryPhoneType})</div></div>
            ${data.secondaryPhone ? `<div class="row"><div class="label">Secondary Phone:</div><div class="val">+1 ${data.secondaryPhone} (${data.secondaryPhoneType})</div></div>` : ''}
          </div>

          <div class="section">
            <h2>Passenger Information</h2>
            <div class="row"><div class="label">Passenger Name:</div><div class="val">${data.isPassenger ? `${data.firstName} ${data.lastName}` : `${data.passengerFirstName} ${data.passengerLastName}`}</div></div>
            ${!data.isPassenger && data.passengerEmail ? `<div class="row"><div class="label">Passenger Email:</div><div class="val">${data.passengerEmail}</div></div>` : ''}
            <div class="row"><div class="label">Passenger Phone:</div><div class="val">+1 ${data.isPassenger ? data.primaryPhone : data.passengerPhone}</div></div>
          </div>

          <div class="section">
            <h2>Trip Details</h2>
            <div class="row"><div class="label">Service Type:</div><div class="val">${data.type === "one-way" ? "Point-to-Point" : data.type === "hourly" ? "By the Hour" : "Round Trip"}</div></div>
            <div class="row"><div class="label">Vehicle:</div><div class="val">${selectedVehicle ? displayVehicleName(selectedVehicle.vehicle_name) : "Not selected"}</div></div>
            <div class="row"><div class="label">Total Passengers:</div><div class="val">${data.pax}</div></div>
            <div class="row"><div class="label">Total Luggage:</div><div class="val">${data.bags > 0 ? `${data.bags} ${data.bagSize ? `(${data.bagSize})` : ""}` : "None"}</div></div>
            <div class="row"><div class="label">Occasion:</div><div class="val">${data.occasion || "Not specified"}</div></div>
          </div>

          <div class="section">
            <h2>Itinerary</h2>
            ${data.segments.map((seg, idx) => {
              const formatAddr = (loc: string, details: LocationDetails) => {
                const parts = [
                  details.flat_no ? `Unit/Apt ${details.flat_no}` : '',
                  details.area,
                  details.landmark ? `(Near ${details.landmark})` : '',
                ].filter(Boolean).filter(part => !loc.toLowerCase().includes(part.toLowerCase()));
                return parts.length > 0 ? `${parts.join(", ")}, ${loc}` : loc;
              };
              return `
              <div style="margin-bottom: 15px; padding: 15px; background: #f9f9f9; border-radius: 8px;">
                <h4 style="margin-top:0; color:#d4af37;">Segment ${idx + 1}</h4>
                <div class="row"><div class="label">Date:</div><div class="val">${seg.date}</div></div>
                <div class="row"><div class="label">Time:</div><div class="val">${formatTimeWithAmPm(seg.time)}</div></div>
                <div class="row"><div class="label">Pickup Location:</div><div class="val">${formatAddr(seg.pickup, seg.pickup_details)}</div></div>
                ${seg.dropoff ? `<div class="row"><div class="label">Drop-off Location:</div><div class="val">${formatAddr(seg.dropoff, seg.dropoff_details)}</div></div>` : ''}
                ${seg.duration ? `<div class="row"><div class="label">Duration:</div><div class="val">${seg.duration}</div></div>` : ''}
                ${seg.comments ? `<div class="row"><div class="label">Comments:</div><div class="val">${seg.comments}</div></div>` : ''}
              </div>
            `}).join('')}
          </div>

          <div class="section">
            <h2>Estimated Price</h2>
            ${invFareRows}
            <p style="font-size:12px; color:#888; margin-top:10px;">Your fixed fare is quoted before you book and includes gratuity. Airport pickups include 60 minutes of complimentary wait time; all other pickups include 15 minutes. No charge will be made until 24 hours before pickup.</p>
          </div>

          <div class="footer">
            <p>Thank you for choosing ShineLimos LLC. We look forward to serving you.</p>
            <p>For support, contact us at booking@shinelimos.com</p>
          </div>
        </body>
      </html>
    `;

    const printWindow = window.open('', '', 'height=800,width=800');
    if (printWindow) {
      printWindow.document.write(html);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
      }, 500);
    }
  };

  if (done) {
    return (
      <div className="route-fade">
        <PageHero image="/images/pexels-photo-8425047.webp" eyebrow="Confirmed" title={<>Your reservation is <em className="text-white not-italic">confirmed</em></>} />
        <section className="py-20 px-6">
          <div className="mx-auto max-w-2xl glass-dark rounded-3xl p-10 text-center">
            <div className="w-20 h-20 rounded-full glass-gold flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="h-10 w-10 text-gold" />
            </div>
            <h2 className="font-serif-lux text-2xl sm:text-3xl gradient-gold-text">Thank you for your reservation request!</h2>
            <p className="text-white/70 mt-3 font-mono text-sm">Confirmation #{bookingId || 'PENDING'}</p>
            <p className="text-sm text-white/70 mt-4 leading-relaxed font-light">
              Your reservation request has been received. Our dispatch team will review your trip details and send you a payment link shortly. Your card will not be charged at this time — cards are charged 24 hours before scheduled pickup. Free cancellation up to 24 hours before pickup.
            </p>
            <p className="text-sm text-white/70 mt-3">
              Once a chauffeur is assigned, you can see their name and phone number on the <a href="/my-booking" className="text-gold underline">My Booking</a> page using this confirmation number and your booking email.
            </p>
            <div className="mt-8 grid sm:grid-cols-2 gap-4 text-left text-sm">
              <Detail label="Vehicle" value={selectedVehicle ? displayVehicleName(selectedVehicle.vehicle_name) : "Not selected"} />
              <Detail label="Estimated Total" value={finalizedBooking?.vehicle_details?.estimated_price ? `$${finalizedBooking.vehicle_details.estimated_price}` : selectedVehicle?.estimated_price ? `$${selectedVehicle.estimated_price}` : "Calculated at confirmation"} />
              <Detail label="Passengers" value={`${data.pax}`} />
              <Detail label="Luggage" value={data.bags > 0 ? `${data.bags} ${data.bagSize ? `(${data.bagSize})` : ""}` : "None"} />
              <Detail label="Pickup" value={`${data.segments[0]?.pickup_details?.flat_no ? 'Unit/Apt ' + data.segments[0].pickup_details.flat_no + ', ' : ''}${data.segments[0]?.pickup}`} />
              {data.segments[0]?.dropoff && <Detail label="Drop-off" value={`${data.segments[0]?.dropoff_details?.flat_no ? 'Unit/Apt ' + data.segments[0].dropoff_details.flat_no + ', ' : ''}${data.segments[0]?.dropoff}`} />}
              <Detail label="Date" value={data.segments[0]?.date} />
              <Detail label="Time" value={formatTimeWithAmPm(data.segments[0]?.time)} />
            </div>
            <div className="mt-6 text-left">
              <FareBreakdown breakdown={finalizedBooking?.vehicle_details?.price_breakdown ?? selectedVehicle?.price_breakdown} defaultOpen />
            </div>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <button onClick={handleDownloadInvoice} className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-full text-sm font-medium transition-all border border-white/20">
                <Download className="w-4 h-4" /> Download Invoice
              </button>
              
              {paymentRequested ? (
                <div className="flex items-center gap-2 bg-green-500/10 text-green-400 px-6 py-3 rounded-full text-sm font-medium border border-green-500/20">
                  <CheckCircle className="w-4 h-4" /> Payment Requested
                </div>
              ) : (
                <button 
                  onClick={handleRequestPayment} 
                  disabled={requestingPayment}
                  className="flex items-center gap-2 bg-gold hover:bg-gold/90 text-black px-6 py-3 rounded-full text-sm font-medium transition-all shadow-lg active:scale-95 disabled:opacity-50"
                >
                  {requestingPayment ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
                  Make Payment Request
                </button>
              )}
            </div>
            
            {paymentRequested && (
              <p className="mt-4 text-[11px] text-white/50 animate-in fade-in slide-in-from-top-2">
                Your request has been sent to our billing department. You will receive a secure Stripe payment link via email shortly.
              </p>
            )}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="route-fade">
      <SEO pageKey="booking" />
      <PageHero
        image="/images/pexels-photo-5288741.webp"
        eyebrow="Reservations"
        title={<>Online Limo <em className="text-white not-italic">Reservation</em></>}
        subtitle="Limousine bus online booking and instant reservation. Four short steps. Available 24/7."
      />

      <SectionBackground image={BG} overlay="dark" parallax className="py-16 px-6">
        <div className="mx-auto max-w-5xl">
          {/* Step Indicator — current step highlighted, completed steps
              checked; tap an earlier step to go back, never forward
              past the furthest step reached. */}
          <div className="flex items-center justify-between mb-10 glass-dark rounded-full p-2">
            {STEPS.map((s, i) => (
              <button
                key={s}
                type="button"
                onClick={() => i < step && setStep(i)}
                disabled={i >= step}
                className={`flex-1 px-1 sm:px-3 py-2.5 rounded-full text-[9px] sm:text-[11px] tracking-wider sm:tracking-[0.2em] uppercase transition-all ${
                  i === step
                    ? "bg-gold text-black font-semibold"
                    : i < step
                      ? "text-gold hover:bg-white/5 cursor-pointer"
                      : "text-white/40 cursor-not-allowed"
                }`}
              >
                {i < step ? "✓ " : `${i + 1}. `}<span className="hidden sm:inline">{s}</span><span className="sm:hidden">{s.split(' ')[0]}</span>
              </button>
            ))}
          </div>

          <div className="glass-dark rounded-3xl p-6 md:p-10 min-h-[520px]">
            {step === 0 && (
              <Step1
                data={data}
                update={update}
                onOpenFlightInfo={(id) => setActiveFlightSegmentId(id)}
                indicativeFare={step1Quote}
                indicativeFareLoading={step1QuoteLoading}
              />
            )}
            {step === 1 && <Step2 data={data} availableVehicles={availableVehicles} onSelectVehicle={selectVehicle} />}
            {step === 2 && <Step4Contact data={data} update={update} vehicle={selectedVehicle} />}
            {step === 3 && <Step3Summary data={data} vehicle={selectedVehicle} />}

            {(error || (step === 0 && data.segments.some((seg) => !!seg.date && !!seg.time && isWithinLeadTime(seg.date, seg.time)))) && (
              <div className="mt-8 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2">
                <span className="shrink-0 w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                {error || LEAD_TIME_MESSAGE}
              </div>
            )}

            {/* Nav */}
            <div className="mt-10 pt-8 border-t border-white/10 flex items-center justify-between">
              {step > 0 ? (
                <button onClick={prev} disabled={loading} className="text-sm text-white/60 hover:text-gold flex items-center gap-2 tracking-widest uppercase disabled:opacity-40 disabled:pointer-events-none">
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
              ) : <span />}
              {step < STEPS.length - 1 ? (
                <GoldButton onClick={next} disabled={loading} loading={loading}>
                  Continue <ArrowRight className="h-4 w-4" />
                </GoldButton>
              ) : (
                <GoldButton onClick={submit} disabled={loading} loading={loading}>
                  Pay in Full & Confirm <CheckCircle className="h-4 w-4" />
                </GoldButton>
              )}
            </div>
          </div>
        </div>
      </SectionBackground>

      {/* Flight Info Modal */}
      {activeFlightSegmentId !== null && (
        <FlightInfoModal
          isOpen={activeFlightSegmentId !== null}
          onClose={() => setActiveFlightSegmentId(null)}
          data={data.segments.find(s => s.id === activeFlightSegmentId)?.flight_info || { international: false, domestic: false, departure: false, arrival: false, airline_flight_no: "", meet_and_greet: false }}
          onSave={(flightData) => {
            update("segments", data.segments.map(s => s.id === activeFlightSegmentId ? { ...s, flight_info: flightData } : s));
            setActiveFlightSegmentId(null);
          }}
          onClear={() => {
            update("segments", data.segments.map(s => s.id === activeFlightSegmentId ? { ...s, flight_info: { international: false, domestic: false, departure: false, arrival: false, airline_flight_no: "", meet_and_greet: false } } : s));
            setActiveFlightSegmentId(null);
          }}
        />
      )}

      <GoldDivider />
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass rounded-xl p-3">
      <div className="text-[10px] tracking-[0.25em] text-white/45 uppercase">{label}</div>
      <div className="text-white text-sm mt-0.5">{value || "—"}</div>
    </div>
  );
}

function inputCls() {
  return "w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-gold/60 focus:bg-gold/5 transition-all";
}

// Date input (item 23): the native date control stays, but a
// dedicated calendar button opens the picker programmatically
// (showPicker) so the calendar is always reachable even when the
// native indicator is covered — and a hint says typing works too.
// The button sits over the native indicator (same calendar glyph),
// so the field looks unchanged.
function DateField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div>
      <div className="relative">
        <input
          ref={inputRef}
          type="date"
          min={todayInNewYork()}
          className={`${inputCls()} pr-11`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{ colorScheme: "dark" }}
        />
        <button
          type="button"
          aria-label="Open calendar"
          title="Open calendar"
          onClick={() => inputRef.current?.showPicker?.()}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gold hover:text-white transition-colors"
        >
          <Calendar className="h-4 w-4" />
        </button>
      </div>
      <p className="text-[10px] text-white/40 mt-1 pl-1">Type the date (MM/DD/YYYY) or tap the calendar icon.</p>
    </div>
  );
}

// Airport pickup/drop-off detection for the inline flight-number field.
// AddressSearch details carry no POI category, so match on the address text:
// the three DMV airport codes, "Dulles", or the word "airport" (covers the
// full Mapbox POI names, e.g. "Washington Dulles International Airport").
// The field is optional, so showing it for an "Airport Rd" address is harmless.
function isAirportAddress(address: string): boolean {
  if (!address) return false;
  const a = address.toLowerCase();
  if (/\b(iad|dca|bwi)\b/.test(a)) return true;
  return a.includes("dulles") || a.includes("airport");
}

function Step1({ data, update, onOpenFlightInfo, indicativeFare, indicativeFareLoading }: { data: BookingData; update: (k: keyof BookingData, v: any) => void; onOpenFlightInfo: (id: number) => void; indicativeFare: { fromPrice: string; vehicleName: string; vehicleCount: number } | null; indicativeFareLoading: boolean }) {
  const addSegment = () => {
    update("segments", [
      ...data.segments,
      { 
        id: Date.now(), 
        date: "", 
        time: "", 
        duration: data.type === "hourly" ? "2 hours" : "", 
        pickup: "", 
        pickup_details: { flat_no: "", area: "", landmark: "", postal_code: "", city: "", state: "" },
        dropoff: "", 
        dropoff_details: { flat_no: "", area: "", landmark: "", postal_code: "", city: "", state: "" },
        comments: "", 
        total_passengers: "2", 
        total_luggage: "0",
        flight_info: { international: false, domestic: false, departure: false, arrival: false, airline_flight_no: "", meet_and_greet: false }
      }
    ]);
  };

  const removeSegment = (id: number) => {
    if (data.segments.length > 1) {
      update("segments", data.segments.filter((s: Segment) => s.id !== id));
    }
  };

  const updateSegment = (id: number, key: keyof Segment, value: any) => {
    update("segments", (prevSegments: Segment[]) => prevSegments.map((s: Segment) => s.id === id ? { ...s, [key]: value } : s));
  };

  // Any itinerary change invalidates the priced vehicle selection
  // (item 25): the selected car's price belongs to the old trip, so
  // the visitor must re-see Vehicle Selection with the new totals
  // instead of jumping straight to Contact with a stale price.
  // No-op before the first quote, when nothing is selected yet.
  const invalidateVehicleSelection = () => {
    if (data.vehicle_id || data.vehicle_details) {
      update("vehicle_id", "");
      update("vehicle_details", null);
    }
  };

  const addReverseRoute = () => {
    const lastSeg = data.segments[data.segments.length - 1];
    update("segments", [
      ...data.segments,
      { 
        id: Date.now(), 
        date: lastSeg.date, 
        time: "", 
        duration: lastSeg.duration, 
         pickup: lastSeg.dropoff, 
         pickup_details: { ...lastSeg.dropoff_details },
         dropoff: lastSeg.pickup, 
         dropoff_details: { ...lastSeg.pickup_details },
         comments: "",
         total_passengers: lastSeg.total_passengers || String(data.pax),
         total_luggage: lastSeg.total_luggage || String(data.bags),
         flight_info: lastSeg.flight_info ? { ...lastSeg.flight_info } : { international: false, domestic: false, departure: false, arrival: false, airline_flight_no: "", meet_and_greet: false }
      }
    ]);
  };

  const updateSegmentLocation = (id: number, type: 'pickup' | 'dropoff', address: string, details: any) => {
    // Functional update (round 2): the address lookup resolves
    // asynchronously, so map over the latest segments — a pick that
    // lands after a later edit must not wipe that edit. And never let
    // a blur/manual entry that carries no coordinates wipe the
    // coordinates of the place already picked: the Step 1 fare box
    // (item 22) only prices a picked address (lat/lng present), and
    // the backend mis-prices a bare place name, so coordinates stay
    // until the field is emptied.
    update("segments", (prevSegments: Segment[]) => prevSegments.map((s: Segment) => {
      if (s.id === id) {
        const detailsKey = type === 'pickup' ? 'pickup_details' : 'dropoff_details';
        return {
          ...s,
          [type]: address,
          [detailsKey]: address
            ? {
                ...s[detailsKey],
                city: details?.city || s[detailsKey]?.city || "",
                state: details?.state || s[detailsKey]?.state || "",
                postal_code: details?.postal_code || s[detailsKey]?.postal_code || "",
                lat: details?.lat ?? s[detailsKey]?.lat,
                lng: details?.lng ?? s[detailsKey]?.lng
              }
            : { flat_no: "", area: "", landmark: "", postal_code: "", city: "", state: "" }
        };
      }
      return s;
    }));
  };

  const addStopLocation = (segmentId: number) => {
    update("segments", data.segments.map((s: Segment) => {
      if (s.id === segmentId) {
        const existingStops = s.stops || [];
        const newStop: StopLocation = {
          id: Date.now(),
          address: "",
          details: { flat_no: "", area: "", landmark: "", postal_code: "", city: "", state: "" }
        };
        return { ...s, stops: [...existingStops, newStop] };
      }
      return s;
    }));
  };

  const removeStopLocation = (segmentId: number, stopId: number) => {
    update("segments", data.segments.map((s: Segment) => {
      if (s.id === segmentId) {
        return { ...s, stops: (s.stops || []).filter(st => st.id !== stopId) };
      }
      return s;
    }));
  };

  const updateStopLocation = (segmentId: number, stopId: number, address: string, details: any) => {
    // Same functional update + coordinate preservation as
    // updateSegmentLocation (round 2) — stops use the same
    // asynchronous address lookup.
    update("segments", (prevSegments: Segment[]) => prevSegments.map((s: Segment) => {
      if (s.id === segmentId) {
        const updatedStops = (s.stops || []).map(st => {
          if (st.id === stopId) {
            return {
              ...st,
              address,
              details: address
                ? {
                    ...st.details,
                    city: details?.city || st.details?.city || "",
                    state: details?.state || st.details?.state || "",
                    postal_code: details?.postal_code || st.details?.postal_code || "",
                    lat: details?.lat ?? st.details?.lat,
                    lng: details?.lng ?? st.details?.lng
                  }
                : { flat_no: "", area: "", landmark: "", postal_code: "", city: "", state: "" }
            };
          }
          return st;
        });
        return { ...s, stops: updatedStops };
      }
      return s;
    }));
  };

  return (
    <>
      <div className="text-[10px] tracking-[0.25em] text-gold uppercase py-3 px-5 rounded-t-2xl border border-white/10 border-b-0 bg-white/5 font-medium">Itinerary</div>
      <div className="space-y-6 mb-8 border border-white/10 border-t-0 rounded-b-2xl p-5 bg-white/5">
        {data.segments.map((seg: any, index: number) => (
          <div key={seg.id} className="border border-white/10 rounded-2xl bg-black/20 relative">
            <div className="bg-white/5 text-white py-3 px-5 flex justify-between items-center border-b border-white/10 rounded-t-2xl">
              <span className="font-semibold text-[11px] tracking-widest uppercase text-gold">Segment {index + 1}</span>
              {data.segments.length > 1 && (
                <button onClick={() => removeSegment(seg.id)} className="text-white/50 hover:text-red-400 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
            <div className="p-5 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Field icon={Calendar} label="Date *">
                  <DateField value={seg.date} onChange={(v) => updateSegment(seg.id, "date", v)} />
                </Field>
                <Field icon={Clock} label="Start Time *">
                  <TimePicker className={inputCls()} value={seg.time} onChange={(v) => updateSegment(seg.id, "time", v)} />
                </Field>
                <Field icon={Clock} label="Duration">
                  <div className="flex gap-2">
                    <select className={inputCls()} value={seg.duration} onChange={(e) => { invalidateVehicleSelection(); updateSegment(seg.id, "duration", e.target.value); }}>
                      <option className="bg-[#1a1a1a]" value="">— Select duration —</option>
                      {data.type !== "hourly" && (
                        <option className="bg-[#1a1a1a]" value="1 hour">1 Hour</option>
                      )}
                      <option className="bg-[#1a1a1a]" value="2 hours">2 Hours</option>
                      <option className="bg-[#1a1a1a]" value="3 hours">3 Hours</option>
                      <option className="bg-[#1a1a1a]" value="4 hours">4 Hours</option>
                      <option className="bg-[#1a1a1a]" value="5 hours">5 Hours</option>
                      <option className="bg-[#1a1a1a]" value="6 hours">6 Hours</option>
                      <option className="bg-[#1a1a1a]" value="7 hours">7 Hours</option>
                      <option className="bg-[#1a1a1a]" value="8 hours">8 Hours</option>
                      <option className="bg-[#1a1a1a]" value="9 hours">9 Hours</option>
                      <option className="bg-[#1a1a1a]" value="10 hours">10 Hours</option>
                      <option className="bg-[#1a1a1a]" value="11 hours">11 Hours</option>
                      <option className="bg-[#1a1a1a]" value="12 hours">12 Hours</option>
                    </select>
                    <button 
                      onClick={() => onOpenFlightInfo(seg.id)}
                      className={`shrink-0 aspect-square w-[46px] border rounded-xl flex items-center justify-center transition-all ${
                        seg.flight_info?.airline_flight_no ? 'border-gold bg-gold/10 text-gold' : 'border-white/10 hover:border-white/30 text-white/50 hover:text-white'
                      }`}
                      title="Add Flight Info"
                    >
                      <Plane className="w-5 h-5" />
                    </button>
                  </div>
                </Field>
              </div>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-4">
                  <div className="w-9 h-9 mt-5 shrink-0 rounded-full bg-gold/10 text-gold flex items-center justify-center font-bold text-sm border border-gold/30">
                    {index + 1}A
                  </div>
                  <div className="flex-1">
                    <Field icon={MapPin} label="Address (Pick-up) *">
                      <AddressSearch
                        value={seg.pickup}
                        onChange={(addr, details) => updateSegmentLocation(seg.id, "pickup", addr, details)}
                        showCurrentLocation={index === 0} placeholder="Enter pickup address"
                        className={inputCls()}
                      />
                    </Field>
                  </div>
                </div>

                {(seg.stops || []).map((stop: StopLocation, sIdx: number) => (
                  <div key={stop.id} className="flex items-start gap-4">
                    <div className="w-9 h-9 mt-5 shrink-0 rounded-full bg-amber-500/10 text-amber-400 flex items-center justify-center font-bold text-sm border border-amber-500/30">
                      {index + 1}{String.fromCharCode(66 + sIdx)}
                    </div>
                    <div className="flex-1">
                      <Field icon={MapPin} label={`Address (Stop ${sIdx + 1})`}>
                        <div className="flex gap-2">
                          <div className="flex-1">
                            <AddressSearch
                              value={stop.address}
                              onChange={(addr, details) => updateStopLocation(seg.id, stop.id, addr, details)}
                              placeholder={`Enter stop location address #${sIdx + 1}`}
                              className={inputCls()}
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => removeStopLocation(seg.id, stop.id)}
                            className="shrink-0 aspect-square w-[46px] border border-red-500/20 hover:border-red-500/50 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl flex items-center justify-center transition-all mt-6"
                            title="Remove Stop Location"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </Field>
                    </div>
                  </div>
                ))}

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => addStopLocation(seg.id)}
                    className="flex items-center gap-1.5 border border-gold/30 hover:border-gold bg-gold/10 hover:bg-gold/20 text-gold px-3.5 py-2 rounded-xl text-xs font-medium transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Stop Location
                  </button>
                </div>
                
                {data.type !== "hourly" && (
                <div className="flex items-start gap-4">
                  <div className="w-9 h-9 mt-5 shrink-0 rounded-full bg-gold/10 text-gold flex items-center justify-center font-bold text-sm border border-gold/30">
                    {index + 1}{String.fromCharCode(66 + (seg.stops?.length || 0))}
                  </div>
                  <div className="flex-1">
                    <Field icon={MapPin} label="Address (Drop-off) *">
                      <AddressSearch
                        value={seg.dropoff}
                        onChange={(addr, details) => updateSegmentLocation(seg.id, "dropoff", addr, details)}
                        placeholder="Enter drop-off address"
                        className={inputCls()}
                      />
                    </Field>
                  </div>
                </div>
                )}
              </div>

              {(isAirportAddress(seg.pickup) || isAirportAddress(seg.dropoff)) && (
                <div className="rounded-2xl border border-gold/30 bg-gold/5 p-4">
                  <Field icon={Plane} label="Flight number (optional)">
                    <input
                      type="text"
                      className={inputCls()}
                      placeholder="e.g. LH 202, BA2490"
                      value={seg.flight_info?.airline_flight_no || ""}
                      onChange={(e) => {
                        const arriving = isAirportAddress(seg.pickup);
                        updateSegment(seg.id, "flight_info", {
                          ...(seg.flight_info || { international: false, domestic: false, departure: false, arrival: false, airline_flight_no: "", meet_and_greet: false }),
                          airline_flight_no: e.target.value,
                          arrival: arriving,
                          departure: !arriving,
                        });
                      }}
                    />
                  </Field>
                  <p className="text-[11px] text-white/50 mt-2">
                    {isAirportAddress(seg.pickup)
                      ? "Add your arriving flight number so we can track delays and meet you when you land."
                      : "Add your departing flight number so we can plan your pickup around it."}
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenFlightInfo(seg.id)}
                    className="mt-2 text-xs text-gold hover:text-white underline underline-offset-2 transition-colors"
                  >
                    More flight options (international / domestic, meet &amp; greet)
                  </button>
                </div>
              )}
              <div className="pt-2">
                <input className={inputCls()} value={seg.comments} onChange={(e) => updateSegment(seg.id, "comments", e.target.value)} placeholder="Comments (Optional)" />
              </div>
            </div>
          </div>
        ))}
        
        <div className="flex flex-wrap gap-3 pt-2">
          <button onClick={addSegment} className="flex items-center justify-center gap-2 border border-white/20 hover:border-gold/50 hover:bg-gold/10 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-all">
            <Plus className="w-4 h-4" /> Add Segment
          </button>
          {data.type !== "hourly" && (
          <button onClick={addReverseRoute} className="flex items-center justify-center gap-2 border border-white/20 hover:border-gold/50 hover:bg-gold/10 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-all">
            <ArrowLeft className="w-4 h-4" /> Add Reverse Route
          </button>
          )}
        </div>
      </div>

      <div className="text-[10px] tracking-[0.25em] text-gold uppercase py-3 px-5 rounded-t-2xl border border-white/10 border-b-0 bg-white/5 font-medium mt-4">Details</div>
      <div className="p-5 border border-white/10 rounded-b-2xl bg-white/5 border-t-0">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Field icon={Car} label="Trip Type *">
            <select className={inputCls()} value={data.type} onChange={(e) => {
              const v = e.target.value;
              update("type", v);
 invalidateVehicleSelection();
 if (v === "round-trip") update("segments", (prev: Segment[]) => prev.length >= 2 ? prev : [...prev, { ...prev[0], id: Date.now(), duration: "", pickup: prev[0].dropoff, pickup_details: prev[0].dropoff_details, dropoff: prev[0].pickup, dropoff_details: prev[0].pickup_details, comments: "" }]);
 else if (data.type === "round-trip") update("segments", (prev: Segment[]) => prev.slice(0, 1));
              invalidateVehicleSelection();
              // Duration belongs to the trip type (round 2): an hourly
              // "2 hours" carried into a One Way / Round Trip is priced
              // as a 2-hour hire (about double the distance fare), so
              // reset it to the fresh-trip default ("") when leaving
              // hourly; set the 2-hour default when entering it. A
              // duration can still be picked manually afterwards.
              if (v === "hourly") {
                update("segments", (prev: Segment[]) => prev.map((s: Segment) => (s.duration ? s : { ...s, duration: "2 hours" })));
              } else if (v) {
                update("segments", (prev: Segment[]) => prev.map((s: Segment) => (s.duration ? { ...s, duration: "" } : s)));
              }
            }}>
              <option className="bg-[#1a1a1a]" value="">— Trip Type —</option>
              <option className="bg-[#1a1a1a]" value="one-way">One Way</option>
              <option className="bg-[#1a1a1a]" value="round-trip">Round Trip</option>
              <option className="bg-[#1a1a1a]" value="hourly">As Directed/Hourly</option>
            </select>
          </Field>
          <Field icon={Calendar} label="Occasion">
            <select className={inputCls()} value={data.occasion} onChange={(e) => update("occasion", e.target.value)}>
              <option className="bg-[#1a1a1a]" value="">— Occasion —</option>
              <option className="bg-[#1a1a1a]" value="business">Business</option>
              <option className="bg-[#1a1a1a]" value="wedding">Wedding</option>
              <option className="bg-[#1a1a1a]" value="prom">Prom</option>
              <option className="bg-[#1a1a1a]" value="airport">Airport Transfer</option>
              <option className="bg-[#1a1a1a]" value="other">Other</option>
            </select>
          </Field>
          <Field icon={Users} label="Total Passengers">
            <select className={inputCls()} value={data.pax} onChange={(e) => update("pax", Number(e.target.value))}>
              <option className="bg-[#1a1a1a]" value={0}>— Total Passengers —</option>
              {[...Array(56)].map((_, i) => (
                <option key={i+1} className="bg-[#1a1a1a]" value={i+1}>{i+1}</option>
              ))}
            </select>
          </Field>
          <Field icon={Briefcase} label="Total Bags">
            <select className={inputCls()} value={data.bags} onChange={(e) => update("bags", Number(e.target.value))}>
              <option className="bg-[#1a1a1a]" value={0}>— No Bags —</option>
              {[...Array(20)].map((_, i) => (
                <option key={i+1} className="bg-[#1a1a1a]" value={i+1}>{i+1}</option>
              ))}
            </select>
          </Field>
          {data.bags > 0 && (
            <Field icon={Briefcase} label="Bag Size">
              <select className={inputCls()} value={data.bagSize} onChange={(e) => update("bagSize", e.target.value)}>
                <option className="bg-[#1a1a1a]" value="">— Select Size —</option>
                <option className="bg-[#1a1a1a]" value="Small">Small (Carry-on)</option>
                <option className="bg-[#1a1a1a]" value="Medium">Medium (Standard)</option>
                <option className="bg-[#1a1a1a]" value="Large">Large (Checked)</option>
                <option className="bg-[#1a1a1a]" value="Mixed">Mixed Sizes</option>
              </select>
            </Field>
          )}
        </div>
      </div>

      {/* Indicative fare (item 22): the quote-only price appears on
          Step 1 as soon as the trip is complete enough to price —
          the visitor no longer has to finish the whole itinerary
          before seeing any price. */}
      {(indicativeFare || indicativeFareLoading) && (
        <div className="mt-6 glass-gold rounded-xl p-4 flex items-center justify-between gap-3">
          {indicativeFareLoading ? (
            <span className="flex items-center gap-2 text-sm text-white/70">
              <Loader2 className="h-4 w-4 animate-spin text-gold" /> Calculating your fare…
            </span>
          ) : indicativeFare ? (
            <>
              <span className="text-sm text-white/80">
                Estimated fare from{" "}
                <strong className="text-gold font-mono text-base">${indicativeFare.fromPrice}</strong>
                <span className="block text-xs text-white/50 mt-0.5">
                  {displayVehicleName(indicativeFare.vehicleName)} · {indicativeFare.vehicleCount} vehicles priced
                </span>
              </span>
              <span className="text-[11px] text-white/50 text-right shrink-0">
                Final price shown
                <br />
                at vehicle selection
              </span>
            </>
          ) : null}
        </div>
      )}
    </>
  );
}

function Step2({ data, availableVehicles, onSelectVehicle }: { data: BookingData; availableVehicles: Vehicle[]; onSelectVehicle: (vehicle: Vehicle) => void }) {
  // Which vehicle's fare breakdown is open — a selected car stays open.
  const [openBreakdown, setOpenBreakdown] = useState<string | null>(null);
  return (
    <>
      <h3 className="font-serif-lux text-3xl gradient-gold-text">Select Your Vehicle</h3>
      <p className="text-white/55 mt-1 text-sm">Available vehicles that fit your itinerary.</p>
      
      <div className="mt-6 grid gap-6 grid-cols-1 md:grid-cols-2">
        {availableVehicles.map((v) => {
          const active = data.vehicle_id === v._id;
          return (
            <button
              key={v._id}
              onClick={() => onSelectVehicle(v)}
              className={`text-left rounded-2xl overflow-hidden border p-4 sm:p-5 transition-all flex flex-col justify-between group ${
                active 
                  ? "border-gold bg-gold/10 shadow-[0_0_30px_rgba(212,175,55,0.15)] scale-[1.01]" 
                  : "border-white/10 hover:border-white/30 bg-white/2 hover:bg-white/5"
              }`}
            >
              <div>
                {/* Large Vehicle Image Showcase Box */}
                <div className="w-full h-44 sm:h-52 rounded-xl overflow-hidden border border-white/10 bg-black/60 flex items-center justify-center p-3 relative group-hover:border-gold/30 transition-colors">
                  <img 
                        src={displayVehicleImage(v.vehicle_name, v.vehicle_class_name, v.image)}
                    alt={displayVehicleName(v.vehicle_name)} 
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500" 
                    loading="lazy" 
                  />
                  {active && (
                    <div className="absolute top-3 right-3 bg-gold text-black text-[10px] uppercase font-bold tracking-widest px-3 py-1 rounded-full shadow-md">
                      Selected
                    </div>
                  )}
                </div>

                {/* Vehicle Details */}
                <div className="mt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] tracking-[0.25em] text-gold uppercase font-semibold">Vehicle</span>
                    {v.price_breakdown?.subtotal != null ? (
                      <span className="text-right">
                        <span className="block text-[10px] tracking-[0.2em] text-white/50 uppercase">Base fare</span>
                        <span className="text-sm font-semibold text-gold font-mono">${Number(v.price_breakdown.subtotal).toFixed(2)}</span>
                      </span>
                    ) : (
                      <span className="text-sm font-semibold text-gold font-mono">${v.estimated_price}</span>
                    )}
                  </div>
                  <h4 className="font-serif-lux text-xl text-white mt-1 group-hover:text-gold transition-colors">{displayVehicleName(v.vehicle_name)}</h4>{vehicleExamples(v.vehicle_name) && <p className="text-xs text-white/55 mt-1">{vehicleExamples(v.vehicle_name)}</p>}
                        <p className="text-xs text-white/50 mt-1 line-clamp-2">{displayVehicleDescription(v.vehicle_name, v.vehicle_class_name, v.description)}</p>
                  
                  <div className="text-xs text-white/70 mt-3 flex items-center gap-4 border-t border-white/5 pt-3">
                    <span className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5 text-gold shrink-0" />Fits {v.passenger_capacity} Passengers</span>
                    <span className="flex items-center gap-1.5"><Car className="h-3.5 w-3.5 text-gold shrink-0" />{v.luggage_capacity} Bags</span>
                  </div>
                  <FareBreakdown breakdown={v.price_breakdown} open={active || openBreakdown === v._id} onToggle={() => setOpenBreakdown(openBreakdown === v._id ? null : v._id)} />
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between">
                <span className="text-xs text-white/50">Estimated price: <strong className="text-white font-mono">${v.estimated_price}</strong></span>
                <span className={`text-xs px-4 py-1.5 rounded-lg font-medium transition-all ${
                  active ? "bg-gold text-black" : "bg-white/10 text-white group-hover:bg-white/20"
                }`}>
                  {active ? "Selected" : "Select Vehicle"}
                </span>
              </div>
            </button>
          );
        })}

        {/* OTHER Vehicle Option Card */}
        <a
          href={`tel:${COMPANY.phoneRaw}`}
          className="text-left rounded-2xl overflow-hidden border border-gold/40 hover:border-gold bg-gold/5 hover:bg-gold/10 transition-all p-4 sm:p-5 flex flex-col justify-between group"
        >
          <div>
            <div className="w-full h-44 sm:h-52 rounded-xl overflow-hidden border border-white/10 bg-black/60 flex items-center justify-center p-3 relative group-hover:border-gold/30 transition-colors">
              <img 
                src="/other_vehicles.png" 
                alt="Custom & Fleet Vehicles" 
                className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500" 
                loading="lazy" 
              />
            </div>
            <div className="mt-4">
              <div className="text-[10px] tracking-[0.25em] text-gold uppercase font-bold">Specialty / Custom</div>
              <h4 className="font-serif-lux text-xl text-white mt-1 group-hover:text-gold transition-colors">Other</h4>
              <div className="text-xs text-white/80 mt-2 flex items-center gap-1.5 font-mono">
                <Phone className="h-3.5 w-3.5 text-gold shrink-0" />
                Call us at {COMPANY.phone}
              </div>
              <p className="mt-2 text-xs text-white/50">
                Party bus, mini coach & group vehicles — call us at (202) 951-7172 for a quote
              </p>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between">
            <span className="text-xs text-white/60 font-mono">Custom Quote Required</span>
            <span className="text-xs bg-gold text-black px-4 py-1.5 rounded-lg font-medium">
              Call to Book
            </span>
          </div>
        </a>
      </div>
    </>
  );
}

function Step3Summary({ data, vehicle }: any) {
  const formatAddress = (loc: string, details: LocationDetails) => {
    if (!loc) return "";
    const prefixParts = [
      details?.flat_no ? `Unit/Apt ${details.flat_no}` : "",
      details?.area || "",
      details?.landmark ? `(Near ${details.landmark})` : "",
    ].filter(Boolean).filter(part => !loc.toLowerCase().includes(part.toLowerCase()));

    if (prefixParts.length > 0) {
      return `${prefixParts.join(", ")}, ${loc}`;
    }
    return loc;
  };

  return (
    <>
      <h3 className="font-serif-lux text-3xl gradient-gold-text">Summary</h3>
      <p className="text-white/55 mt-1 text-sm">Please review your itinerary details below.</p>
      
      <div className="mt-6 space-y-4">
        {data.segments.map((seg: Segment, idx: number) => (
          <div key={seg.id} className="glass rounded-xl p-4 border border-white/5">
            <h4 className="text-gold font-semibold text-sm mb-3">Segment {idx + 1}</h4>
            <div className="grid md:grid-cols-2 gap-4">
              <Detail label="Date" value={seg.date} />
              <Detail label="Time" value={formatTimeWithAmPm(seg.time)} />
              <Detail label="Pickup" value={formatAddress(seg.pickup, seg.pickup_details)} />
              {(seg.stops || []).map((stop: any, sIdx: number) => (
                <Detail key={stop.id || sIdx} label={`Stop ${sIdx + 1}`} value={formatAddress(stop.address || stop.location, stop.details || {})} />
              ))}
              {seg.dropoff && <Detail label="Drop-off" value={formatAddress(seg.dropoff, seg.dropoff_details)} />}
              {seg.duration && <Detail label="Duration" value={seg.duration} />}
              {seg.flight_info?.airline_flight_no && <Detail label="Flight #" value={seg.flight_info.airline_flight_no} />}
              {seg.flight_info?.meet_and_greet && <Detail label="Meet & Greet" value="Included" />}
              {seg.comments && <Detail label="Comments" value={seg.comments} />}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid md:grid-cols-2 gap-4 p-4 border border-white/10 rounded-xl bg-white/5">
        <Detail label="Service Type" value={data.type === "one-way" ? "Point-to-Point" : data.type === "hourly" ? "By the Hour" : "Airport Transfer"} />
        <Detail label="Vehicle" value={vehicle ? displayVehicleName(vehicle.vehicle_name || vehicle.name) : "Not selected"} />
        <Detail label="Passengers" value={String(data.pax)} />
        <Detail label="Luggage" value={data.bags > 0 ? `${data.bags} ${data.bagSize ? `(${data.bagSize})` : ""}` : "None"} />
        <Detail label="Occasion" value={data.occasion || "Not specified"} />
        <Detail label="Estimated Total" value={vehicle?.estimated_price ? `$${vehicle.estimated_price}` : "Calculated at booking"} />
      </div>
      <FareBreakdown breakdown={vehicle?.price_breakdown} defaultOpen />
      <p className="mt-3 text-xs text-white/50 leading-relaxed font-light px-1">
        Your fixed fare is quoted before you book and includes gratuity. Airport pickups include 60 minutes of complimentary wait time; all other pickups include 15 minutes. No charge will be made until 24 hours before pickup.
      </p>
    </>
  );
}

function formatPhoneNumber(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 0) return "";
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
}

function Step4Contact({ data, update, vehicle }: { data: BookingData; update: (k: keyof BookingData, v: any) => void; vehicle: Vehicle | null }) {
  const handlePhoneChange = (key: keyof BookingData, value: string) => {
    // Only allow digits to be processed
    const digits = value.replace(/\D/g, "").slice(0, 10);
    update(key, formatPhoneNumber(digits));
  };

  return (
    <>
      {/* Who is riding — Bookinglane-style tabs, wired to the same
          isPassenger state as before; fields and payload unchanged. */}
      <div className="flex gap-1 mb-6 p-1 rounded-full bg-white/5 border border-white/10 w-full">
        <button
          type="button"
          onClick={() => update("isPassenger", true)}
          className={`flex-1 px-3 py-2.5 rounded-full text-[11px] sm:text-xs tracking-[0.12em] uppercase font-medium transition-all ${
            data.isPassenger ? "bg-gold text-black" : "text-white/60 hover:text-white"
          }`}
        >
          Book for myself
        </button>
        <button
          type="button"
          onClick={() => update("isPassenger", false)}
          className={`flex-1 px-3 py-2.5 rounded-full text-[11px] sm:text-xs tracking-[0.12em] uppercase font-medium transition-all ${
            !data.isPassenger ? "bg-gold text-black" : "text-white/60 hover:text-white"
          }`}
        >
          For someone else
        </button>
      </div>
      <div className="text-[10px] tracking-[0.25em] text-gold uppercase py-3 px-5 rounded-t-2xl border border-white/10 border-b-0 bg-white/5 font-medium">Your Information</div>
      <div className="p-5 border border-white/10 rounded-b-2xl bg-white/5 border-t-0 space-y-6">
        <div className="grid gap-5 md:grid-cols-2">
          <Field icon={User} label="First Name *">
            <input className={inputCls()} value={data.firstName} onChange={(e: React.ChangeEvent<HTMLInputElement>) => update("firstName", e.target.value)} placeholder="First name" />
          </Field>
          <Field icon={User} label="Last Name">
            <input className={inputCls()} value={data.lastName} onChange={(e: React.ChangeEvent<HTMLInputElement>) => update("lastName", e.target.value)} placeholder="Last name" />
          </Field>
          <Field icon={Mail} label="Email Address *">
            <input type="email" className={inputCls()} value={data.email} onChange={(e: React.ChangeEvent<HTMLInputElement>) => update("email", e.target.value)} placeholder="you@example.com" />
          </Field>
          <Field icon={Phone} label="Primary Phone Number *">
            <div className="flex gap-2">
              <div className="relative flex-1 min-w-0">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-white/50 text-sm">🇺🇸 +1</span>
                </div>
                <input 
                  type="tel" 
                  className={`${inputCls()} pl-[60px] w-full`} 
                  value={data.primaryPhone} 
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handlePhoneChange("primaryPhone", e.target.value)} 
                  placeholder="(202) 555-0000" 
                  maxLength={14}
                />
              </div>
              <div className="relative w-28 shrink-0">
                <span className="absolute -top-4 left-0 text-[9px] uppercase tracking-wider text-white/40">Type</span>
                <select className={`${inputCls()} w-full px-2 text-xs`} value={data.primaryPhoneType} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => update("primaryPhoneType", e.target.value)}>
                  <option className="bg-[#1a1a1a]" value="Cellular">Cellular</option>
                  <option className="bg-[#1a1a1a]" value="Home">Home</option>
                  <option className="bg-[#1a1a1a]" value="Work">Work</option>
                </select>
              </div>
            </div>
          </Field>

          <Field icon={Phone} label="Secondary Phone Number">
            <div className="flex gap-2">
              <div className="relative flex-1 min-w-0">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-white/50 text-sm">🇺🇸 +1</span>
                </div>
                <input 
                  type="tel" 
                  className={`${inputCls()} pl-[60px] w-full`} 
                  value={data.secondaryPhone} 
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handlePhoneChange("secondaryPhone", e.target.value)} 
                  placeholder="(Optional)" 
                  maxLength={14}
                />
              </div>
              <div className="relative w-28 shrink-0">
                <span className="absolute -top-4 left-0 text-[9px] uppercase tracking-wider text-white/40">Type</span>
                <select className={`${inputCls()} w-full px-2 text-xs`} value={data.secondaryPhoneType} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => update("secondaryPhoneType", e.target.value)}>
                  <option className="bg-[#1a1a1a]" value="Home">Home</option>
                  <option className="bg-[#1a1a1a]" value="Cellular">Cellular</option>
                  <option className="bg-[#1a1a1a]" value="Work">Work</option>
                </select>
              </div>
            </div>
          </Field>
        </div>

        {!data.isPassenger && (
          <div className="mt-8 pt-6 border-t border-white/10 animate-in fade-in slide-in-from-top-4">
            <h4 className="text-gold text-[11px] tracking-widest uppercase font-semibold mb-5">Passenger Information</h4>
            <div className="grid gap-5 md:grid-cols-2">
              <Field icon={User} label="Passenger First Name *">
                <input className={inputCls()} value={data.passengerFirstName} onChange={(e: React.ChangeEvent<HTMLInputElement>) => update("passengerFirstName", e.target.value)} placeholder="Passenger first name" />
              </Field>
              <Field icon={User} label="Passenger Last Name">
                <input className={inputCls()} value={data.passengerLastName} onChange={(e: React.ChangeEvent<HTMLInputElement>) => update("passengerLastName", e.target.value)} placeholder="Passenger last name" />
              </Field>
              <Field icon={Mail} label="Passenger Email">
                <input type="email" className={inputCls()} value={data.passengerEmail} onChange={(e: React.ChangeEvent<HTMLInputElement>) => update("passengerEmail", e.target.value)} placeholder="passenger@example.com" />
              </Field>
              <Field icon={Phone} label="Primary Phone Number *">
                <div className="flex gap-2">
                  <div className="relative flex-1 min-w-0">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-white/50 text-sm">🇺🇸 +1</span>
                    </div>
                    <input 
                      type="tel" 
                      className={`${inputCls()} pl-[60px] w-full`} 
                      value={data.passengerPhone} 
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => handlePhoneChange("passengerPhone", e.target.value)} 
                      placeholder="(202) 555-0000" 
                      maxLength={14}
                    />
                  </div>
                  <div className="relative w-28 shrink-0">
                    <span className="absolute -top-4 left-0 text-[9px] uppercase tracking-wider text-white/40">Type</span>
                    <select className={`${inputCls()} w-full px-2 text-xs`} value={data.passengerPrimaryPhoneType} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => update("passengerPrimaryPhoneType", e.target.value)}>
                      <option className="bg-[#1a1a1a]" value="Cellular">Cellular</option>
                      <option className="bg-[#1a1a1a]" value="Home">Home</option>
                      <option className="bg-[#1a1a1a]" value="Work">Work</option>
                    </select>
                  </div>
                </div>
              </Field>

              <Field icon={Phone} label="Secondary Phone Number">
                <div className="flex gap-2">
                  <div className="relative flex-1 min-w-0">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-white/50 text-sm">🇺🇸 +1</span>
                    </div>
                    <input 
                      type="tel" 
                      className={`${inputCls()} pl-[60px] w-full`} 
                      value={data.passengerSecondaryPhone} 
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => handlePhoneChange("passengerSecondaryPhone", e.target.value)} 
                      placeholder="(Optional)" 
                      maxLength={14}
                    />
                  </div>
                  <div className="relative w-28 shrink-0">
                    <span className="absolute -top-4 left-0 text-[9px] uppercase tracking-wider text-white/40">Type</span>
                    <select className={`${inputCls()} w-full px-2 text-xs`} value={data.passengerSecondaryPhoneType} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => update("passengerSecondaryPhoneType", e.target.value)}>
                      <option className="bg-[#1a1a1a]" value="Home">Home</option>
                      <option className="bg-[#1a1a1a]" value="Cellular">Cellular</option>
                      <option className="bg-[#1a1a1a]" value="Work">Work</option>
                    </select>
                  </div>
                </div>
              </Field>
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-white/10">
          <label className="flex items-start gap-3 cursor-pointer group">
            <div className="relative flex items-center mt-1">
              <input 
                type="checkbox" 
                className="peer h-5 w-5 cursor-pointer appearance-none rounded border border-white/20 bg-white/5 transition-all checked:border-gold checked:bg-gold/20 hover:border-gold/50"
                checked={data.marketingConsent}
                onChange={(e) => update("marketingConsent", e.target.checked)}
              />
              <span className="absolute text-gold opacity-0 peer-checked:opacity-100 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" stroke="currentColor" strokeWidth="1">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"></path>
                </svg>
              </span>
            </div>
            <span className="text-xs text-white/70 leading-relaxed select-none group-hover:text-white/90 transition-colors">
              I agree to receive recurring promotional and marketing text messages from Shine Limos at the phone number provided. Consent is not a condition of purchase. Reply STOP to opt out.
            </span>
          </label>
        </div>
      </div>

      <div className="text-[10px] tracking-[0.25em] text-gold uppercase py-3 px-5 rounded-t-2xl border border-white/10 border-b-0 bg-white/5 font-medium mt-6">Comments</div>
      <div className="p-5 border border-white/10 rounded-b-2xl bg-white/5 border-t-0">
        <span className="text-white/80 text-sm mb-3 block">Do you have any special requests, questions or concerns?</span>
        <textarea className={inputCls()} rows={3} value={data.notes} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => update("notes", e.target.value)} placeholder="Comments" />
      </div>

      {/* Your fare (item 18): the all-in total stays visible at the
          exact moment contact details are asked for — the visitor no
          longer has to remember it from Step 2. */}
      <div className="mt-6 glass-gold rounded-xl p-4 text-sm text-white/80">
        <div className="flex items-baseline justify-between gap-3">
          <strong className="text-gold">Your fare:</strong>
          {vehicle && (
            <span className="text-right shrink-0">
              <span className="block text-[10px] tracking-[0.2em] text-white/50 uppercase">Estimated total</span>
              <span className="text-xl font-semibold text-gold font-mono">
                ${Number(vehicle.price_breakdown?.grandTotal ?? vehicle.estimated_price ?? 0).toFixed(2)}
              </span>
            </span>
          )}
        </div>
        {vehicle?.price_breakdown && (
          <FareBreakdown breakdown={vehicle.price_breakdown} defaultOpen />
        )}
        <p className="mt-2 text-xs leading-relaxed text-white/60">
          Your fixed fare is quoted before you book and includes gratuity.
          Airport pickups include 60 minutes of complimentary wait time; all other pickups include 15 minutes. No charge will be made until 24 hours before pickup.
        </p>
      </div>
    </>
  );
}

function Field({ icon: Icon, label, children }: { icon: React.ElementType; label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-[10px] tracking-[0.25em] uppercase text-white/55 mb-1.5 flex items-center gap-2">
        <Icon className="h-3 w-3 text-gold" /> {label}
      </span>
      {children}
    </label>
  );
}

function FlightInfoModal({ 
  isOpen, 
  onClose, 
  data, 
  onSave, 
  onClear 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  data: FlightInfo; 
  onSave: (newData: FlightInfo) => void;
  onClear: () => void;
}) {
  const [localData, setLocalData] = useState<FlightInfo>(data);

  useEffect(() => {
    setLocalData(data);
  }, [data, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#1e293b] w-full max-w-[320px] rounded-xl overflow-hidden shadow-2xl border border-white/10">
        <div className="bg-[#2d3748] px-4 py-2 flex justify-between items-center border-b border-white/5">
          <span className="text-white font-semibold text-sm">Flight Info</span>
          <button onClick={onClose} className="text-white/60 hover:text-white transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        
        <div className="p-4 space-y-4">
          <div className="flex gap-2">
            <button 
              type="button"
              onClick={() => setLocalData({ ...localData, international: true, domestic: false })}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-1 rounded text-[11px] font-medium transition-all ${localData.international ? 'bg-[#337ab7] text-white shadow-lg' : 'bg-[#2d3748] text-white/70 hover:bg-[#3d485a]'}`}
            >
              <Globe className="w-3 h-3" /> International
            </button>
            <button 
              type="button"
              onClick={() => setLocalData({ ...localData, international: false, domestic: true })}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-1 rounded text-[11px] font-medium transition-all ${localData.domestic ? 'bg-[#337ab7] text-white shadow-lg' : 'bg-[#2d3748] text-white/70 hover:bg-[#3d485a]'}`}
            >
              <Globe className="w-3 h-3" /> Domestic
            </button>
          </div>

          <div className="flex gap-2">
            <button 
              type="button"
              onClick={() => setLocalData({ ...localData, departure: true, arrival: false })}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-1 rounded text-[11px] font-medium transition-all ${localData.departure ? 'bg-[#337ab7] text-white shadow-lg' : 'bg-[#2d3748] text-white/70 hover:bg-[#3d485a]'}`}
            >
              <Plane className="w-3 h-3 -rotate-45" /> Departure
            </button>
            <button 
              type="button"
              onClick={() => setLocalData({ ...localData, departure: false, arrival: true })}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-1 rounded text-[11px] font-medium transition-all ${localData.arrival ? 'bg-[#337ab7] text-white shadow-lg' : 'bg-[#2d3748] text-white/70 hover:bg-[#3d485a]'}`}
            >
              <Plane className="w-3 h-3 rotate-45" /> Arrival
            </button>
          </div>

          <div className="relative">
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
              <Plane className="w-4 h-4 text-[#333]/40" />
            </div>
            <input 
              type="text"
              placeholder="Airline & Flight #"
              className="w-full bg-white text-[#333] rounded-lg py-2.5 pl-10 pr-4 text-sm focus:outline-none placeholder:text-gray-400"
              value={localData.airline_flight_no}
              onChange={(e) => setLocalData({ ...localData, airline_flight_no: e.target.value })}
            />
          </div>

          <div>
            <span className="text-white/70 text-xs mb-1.5 block">Airport Meet & Greet (Optional)</span>
            <div className="flex gap-2">
              <button 
                type="button"
                onClick={() => setLocalData({ ...localData, meet_and_greet: true })}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-1 rounded text-[11px] font-medium transition-all ${localData.meet_and_greet ? 'bg-[#337ab7] text-white shadow-lg' : 'bg-[#2d3748] text-white/70 hover:bg-[#3d485a]'}`}
              >
                ✓ Yes
              </button>
              <button 
                type="button"
                onClick={() => setLocalData({ ...localData, meet_and_greet: false })}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-1 rounded text-[11px] font-medium transition-all ${!localData.meet_and_greet ? 'bg-[#337ab7] text-white shadow-lg' : 'bg-[#2d3748] text-white/70 hover:bg-[#3d485a]'}`}
              >
                ✕ No
              </button>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button 
              type="button"
              onClick={() => onSave(localData)}
              className="flex-1 bg-[#5cb85c] hover:bg-[#4cae4c] text-white py-2 rounded font-medium text-sm transition-colors shadow-md active:scale-95"
            >
              Save & Close
            </button>
            <button 
              type="button"
              onClick={() => {
                const cleared = { international: false, domestic: false, departure: false, arrival: false, airline_flight_no: "", meet_and_greet: false };
                setLocalData(cleared);
                onClear();
              }}
              className="bg-[#c9302c] hover:bg-[#ac2925] text-white px-4 py-2 rounded font-medium text-sm transition-colors shadow-md active:scale-95"
            >
              Clear
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
