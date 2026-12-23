import { Link } from "react-router-dom";
import {
  ArrowRight,
  Briefcase,
  CalendarCheck,
  MapPin,
  Phone,
  Plane,
  Users,
} from "lucide-react";
import SEO from "../components/SEO";
import { COMPANY } from "../data";
const USES = [
  {
    icon: Plane,
    title: "Airport transfers",
    text: "DCA, IAD, and BWI pickups and drop-offs for executives and visiting teams.",
    to: "/services/airport-transfers",
  },
  {
    icon: Briefcase,
    title: "Meetings and roadshows",
    text: "Point-to-point or hourly chauffeur service across Washington, DC and Northern Virginia.",
    to: "/services/hourly-chauffeur-service",
  },
  {
    icon: Users,
    title: "Team and guest moves",
    text: "SUVs and Sprinters for small groups, client visits, and company events.",
    to: "/fleet",
  },
  {
    icon: CalendarCheck,
    title: "Book trip by trip",
    text: "Get an instant quote online for each ride and confirm before you travel.",
    to: "/booking",
  },
];
export default function Corporate() {
  return (
    <main className="bg-black text-white">
      <SEO
        title="Corporate Chauffeur Service in Washington, DC & Northern Virginia | Shine Limos"
        description="Corporate black car and chauffeur service in Washington, DC and Northern Virginia for airport transfers, meetings, roadshows, and team travel. Get an instant quote."
        keywords="corporate chauffeur washington dc, corporate black car northern virginia, executive car service dc"
      />
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-amber-300">
          Corporate Travel
        </p>
        <h1 className="mt-4 font-serif-lux text-5xl leading-tight sm:text-6xl">
          Corporate Chauffeur Service in DC &amp; Northern Virginia
        </h1>
        <p className="mt-6 max-w-3xl text-lg text-white/70">
          Professional black car service for executives, clients, and teams -
          airport transfers, meetings, and hourly chauffeurs, booked trip by
          trip with an instant quote up front.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/booking"
            className="rounded-full bg-amber-300 px-6 py-3 font-semibold text-black hover:bg-amber-200"
          >
            Get an instant quote
          </Link>
          <a
            href={"tel:" + COMPANY.phoneRaw}
            className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 font-semibold hover:border-amber-300/70"
          >
            <Phone className="h-4 w-4 text-amber-300" aria-hidden="true" />
            {COMPANY.phone}
          </a>
          <Link
            to="/rates"
            className="rounded-full border border-white/25 px-6 py-3 font-semibold hover:border-amber-300/70"
          >
            See rates
          </Link>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {USES.map((use) => (
            <Link
              key={use.title}
              to={use.to}
              className="group rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:border-amber-300/50"
            >
              <use.icon className="h-7 w-7 text-amber-300" aria-hidden="true" />
              <h2 className="mt-4 font-serif-lux text-3xl">{use.title}</h2>
              <p className="mt-2 text-white/65">{use.text}</p>
              <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-amber-200">
                Learn more{" "}
                <ArrowRight
                  className="h-4 w-4 transition group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
            </Link>
          ))}
        </div>
        <section className="mt-12 rounded-2xl border border-white/10 bg-white/5 p-6">
          <h2 className="flex items-center gap-3 font-serif-lux text-3xl">
            <MapPin className="h-6 w-6 text-amber-300" aria-hidden="true" />
            Based in Herndon, serving DC &amp; NoVA
          </h2>
          <p className="mt-3 text-white/70">
            {COMPANY.address}. Serving Washington, DC, Arlington, Alexandria,
            Tysons, Reston, Herndon, Dulles, and the wider Northern Virginia
            area. {COMPANY.hours}.
          </p>
          <p className="mt-3 text-white/70">
            Questions about a corporate trip? Call{" "}
            <a className="text-amber-200" href={"tel:" + COMPANY.phoneRaw}>
              {COMPANY.phone}
            </a>{" "}
            or email{" "}
            <a className="text-amber-200" href={"mailto:" + COMPANY.email}>
              {COMPANY.email}
            </a>
            .
          </p>
        </section>
      </section>
    </main>
  );
}
