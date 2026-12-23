import { Link } from "react-router-dom";
import { ArrowLeft, Phone } from "lucide-react";
import BookingWidget from "../components/BookingWidget";
import SEO from "../components/SEO";
import { COMPANY } from "../data";
export default function AppQuote() {
  return (
    <main className="min-h-screen bg-black text-white">
      <SEO
        title="Shine App - Reserve Your Luxury Ride | Shine Limos"
        description="Hello, let's reserve your luxury ride. Get an instant quote with the Shine web app: A pickup, B destination, or hourly chauffeur service."
       
      />
      <section className="relative overflow-hidden">
        <img
          src="/images/pexels-photo-5288741.webp"
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/55 to-black" />
        <div className="relative mx-auto flex min-h-screen w-full max-w-3xl flex-col px-5 py-6 sm:px-8">
          <header className="flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm text-white/80 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Shine Limos
            </Link>
            <a
              href={"tel:" + COMPANY.phoneRaw}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-sm font-semibold hover:border-amber-300/70"
            >
              <Phone className="h-4 w-4 text-amber-300" aria-hidden="true" />
              {COMPANY.phone}
            </a>
          </header>
          <div className="flex flex-1 flex-col justify-center py-12">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-amber-300">
              Shine App
            </p>
            <h1 className="mt-4 font-serif-lux text-5xl leading-[1.05] sm:text-6xl">
              Hello,
              <br />
              Let&apos;s Reserve Your Luxury Ride
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/75">
              A pickup, B destination - or choose hourly and keep your
              chauffeur. Continue to booking with your trip prefilled.
            </p>
            <div className="mt-8">
              <BookingWidget showVehicle={false} />
            </div>
            <p className="mt-5 text-center text-sm text-white/55">
              Instant quote first. No payment is taken on this page.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
