import { Link } from "react-router-dom";
import {
  ArrowRight,
  Briefcase,
  CalendarCheck,
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
  Users,
} from "lucide-react";
import { COMPANY, SERVICES } from "../data";
import { useVehicleCatalog } from "../utils/vehicleCatalog";import { displayVehicleImage, displayVehicleImageClass } from "../utils/vehicleDisplay";
export function TrustStrip() {
  return (
    <section
      aria-label="About Shine Limos"
      className="border-y border-amber-300/20 bg-black px-5 py-6 text-white sm:px-8"
    >
      <div className="mx-auto grid max-w-7xl gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <p className="flex items-center gap-3">
          <ShieldCheck
            className="h-5 w-5 shrink-0 text-amber-300"
            aria-hidden="true"
          />
          <span>
            <strong className="block">Serving since 2016</strong>
            <span className="text-white/60">
              Shine Limos, {COMPANY.tagline}
            </span>
          </span>
        </p>
        <p className="flex items-center gap-3">
          <MapPin
            className="h-5 w-5 shrink-0 text-amber-300"
            aria-hidden="true"
          />
          <span>
            <strong className="block">Herndon, Virginia</strong>
            <span className="text-white/60">{COMPANY.address}</span>
          </span>
        </p>
        <a
          href={"tel:" + COMPANY.phoneRaw}
          className="flex items-center gap-3 hover:text-amber-200"
        >
          <Phone
            className="h-5 w-5 shrink-0 text-amber-300"
            aria-hidden="true"
          />
          <span>
            <strong className="block">{COMPANY.phone}</strong>
            <span className="text-white/60">Tap to call Shine Limos</span>
          </span>
        </a>
        <p className="flex items-center gap-3">
          <Clock
            className="h-5 w-5 shrink-0 text-amber-300"
            aria-hidden="true"
          />
          <span>
            <strong className="block">{COMPANY.hours}</strong>
            <span className="text-white/60">
              Instant quote and booking online
            </span>
          </span>
        </p>
      </div>
    </section>
  );
}
export function FleetCapacityCards() {
  const { vehicles: catalogVehicles, loading: catalogLoading } = useVehicleCatalog();
  return (
    <section
      aria-labelledby="fleet-capacity-heading"
      className="bg-zinc-950 px-5 py-14 text-white sm:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-300">
              Our Fleet
            </p>
            <h2
              id="fleet-capacity-heading"
              className="mt-3 font-serif-lux text-4xl"
            >
              Choose by passengers and luggage
            </h2>
            <p className="mt-3 max-w-2xl text-white/65">
              Capacity at a glance, so you can pick the right vehicle before you
              request an instant quote.
            </p>
          </div>
          <Link
            to="/fleet"
            className="inline-flex items-center gap-2 rounded-full border border-amber-300/50 px-4 py-2 text-sm font-semibold text-amber-200 hover:bg-amber-300 hover:text-black"
          >
            View full fleet{" "}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {catalogLoading ? <p className="text-white/60">Loading fleet…</p> : catalogVehicles.map((vehicle) => (
            <article
              key={vehicle.slug}
              className="overflow-hidden rounded-2xl border border-white/10 bg-white/5"
            >
              <img
                src={displayVehicleImage(vehicle.name, vehicle.vehicleClass, vehicle.image) ?? vehicle.image}
                alt={vehicle.name}
                loading="lazy"
                className={`h-44 w-full object-contain bg-zinc-900 p-1 ${displayVehicleImageClass(vehicle.name, vehicle.vehicleClass, vehicle.slug)}`}
              />
              <div className="p-5">
                <h3 className="font-serif-lux text-2xl">{vehicle.name}</h3>
                <p className="mt-1 text-sm text-white/60">{vehicle.examples}</p>
              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-white/70">{vehicle.description}</p>
              {vehicle.allInTwoHourPrice ? <p className="mt-2 text-sm font-semibold text-amber-200">${vehicle.allInTwoHourPrice.toFixed(2)} all-in / 2 hrs</p> : vehicle.callForQuote ? <p className="mt-2 text-sm font-semibold text-amber-200">Call for quote</p> : null}
                <div className="mt-4 flex flex-wrap gap-2 text-sm">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5">
                    <Users
                      className="h-4 w-4 text-amber-300"
                      aria-hidden="true"
                    />
                    Up to {vehicle.passengers} passengers
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5">
                    <Briefcase
                      className="h-4 w-4 text-amber-300"
                      aria-hidden="true"
                    />
                    {vehicle.luggage} bags
                  </span>
                </div>
                <Link
                  to="/booking"
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-amber-200 hover:text-amber-100"
                >
                  <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                  Get an instant quote
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
export function OccasionLinks() {
  return (
    <section
      aria-labelledby="occasions-heading"
      className="bg-black px-5 py-14 text-white sm:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-300">
          Occasions and Services
        </p>
        <h2 id="occasions-heading" className="mt-3 font-serif-lux text-4xl">
          A chauffeur for every occasion
        </h2>
        <p className="mt-3 max-w-2xl text-white/65">
          Browse by occasion or trip type, then request a quote for your date.
        </p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service) => (
            <Link
              key={service.slug}
              to={"/services/" + service.slug}
              className="group rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:border-amber-300/50 hover:bg-white/10"
            >
              <span className="flex items-center justify-between gap-3">
                <span className="font-serif-lux text-2xl">{service.title}</span>
                <ArrowRight
                  className="h-5 w-5 shrink-0 text-amber-300 transition group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
              <span className="mt-2 block text-sm leading-relaxed text-white/60">
                {service.short}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
