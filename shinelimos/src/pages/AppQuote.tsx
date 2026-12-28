import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft, ArrowRight, ArrowUpDown, Briefcase, Calendar, Car, Check, ChevronRight,
  Clock, CreditCard, Download, Eye, EyeOff, Heart, LifeBuoy, Loader2, LogIn, LogOut,
  MapPin, Menu, Minus, MoreVertical, Phone, Plane, Plus, Route, ShieldCheck,
  Sparkles, UserPlus, Users, X,
} from "lucide-react";
import AddressSearch, { type AddressMeta } from "../components/AddressSearch";
import LiveRouteMap from "../components/LiveRouteMap";
import { useInstallPrompt } from "../components/InstallApp";
import { COMPANY } from "../data";
import { API_BASE_URL, getQuote, initiateBooking, finalizeBooking, requestPayment } from "../utils/api";
import { LEAD_TIME_MESSAGE, getDefaultPickup, isWithinLeadTime, todayInNewYork } from "../utils/leadTime";
import { displayVehicleDescription, displayVehicleExamples, displayVehicleImage, displayVehicleName } from "../utils/vehicleDisplay";

type TripType = "one-way" | "round-trip" | "hourly";
type Sheet = "quote" | "results" | "auth" | "checkout" | "confirm" | null;
type Loc = { address: string; zip: string; lat: number | null; lng: number | null };
type Customer = { id?: number | string; name?: string; email?: string };
type VehicleResult = {
  id?: number | string; vehicle_id?: number | string; vehicle_name?: string; name?: string;
  vehicle_class?: string; vehicle_class_name?: string; class?: string; description?: string; discription?: string; images?: string[]; image?: string; image_url?: string;
  passenger_capacity?: number; passengers?: number; luggage_capacity?: number; luggage?: number;
  estimated_price?: number | string; total_price?: number | string; price?: number | string; price_breakdown?: { grandTotal?: number | string; subtotal?: number | string; trafficAdjustment?: number; trafficDelayMinutes?: number; trafficNormalMinutes?: number; trafficExpectedMinutes?: number; trafficSource?: string };
};

const emptyLoc = (): Loc => ({ address: "", zip: "", lat: null, lng: null });
const money = (n?: number | string) => { const v = typeof n === 'string' ? parseFloat(n) : n; return typeof v === 'number' && Number.isFinite(v) ? v.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: v % 1 ? 2 : 0 }) : '—'; };
const to24Hour = (t: string) => { const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i.exec(t.trim()); if (!m) return t; let h = Number(m[1]); const ap = m[3]?.toUpperCase(); if (ap === "PM" && h < 12) h += 12; if (ap === "AM" && h === 12) h = 0; return `${String(h).padStart(2, "0")}:${m[2]}`; };
const prettyDate = (date: string, time: string) => {
  if (!date) return "Choose date & time";
  const d = new Date(`${date}T${time || "12:00"}:00`);
  return Number.isNaN(d.getTime()) ? `${date} ${time}` : d.toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
};

export default function AppQuote() {
  const navigate = useNavigate();
  const install = useInstallPrompt();
  const [defaultPickup] = useState(getDefaultPickup);
  const [tripType, setTripType] = useState<TripType>("one-way");
  const [pickup, setPickup] = useState<Loc>(emptyLoc);
  const [dropoff, setDropoff] = useState<Loc>(emptyLoc);

  const [sheet, setSheet] = useState<Sheet>(null);
  const [drawer, setDrawer] = useState(false);
  const [date, setDate] = useState(defaultPickup.date);
  const [time, setTime] = useState(() => to24Hour(defaultPickup.time));
  const [returnDate, setReturnDate] = useState(defaultPickup.date);
  const [returnTime, setReturnTime] = useState("17:00");
  const [duration, setDuration] = useState(3);
  const [passengers, setPassengers] = useState(2);
  const [flight, setFlight] = useState("");
  const [showFlight, setShowFlight] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [vehicles, setVehicles] = useState<VehicleResult[]>([]); const [sortAsc, setSortAsc] = useState(true); const vehiclePrice = (v: any) => Number(v.price_breakdown?.grandTotal ?? v.estimated_price ?? v.total_price ?? v.price_breakdown?.subtotal ?? 0);
  const [selected, setSelected] = useState<any>(null);
  const [guest, setGuest] = useState(false);
  const [authReturn, setAuthReturn] = useState(false);
  const [paying, setPaying] = useState(false);
  const [coError, setCoError] = useState("");
  const [confirmId, setConfirmId] = useState("");
  const [co, setCo] = useState({ first: "", last: "", email: "", phone: "", notes: "", meet: false, childSeats: 0, luggage: 2 });
  const [quoteNote, setQuoteNote] = useState("");
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [authMode, setAuthMode] = useState<"login" | "register">("register");
  const [auth, setAuth] = useState({ first: "", last: "", email: "", password: "" });
  const [authErrors, setAuthErrors] = useState<Record<string, string>>({});
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    document.title = "Shine Limos App — Get a Quote";
    fetch(`${API_BASE_URL}/customer/me`, { credentials: "include" })
      .then(async (r) => (r.ok ? r.json() : null))
      .then((d) => setCustomer(d?.customer || d?.user || null))
      .catch(() => undefined);
  }, []);

  const needsDropoff = tripType !== "hourly";
  const routeLabel = useMemo(() => {
    if (!pickup.address) return "Where are you going?";
    if (tripType === "hourly") return `${pickup.address} · ${duration} hours`;
    return dropoff.address ? `${pickup.address} → ${dropoff.address}` : pickup.address;
  }, [pickup.address, dropoff.address, tripType, duration]);

  const setLoc = (which: "pickup" | "dropoff") => (address: string, meta?: AddressMeta) => {
    const next: Loc = {
      address,
      zip: meta?.zip || address.match(/\b\d{5}(?:-\d{4})?\b/)?.[0] || "",
      lat: typeof meta?.lat === "number" ? meta.lat : null,
      lng: typeof meta?.lng === "number" ? meta.lng : null,
    };
    (which === "pickup" ? setPickup : setDropoff)(next);
    setError("");
  };

  const swap = () => { setPickup(dropoff); setDropoff(pickup); };

  const validateQuote = () => {
    if (!pickup.address.trim()) return "Enter a pickup location (A).";
    if (needsDropoff && !dropoff.address.trim()) return "Enter a destination (B).";
    if (!date || !time) return "Choose a pickup date and time.";
    if (isWithinLeadTime(date, time)) return LEAD_TIME_MESSAGE;
    if (tripType === "round-trip" && (!returnDate || !returnTime || `${returnDate}T${returnTime}` <= `${date}T${time}`))
      return "Choose a return date and time after pickup.";
    if (tripType === "hourly" && duration < 1) return "Choose how many hours you need.";
    return "";
  };

  // Exact segment shape Booking.tsx sends to the existing quote endpoint:
  // trip_details is an array of segments; pricing stays server-side.
  const to12Hour = (t: string) => { const [h, m] = t.split(':').map(Number); const ap = h >= 12 ? 'PM' : 'AM'; return `${h % 12 || 12}:${String(m || 0).padStart(2, '0')} ${ap}`; };
  const segment = (from: Loc, to: Loc, d: string, t: string, leg: string, withFlight = false) => ({
    trip_type: tripType === 'hourly' ? 'Hourly' : tripType === 'round-trip' ? 'Round Trip' : 'One Way',
    leg,
    occasion: 'Business',
    total_passengers: String(passengers),
    total_luggage: String(co.luggage),
    date: d,
    start_time: to12Hour(t),
    duration: tripType === 'hourly' ? `${duration} ${duration === 1 ? 'hour' : 'hours'}` : '',
    pickup_location: from.address,
    pickup_details: { zip: from.zip, lat: from.lat, lng: from.lng },
    dropoff_location: to.address,
    dropoff_details: { zip: to.zip, lat: to.lat, lng: to.lng },
    flight_info: withFlight && flight.trim()
      ? { international: false, domestic: false, departure: false, arrival: true, airline_flight_no: flight.trim().toUpperCase(), meet_and_greet: co.meet }
      : { international: false, domestic: false, departure: false, arrival: false, airline_flight_no: '', meet_and_greet: co.meet },
    stops: [],
  });

  const requestQuote = async (e?: FormEvent) => {
    e?.preventDefault();
    const problem = validateQuote();
    if (problem) { setError(problem); return; }
    setError(""); setLoading(true);
    const tripDetails = buildTripDetails();
    try {
      const result = await getQuote(tripDetails);
      const list: VehicleResult[] = result?.available_vehicles || result?.vehicles || [];
      setVehicles(Array.isArray(list) ? list : []);
      const rt = result?.route; const bd: any = list[0]?.price_breakdown;
      setQuoteNote(rt?.distance_miles ? `${Number(rt.distance_miles).toFixed(1)} miles · ${Math.round(rt.expected_minutes || rt.normal_minutes || 0)} min${bd?.trafficAdjustment > 0 ? ` incl. ${bd.trafficDelayMinutes} min traffic` : ""} · one guaranteed all-in price` : "One guaranteed all-in price for the trip as entered");
      setSheet("results");
      if (!list.length) setError("No vehicles came back for that trip. Check the locations or call us and we will quote it manually.");
    } catch (err: any) {
      setError(err?.response?.data?.error || err?.response?.data?.message || "We could not price that trip just now. Please check the locations and try again.");
    } finally { setLoading(false); }
  };

  const continueToBooking = (vehicle?: VehicleResult) => {
    const p = new URLSearchParams();
    p.set("type", tripType);
    p.set("pickup", pickup.address);
    if (pickup.zip) p.set("pickup_zip", pickup.zip);
    if (needsDropoff) { p.set("dropoff", dropoff.address); if (dropoff.zip) p.set("dropoff_zip", dropoff.zip); }
    p.set("date", date); p.set("time", time); p.set("pax", String(passengers));
    if (tripType === "hourly") p.set("duration", String(duration));
    if (tripType === "round-trip") { p.set("return_date", returnDate); p.set("return_time", returnTime); }
    if (flight.trim()) p.set("flight", flight.trim().toUpperCase());
    const vid = vehicle?.vehicle_id ?? vehicle?.id;
    if (vid != null) p.set("vehicle", String(vid));
    navigate(`/booking?${p.toString()}`);
  };

  const openAuth = (mode: "login" | "register") => { setAuthMode(mode); setDrawer(false); setAuthError(""); setSheet("auth"); };

  useEffect(() => { const q = new URLSearchParams(window.location.search || window.location.hash.split("?")[1] || ""); if (q.get("payment") === "success") { setConfirmId(q.get("booking_id") || ""); setSheet("confirm"); } }, []);
  useEffect(() => { if (customer) setCo((c) => ({ ...c, email: c.email || customer.email || "", first: c.first || (customer.name || "").split(" ")[0] || "", last: c.last || (customer.name || "").split(" ").slice(1).join(" ") })); }, [customer]);

    const buildTripDetails = () => tripType === 'round-trip' ? [segment(pickup, dropoff, date, time, 'outbound', true), segment(dropoff, pickup, returnDate, returnTime, 'return')] : [segment(pickup, needsDropoff ? dropoff : pickup, date, time, 'outbound', true)];
  const payCheckout = async () => {
    if (!selected) return;
    if (!customer && !guest) { setCoError("Register, sign in, or continue as guest to book."); return; }
    if (!co.first.trim() || !co.last.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(co.email) || co.phone.replace(/\D/g, "").length < 7) { setCoError("Enter passenger first/last name, a valid email, and phone."); return; }
    setPaying(true); setCoError("");
    try {
      const tripDetails = buildTripDetails();
      const init = await initiateBooking(tripDetails);
      const bookingId = init.booking_id || init.booking?._id || init._id;
      if (!bookingId) throw new Error("Could not start booking. Please try again.");
      const v = selected.raw;
      await finalizeBooking({ booking_id: bookingId, vehicle_details: v, contact_details: { first_name: co.first.trim(), last_name: co.last.trim(), email: co.email.trim(), primary_phone: { number: co.phone.trim(), type: "mobile" } }, special_requests: [co.childSeats ? `Child seats requested: ${co.childSeats}` : "", co.notes.trim()].filter(Boolean).join(" | ") });
      const pay = await requestPayment(bookingId, true, "app");
      const url = pay.checkout_url || pay.url;
      if (!url) throw new Error("Payment could not be started. Your booking is saved; please contact us.");
      window.location.href = url;
    } catch (e:any) { setCoError(e?.response?.data?.message || e?.message || "Checkout failed. Please try again."); setPaying(false); }
  };

  const submitAuth = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (authMode === "register") {
      if (!auth.first.trim()) errs.first = "First name is required.";
      if (!auth.last.trim()) errs.last = "Last name is required.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(auth.email.trim())) errs.email = "Enter a valid email address.";
    if (auth.password.length < 8) errs.password = "Password must be at least 8 characters.";
    setAuthErrors(errs); setAuthError("");
    if (Object.keys(errs).length) return;
    setAuthLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/customer/${authMode === "register" ? "register" : "login"}`, {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(authMode === "register"
          ? { name: `${auth.first.trim()} ${auth.last.trim()}`, email: auth.email.trim().toLowerCase(), password: auth.password }
          : { email: auth.email.trim().toLowerCase(), password: auth.password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || data?.message || "Could not complete that. Please try again.");
      setCustomer(data?.customer || data?.user || { name: `${auth.first} ${auth.last}`.trim(), email: auth.email });
      setSheet(authReturn ? "checkout" : null); setAuthReturn(false);
      setNotice(authMode === "register" ? "Account created — welcome to Shine Limos." : "Signed in — welcome back.");
    } catch (err: any) { setAuthError(err?.message || "Could not complete that. Please try again."); }
    finally { setAuthLoading(false); }
  };

  const signOut = async () => {
    await fetch(`${API_BASE_URL}/customer/logout`, { method: "POST", credentials: "include" }).catch(() => undefined);
    setCustomer(null); setDrawer(false); setNotice("Signed out.");
  };

  const drawerItems: { label: string; icon: any; to: string; auth?: boolean }[] = [
    { label: "My Rides", icon: Route, to: "/accounts?section=rides", auth: true },
    { label: "Favorites", icon: Heart, to: "/accounts?section=favorites", auth: true },
    { label: "Payments", icon: CreditCard, to: "/accounts?section=payments", auth: true },
    { label: "Support", icon: LifeBuoy, to: "/accounts?section=support" },
  ];
  const inputCls = "w-full rounded-2xl border border-neutral-200 bg-white px-4 py-3.5 text-[16px] text-neutral-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100";
  const labelCls = "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-neutral-500";

  return (
    <div className="min-h-dvh bg-neutral-950 text-neutral-900 sm:py-6">
      <div className="relative mx-auto flex min-h-dvh w-full max-w-[430px] flex-col overflow-hidden bg-[#f7f5f0] shadow-2xl sm:min-h-[calc(100dvh-3rem)] sm:rounded-[2rem]">
        <header className="absolute inset-x-0 top-0 z-30 flex items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))] text-white">
          <button aria-label="Open menu" onClick={() => setDrawer(true)} className="grid h-11 w-11 place-items-center rounded-full bg-black/35 backdrop-blur"><Menu className="h-6 w-6" /></button>
          <div className="text-center drop-shadow">
            <img src="/logo/logo.webp" alt="Shine Limos" className="mx-auto h-11 w-auto rounded-xl object-contain" />
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-white/85">Washington DC · Chauffeur</p>
          </div>
          <button aria-label="More options" onClick={() => setDrawer(true)} className="grid h-11 w-11 place-items-center rounded-full bg-black/35 backdrop-blur"><MoreVertical className="h-6 w-6" /></button>
        </header>

        <section className="relative min-h-[46dvh] shrink-0">
          {pickup.lat != null && pickup.lng != null ? (
            <div className="absolute inset-0"><LiveRouteMap pickup={pickup} dropoff={dropoff} tripType={tripType} duration={duration} height={350} badgeTop pickupDate={date} pickupTime={time} /></div>
          ) : (<>
          <img src="/images/media-generation-photorealistic-black-mercedes-0-d375c845-bfe2-4c9e-a6ca-08adbee4a813.webp" alt="Black Mercedes-Benz chauffeur car in Washington DC" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/10 to-[#f7f5f0]" />
          </>)}
          <div className={`relative px-5 pb-16 pt-28 text-white ${pickup.lat != null ? "pointer-events-none" : ""}`}>
            <p className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-black/35 px-3 py-1 text-xs font-semibold backdrop-blur"><Sparkles className="h-3.5 w-3.5 text-amber-400" /> Quote first — no account needed</p>
            {pickup.lat == null && <h1 className="font-serif text-4xl font-bold leading-[1.05] drop-shadow">Where to,<br />in style?</h1>}
            {pickup.lat == null && <p className="mt-2 max-w-[19rem] text-sm text-white/90 drop-shadow">Airport, city and hourly chauffeur rides with an all-in price before you book.</p>}
          </div>
        </section>

        <main className="relative z-10 -mt-12 flex-1 px-4 pb-8">
          {notice && <button onClick={() => setNotice("")} className="mb-3 flex w-full items-center gap-2 rounded-2xl bg-emerald-700 px-4 py-3 text-left text-sm font-medium text-white"><Check className="h-5 w-5 shrink-0" />{notice}</button>}
          <div className="rounded-[1.75rem] bg-white p-4 shadow-xl shadow-neutral-900/10 ring-1 ring-black/5">
            <div className="mb-4 grid grid-cols-3 rounded-full bg-neutral-100 p-1" role="tablist" aria-label="Trip type">
              {(["one-way", "round-trip", "hourly"] as TripType[]).map((t) => (
                <button key={t} role="tab" aria-selected={tripType === t} onClick={() => { setTripType(t); setError(""); }}
                  className={`rounded-full py-2.5 text-[13px] font-semibold capitalize transition ${tripType === t ? "bg-neutral-900 text-white shadow" : "text-neutral-600"}`}>
                  {t.replace("-", " ")}
                </button>
              ))}
            </div>

            <div className="relative space-y-2.5">
              <div>
<span className={labelCls}>A · Pickup</span>
<AddressSearch value={pickup.address} showCurrentLocation hint={false} onChange={setLoc("pickup")} onTextChange={(v) => setLoc("pickup")(v)} placeholder="Pickup address or airport" inputClassName="w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-3.5 pr-11 text-[16px] font-medium text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/15" />
</div>
{needsDropoff && (
<>
<button type="button" aria-label="Swap pickup and destination" onClick={swap} className="absolute right-3 top-[3.3rem] z-20 grid h-9 w-9 place-items-center rounded-full bg-neutral-900 text-white shadow-md ring-4 ring-white transition hover:bg-neutral-700"><ArrowUpDown className="h-4 w-4" /></button>
<div>
<span className={labelCls}>B · Destination</span>
<AddressSearch value={dropoff.address} hint={false} onChange={setLoc("dropoff")} onTextChange={(v) => setLoc("dropoff")(v)} placeholder="Destination address or airport" inputClassName="w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-3.5 pr-11 text-[16px] font-medium text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/15" />
</div>
</>
)}
            </div>

            <button onClick={() => setSheet("quote")} className="mt-3 flex w-full items-center gap-3 rounded-2xl bg-neutral-50 px-4 py-3.5 text-left ring-1 ring-neutral-200">
              <Calendar className="h-5 w-5 text-amber-600" />
              <span className="flex-1 text-[15px] font-medium">{prettyDate(date, time)}{tripType === "hourly" ? ` · ${duration} hrs` : ""}</span>
              <span className="inline-flex items-center gap-1 text-sm text-neutral-600"><Users className="h-4 w-4" />{passengers}</span>
            </button>
            {error && sheet === null && <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2.5 text-sm text-red-700">{error}</p>}
            <button onClick={() => requestQuote()} disabled={loading}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-amber-500 py-4 text-base font-bold text-neutral-950 shadow-lg shadow-amber-500/25 disabled:opacity-60">
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Car className="h-5 w-5" />} Get my quote <ArrowRight className="h-5 w-5" />
            </button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-neutral-500"><ShieldCheck className="h-4 w-4 text-emerald-600" /> Flight tracking · Meet &amp; greet · Free cancellation window</p>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2.5 text-center">
            {([
            ["IAD", "Dulles Airport", { address: "Washington Dulles International Airport (IAD), Dulles, VA", zip: "20166", lat: 38.9531, lng: -77.4565 }],
            ["DCA", "Reagan Airport", { address: "Ronald Reagan Washington National Airport (DCA), Arlington, VA", zip: "22202", lat: 38.8512, lng: -77.0402 }],
            ["Hourly", "As directed", null],
          ] as [string, string, Loc | null][]).map(([a, b, loc]) => (
              <button key={a} onClick={() => { if (loc) { setPickup(loc); setError(""); } else setTripType("hourly"); }} className="rounded-2xl bg-white px-2 py-3 shadow-sm ring-1 ring-black/5">
                <Plane className="mx-auto mb-1 h-5 w-5 text-amber-600" /><span className="block text-sm font-bold">{a}</span><span className="text-xs text-neutral-500">{b}</span>
              </button>
            ))}
          </div>
          <p className="mt-5 truncate text-center text-xs text-neutral-500">{routeLabel}</p>
        </main>

        <div aria-hidden={!drawer} className={`fixed inset-0 z-50 mx-auto w-full max-w-[430px] ${drawer ? "" : "pointer-events-none invisible"}`}>
            <button aria-label="Close menu" onClick={() => setDrawer(false)} className="absolute inset-0 bg-black/55" />
            <aside className="absolute inset-y-0 left-0 flex w-[82%] max-w-[330px] flex-col bg-neutral-950 text-white shadow-2xl">
              <div className="flex items-start justify-between px-5 pb-5 pt-[max(1.25rem,env(safe-area-inset-top))]">
                <div>
                  <p className="font-serif text-2xl font-bold">SHINE <span className="text-amber-400">LIMOS</span></p>
                  <p className="mt-1 text-sm text-white/65">{customer ? `Hello, ${customer.name || customer.email}` : "Your chauffeur, on demand"}</p>
                </div>
                <button aria-label="Close" onClick={() => setDrawer(false)} className="grid h-10 w-10 place-items-center rounded-full bg-white/10"><X className="h-5 w-5" /></button>
              </div>
              <nav className="flex-1 space-y-1 overflow-y-auto px-3">
                {customer ? (
                  <Link to="/accounts" className="flex items-center gap-3 rounded-2xl px-3 py-3.5 font-semibold hover:bg-white/10"><span className="grid h-10 w-10 place-items-center rounded-full bg-amber-500 font-bold text-neutral-950">{(customer.name || customer.email || "S").charAt(0).toUpperCase()}</span><span className="flex-1">My Account</span><ChevronRight className="h-5 w-5 text-white/50" /></Link>
                ) : (
                  <>
                    <button onClick={() => openAuth("login")} className="flex w-full items-center gap-3 rounded-2xl px-3 py-3.5 text-left font-semibold hover:bg-white/10"><LogIn className="h-6 w-6 text-amber-400" /><span className="flex-1">Sign In</span><ChevronRight className="h-5 w-5 text-white/50" /></button>
                    <button onClick={() => openAuth("register")} className="flex w-full items-center gap-3 rounded-2xl px-3 py-3.5 text-left font-semibold hover:bg-white/10"><UserPlus className="h-6 w-6 text-amber-400" /><span className="flex-1">Register</span><ChevronRight className="h-5 w-5 text-white/50" /></button>
                  </>
                )}
                <div className="my-3 border-t border-white/10" />
                {drawerItems.map(({ label, icon: Icon, to, auth }) => auth && !customer ? (<span key={label} aria-disabled={"true"} title="Sign in to use this" className="flex cursor-not-allowed items-center gap-3 rounded-2xl px-3 py-3.5 font-medium text-white/35"><Icon className="h-6 w-6 text-white/30" /><span className="flex-1">{label}</span><ChevronRight className="h-5 w-5 text-white/20" /></span>) : (
                  <Link key={label} to={to} className="flex items-center gap-3 rounded-2xl px-3 py-3.5 font-medium hover:bg-white/10"><Icon className="h-6 w-6 text-amber-400" /><span className="flex-1">{label}</span><ChevronRight className="h-5 w-5 text-white/50" /></Link>
                ))}
                {!install.installed && (
                  <button onClick={() => { setDrawer(false); install.install(install.isIOS ? 'ios' : 'android'); }} className="flex w-full items-center gap-3 rounded-2xl px-3 py-3.5 text-left font-medium hover:bg-white/10"><Download className="h-6 w-6 text-amber-400" /><span className="flex-1">Install App</span><ChevronRight className="h-5 w-5 text-white/50" /></button>
                )}
                <a href={`tel:${COMPANY.phoneRaw}`} className="flex items-center gap-3 rounded-2xl px-3 py-3.5 font-medium hover:bg-white/10"><Phone className="h-6 w-6 text-amber-400" /><span className="flex-1">Call {COMPANY.phone}</span></a>
              </nav>
              <div className="px-5 py-5">
                {customer && <button onClick={signOut} className="mb-4 flex items-center gap-2 text-sm font-semibold text-white/80"><LogOut className="h-5 w-5" /> Sign out</button>}
                <p className="text-xs leading-relaxed text-white/45">Quote first, book when ready. Rides, favorites and payments live in your Shine account.</p>
              </div>
            </aside>
          </div>

        {sheet && (
          <div className="fixed inset-0 z-40 mx-auto w-full max-w-[430px]">
            <button aria-label="Close sheet" onClick={() => setSheet(null)} className="absolute inset-0 bg-black/50" />
            <section className="absolute inset-x-0 bottom-0 max-h-[92dvh] overflow-y-auto rounded-t-[2rem] bg-white px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 shadow-2xl">
              <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-neutral-200" />

              {sheet === "quote" && (
                <form onSubmit={requestQuote}>
                  <h2 className="text-2xl font-bold">Get your quote</h2>
                  <p className="mb-4 text-sm text-neutral-500">A to B, priced before you book.</p>
                  <div className="mb-4 grid grid-cols-3 rounded-full bg-neutral-100 p-1">
                    {(["one-way", "round-trip", "hourly"] as TripType[]).map((t) => (
                      <button type="button" key={t} onClick={() => setTripType(t)} className={`rounded-full py-2.5 text-[13px] font-semibold capitalize ${tripType === t ? "bg-neutral-900 text-white" : "text-neutral-600"}`}>{t.replace("-", " ")}</button>
                    ))}
                  </div>
                  {pickup.lat != null && <div className="mb-4 overflow-hidden rounded-3xl ring-1 ring-neutral-200"><LiveRouteMap pickup={pickup} dropoff={dropoff} tripType={tripType} duration={duration} height={200} pickupDate={date} pickupTime={time} /></div>}
                  <div className="relative space-y-3">
                    <div><span className={labelCls}>A · Pickup</span><AddressSearch value={pickup.address} showCurrentLocation hint={false} onChange={setLoc("pickup")} onTextChange={(v) => setLoc("pickup")(v)} placeholder="Pickup address or airport" inputClassName={`${inputCls} pr-11`} /></div>
{needsDropoff && <button type="button" aria-label="Swap pickup and destination" onClick={swap} className="absolute right-3 top-[3.3rem] z-20 grid h-9 w-9 place-items-center rounded-full bg-neutral-900 text-white shadow-md ring-4 ring-white transition hover:bg-neutral-700"><ArrowUpDown className="h-4 w-4" /></button>}
                    {needsDropoff && <div><span className={labelCls}>B · Destination</span><AddressSearch value={dropoff.address} hint={false} onChange={setLoc("dropoff")} onTextChange={(v) => setLoc("dropoff")(v)} placeholder="Destination address or airport" inputClassName={`${inputCls} pr-11`} /></div>}
<div className="flex flex-wrap gap-2"><button type="button" aria-label="Set pickup to Dulles Airport IAD" onClick={() => { setPickup({ address: "Washington Dulles International Airport (IAD), Dulles, VA", zip: "20166", lat: 38.9531, lng: -77.4565 }); setError(""); }} className="rounded-full bg-neutral-100 px-3.5 py-2 text-sm font-semibold text-neutral-800 ring-1 ring-neutral-200 transition hover:bg-amber-100">IAD · Dulles</button><button type="button" aria-label="Set pickup to Reagan Airport DCA" onClick={() => { setPickup({ address: "Ronald Reagan Washington National Airport (DCA), Arlington, VA", zip: "22202", lat: 38.8512, lng: -77.0402 }); setError(""); }} className="rounded-full bg-neutral-100 px-3.5 py-2 text-sm font-semibold text-neutral-800 ring-1 ring-neutral-200 transition hover:bg-amber-100">DCA · Reagan</button></div>
                    {tripType === "hourly" && (
                      <div className="flex items-center justify-between rounded-2xl bg-neutral-50 px-4 py-3 ring-1 ring-neutral-200">
                        <span className="flex items-center gap-2 font-medium"><Clock className="h-5 w-5 text-amber-600" /> Duration</span>
                        <span className="flex items-center gap-3">
                          <button type="button" aria-label="Fewer hours" onClick={() => setDuration(Math.max(1, duration - 1))} className="grid h-9 w-9 place-items-center rounded-full bg-white ring-1 ring-neutral-200"><Minus className="h-4 w-4" /></button>
                          <strong className="min-w-16 text-center">{duration} {duration === 1 ? "hour" : "hours"}</strong>
                          <button type="button" aria-label="More hours" onClick={() => setDuration(Math.min(24, duration + 1))} className="grid h-9 w-9 place-items-center rounded-full bg-white ring-1 ring-neutral-200"><Plus className="h-4 w-4" /></button>
                        </span>
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-3">
                      <label><span className={labelCls}>Pickup date</span><input type="date" min={todayInNewYork()} value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} /></label>
                      <label><span className={labelCls}>Pickup time</span><input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={inputCls} /></label>
                    </div>
                    {tripType === "round-trip" && (
                      <div className="grid grid-cols-2 gap-3">
                        <label><span className={labelCls}>Return date</span><input type="date" min={date || todayInNewYork()} value={returnDate} onChange={(e) => setReturnDate(e.target.value)} className={inputCls} /></label>
                        <label><span className={labelCls}>Return time</span><input type="time" value={returnTime} onChange={(e) => setReturnTime(e.target.value)} className={inputCls} /></label>
                      </div>
                    )}
                    <div className="flex items-center justify-between rounded-2xl bg-neutral-50 px-4 py-3 ring-1 ring-neutral-200">
                      <span className="flex items-center gap-2 font-medium"><Users className="h-5 w-5 text-amber-600" /> Passengers</span>
                      <span className="flex items-center gap-3">
                        <button type="button" aria-label="Fewer passengers" onClick={() => setPassengers(Math.max(1, passengers - 1))} className="grid h-9 w-9 place-items-center rounded-full bg-white ring-1 ring-neutral-200"><Minus className="h-4 w-4" /></button>
                        <strong className="min-w-8 text-center">{passengers}</strong>
                        <button type="button" aria-label="More passengers" onClick={() => setPassengers(Math.min(55, passengers + 1))} className="grid h-9 w-9 place-items-center rounded-full bg-white ring-1 ring-neutral-200"><Plus className="h-4 w-4" /></button>
                      </span>
                    </div>
                    {!showFlight ? (
                      <button type="button" onClick={() => setShowFlight(true)} className="flex items-center gap-2 py-1 text-sm font-semibold text-amber-700"><Plane className="h-4 w-4" /> Add flight number <span className="font-normal text-neutral-500">(optional)</span></button>
                    ) : (
                      <label><span className={labelCls}>Flight number · optional</span><input value={flight} onChange={(e) => setFlight(e.target.value.toUpperCase())} placeholder="e.g. DL1234" autoCapitalize="characters" className={inputCls} /></label>
                    )}
                  </div>
                  {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-3 py-2.5 text-sm text-red-700">{error}</p>}
                  <button disabled={loading} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-amber-500 py-4 font-bold text-neutral-950 disabled:opacity-60">
                    {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : null} See vehicles &amp; prices
                  </button>
                </form>
              )}

              {sheet === "results" && (
                <div>
                  <div className="mb-1 flex items-center gap-3">
                    <button aria-label="Back to quote" onClick={() => setSheet("quote")} className="grid h-10 w-10 place-items-center rounded-full bg-neutral-100"><ArrowLeft className="h-5 w-5" /></button>
                    <div><h2 className="text-2xl font-bold">Choose your vehicle</h2><button type="button" onClick={() => setSortAsc((v: boolean) => !v)} className="mt-1 text-sm font-semibold text-amber-700">Sort by price {sortAsc ? "↑" : "↓"}</button><p className="text-sm text-neutral-500">{prettyDate(date, time)} · {passengers} passengers</p></div>
                  </div>
                  <div className="mb-3 overflow-hidden rounded-3xl ring-1 ring-neutral-200"><LiveRouteMap pickup={pickup} dropoff={dropoff} tripType={tripType} duration={duration} height={230} pickupDate={date} pickupTime={time} /></div>
                  <p className="mb-4 truncate rounded-xl bg-neutral-50 px-3 py-2 text-sm text-neutral-600 ring-1 ring-neutral-200">{routeLabel}{quoteNote ? ` · ${quoteNote}` : ""}</p>
                  {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-3 py-2.5 text-sm text-red-700">{error}</p>}
                  <div className="space-y-3">
                    {[...vehicles].sort((a, b) => sortAsc ? vehiclePrice(a) - vehiclePrice(b) : vehiclePrice(b) - vehiclePrice(a)).map((v, i) => {
                      const rawName = v.vehicle_name || v.name || "Vehicle";
                      const name = displayVehicleName(rawName, v.vehicle_class_name || v.vehicle_class || v.class);
                      const examples = displayVehicleExamples(rawName, v.vehicle_class_name || v.vehicle_class || v.class);
                      const price = v.price_breakdown?.grandTotal ?? v.estimated_price ?? v.total_price ?? v.price_breakdown?.subtotal;
                      const pax = v.passenger_capacity ?? v.passengers;
                      const bags = v.luggage_capacity ?? v.luggage;
                      const img = displayVehicleImage(rawName, v.vehicle_class_name || v.vehicle_class || v.class, v.image_url || v.image);
                      return (
                        <article key={String(v.vehicle_id ?? v.id ?? i)} className="overflow-hidden rounded-3xl bg-white ring-1 ring-neutral-200">
                          {img && <img src={img} alt={name} className="h-36 w-full object-cover" loading="lazy" />}
                          <div className="p-4">
                            <div className="flex items-start justify-between gap-3">
                              <div><h3 className="text-lg font-bold">{name}</h3><p className="text-sm text-neutral-500">{examples ? `${examples} or similar` : "or similar"}</p></div>
                              <div className="text-right"><p className="text-xl font-extrabold">{money(price)}</p><p className="text-xs text-neutral-500">all-in</p></div>
                            </div>
                            <p className="mt-2 text-sm leading-relaxed text-neutral-600">{displayVehicleDescription(rawName, v.vehicle_class_name || v.vehicle_class || v.class, v.description || v.discription)}</p>
                            <div className="mt-3 flex flex-wrap gap-2 text-sm font-medium text-neutral-700">
                              {pax != null && <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-3 py-1.5"><Users className="h-4 w-4" /> {pax} passengers</span>}
                              {bags != null && <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-3 py-1.5"><Briefcase className="h-4 w-4" /> {bags} bags</span>}
                            </div>
                            <button onClick={() => { setSelected({ raw: v, name, examples, price, img, pax, bags }); setCoError(""); setSheet("checkout"); }} className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-neutral-900 py-3.5 font-bold text-white">Book {name} <ArrowRight className="h-5 w-5" /></button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                  {!vehicles.length && <button onClick={() => setSheet("quote")} className="w-full rounded-full bg-neutral-900 py-4 font-bold text-white">Back to quote</button>}
                </div>
              )}

              
        {sheet === "checkout" && selected && (
          <div className="space-y-4">
            <button type="button" onClick={() => setSheet("results")} className="text-sm font-semibold text-amber-600">← Vehicles</button>
            <h2 className="text-2xl font-bold">Checkout</h2>
            <div className="flex gap-3 rounded-2xl bg-neutral-50 p-3 ring-1 ring-neutral-200"><img src={selected.img} alt={selected.name} className="h-16 w-24 rounded-xl object-cover" /><div><p className="font-bold">{selected.name}</p><p className="text-sm text-neutral-500">{selected.examples ? `${selected.examples} or similar` : "or similar"}</p><p className="text-sm">{selected.pax} passengers · {selected.bags} bags</p></div></div>
            {!customer && !guest && (<div className="space-y-2"><p className="font-semibold">How would you like to continue?</p><div className="grid grid-cols-3 gap-2"><button type="button" onClick={() => { setAuthMode("register"); setAuthReturn(true); setSheet("auth"); }} className="rounded-full bg-neutral-900 py-3 text-sm font-bold text-white">Register</button><button type="button" onClick={() => { setAuthMode("login"); setAuthReturn(true); setSheet("auth"); }} className="rounded-full py-3 text-sm font-bold ring-1 ring-neutral-300">Login</button><button type="button" onClick={() => setGuest(true)} className="rounded-full py-3 text-sm font-bold ring-1 ring-neutral-300">Guest</button></div></div>)}
            {(customer || guest) && <p className="text-sm text-neutral-600">{customer ? `Signed in as ${customer.email || customer.name || "your account"}` : "Continuing as guest"}</p>}
            <div className="grid grid-cols-2 gap-3">
              <label><span className={labelCls}>First name</span><input value={co.first} onChange={(e) => setCo({ ...co, first: e.target.value })} className={inputCls} autoComplete="given-name" /></label>
              <label><span className={labelCls}>Last name</span><input value={co.last} onChange={(e) => setCo({ ...co, last: e.target.value })} className={inputCls} autoComplete="family-name" /></label>
              <label><span className={labelCls}>Email</span><input type="email" value={co.email} onChange={(e) => setCo({ ...co, email: e.target.value })} className={inputCls} autoComplete="email" /></label>
              <label><span className={labelCls}>Phone</span><input type="tel" value={co.phone} onChange={(e) => setCo({ ...co, phone: e.target.value })} className={inputCls} autoComplete="tel" /></label>
            </div>
            <div className="space-y-3 rounded-2xl bg-neutral-50 p-4 ring-1 ring-neutral-200">
              <p className="font-semibold">Extras</p>
              <label className="flex items-center justify-between gap-3 text-sm font-medium">Meet &amp; greet at arrivals<input type="checkbox" checked={co.meet} onChange={(e) => setCo({ ...co, meet: e.target.checked })} className="h-5 w-5 accent-amber-500" /></label>
              <div className="flex items-center justify-between text-sm font-medium"><span>Child seats</span><span className="flex items-center gap-3"><button type="button" aria-label="Fewer child seats" onClick={() => setCo({ ...co, childSeats: Math.max(0, co.childSeats - 1) })} className="grid h-8 w-8 place-items-center rounded-full bg-white ring-1 ring-neutral-200">−</button><strong>{co.childSeats}</strong><button type="button" aria-label="More child seats" onClick={() => setCo({ ...co, childSeats: Math.min(4, co.childSeats + 1) })} className="grid h-8 w-8 place-items-center rounded-full bg-white ring-1 ring-neutral-200">+</button></span></div>
              <div className="flex items-center justify-between text-sm font-medium"><span>Luggage</span><span className="flex items-center gap-3"><button type="button" aria-label="Less luggage" onClick={() => setCo({ ...co, luggage: Math.max(0, co.luggage - 1) })} className="grid h-8 w-8 place-items-center rounded-full bg-white ring-1 ring-neutral-200">−</button><strong>{co.luggage}</strong><button type="button" aria-label="More luggage" onClick={() => setCo({ ...co, luggage: Math.min(20, co.luggage + 1) })} className="grid h-8 w-8 place-items-center rounded-full bg-white ring-1 ring-neutral-200">+</button></span></div>
              <label><span className={labelCls}>Flight number (optional)</span><input value={flight} onChange={(e) => setFlight(e.target.value)} className={inputCls} placeholder="e.g. UA1234" /></label>
              <label><span className={labelCls}>Notes for your chauffeur</span><textarea value={co.notes} onChange={(e) => setCo({ ...co, notes: e.target.value })} className={inputCls} rows={3} placeholder="Pickup instructions, sign name, special requests…" /></label>
            </div>
            <div className="space-y-1 rounded-2xl bg-neutral-900 p-4 text-white"><p className="text-sm text-white/70">{pickup.address} → {needsDropoff ? dropoff.address : "As directed"}</p><p className="text-sm text-white/70">{date} · {time} · {passengers} passenger{passengers === 1 ? "" : "s"}{flight ? ` · Flight ${flight}` : ""}</p><div className="flex items-center justify-between pt-2"><span className="font-semibold">All-in total</span><strong className="text-2xl">{money(selected.price)}</strong></div><p className="text-xs text-white/60">One price for your trip — tolls are not charged. Secure payment by Stripe.</p></div>
            {coError && <p className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">{coError}</p>}
            <button type="button" disabled={paying} onClick={payCheckout} className="w-full rounded-full bg-amber-500 py-4 font-bold text-neutral-900 disabled:opacity-50">{paying ? "Starting secure payment…" : `Pay ${money(selected.price)}`}</button>
          </div>
        )}
        {sheet === "confirm" && (
          <div className="space-y-4 text-center"><p className="text-5xl">✓</p><h2 className="text-2xl font-bold">You are booked</h2><p className="text-neutral-600">Payment received. Your chauffeur details and receipt are on the way{confirmId ? ` for booking ${confirmId}` : ""}.</p><a href="/accounts?section=rides" className="block w-full rounded-full bg-neutral-900 py-4 font-bold text-white">View My Rides</a><button type="button" onClick={() => setSheet(null)} className="w-full rounded-full py-4 font-bold ring-1 ring-neutral-300">Done</button></div>
        )}
        {sheet === "auth" && (
                <form onSubmit={submitAuth} noValidate>
                  <h2 className="text-2xl font-bold">{authMode === "register" ? "Create your account" : "Welcome back"}</h2>
                  <p className="mb-5 text-sm text-neutral-500">{authMode === "register" ? "Simple signup for rides, favorites and payments." : "Sign in to your Shine Limos account."}</p>
                  <div className="mb-5 grid grid-cols-2 rounded-full bg-neutral-100 p-1">
                    <button type="button" onClick={() => setAuthMode("login")} className={`rounded-full py-2.5 text-sm font-semibold ${authMode === "login" ? "bg-neutral-900 text-white" : "text-neutral-600"}`}>Sign In</button>
                    <button type="button" onClick={() => setAuthMode("register")} className={`rounded-full py-2.5 text-sm font-semibold ${authMode === "register" ? "bg-neutral-900 text-white" : "text-neutral-600"}`}>Register</button>
                  </div>
                  <div className="space-y-3">
                    {authMode === "register" && (
                      <div className="grid grid-cols-2 gap-3">
                        <label><span className={labelCls}>First name</span><input autoComplete="given-name" value={auth.first} onChange={(e) => setAuth({ ...auth, first: e.target.value })} className={inputCls} placeholder="First" />{authErrors.first && <span className="mt-1 block text-sm text-red-600">{authErrors.first}</span>}</label>
                        <label><span className={labelCls}>Last name</span><input autoComplete="family-name" value={auth.last} onChange={(e) => setAuth({ ...auth, last: e.target.value })} className={inputCls} placeholder="Last" />{authErrors.last && <span className="mt-1 block text-sm text-red-600">{authErrors.last}</span>}</label>
                      </div>
                    )}
                    <label className="block"><span className={labelCls}>Email</span><input type="email" autoComplete="email" value={auth.email} onChange={(e) => setAuth({ ...auth, email: e.target.value })} className={inputCls} placeholder="you@example.com" />{authErrors.email && <span className="mt-1 block text-sm text-red-600">{authErrors.email}</span>}</label>
                    <label className="block"><span className={labelCls}>Password</span>
                      <span className="relative block">
                        <input type={showPassword ? "text" : "password"} autoComplete={authMode === "register" ? "new-password" : "current-password"} value={auth.password} onChange={(e) => setAuth({ ...auth, password: e.target.value })} className={`${inputCls} pr-12`} placeholder="At least 8 characters" />
                        <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500">{showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}</button>
                      </span>
                      {authErrors.password && <span className="mt-1 block text-sm text-red-600">{authErrors.password}</span>}
                    </label>
                  </div>
                  {authError && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-3 py-2.5 text-sm text-red-700">{authError}</p>}
                  <button disabled={authLoading} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-amber-500 py-4 font-bold text-neutral-950 disabled:opacity-60">
                    {authLoading && <Loader2 className="h-5 w-5 animate-spin" />}{authMode === "register" ? "Create account" : "Sign in"}
                  </button>
                  <Link to="/accounts" className="mt-4 block text-center text-sm font-semibold text-amber-700">Open full account portal</Link>
                </form>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
