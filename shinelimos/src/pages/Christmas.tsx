import { Link } from "react-router-dom";
import {
  BadgeCheck,
  Clock,
  Gift,
  Heart,
  Phone,
  Plane,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import SEO from "../components/SEO";
import Reveal from "../components/Reveal";
import { GlassCard, GoldButton } from "../components/ui";
import { COMPANY } from "../data";

const OCCASIONS = [
  {
    icon: Sparkles,
    title: "Christmas lights tours",
    text: "See DC dressed for the holidays from a warm luxury SUV — no parking, no traffic stress, just the lights.",
  },
  {
    icon: Gift,
    title: "New Year's Eve parties & dinners",
    text: "Arrive together for the party or dinner, celebrate past midnight, and get home safely — no surge pricing, no parking.",
  },
  {
    icon: Plane,
    title: "Airport holiday travel",
    text: "Start or end your trip calmly with a professional chauffeur and 60 minutes of airport wait time included.",
  },
  {
    icon: Heart,
    title: "Family & date nights",
    text: "Make a family outing, Christmas date night, or New Year's Eve celebration feel special with a black Escalade and a chauffeur who handles the driving.",
  },
];

const HOURLY_PRICES = [
  {
    name: "Luxury Sedan",
    price: "$160",
    detail: "2 hours, all-in",
    featured: false,
  },
  {
    name: "Luxury SUV",
    price: "$190",
    detail: "2 hours, all-in — black Cadillac Escalade",
    featured: true,
  },
  {
    name: "Mercedes Sprinter",
    price: "$343.61",
    detail: "2 hours, all-in — room for the whole group",
    featured: false,
  },
];

const TRUST_POINTS = [
  { icon: ShieldCheck, text: "Free cancellation up to 24 hours before pickup" },
  { icon: Clock, text: "60-minute airport wait included" },
  { icon: BadgeCheck, text: "One price — no hidden fees" },
];

const FAQS = [{ question: "How much is a Christmas chauffeur in Washington DC?", answer: "Our Christmas holiday car service DC starts with a Luxury SUV at $190 for 2 hours, all-in. Quoted prices are honored, with no hidden fees." }, { question: "Do you offer a New Year's Eve chauffeur in DC?", answer: "Yes. Book a New Year's Eve chauffeur for parties, dinners and midnight rides across Washington DC, with quoted prices honored." },
  {
    question: "How much is a Christmas lights tour or New Year's Eve ride in DC?",
    answer:
      "A luxury SUV, including our black Cadillac Escalade, is $190 for 2 hours all-in. A luxury sedan is $160 for 2 hours and a Mercedes Sprinter is $343.61 for 2 hours. One price, no hidden fees.",
  },
  {
    question: "What occasions can I book this for?",
    answer:
      "Christmas chauffeur Washington DC and Christmas holiday car service DC for Christmas lights tours, New Year's Eve chauffeur parties and dinners, airport holiday travel, and family or date nights anywhere in Washington, DC, Maryland, and Northern Virginia.",
  },
  {
    question: "Can I cancel for free?",
    answer:
      "Yes. Cancellation is free up to 24 hours before your scheduled pickup, so you can book your holiday plans with confidence.",
  },
  {
    question: "What if my flight is delayed?",
    answer:
      "Airport pickups include 60 minutes of wait time, so a delayed flight or slow baggage claim does not have to ruin your holiday travel. A DCA sedan transfer is $116.18.",
  },
  {
    question: "How do I book?",
    answer:
      "Tap Get Quote to book online in minutes, or call (202) 951-7172 and we will set up your Christmas or New Year's Eve ride for you.",
  },
];

export default function Christmas() {
  return (
    <main className="bg-black pb-28 text-white">
      <SEO pageKey="christmas" schema={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQS.map((faq) => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: faq.answer } })) }} />

      {/* Hero */}
      <section className="relative overflow-hidden pt-28 sm:pt-36">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 sm:px-8 lg:grid-cols-2 lg:pb-24">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
              Shine Limos · Washington, DC
            </p>
            <h1 className="font-serif-lux mt-5 text-4xl font-semibold leading-tight sm:text-5xl lg:text-6xl">
              Christmas Chauffeur Washington DC — Luxury SUV $190/2h all-in
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">
              Christmas chauffeur Washington DC and Christmas holiday car service DC for Christmas lights tours, New Year's Eve chauffeur parties and dinners, airport
              holiday travel, and family or date nights — one chauffeur, one
              all-in price, zero parking stress.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <GoldButton to="/booking">Get Quote</GoldButton>
              <a
                href={`tel:${COMPANY.phoneRaw}`}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 px-7 py-3.5 text-sm font-semibold text-white transition hover:border-gold hover:text-gold"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                Call (202) 951-7172
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-white/80">
              <span className="inline-flex items-center gap-2">
                <span className="flex" aria-hidden="true">
                  {[0, 1, 2, 3, 4].map((star) => (
                    <Star key={star} className="h-4 w-4 fill-gold text-gold" />
                  ))}
                </span>
                <strong className="text-white">5.0</strong> · 10 reviews
              </span>
              {TRUST_POINTS.map((point) => {
                const Icon = point.icon;
                return (
                  <span key={point.text} className="inline-flex items-center gap-2">
                    <Icon className="h-4 w-4 text-gold" aria-hidden="true" />
                    {point.text}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="relative">
            <img
              src="/images/escalade-2025-esv.webp"
              alt="Black Cadillac Escalade luxury SUV for Christmas and New Year's Eve in Washington, DC"
              className="mx-auto w-full max-w-xl drop-shadow-[0_35px_45px_rgba(255,255,255,0.18)]"
              loading="eager"
            />
            <div className="mx-auto -mt-4 w-fit rounded-2xl border border-white/15 bg-white/5 px-6 py-4 text-center backdrop-blur">
              <p className="font-serif-lux text-3xl font-semibold">$190</p>
              <p className="text-xs uppercase tracking-[0.2em] text-white/70">
                2 hours · all-in
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Occasions */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
            Christmas & New Year's Eve occasions
          </p>
          <h2 className="font-serif-lux mt-4 text-3xl font-semibold sm:text-4xl">
            One chauffeur for every Christmas & New Year's Eve plan
          </h2>
        </Reveal>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {OCCASIONS.map((occasion) => {
            const Icon = occasion.icon;
            return (
              <Reveal key={occasion.title}>
                <GlassCard>
                  <Icon className="h-7 w-7 text-gold" aria-hidden="true" />
                  <h3 className="mt-4 text-lg font-semibold">{occasion.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/70">
                    {occasion.text}
                  </p>
                </GlassCard>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Pricing */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
            All-in pricing
          </p>
          <h2 className="font-serif-lux mt-4 text-3xl font-semibold sm:text-4xl">
            Hourly rides &amp; airport transfers
          </h2>
          <p className="mt-4 max-w-2xl text-white/70">
            One price, no hidden fees. Free cancellation up to 24 hours before
            pickup, and 60 minutes of airport wait time included on airport
            pickups.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {HOURLY_PRICES.map((option) => (
            <Reveal key={option.name}>
              <div
                className={
                  option.featured
                    ? "rounded-3xl border border-gold bg-white/10 p-7"
                    : "rounded-3xl border border-white/10 bg-white/5 p-7"
                }
              >
                {option.featured && (
                  <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-gold">
                    Most booked for the holidays
                  </p>
                )}
                <h3 className="text-lg font-semibold">{option.name}</h3>
                <p className="font-serif-lux mt-3 text-4xl font-semibold">
                  {option.price}
                  <span className="text-base font-normal text-white/60"> / 2h</span>
                </p>
                <p className="mt-2 text-sm text-white/70">{option.detail}</p>
                <Link
                  to="/booking"
                  className="mt-6 inline-flex items-center justify-center rounded-full bg-gold px-6 py-3 text-sm font-semibold text-black transition hover:opacity-90"
                >
                  Get Quote
                </Link>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <div className="mt-5 flex flex-col items-start justify-between gap-5 rounded-3xl border border-white/10 bg-white/5 p-7 sm:flex-row sm:items-center">
            <div>
              <h3 className="inline-flex items-center gap-2 text-lg font-semibold">
                <Plane className="h-5 w-5 text-gold" aria-hidden="true" />
                DCA airport transfer — Luxury Sedan
              </h3>
              <p className="mt-2 text-sm text-white/70">
                Reagan National Airport (DCA) transfer with 60-minute airport
                wait included. One price, no hidden fees.
              </p>
            </div>
            <div className="flex items-center gap-5">
              <p className="font-serif-lux text-4xl font-semibold">$116.18</p>
              <Link
                to="/booking"
                className="inline-flex items-center justify-center rounded-full bg-gold px-6 py-3 text-sm font-semibold text-black transition hover:opacity-90"
              >
                Get Quote
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-5 py-16 sm:px-8">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
            Questions
          </p>
          <h2 className="font-serif-lux mt-4 text-3xl font-semibold sm:text-4xl">
            Christmas & New Year's Eve booking FAQ
          </h2>
        </Reveal>
        <div className="mt-10 space-y-4">
          {FAQS.map((faq) => (
            <details
              key={faq.question}
              className="rounded-2xl border border-white/10 bg-white/5 px-6 py-5"
            >
              <summary className="cursor-pointer font-semibold">
                {faq.question}
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-white/70">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>

        <div className="mt-14 text-center">
          <h2 className="font-serif-lux text-3xl font-semibold">
            Ready for Christmas lights or New Year's Eve in style?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-white/70">
            Rated 5.0 from 10 reviews. Book your black Escalade for $190/2h
            all-in, with free cancellation up to 24 hours before pickup.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <GoldButton to="/booking">Get Quote</GoldButton>
            <a
              href={`tel:${COMPANY.phoneRaw}`}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 px-7 py-3.5 text-sm font-semibold text-white transition hover:border-gold hover:text-gold"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Call (202) 951-7172
            </a>
          </div>
        </div>
      </section>

      {/* Sticky conversion bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-black/90 px-4 py-3 backdrop-blur">
        <div className="mx-auto grid max-w-3xl grid-cols-2 gap-3">
          <a
            href={`tel:${COMPANY.phoneRaw}`}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 px-4 py-3.5 text-sm font-semibold text-white transition hover:border-gold hover:text-gold"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            Call (202) 951-7172
          </a>
          <Link
            to="/booking"
            className="inline-flex items-center justify-center rounded-full bg-gold px-4 py-3.5 text-sm font-semibold text-black transition hover:opacity-90"
          >
            Get Quote
          </Link>
        </div>
      </div>
    </main>
  );
}
