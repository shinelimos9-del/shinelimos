import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import SEO from "../components/SEO";
import { LOCATIONS } from "../data";

type RegionKey = "northern-virginia" | "maryland";

const REGIONS: Record<RegionKey, {
  name: string; title: string; description: string; intro: string[];
  match: (slug: string) => boolean;
  airports: { label: string; to: string }[];
  faqs: { q: string; a: string }[];
}> = {
  "northern-virginia": {
    name: "Northern Virginia",
    title: "Black Car Service in Northern Virginia | Shine Limos",
    description: "Black car and chauffeur service across Northern Virginia — Tysons, McLean, Arlington, Alexandria, Reston and Fairfax. Dulles (IAD) and Reagan National (DCA) airport transfers. Luxury SUV from $190 all-in for 2 hours.",
    intro: [
      "Shine Limos provides black car and chauffeur service throughout Northern Virginia, from the corporate corridors of Tysons and Reston to Old Town Alexandria and the residential neighborhoods of McLean and Arlington. Rides are booked in advance with upfront, all-in pricing — the Luxury SUV starts at $190 all-in for 2 hours, with taxes, tolls and gratuity included.",
      "Northern Virginia trips most often connect homes and offices with Washington Dulles International Airport (IAD) and Ronald Reagan Washington National Airport (DCA), downtown Washington DC, and events across Fairfax, Arlington and Loudoun counties. Choose your city below for local pickup details, popular routes and airport transfer information.",
    ],
    match: (slug) => slug.endsWith("-va") || ["tysons-corner","dulles-airport","reagan-airport"].includes(slug),
    airports: [
      { label: "Dulles Airport (IAD) car service", to: "/locations/dulles-airport" },
      { label: "Reagan National Airport (DCA) car service", to: "/locations/reagan-airport" },
      { label: "Airport transfer service", to: "/services/airport-limo-service" },
    ],
    faqs: [
      { q: "How much is black car service in Northern Virginia?", a: "The Luxury SUV starts at $190 all-in for 2 hours, including taxes, tolls and gratuity. Exact pricing depends on vehicle, distance and duration and is confirmed before you book." },
      { q: "Which Northern Virginia airports do you serve?", a: "We provide airport transfers to and from Washington Dulles International Airport (IAD) and Ronald Reagan Washington National Airport (DCA), as well as BWI in Maryland." },
      { q: "Which Northern Virginia cities do you cover?", a: "Coverage includes Tysons, McLean, Arlington, Alexandria, Reston, Fairfax, Vienna, Falls Church, Springfield, Ashburn and surrounding Northern Virginia communities." },
    ],
  },
  maryland: {
    name: "Maryland",
    title: "Black Car Service in Maryland | Shine Limos",
    description: "Black car and chauffeur service across Maryland — Bethesda, Rockville, Silver Spring, Baltimore, Annapolis and BWI airport transfers. Luxury SUV from $190 all-in for 2 hours.",
    intro: [
      "Shine Limos provides black car and chauffeur service throughout Maryland, including Montgomery County, Prince George's County, Baltimore and Annapolis. Rides are booked in advance with upfront, all-in pricing — the Luxury SUV starts at $190 all-in for 2 hours, with taxes, tolls and gratuity included.",
      "Maryland trips most often connect Bethesda, Rockville, Silver Spring and Baltimore with BWI Thurgood Marshall Airport, Washington DC, Reagan National (DCA) and Dulles (IAD). Choose your city below for local pickup details, popular routes and airport transfer information.",
    ],
    match: (slug) => slug.endsWith("-md") || slug === "bwi-airport",
    airports: [
      { label: "BWI Airport car service", to: "/locations/bwi-airport" },
      { label: "Reagan National Airport (DCA) car service", to: "/locations/reagan-airport" },
      { label: "Airport transfer service", to: "/services/airport-limo-service" },
    ],
    faqs: [
      { q: "How much is black car service in Maryland?", a: "The Luxury SUV starts at $190 all-in for 2 hours, including taxes, tolls and gratuity. Exact pricing depends on vehicle, distance and duration and is confirmed before you book." },
      { q: "Do you provide BWI airport transfers?", a: "Yes. We provide airport transfers to and from BWI Thurgood Marshall Airport, as well as Reagan National (DCA) and Dulles (IAD)." },
      { q: "Which Maryland cities do you cover?", a: "Coverage includes Bethesda, Rockville, Silver Spring, Gaithersburg, Potomac, Chevy Chase, Baltimore, Annapolis, Columbia and surrounding Maryland communities." },
    ],
  },
};

export default function RegionHub({ region }: { region: RegionKey }) {
  const cfg = REGIONS[region];
  const cities = LOCATIONS.filter((l) => cfg.match(l.slug));
  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `Black Car Service in ${cfg.name}`,
    serviceType: "Black car and chauffeur service",
    provider: { "@type": "LocalBusiness", name: "Shine Limos", telephone: "(202) 951-7172", url: "https://shinelimos.com" },
    areaServed: cfg.name,
    offers: { "@type": "Offer", name: "Luxury SUV", price: "190", priceCurrency: "USD", description: "Luxury SUV from $190 all-in for 2 hours, including taxes, tolls and gratuity." },
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: cfg.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <div className="bg-black text-white min-h-screen">
      <SEO title={cfg.title} description={cfg.description} />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(serviceSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
      </Helmet>
      <section className="mx-auto max-w-5xl px-6 pt-36 pb-16">
        <nav aria-label="Breadcrumb" className="text-sm text-white/60 mb-6">
          <Link to="/" className="hover:text-gold">Home</Link>{" / "}
          <Link to="/locations" className="hover:text-gold">Service Areas</Link>{" / "}
          <span className="text-white">{cfg.name}</span>
        </nav>
        <h1 className="font-orbitron font-bold text-3xl sm:text-5xl leading-tight mb-6">Black Car Service in {cfg.name}</h1>
        {cfg.intro.map((p) => (<p key={p.slice(0, 24)} className="text-white/80 text-lg leading-relaxed mb-5">{p}</p>))}
        <div className="flex flex-wrap gap-4 mt-8">
          <Link to="/booking" className="bg-gold text-black font-semibold px-6 py-3 rounded-full">Book a ride</Link>
          <Link to="/fleet" className="border border-white/30 px-6 py-3 rounded-full hover:border-gold">View fleet &amp; pricing</Link>
        </div>
      </section>
      <section className="mx-auto max-w-5xl px-6 pb-16">
        <h2 className="font-orbitron text-2xl sm:text-3xl font-bold mb-6">{cfg.name} cities we serve</h2>
        <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {cities.map((l) => (
            <li key={l.slug}>
              <Link to={`/locations/${l.slug}`} className="block border border-white/15 rounded-2xl p-5 hover:border-gold transition">
                <span className="font-semibold text-gold">{l.city} black car service</span>
                <span className="block text-white/70 text-sm mt-2">{l.intro}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="mx-auto max-w-5xl px-6 pb-16">
        <h2 className="font-orbitron text-2xl sm:text-3xl font-bold mb-6">Airport transfers from {cfg.name}</h2>
        <ul className="space-y-3">
          {cfg.airports.map((a) => (<li key={a.to}><Link to={a.to} className="text-gold underline underline-offset-4">{a.label}</Link></li>))}
          <li><Link to="/services/black-car-service" className="text-gold underline underline-offset-4">Corporate chauffeur service</Link></li>
          <li><Link to={region === "maryland" ? "/northern-virginia-black-car-service" : "/maryland-black-car-service"} className="text-gold underline underline-offset-4">{region === "maryland" ? "Black car service in Northern Virginia" : "Black car service in Maryland"}</Link></li>
        </ul>
      </section>
      <section className="mx-auto max-w-5xl px-6 pb-24">
        <h2 className="font-orbitron text-2xl sm:text-3xl font-bold mb-6">Frequently asked questions</h2>
        <div className="space-y-6">
          {cfg.faqs.map((f) => (<div key={f.q}><h3 className="font-semibold text-lg mb-2">{f.q}</h3><p className="text-white/80 leading-relaxed">{f.a}</p></div>))}
        </div>
      </section>
    </div>
  );
}
