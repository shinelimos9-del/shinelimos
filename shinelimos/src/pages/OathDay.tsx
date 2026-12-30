import { Link } from "react-router-dom";
import { BadgeCheck, Building2, Clock, Landmark, Phone, Plane, ShieldCheck, Users } from "lucide-react";
import SEO from "../components/SEO";
import Reveal from "../components/Reveal";
import { GlassCard, GoldButton } from "../components/ui";
import { COMPANY } from "../data";

const OCCASIONS = [
  { icon: Plane, title: "Airport pickup Jan 1–2", text: "DCA, IAD or BWI to your hotel, with room for passengers and luggage and 60 minutes of airport wait included." },
  { icon: Landmark, title: "Hotel to Capitol, Jan 3", text: "Pickup with time to spare before the noon swearing-in, drop-off near the Capitol area, same chauffeur for the return." },
  { icon: Clock, title: "Full-day chauffeur", text: "Reserve a block of hours or the whole day so schedule changes don't strand your group — no parking search." },
  { icon: Users, title: "Families, staff & guests", text: "Keep family members, staff and guests together in one vehicle for hotel, Capitol, restaurant and airport trips." },
];

const HOURLY_PRICES = [
  { name: "Executive Sedan", price: "$160", detail: "2 hours, all-in", featured: false },
  { name: "Executive Luxury SUV", price: "$190", detail: "2 hours, all-in — black Cadillac Escalade", featured: true },
  { name: "Mercedes-Benz Sprinter", price: "$343.61", detail: "2 hours, all-in — room for the whole group", featured: false },
];

const TRUST_POINTS = [
  { icon: ShieldCheck, text: "Free cancellation up to 24 hours before pickup" },
  { icon: Clock, text: "60-minute airport wait included" },
  { icon: BadgeCheck, text: "One price — no hidden fees" },
];

const FAQS = [
  { question: "How much is an Oath Day chauffeur in Washington, DC?", answer: "Two-hour all-in prices: Executive Sedan $160, Executive Luxury SUV $190, Mercedes-Benz Sprinter $343.61. Need more time or a longer airport transfer? Get an exact all-in quote before you book." },
  { question: "Which airports do you pick up from?", answer: "DCA (Reagan National), IAD (Washington Dulles) and BWI (Baltimore/Washington), with 60 minutes of airport wait included, direct to your hotel in Washington, DC, Maryland or Virginia." },
  { question: "Can I hire a chauffeur for the full day on January 3?", answer: "Yes. Reserve a block of hours or the whole ceremony day: hotel pickup before the noon swearing-in, Capitol drop-off, and the same chauffeur for the return to your hotel, a restaurant or the airport." },
  { question: "Can I cancel for free?", answer: "Yes. Cancellation is free up to 24 hours before your scheduled pickup." },
  { question: "How do I book?", answer: "Tap Get Quote to book online, or call (202) 951-7172 and we will set up your Oath Day airport, hotel and Capitol transfers." },
];

export default function OathDay() {
  return (
    <main className="bg-black pb-28 text-white">
      <SEO pageKey="oath-day" schema={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQS.map((faq) => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: faq.answer } })) }} />
      <section className="relative overflow-hidden pt-28 sm:pt-36">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 sm:px-8 lg:grid-cols-2 lg:pb-24">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">Shine Limos · Washington, DC</p>
            <h1 className="font-serif-lux mt-5 text-4xl font-semibold leading-tight sm:text-5xl lg:text-6xl">Arriving for Oath Day? One chauffeur from airport to hotel to the Capitol.</h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">For families, staff and guests travelling to Washington, DC January 1–3, 2027 for the Sunday, January 3 noon swearing-in of the 120th Congress. Book your airport pickup, hotel transfer and ceremony-day chauffeur in one place — or hire your chauffeur for the full day.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <GoldButton to="/booking">Get Quote</GoldButton>
              <a href={`tel:${COMPANY.phoneRaw}`} className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 px-7 py-3.5 text-sm font-semibold text-white transition hover:border-gold hover:text-gold"><Phone className="h-4 w-4" aria-hidden="true" />Call (202) 951-7172</a>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-white/80">
              {TRUST_POINTS.map((point) => { const Icon = point.icon; return (<span key={point.text} className="inline-flex items-center gap-2"><Icon className="h-4 w-4 text-gold" aria-hidden="true" />{point.text}</span>); })}
            </div>
          </div>
          <div className="relative">
            <img src="/images/escalade-2025-esv.webp" alt="Black Cadillac Escalade luxury SUV for Oath Day in Washington, DC" className="mx-auto w-full max-w-xl drop-shadow-[0_35px_45px_rgba(255,255,255,0.18)]" loading="eager" />
            <div className="mx-auto -mt-4 w-fit rounded-2xl border border-white/15 bg-white/5 px-6 py-4 text-center backdrop-blur"><p className="font-serif-lux text-3xl font-semibold">$190</p><p className="text-xs uppercase tracking-[0.2em] text-white/70">Luxury SUV · 2 hours · all-in</p></div>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <Reveal><p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">January 1–3, 2027</p><h2 className="font-serif-lux mt-4 text-3xl font-semibold sm:text-4xl">Airport, hotel and Capitol — one booking</h2></Reveal>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {OCCASIONS.map((o) => { const Icon = o.icon; return (<Reveal key={o.title}><GlassCard><Icon className="h-7 w-7 text-gold" aria-hidden="true" /><h3 className="mt-4 text-lg font-semibold">{o.title}</h3><p className="mt-2 text-sm leading-relaxed text-white/70">{o.text}</p></GlassCard></Reveal>); })}
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <Reveal><p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">All-in pricing</p><h2 className="font-serif-lux mt-4 text-3xl font-semibold sm:text-4xl">Oath Day vehicles</h2><p className="mt-4 max-w-2xl text-white/70">One all-in price for 2 hours. Need more time or a longer airport transfer? Get an exact all-in quote for your pickup, drop-off and hours before you book.</p></Reveal>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {HOURLY_PRICES.map((option) => (
            <Reveal key={option.name}><div className={option.featured ? "rounded-3xl border border-gold bg-white/10 p-7" : "rounded-3xl border border-white/10 bg-white/5 p-7"}>
              {option.featured && <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-gold">Most room for families</p>}
              <h3 className="text-lg font-semibold">{option.name}</h3>
              <p className="font-serif-lux mt-3 text-4xl font-semibold">{option.price}<span className="text-base font-normal text-white/60"> / 2h</span></p>
              <p className="mt-2 text-sm text-white/70">{option.detail}</p>
              <Link to="/booking" className="mt-6 inline-flex items-center justify-center rounded-full bg-gold px-6 py-3 text-sm font-semibold text-black transition hover:opacity-90">Get Quote</Link>
            </div></Reveal>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-4xl px-5 py-16 sm:px-8">
        <Reveal><p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">Questions</p><h2 className="font-serif-lux mt-4 text-3xl font-semibold sm:text-4xl">Oath Day booking FAQ</h2></Reveal>
        <div className="mt-10 space-y-4">{FAQS.map((faq) => (<details key={faq.question} className="rounded-2xl border border-white/10 bg-white/5 px-6 py-5"><summary className="cursor-pointer font-semibold">{faq.question}</summary><p className="mt-3 text-sm leading-relaxed text-white/70">{faq.answer}</p></details>))}</div>
        <div className="mt-14 text-center">
          <Building2 className="mx-auto h-8 w-8 text-gold" aria-hidden="true" />
          <h2 className="font-serif-lux mt-4 text-3xl font-semibold">Reserve your Oath Day chauffeur</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/70">Airport pickup January 1–2, hotel transfers, and a chauffeur for ceremony day, Sunday, January 3, 2027.</p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row"><GoldButton to="/booking">Get Quote</GoldButton><a href={`tel:${COMPANY.phoneRaw}`} className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 px-7 py-3.5 text-sm font-semibold text-white transition hover:border-gold hover:text-gold"><Phone className="h-4 w-4" aria-hidden="true" />Call (202) 951-7172</a></div>
        </div>
      </section>
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-black/90 px-4 py-3 backdrop-blur"><div className="mx-auto grid max-w-3xl grid-cols-2 gap-3"><a href={`tel:${COMPANY.phoneRaw}`} className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 px-4 py-3.5 text-sm font-semibold text-white transition hover:border-gold hover:text-gold"><Phone className="h-4 w-4" aria-hidden="true" />Call (202) 951-7172</a><Link to="/booking" className="inline-flex items-center justify-center rounded-full bg-gold px-4 py-3.5 text-sm font-semibold text-black transition hover:opacity-90">Get Quote</Link></div></div>
    </main>
  );
}
