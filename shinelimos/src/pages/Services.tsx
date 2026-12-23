import { Link } from "react-router-dom";
import { PageHero } from "../components/ui";
import Reveal from "../components/Reveal";
import TiltCard from "../components/TiltCard";
import SectionBackground from "../components/SectionBackground";
import { SERVICES } from "../data";
import { ArrowRight } from "lucide-react";
import SEO from "../components/SEO";

const BG = "/images/pexels-photo-29580163.webp";

const OCCASIONS = [{title:'Airport Transfers',text:'DCA, IAD and BWI pickups and drop-offs.',to:'/services/airport-transfers'},{title:'Corporate Travel',text:'Executive and team travel in DC and NoVA.',to:'/corporate'},{title:'Weddings',text:'Chauffeurs for your wedding day.',to:'/services/wedding-limo-service'},{title:'Prom',text:'Prom night rides for groups.',to:'/prom'},{title:'Wine Tours',text:'Hourly chauffeur for winery days.',to:'/services/hourly-chauffeur-service'},{title:'Events & Party Bus',text:'Group transport for events.',to:'/services/party-bus-rental'},{title:'Hourly Chauffeur',text:'Keep your driver by the hour.',to:'/services/hourly-chauffeur-service'},{title:'DC Private Tour',text:'See Washington with a chauffeur.',to:'/services/dc-private-tour'}]; export default function Services() {
  return (
    <div className="route-fade">
      <SEO pageKey="services" />
      <PageHero
        image="/images/pexels-photo-34440729.webp"
        video="https://videos.pexels.com/video-files/8344921/8344921-uhd_3840_2160_25fps.mp4"
        eyebrow="Services"
        title={<>Comprehensive <em className="text-white not-italic">Luxury Travel</em> Solutions</>}
        subtitle="We provide VIP service and executive transportation service tailored to your exact itinerary."
      />

      <section aria-labelledby="occasions-heading" className="mx-auto max-w-7xl px-5 pb-4 pt-16 sm:px-8"><h2 id="occasions-heading" className="font-serif-lux text-4xl text-white">Browse by occasion</h2><div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{OCCASIONS.map((o) => (<Link key={o.title} to={o.to} className="rounded-2xl border border-white/10 bg-white/5 p-5 text-white transition hover:border-amber-300/50"><span className="font-serif-lux text-2xl">{o.title}</span><span className="mt-2 block text-sm text-white/60">{o.text}</span></Link>))}</div><p className="mt-6 text-sm text-white/60">Planning by budget? <Link to="/rates" className="text-amber-200">See limo rates in Washington, DC</Link>.</p></section><SectionBackground image={BG} overlay="dark" parallax className="py-20 px-6">
        <div className="mx-auto max-w-7xl grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s, i) => (
            <Reveal key={s.slug} variant="3d" delay={i * 90}>
              <Link to={`/services/${s.slug}`}>
                <TiltCard className="rounded-2xl h-full">
                  <div className="group glass rounded-2xl overflow-hidden hover-lift h-full glow-on-hover">
                    <div className="relative aspect-16/10 overflow-hidden">
                      <img
                        src={s.hero}
                        alt={s.title}
                        loading="lazy"
                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                      />
                      <div className="absolute inset-0 bg-linear-to-t from-black via-black/40 to-transparent" />
                    </div>
                    <div className="p-6">
                      <h3 className="font-serif-lux text-2xl text-white">
                        {s.title}
                      </h3>
                      <p className="text-sm text-white/55 mt-2">{s.short}</p>
                      <div className="mt-5 flex items-center gap-2 text-xs text-white tracking-widest uppercase">
                        Read more <ArrowRight className="h-3.5 w-3.5" />
                      </div>
                    </div>
                  </div>
                </TiltCard>
              </Link>
            </Reveal>
          ))}
        </div>
      </SectionBackground>
    </div>
  );
}
