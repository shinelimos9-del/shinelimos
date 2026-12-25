import { useParams, Navigate, Link } from "react-router-dom";
import { LOCATIONS, SERVICES } from "../data";
import { PageHero, SectionHeading, GoldButton, GoldDivider, GlassCard } from "../components/ui";
import BookingWidget from "../components/BookingWidget";
import Reveal from "../components/Reveal";
import SectionBackground from "../components/SectionBackground";
import TiltCard from "../components/TiltCard";
import { Check, ArrowRight, MapPin } from "lucide-react";
import SEO from "../components/SEO";
import AirportConversion from "../components/AirportConversion";


export default function LocationDetail() {
  const { slug } = useParams();
  const loc = LOCATIONS.find((l) => l.slug === slug);



  if (!loc) return <Navigate to="/locations" replace />;

  return (
    <div className="route-fade">
      <SEO pageKey={loc.slug} />

      {loc.faqs && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: loc.faqs.map((faq) => ({
                "@type": "Question",
                name: faq.q,
                acceptedAnswer: { "@type": "Answer", text: faq.a },
              })),
            }),
          }}
        />
      )}
      <PageHero
        image={loc.hero}
        eyebrow="Location"
        title={<>{loc.city}, <em className="text-white not-italic">{loc.region}</em></>}
        subtitle={
          loc.fromPrice
            ? `Sedan airport transfers from $${loc.fromPrice.toFixed(2)}. Premier black car, limousine and chauffeur service in ${loc.city}.`
            : `Premier black car, limousine and chauffeur service in ${loc.city}.`
        }
      />

      <AirportConversion />      <SectionBackground image="/images/pexels-photo-1545732.webp" overlay="dark" parallax className="py-20 px-6">
        <div className="mx-auto max-w-6xl grid lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2">
            <Reveal>
              <SectionHeading align="left" eyebrow="Local Coverage" title={<>Serving {loc.city} <em className="text-white not-italic">around the clock</em></>} />
              <p className="mt-6 text-white/70 leading-relaxed text-lg">{loc.intro}</p>
            </Reveal>

            <Reveal delay={120}>
              <div className="mt-10">
                <h3 className="font-serif-lux text-2xl text-white mb-5">What we offer in {loc.city}</h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  {loc.highlights.map((h, i) => (
                    <Reveal key={h} delay={i * 60}>
                      <div className="flex items-start gap-2.5 text-white/75 text-sm">
                        <Check className="h-4 w-4 text-white mt-0.5 shrink-0" /> {h}
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal delay={180}>
              <div className="mt-10">
                <h3 className="font-serif-lux text-2xl text-white mb-4">Landmarks we serve</h3>
                <div className="flex flex-wrap gap-2">
                  {loc.landmarks.map((lm, i) => (
                    <Reveal key={lm} delay={i * 50}>
                      <span className="glass px-4 py-1.5 rounded-full text-xs text-white/75 tracking-wider flex items-center gap-1.5 hover:bg-white hover:text-black transition-all cursor-default">
                        <MapPin className="h-3 w-3" /> {lm}
                      </span>
                    </Reveal>
                  ))}
                </div>
              </div>
            </Reveal>

            {loc.guideSections && (
              <>
                {loc.guideSections.map((section) => (
                  <Reveal key={section.heading} delay={120}>
                    <div className="mt-10">
                      <h3 className="font-serif-lux text-2xl text-white mb-4">{section.heading}</h3>
                      {section.paragraphs.map((p, i) => (
                        <p key={i} className="mt-4 text-white/70 leading-relaxed">
                          {p}
                        </p>
                      ))}
                    </div>
                  </Reveal>
                ))}
              </>
            )}

            {loc.infoTables && (
              <>
                {loc.infoTables.map((table) => (
                  <Reveal key={table.title} delay={120}>
                    <div className="mt-10">
                      <h3 className="font-serif-lux text-2xl text-white mb-4">{table.title}</h3>
                      {table.note && (
                        <p className="text-white/70 leading-relaxed text-sm mb-4">{table.note}</p>
                      )}
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead>
                            <tr className="border-b border-white/15">
                              {table.headers.map((h) => (
                                <th key={h} className="py-2 pr-4 font-semibold text-white whitespace-nowrap">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {table.rows.map((row, i) => (
                              <tr key={i} className="border-b border-white/10">
                                {row.map((cell, j) => (
                                  <td key={j} className="py-2 pr-4 text-white/70 align-top">
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </>
            )}

            {loc.airportFares && (
              <Reveal delay={120}>
                <div className="mt-10">
                  <h3 className="font-serif-lux text-2xl text-white mb-4">Sedan airport transfer fares from {loc.city}</h3>
                  <p className="text-white/70 leading-relaxed text-sm mb-4">
                    One-way Executive Sedan fares. The all-in total is one all-in price including gratuity and fees.
                  </p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-white/15">
                          <th className="py-2 pr-4 font-semibold text-white whitespace-nowrap">Airport</th>
                          <th className="py-2 pr-4 font-semibold text-white whitespace-nowrap">Sedan base fare</th>
                          <th className="py-2 pr-4 font-semibold text-white whitespace-nowrap">All-in total</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-white/10">
                          <td className="py-2 pr-4 text-white/70 align-top">Reagan National (DCA)</td>
                          <td className="py-2 pr-4 text-white/70 align-top">${loc.airportFares.dca.base.toFixed(2)}</td>
                          <td className="py-2 pr-4 text-white/70 align-top">${loc.airportFares.dca.allIn.toFixed(2)}</td>
                        </tr>
                        <tr className="border-b border-white/10">
                          <td className="py-2 pr-4 text-white/70 align-top">Dulles International (IAD)</td>
                          <td className="py-2 pr-4 text-white/70 align-top">${loc.airportFares.iad.base.toFixed(2)}</td>
                          <td className="py-2 pr-4 text-white/70 align-top">${loc.airportFares.iad.allIn.toFixed(2)}</td>
                        </tr>
                        <tr className="border-b border-white/10">
                          <td className="py-2 pr-4 text-white/70 align-top">Baltimore/Washington (BWI)</td>
                          <td className="py-2 pr-4 text-white/70 align-top">${loc.airportFares.bwi.base.toFixed(2)}</td>
                          <td className="py-2 pr-4 text-white/70 align-top">${loc.airportFares.bwi.allIn.toFixed(2)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </Reveal>
            )}

            {loc.faqs && (
              <Reveal delay={120}>
                <div className="mt-10">
                  <h3 className="font-serif-lux text-2xl text-white mb-5">{loc.city} FAQs</h3>
                  {loc.faqs.map((faq) => (
                    <div key={faq.q} className="mt-5">
                      <h4 className="font-semibold text-white">{faq.q}</h4>
                      <p className="mt-1.5 text-white/70 leading-relaxed text-sm">{faq.a}</p>
                    </div>
                  ))}
                </div>
              </Reveal>
            )}
          </div>

          <aside className="lg:sticky lg:top-32 self-start">
            <Reveal variant="right">
              <TiltCard intensity={8} className="rounded-2xl">
                <div className="glass-gold rounded-2xl p-6 mb-6">
                  <div className="text-[10px] tracking-[0.3em] text-white uppercase">{loc.city} Dispatch</div>
                  <div className="font-serif-lux text-3xl text-white mt-1">24/7 Service</div>
                  <p className="text-sm text-white/70 mt-2">Average pickup time: 12–18 minutes anywhere in {loc.city}.</p>
                  <div className="mt-4">
                    <GoldButton to="/booking">
                      Book Pickup <ArrowRight className="h-4 w-4" />
                    </GoldButton>
                  </div>
                </div>
              </TiltCard>
            </Reveal>
          </aside>
        </div>
      </SectionBackground>

      <GoldDivider />

      <SectionBackground image="/images/pexels-photo-5288741.webp" overlay="dark" parallax className="py-20 px-6">
                {loc.guideSections?.map((g) => (
          <section key={g.heading} className="mx-auto max-w-5xl px-6 pb-10">
            <h2 className="font-orbitron text-2xl sm:text-3xl font-bold text-white mb-4">{g.heading}</h2>
            {g.paragraphs.map((p) => (<p key={p.slice(0, 24)} className="text-white/80 leading-relaxed mb-4">{p}</p>))}
          </section>
        ))}
        <section className="mx-auto max-w-5xl px-6 pb-10">
          <p className="text-white/80">Explore more coverage: {loc.slug.endsWith("-md") || loc.slug === "bwi-airport" ? (<Link to="/maryland-black-car-service" className="text-gold underline underline-offset-4">black car service in Maryland</Link>) : (<Link to="/northern-virginia-black-car-service" className="text-gold underline underline-offset-4">black car service in Northern Virginia</Link>)} · <Link to="/locations" className="text-gold underline underline-offset-4">all service areas</Link> · <Link to="/services/airport-limo-service" className="text-gold underline underline-offset-4">airport limo service</Link></p>
        </section>
<div className="mx-auto max-w-6xl">
          <Reveal>
            <SectionHeading eyebrow="Services in this area" title={<>Every service, <span className="text-white">available in {loc.city}</span></>} />
          </Reveal>
          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s, i) => (
              <Reveal key={s.slug} variant="3d" delay={i * 80}>
                <Link to={`/services/${s.slug}`} className="group">
                  <TiltCard className="rounded-2xl">
                    <GlassCard>
                      <h3 className="font-serif-lux text-lg text-white">{s.title}</h3>
                      <p className="text-xs text-white/55 mt-1.5">{s.short}</p>
                    </GlassCard>
                  </TiltCard>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </SectionBackground>

      <SectionBackground image="/images/pexels-photo-14011664.webp" overlay="dark" parallax className="py-20 px-6">
        <Reveal variant="3d">
          <div className="mx-auto max-w-4xl">
            <BookingWidget />
          </div>
        </Reveal>
      </SectionBackground>
    </div>
  );
}
