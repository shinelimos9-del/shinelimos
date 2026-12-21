import { useParams, Navigate, Link } from "react-router-dom";
import { SERVICES, FLEET } from "../data";
import { PageHero, SectionHeading, GoldButton, GoldDivider, GlassCard } from "../components/ui";
import BookingWidget from "../components/BookingWidget";
import Reveal from "../components/Reveal";
import SectionBackground from "../components/SectionBackground";
import TiltCard from "../components/TiltCard";
import { Check, ArrowRight, Star } from "lucide-react";
import SEO from "../components/SEO";
import { Helmet } from "react-helmet-async";

export default function ServiceDetail() {
  const { slug } = useParams();
  const service = SERVICES.find((s) => s.slug === slug);



  if (!service) return <Navigate to="/services" replace />;

  // GEO Phase G2: direct-answer rate text (approved partner rate sheet, 2026-10-21)
  // with gratuity and fees folded into the one all-in price. Only services with verified rates get a block;
  // party-bus and luxury-car-rental are deliberately left without one.
  const rateAnswers: Record<string, string> = {
    "airport-limo-service":
      "Airport transfers start at $85 for a sedan from Reagan National Airport (DCA), $99 from Dulles International Airport (IAD), and $125 from Baltimore/Washington International Airport (BWI). Luxury SUVs start at $115 from DCA, $135 from IAD, and $159 from BWI. Executive Sprinters start at $165 from DCA, $189 from IAD, and $215 from BWI. All rates are starting rates, with gratuity and fees folded into the one all-in price, and vary by exact pickup and drop-off location.",
    "wedding-limo-service":
      "Wedding transportation starts at $89 per hour for a luxury sedan, $105 per hour for a luxury SUV, $115 per hour for a Premium SUV / Escalade, and $139 per hour for a Sprinter van. All rates are starting rates, with gratuity and fees folded into the one all-in price.",
    "black-car-service":
      "Hourly chauffeur service starts at $80 per hour all-in for a luxury sedan, $89 per hour for a Mercedes E-Class, $115 per hour for First Class (Mercedes-Benz S-Class, BMW 5 Series or similar), $95 per hour for a luxury SUV, and $105 per hour for a Premium SUV / Escalade. Hourly bookings start at 2 hours for sedan and SUV services. All rates are starting rates, with gratuity and fees folded into the one all-in price.",
    "suv-limo-service":
      "SUV chauffeur service starts at $95 per hour for a luxury SUV and $105 per hour for a Premium SUV / Escalade. Hourly bookings start at 2 hours. All rates are starting rates, with gratuity and fees folded into the one all-in price.",
    "sprinter-van-rental":
      "Sprinter van chauffeur service starts at $125 per hour for an Executive Sprinter and $139 per hour for a Premium Sprinter. Hourly bookings start at 2 hours. All rates are starting rates, with gratuity and fees folded into the one all-in price.",
    "dc-private-tour":
      "Private DC tours in a Luxury SUV are $199 all-in for 2 hours and $298.50 all-in for 3 hours — one all-in price. Sedans are $160 all-in for 2 hours ($80 per hour all-in) and $240 all-in for 3 hours, First Class (Mercedes S-Class) is $296.64 all-in for 2 hours and $444.96 all-in for 3 hours, Mercedes E-Class $89 per hour, Cadillac Escalade $105 per hour, Executive Sprinter $125 per hour, Premium Sprinter $139 per hour, Party Bus $199 per hour, Mini Coach $249 per hour. Tours are 2 or 3 hours. All rates are starting rates and are shown as one all-in price.",
  };

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.short,
    provider: {
      "@type": "LocalBusiness",
      name: "Shine Limos",
      telephone: "(202) 951-7172",
      url: "https://shinelimos.com",
    },
    areaServed: ["Washington, DC", "Northern Virginia", "Maryland"],
    url: `https://shinelimos.com/services/${service.slug}`,
  };


  return (
    <div className="route-fade">
      <SEO pageKey={service.slug} />
      <Helmet>
        <script type="application/ld+json">
          {JSON.stringify(serviceSchema)}
        </script>
      </Helmet>
      <PageHero image={service.hero} eyebrow="Service" title={service.title} subtitle={service.short} />

      {/* Intro */}
      <SectionBackground image="/images/pexels-photo-30096223.webp" overlay="dark" parallax className="py-20 px-6">
        <div className="mx-auto max-w-6xl grid lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2">
            <Reveal>
              <SectionHeading align="left" eyebrow="Overview" title={<>About <em className="text-white not-italic">{service.title}</em></>} />
              <p className="mt-6 text-white/70 leading-relaxed text-lg">{service.intro}</p>
            </Reveal>
            {rateAnswers[service.slug] && (
              <Reveal delay={60}>
                <div className="mt-10 glass rounded-2xl p-6 border border-white/10">
                  <h3 className="font-serif-lux text-2xl text-white mb-3">Rates at a glance</h3>
                  <p className="text-white/75 leading-relaxed">{rateAnswers[service.slug]}</p>
                </div>
              </Reveal>
            )}

            <Reveal delay={120}>
              <div className="mt-10">
                <h3 className="font-serif-lux text-2xl text-white mb-5">Included with every reservation</h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  {service.highlights.map((h, i) => (
                    <Reveal key={h} delay={i * 60}>
                      <div className="flex items-start gap-2.5 text-white/75 text-sm">
                        <Check className="h-4 w-4 text-white mt-0.5 shrink-0" /> {h}
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>

          <aside className="lg:sticky lg:top-32 self-start">
            <Reveal variant="right">
              <TiltCard intensity={8} className="rounded-2xl">
                <div className="glass-gold rounded-2xl p-6 mb-6">
                  <div className="text-[10px] tracking-[0.3em] text-white uppercase">Available 24/7</div>
                  <div className="font-serif-lux text-3xl text-white mt-1">Book in 60 seconds</div>
                  <p className="text-sm text-white/70 mt-2">Instant quote with no obligation.</p>
                  <div className="mt-4">
                    <GoldButton to={service.slug === "dc-private-tour" ? "/booking?type=hourly&duration=2%20hours" : `/booking?type=${service.slug.includes("airport") ? "airport" : "one-way"}`}>
                      Reserve Now <ArrowRight className="h-4 w-4" />
                    </GoldButton>
                  </div>
                </div>
              </TiltCard>
            </Reveal>
            <Reveal variant="right" delay={150}>
              <div className="glass rounded-2xl p-6 text-sm text-white/70 space-y-3">
                <div className="flex items-center gap-1 text-white">
                  {[...Array(5)].map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-current" />)}
                  <span className="ml-2 text-xs text-white/70 tracking-wider">5.0 · Verified Google Reviews</span>
                </div>
                <p className="italic">"Faultless punctuality, total discretion. They've become our default."</p>
                <div className="text-[11px] tracking-widest text-white/45 uppercase">— Senate Office</div>
              </div>
            </Reveal>
          </aside>
        </div>
      </SectionBackground>

      {/* Custom Airport Limo Details Section */}
      {service.slug === "airport-limo-service" && (
        <>
          <GoldDivider />
          <SectionBackground image="/images/pexels-photo-8425047.webp" overlay="dark" parallax className="py-20 px-6">
            <div className="mx-auto max-w-6xl">
              <Reveal>
                <SectionHeading
                  eyebrow="Airport Coverage & Fleet"
                  title={<>Premium Airport Chauffeur <em className="text-white not-italic">Directory</em></>}
                  subtitle="Serving all major DMV cities, regional airports, and providing executive class SUV transits."
                />
              </Reveal>

              <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {/* Cities Card */}
                <Reveal delay={60}>
                  <div className="glass rounded-2xl p-6 border border-white/10 h-full hover:border-white/20 transition-all">
                    <h3 className="font-serif-lux text-xl text-white mb-4 border-b border-white/10 pb-2">Service Areas</h3>
                    <div className="space-y-4">
                      <div>
                        <div className="text-[10px] tracking-widest text-gold uppercase mb-2">Primary Cities</div>
                        <ul className="grid grid-cols-2 gap-2 text-sm text-white/70">
                          {["Washington", "Arlington", "Alexandria", "Tysons", "Fairfax"].map((city) => (
                            <li key={city} className="flex items-center gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-white/40 shrink-0" />
                              {city}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <div className="text-[10px] tracking-widest text-white/40 uppercase mb-2">Secondary Cities</div>
                        <ul className="grid grid-cols-2 gap-2 text-sm text-white/60">
                          {["Reston", "Herndon", "Bethesda", "Rockville", "Silver Spring"].map((city) => (
                            <li key={city} className="flex items-center gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-white/25 shrink-0" />
                              {city}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </Reveal>

                {/* Airports Card */}
                <Reveal delay={120}>
                  <div className="glass rounded-2xl p-6 border border-white/10 h-full hover:border-white/20 transition-all">
                    <h3 className="font-serif-lux text-xl text-white mb-4 border-b border-white/10 pb-2">Airports We Serve</h3>
                    <ul className="space-y-3.5 text-sm text-white/70">
                      {[
                        "Dulles International Airport (IAD)",
                        "Ronald Reagan Washington National Airport (DCA)",
                        "Baltimore/Washington International Airport (BWI)"
                      ].map((airport) => (
                        <li key={airport} className="flex items-start gap-3">
                          <span className="w-2 h-2 rounded-full bg-white/50 mt-1.5 shrink-0" />
                          <span>{airport}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-8 p-4 glass-gold rounded-xl border border-white/5 text-[11px] text-white/80 leading-relaxed">
                      <strong>Note:</strong> Real-time flight tracking & gate synchronization included with all Dulles, Reagan National, and BWI airport transfers.
                    </div>
                  </div>
                </Reveal>

                {/* Limo Services Card */}
                <Reveal delay={180}>
                  <div className="glass rounded-2xl p-6 border border-white/10 h-full hover:border-white/20 transition-all">
                    <h3 className="font-serif-lux text-xl text-white mb-4 border-b border-white/10 pb-2">Our Services</h3>
                    <ul className="grid grid-cols-1 gap-2.5 text-sm text-white/70">
                      {[
                        "Airport transportation",
                        "Wedding limo service",
                        "Corporate travel",
                        "Prom limo",
                        "Hourly chauffeur service",
                        "Party transportation"
                      ].map((srv) => (
                        <li key={srv} className="flex items-center gap-2.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-white/40 shrink-0" />
                          <span>{srv}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              </div>

              {/* Fleet & Car Options */}
              <div className="mt-6 grid gap-6 md:grid-cols-2">
                {/* Main Vehicle Focus Card */}
                <Reveal delay={240}>
                  <div className="glass rounded-2xl p-6 border border-white/10 hover:border-white/20 transition-all bg-linear-to-r from-white/2 to-transparent">
                    <div className="text-[10px] tracking-[0.3em] text-gold uppercase mb-2">Main Car Class We Provide</div>
                    <h3 className="font-serif-lux text-2xl text-white mb-4">Luxury SUV Service</h3>
                    <p className="text-sm text-white/60 leading-relaxed mb-4">
                      Our signature transit option focuses on high-end SUVs, providing superior legroom, road presence, and passenger comfort for all transfers.
                    </p>
                    <ul className="space-y-2 text-sm text-white/80">
                      <li className="flex items-center gap-2">
                        <span className="w-1 h-3 bg-white shrink-0" />
                        <span>Luxury SUV limo service</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-1 h-3 bg-white shrink-0" />
                        <span>Black SUV car service</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-1 h-3 bg-white shrink-0" />
                        <span>Executive SUV chauffeur</span>
                      </li>
                    </ul>
                  </div>
                </Reveal>

                {/* Car Names Card */}
                <Reveal delay={300}>
                  <div className="glass rounded-2xl p-6 border border-white/10 hover:border-white/20 transition-all">
                    <div className="text-[10px] tracking-[0.3em] text-white/40 uppercase mb-2">Vehicle Specifications</div>
                    <h3 className="font-serif-lux text-2xl text-white mb-4">Premium Fleet Selection</h3>
                    <p className="text-sm text-white/60 leading-relaxed mb-4">
                      We offer a curated selection of the finest executive sedans and heavy-duty luxury SUVs.
                    </p>
                    <div className="grid grid-cols-2 gap-3 text-sm text-white/80 font-serif-lux font-light">
                      {[
                        "Mercedes-Benz S-Class",
                        "Cadillac Escalade",
                        "Chevrolet Suburban",
                        "Lincoln Navigator"
                      ].map((car) => (
                        <div key={car} className="glass-gold px-3 py-2 rounded-xl border border-white/5 flex items-center justify-center text-center">
                          {car}
                        </div>
                      ))}
                    </div>
                  </div>
                </Reveal>
              </div>
            </div>
          </SectionBackground>
        </>
      )}

      {/* Custom DC Private Tour Details Section */}
      {service.slug === "dc-private-tour" && (
        <>
          <GoldDivider />
          <SectionBackground image="/images/pexels-photo-8425047.webp" overlay="dark" parallax className="py-20 px-6">
            <div className="mx-auto max-w-6xl">
              <Reveal>
                <SectionHeading
                  eyebrow="Tour Itineraries"
                  title={<>Two ways to see <em className="text-white not-italic">Washington</em></>}
                  subtitle="Two hours covers the monuments and the Capitol. Three hours adds Georgetown and the Iwo Jima memorial, with the skyline behind it."
                />
              </Reveal>

              <div className="mt-12 grid gap-6 lg:grid-cols-2">
                {/* 2-hour tour */}
                <Reveal delay={60}>
                  <div className="glass rounded-2xl p-6 border border-white/10 h-full hover:border-white/20 transition-all">
                    <div className="text-[10px] tracking-[0.3em] text-gold uppercase mb-2">2 hours · Monuments &amp; Memorials</div>
                    <h3 className="font-serif-lux text-2xl text-white mb-1">$199 all-in <span className="text-base text-white/60">in the Luxury SUV</span></h3>
                    <p className="text-sm text-white/60 mb-5">Six stops, about 45 minutes on foot. Pickup at your hotel in downtown DC.</p>
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-[11px] tracking-widest text-white/40 uppercase border-b border-white/10">
                          <th className="py-2 pr-3 font-medium w-24">Time</th>
                          <th className="py-2 font-medium">Stop</th>
                        </tr>
                      </thead>
                      <tbody className="text-white/70">
                        {[
                          ["0:00", "Pickup at your hotel, downtown DC"],
                          ["0:00–0:10", "Drive to the White House — photo stop from Lafayette Square"],
                          ["0:20–0:30", "Washington Monument and WWII Memorial"],
                          ["0:35–0:50", "Lincoln Memorial — the longest stop"],
                          ["0:55–1:05", "Jefferson Memorial, Tidal Basin"],
                          ["1:10–1:25", "U.S. Capitol, west front photo stop"],
                          ["1:30–2:00", "Return drive and drop-off"]
                        ].map(([time, stop]) => (
                          <tr key={time + stop} className="border-b border-white/5 align-top">
                            <td className="py-2.5 pr-3 text-white/50 whitespace-nowrap">{time}</td>
                            <td className="py-2.5">{stop}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <p className="text-xs text-white/50 mt-4 leading-relaxed">The White House stop is from Lafayette Square — Pennsylvania Avenue is closed to traffic in front of the White House.</p>
                  </div>
                </Reveal>

                {/* 3-hour tour */}
                <Reveal delay={120}>
                  <div className="glass rounded-2xl p-6 border border-white/10 h-full hover:border-white/20 transition-all">
                    <div className="text-[10px] tracking-[0.3em] text-gold uppercase mb-2">3 hours · Grand DC Tour</div>
                    <h3 className="font-serif-lux text-2xl text-white mb-1">$298.50 all-in <span className="text-base text-white/60">in the Luxury SUV</span></h3>
                    <p className="text-sm text-white/60 mb-5">Nine stops, about 1 hour 50 minutes on foot. Everything in the 2-hour tour, plus Georgetown and the Iwo Jima memorial.</p>
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-[11px] tracking-widest text-white/40 uppercase border-b border-white/10">
                          <th className="py-2 pr-3 font-medium w-24">Time</th>
                          <th className="py-2 font-medium">Stop</th>
                        </tr>
                      </thead>
                      <tbody className="text-white/70">
                        {[
                          ["0:00", "Pickup at your hotel, downtown DC"],
                          ["0:00–0:10", "Drive to the White House — photo stop from Lafayette Square"],
                          ["0:20–0:30", "Washington Monument and WWII Memorial"],
                          ["0:35–0:50", "Lincoln Memorial — the longest stop"],
                          ["0:55–1:10", "Jefferson Memorial, Tidal Basin"],
                          ["1:15–1:35", "Martin Luther King Jr. Memorial and Franklin D. Roosevelt Memorial"],
                          ["1:40–2:00", "Georgetown — M Street and the waterfront"],
                          ["2:05–2:20", "Marine Corps War Memorial (Iwo Jima) — DC skyline view"],
                          ["2:25–2:45", "U.S. Capitol, west front photo stop, drive-by of the Supreme Court and Library of Congress"],
                          ["2:45–3:00", "Return drive and drop-off"]
                        ].map(([time, stop]) => (
                          <tr key={time + stop} className="border-b border-white/5 align-top">
                            <td className="py-2.5 pr-3 text-white/50 whitespace-nowrap">{time}</td>
                            <td className="py-2.5">{stop}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <p className="text-xs text-white/50 mt-4 leading-relaxed">If traffic runs heavy or you want longer at one stop, your chauffeur adjusts the order — it is your car for three hours.</p>
                  </div>
                </Reveal>
              </div>

              {/* Tour rates */}
              <Reveal delay={120}>
                <div className="mt-6 glass rounded-2xl p-6 border border-white/10">
                  <h3 className="font-serif-lux text-2xl text-white mb-2">Tour rates</h3>
                  <p className="text-sm text-white/60 mb-5">All-in prices are one all-in price, with no separate charges added. No surprise charges. Extra time is billed at the same hourly rate, per whole hour.</p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-[11px] tracking-widest text-white/40 uppercase border-b border-white/10">
                          <th className="py-2 pr-3 font-medium">Vehicle</th>
                          <th className="py-2 pr-3 font-medium">Per hour</th>
                          <th className="py-2 pr-3 font-medium">2 hours, all-in</th>
                          <th className="py-2 font-medium">3 hours, all-in</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-white/10 text-white font-medium bg-white/5">
                          <td className="py-2.5 pr-3">Luxury SUV <span className="ml-1 text-[10px] tracking-widest text-gold uppercase">Recommended</span></td>
                          <td className="py-2.5 pr-3">$99.50 all-in</td>
                          <td className="py-2.5 pr-3">$199.00</td>
                          <td className="py-2.5">$298.50</td>
                        </tr>
                        {[
                          ["Luxury Sedan", "$80 all-in", "$160.00", "$240.00"],
                          ["Mercedes E-Class", "$89", "$220.01", "$330.01"],
                          ["Cadillac Escalade", "$105", "$259.56", "$389.34"],
                          ["Mercedes S-Class (First Class)", "$148.32 all-in", "$296.64", "$444.96"],
                          ["Executive Sprinter", "$125", "$309.00", "$463.50"],
                          ["Premium Sprinter", "$139", "$343.61", "$515.41"],
                          ["Party Bus", "$199", "$491.93", "$737.89"],
                          ["Mini Coach", "$249", "$615.53", "$923.29"]
                        ].map(([vehicle, hourly, twoH, threeH]) => (
                          <tr key={vehicle} className="border-b border-white/5 text-white/70">
                            <td className="py-2.5 pr-3">{vehicle}</td>
                            <td className="py-2.5 pr-3">{hourly}</td>
                            <td className="py-2.5 pr-3">{twoH}</td>
                            <td className="py-2.5">{threeH}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-sm text-white/70 mt-5">Traveling with a larger group? The Executive Sprinter seats the whole party together — 2 hours $309.00 all-in, 3 hours $463.50 all-in.</p>
                </div>
              </Reveal>

              {/* What's included / good to know */}
              <div className="mt-6 grid gap-6 md:grid-cols-2">
                <Reveal delay={60}>
                  <div className="glass rounded-2xl p-6 border border-white/10 h-full">
                    <h3 className="font-serif-lux text-xl text-white mb-4 border-b border-white/10 pb-2">What&rsquo;s included</h3>
                    <ul className="space-y-2.5 text-sm text-white/70">
                      {[
                        "Private chauffeur and vehicle for 2 or 3 hours",
                        "Pickup and drop-off anywhere in Washington, DC",
                        "Photo stops at the White House, the National Mall, and the Capitol",
                        "Your route, on your schedule — swap any stop",
                        "Complimentary bottled water, free WiFi, and phone chargers",
                        "Free cancellation up to 24 hours before pickup"
                      ].map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <Check className="h-4 w-4 text-white mt-0.5 shrink-0" /> {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
                <Reveal delay={120}>
                  <div className="glass rounded-2xl p-6 border border-white/10 h-full">
                    <h3 className="font-serif-lux text-xl text-white mb-4 border-b border-white/10 pb-2">Good to know</h3>
                    <ul className="space-y-2.5 text-sm text-white/70">
                      <li className="flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-white/40 mt-2 shrink-0" />
                        <span>Monument interior tickets are not included — the Washington Monument and Capitol tours need timed-entry tickets, which you book in advance.</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-white/40 mt-2 shrink-0" />
                        <span>No licensed tour guide: your chauffeur drives and knows the city; you explore each sight on foot.</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-white/40 mt-2 shrink-0" />
                        <span>Arlington National Cemetery is not part of the standard route — the tour stops at the Iwo Jima memorial just outside it, with the DC skyline behind it.</span>
                      </li>
                    </ul>
                  </div>
                </Reveal>
              </div>

              {/* Tour FAQs */}
              <Reveal delay={120}>
                <div className="mt-6 glass rounded-2xl p-6 border border-white/10">
                  <h3 className="font-serif-lux text-2xl text-white mb-5">Tour questions</h3>
                  <div className="space-y-5">
                    <div>
                      <h4 className="text-white font-medium">Is this a guided tour?</h4>
                      <p className="text-sm text-white/70 mt-1 leading-relaxed">No. Your chauffeur drives and knows the city; you explore each stop on foot, at your own pace. If you want a licensed guide, ask us when you book and we will tell you honestly what we can and cannot arrange.</p>
                    </div>
                    <div>
                      <h4 className="text-white font-medium">Where do you pick up?</h4>
                      <p className="text-sm text-white/70 mt-1 leading-relaxed">Your hotel or address anywhere in Washington, DC, and drop-off at the same place — or a restaurant of your choice in the city, if you would rather end the tour there.</p>
                    </div>
                    <div>
                      <h4 className="text-white font-medium">Can we change the stops?</h4>
                      <p className="text-sm text-white/70 mt-1 leading-relaxed">Yes. The route above is the plan, not a rule. Tell your chauffeur what matters to you — more time at the Lincoln Memorial, a swing past Union Station, a photo at the Supreme Court — and the route bends to you.</p>
                    </div>
                    <div>
                      <h4 className="text-white font-medium">What if we need more time?</h4>
                      <p className="text-sm text-white/70 mt-1 leading-relaxed">Extra hours are billed at the same hourly rate, per whole hour. Just tell your chauffeur, and the time extends. Cancellation is free up to 24 hours before pickup.</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </SectionBackground>
        </>
      )}

      <GoldDivider />

      {/* Benefits */}
      <SectionBackground image="/images/pexels-photo-9411658.webp" overlay="dark" parallax className="py-20 px-6">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <SectionHeading eyebrow="Why Choose Us" title={<>The ShineLimos <span className="text-white">advantage</span></>} />
          </Reveal>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {service.benefits.map((b, i) => (
              <Reveal key={b.title} variant="3d" delay={i * 120}>
                <TiltCard className="rounded-2xl h-full">
                  <GlassCard className="h-full">
                    <h3 className="font-serif-lux text-xl text-white">{b.title}</h3>
                    <p className="text-sm text-white/65 mt-2 leading-relaxed">{b.body}</p>
                  </GlassCard>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </SectionBackground>

      {/* Recommended Fleet */}
      <SectionBackground image="/images/pexels-photo-5288741.webp" overlay="dark" parallax className="py-20 px-6">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <SectionHeading eyebrow="Recommended Vehicles" title={<>The fleet for <em className="text-white not-italic">{service.title}</em></>} />
          </Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {FLEET.filter((v) => service.vehicles.includes(v.slug)).map((v, i) => (
              <Reveal key={v.slug} variant="3d" delay={i * 100}>
                <Link to={`/fleet#${v.slug}`}>
                  <TiltCard className="rounded-2xl">
                    <div className="group glass rounded-2xl overflow-hidden hover-lift glow-on-hover">
                      <div className="aspect-16/10 overflow-hidden">
                        <img src={v.image} alt={v.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" />
                      </div>
                      <div className="p-5">
                        <div className="text-[10px] tracking-[0.3em] text-white uppercase">{v.category}</div>
                        <h3 className="font-serif-lux text-xl text-white mt-1">{v.name}</h3>
                      </div>
                    </div>
                  </TiltCard>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </SectionBackground>

      {/* Booking widget */}
      <SectionBackground image="/images/pexels-photo-14011664.webp" overlay="dark" parallax className="py-20 px-6">
        <div className="mx-auto max-w-4xl">
          <Reveal>
            <SectionHeading eyebrow="Start Your Reservation" title={<>Get your <span className="text-white">instant quote</span></>} />
          </Reveal>
          <Reveal variant="3d" delay={150} className="mt-10">
            <BookingWidget />
          </Reveal>
        </div>
      </SectionBackground>
    </div>
  );
}
