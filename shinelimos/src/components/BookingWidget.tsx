import { useState } from "react";
import { ArrowRight, MapPin, Calendar, Users, Car, Clock } from "lucide-react";
import { GoldButton } from "./ui";
import TimePicker from "./TimePicker";
import { FLEET } from "../data";
import { useNavigate } from "react-router-dom";
import AddressSearch from "./AddressSearch"; import { LEAD_TIME_MESSAGE, getDefaultPickup, isWithinLeadTime, todayInNewYork } from "../utils/leadTime";

export default function BookingWidget({ compact = false, showVehicle = true }: { compact?: boolean; showVehicle?: boolean }) {
  const navigate = useNavigate();
  const [tab, setTab] = useState<"one-way" | "round-trip" | "hourly">("one-way");
  const [pickup, setPickup] = useState("");
  const [pickupDetails, setPickupDetails] = useState<any>(null);
  const [dropoff, setDropoff] = useState("");
  const [dropoffDetails, setDropoffDetails] = useState<any>(null);
  const [defaultPickup] = useState(getDefaultPickup); const [date, setDate] = useState(defaultPickup.date);
  const [time, setTime] = useState(defaultPickup.time);
  const [pax, setPax] = useState(2);
  const [vehicle, setVehicle] = useState(FLEET[0].slug);
  const [returnPickup, setReturnPickup] = useState<string | null>(null);
 const [returnPickupDetails, setReturnPickupDetails] = useState<any>(null);
 const [returnDropoff, setReturnDropoff] = useState<string | null>(null);
 const [returnDropoffDetails, setReturnDropoffDetails] = useState<any>(null);
 const [returnDate, setReturnDate] = useState("");
 const [returnTime, setReturnTime] = useState("");
 const [duration, setDuration] = useState("2");
 const [error, setError] = useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (date && time && isWithinLeadTime(date, time)) {
      setError(LEAD_TIME_MESSAGE);
      return;
    }
    setError(null);
    
    const isHourly = tab === "hourly";
 const isRoundTrip = tab === "round-trip";
 const effectiveReturnPickup = returnPickup ?? dropoff;
 const effectiveReturnDropoff = returnDropoff ?? pickup;
 if (isRoundTrip && (!effectiveReturnPickup || !effectiveReturnDropoff || !returnDate || !returnTime)) { setError("Please add the return pickup, drop-off, date and time."); return; }
 if (isRoundTrip && new Date(returnDate + "T" + returnTime) <= new Date(date + "T" + time)) { setError("Return date and time must be after the outbound trip."); return; }
 const q = new URLSearchParams({ type: tab, pickup, pickup_zip: pickupDetails?.postal_code || "", ...(isHourly ? {} : { dropoff, dropoff_zip: dropoffDetails?.postal_code || "" }), date, time, pax: String(pax), ...(showVehicle ? { vehicle } : {}), ...(isHourly ? { duration } : {}), ...(isRoundTrip ? { return_pickup: effectiveReturnPickup, return_pickup_zip: (returnPickupDetails ?? dropoffDetails)?.postal_code || "", return_dropoff: effectiveReturnDropoff, return_dropoff_zip: (returnDropoffDetails ?? pickupDetails)?.postal_code || "", return_date: returnDate, return_time: returnTime } : {}) });
 navigate("/booking?" + q.toString());
  };

  return (
    <div className={`glass-dark rounded-3xl ${compact ? "p-5" : "p-7 md:p-9"}`}>
      {/* Tabs */}
      <div className="flex gap-1 mb-6 p-1 rounded-full bg-white/5 border border-white/10 w-full overflow-x-auto no-scrollbar">
        {(["one-way", "round-trip", "hourly"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 min-w-fit px-3 py-2 rounded-full text-[10px] sm:text-[11px] tracking-[0.12em] sm:tracking-[0.18em] uppercase font-medium transition-all whitespace-nowrap ${
              tab === t ? "bg-gold text-black" : "text-white/60 hover:text-white"
            }`}
          >
            {t === "one-way" ? "One Way" : t === "round-trip" ? "Round Trip" : "Hourly"}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
        <Field icon={<MapPin />} label="Pickup Location">
          <AddressSearch
            value={pickup}
            onChange={(addr, details) => {
              setPickup(addr);
              setPickupDetails(details);
            }}
            showCurrentLocation placeholder="Enter pickup address"
            className="field"
          />
        </Field>
        {tab !== "hourly" && (<Field icon={<MapPin />} label="Drop-off Location">
          <AddressSearch
            value={dropoff}
            onChange={(addr, details) => {
              setDropoff(addr);
              setDropoffDetails(details);
            }}
            placeholder="Enter drop-off address"
            className="field"
          />
        </Field>)}
        <Field icon={<Calendar />} label="Date">
          <input type="date" min={todayInNewYork()} value={date} onChange={(e) => setDate(e.target.value)} required className="field" />
        </Field>
        <Field icon={<Calendar />} label="Time">
          <TimePicker value={time} onChange={(v) => setTime(v)} className="field" />
        </Field>
        {tab === "hourly" && (<Field icon={<Clock />} label="Duration (hours)"><select required value={duration} onChange={(e) => setDuration(e.target.value)} className="field">{[1,2,3,4,5,6,7,8,9,10,11,12].map((h) => (<option key={h} value={h}>{h} hour{h > 1 ? "s" : ""}</option>))}</select></Field>)}
{tab === "round-trip" && (<>
<Field icon={<MapPin />} label="Return Pickup Location"><AddressSearch value={returnPickup ?? dropoff} onChange={(v, d) => { setReturnPickup(v); setReturnPickupDetails(d); }} placeholder="Return pickup address" className="field" /></Field>
<Field icon={<MapPin />} label="Return Drop-off Location"><AddressSearch value={returnDropoff ?? pickup} onChange={(v, d) => { setReturnDropoff(v); setReturnDropoffDetails(d); }} placeholder="Return drop-off address" className="field" /></Field>
<Field icon={<Calendar />} label="Return Date"><input required type="date" min={date || todayInNewYork()} value={returnDate} onChange={(e) => setReturnDate(e.target.value)} className="field" /></Field>
<Field icon={<Clock />} label="Return Time"><TimePicker required value={returnTime} onChange={setReturnTime} /></Field>
</>)}
<Field icon={<Users />} label="Passengers">
          <input type="number" min={1} max={56} value={pax} onChange={(e) => setPax(Number(e.target.value))} required className="field" />
        </Field>
        {showVehicle && (<Field icon={<Car />} label="Vehicle">
          <select value={vehicle} onChange={(e) => setVehicle(e.target.value)} className="field">
            {FLEET.map((v) => (
              <option key={v.slug} value={v.slug} className="bg-black">
                {v.name} — {v.category}
              </option>
            ))}
          </select>
        </Field>)}

        <div className="md:col-span-2 flex justify-center pt-2">
          <GoldButton type="submit">
            Get Instant Quote <ArrowRight className="h-4 w-4" />
          </GoldButton>
        </div>
      </form>

      {(error || (!!date && !!time && isWithinLeadTime(date, time))) && (
        <p className="mt-4 text-sm text-red-400 text-center">{error || LEAD_TIME_MESSAGE}</p>
      )}

      <style>{`
        .field {
          width: 100%;
          background: transparent;
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px;
          padding: 0.7rem 0.9rem 0.7rem 2.5rem;
          color: white;
          font-size: 0.92rem;
          transition: all 0.3s;
          color-scheme: dark;
        }
        .field:focus {
          outline: none;
          border-color: rgba(212,175,55,0.5);
          background: rgba(212,175,55,0.05);
        }
        .field::placeholder { color: rgba(255,255,255,0.35); }
        /* Remove padding-left override for select as we now use input for locations */
      `}</style>
    </div>
  );
}

function Field({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-[10px] tracking-[0.25em] uppercase text-white/55 mb-1.5 block">{label}</span>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gold pointer-events-none">
          {icon && <span className="[&>svg]:h-4 [&>svg]:w-4">{icon}</span>}
        </span>
        {children}
      </div>
    </label>
  );
}
