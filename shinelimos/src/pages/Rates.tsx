import { Link } from "react-router-dom";
import { ArrowRight, Phone } from "lucide-react";
import SEO from "../components/SEO";
import { COMPANY } from "../data";
import { FLEET_IMAGES } from "../utils/vehicleDisplay";
const PRICES = [
  { name: "Business Sedan", price: "$160", image: FLEET_IMAGES.sedan, passengers: 3, luggage: 3 },
  { name: "Luxury SUV", price: "$190", image: FLEET_IMAGES.suv, passengers: 6, luggage: 5 },
  { name: "First Class (Mercedes S-Class)", price: "$296.64", image: FLEET_IMAGES.first, passengers: 3, luggage: 3 },
  { name: "Sprinter Van", price: "$343.61", image: FLEET_IMAGES.sprinter, passengers: 14, luggage: 10 },
];
const FAQ = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "How much does a limo cost in Washington, DC?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "With Shine Limos, a 2-hour all-in chauffeur booking in the Washington, DC area starts at $160 for a Business Sedan. Luxury SUV is $190, First Class is $296.64, and Sprinter Van is $343.61 for 2 hours all-in. Final pricing for your trip is confirmed in your instant quote.",
      },
    },
  ],
};
export default function Rates() {
  return (
    <main className="bg-black text-white">
      <SEO
        title="How Much Does a Limo Cost in Washington, DC? | Shine Limos Rates"
        description="Shine Limos rates for Washington, DC and Northern Virginia: 2-hour all-in chauffeur prices from $160 Business Sedan, $190 Luxury SUV, $296.64 First Class, $343.61 Sprinter."
        keywords="limo cost washington dc, limo rates dc, chauffeur prices northern virginia"
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ) }}
      />
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-amber-300">
          Rates
        </p>
        <h1 className="mt-4 font-serif-lux text-5xl leading-tight sm:text-6xl">
          How Much Does a Limo Cost in Washington, DC?
        </h1>
        <p className="mt-6 max-w-3xl text-lg text-white/70">
          One clear starting point: our 2-hour all-in chauffeur prices for DC
          and Northern Virginia. Your exact price depends on pickup,
          destination, date, and vehicle - get an instant quote before you book,
          with no obligation.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PRICES.map((item) => (
            <article
              key={item.name}
              className="overflow-hidden rounded-2xl border border-white/10 bg-white/5"
            >
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  className="h-40 w-full object-contain bg-zinc-900 p-3"
                />
              ) : null}
              <div className="p-5">
                <h2 className="font-serif-lux text-2xl">{item.name}</h2>
                <p className="mt-3 text-4xl font-semibold text-amber-300">
                  {item.price}
                </p>
                <p className="mt-1 text-sm text-white/60">2 hours, all-in</p>
                <p className="mt-3 text-sm text-white/60">
                  Up to {item.passengers} passengers, {item.luggage} bags
                </p>
                <Link
                  to="/booking"
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-amber-200"
                >
                  Get my exact quote{" "}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
        <section
          aria-labelledby="rates-faq"
          className="mt-14 rounded-2xl border border-white/10 bg-white/5 p-6"
        >
          <h2 id="rates-faq" className="font-serif-lux text-3xl">
            How much does a limo cost in Washington, DC?
          </h2>
          <p className="mt-3 text-white/70">
            A 2-hour all-in chauffeur booking starts at $160 for a Business
            Sedan, $190 for a Luxury SUV, $296.64 for First Class, and $343.61
            for a Sprinter Van. Point-to-point airport and city trips are priced
            by route in the instant quote.
          </p>
        </section>
        <div className="mt-10 flex flex-wrap gap-3">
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
            to="/corporate"
            className="rounded-full border border-white/25 px-6 py-3 font-semibold hover:border-amber-300/70"
          >
            Corporate travel
          </Link>
          <Link
            to="/services"
            className="rounded-full border border-white/25 px-6 py-3 font-semibold hover:border-amber-300/70"
          >
            All services
          </Link>
        </div>
      </section>
    </main>
  );
}
