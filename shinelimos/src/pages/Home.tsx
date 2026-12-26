import { Link } from "react-router-dom"; import { DownloadAppSection } from "../components/InstallApp"; import { FleetCapacityCards, OccasionLinks, TrustStrip } from "../components/HomeSections";
import { useRef, useState, useEffect } from "react";
import { ArrowRight, Plane, Heart, Briefcase, Crown, Wine, Star, MapPin } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { SectionHeading, GoldButton, GlassCard, GoldDivider } from "../components/ui";
import React, { Suspense } from "react";
import Reveal from "../components/Reveal";
import TiltCard from "../components/TiltCard";
import Parallax from "../components/Parallax";
import SectionBackground from "../components/SectionBackground";
import { getVehicles } from "../utils/api";

// QuickQuote is NOT lazy (item 19): it is the hero's quote form on
// the ad landing page, so it must paint with the first render
// instead of popping in after its own chunk loads.
import QuickQuote from "../components/QuickQuote";
const Carousel = React.lazy(() => import("../components/Carousel"));
const FleetCarousel3D = React.lazy(() => import("../components/FleetCarousel3D"));
import { SERVICES, LOCATIONS, TESTIMONIALS, COMPANY } from "../data";
import SEO from "../components/SEO";

const SECONDARY_IMAGE =
  "/video/carvideo-ezgif.com-video-to-avif-converter.avif";

const SERVICE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "airport-limo-service": Plane,
  "wedding-limo-service": Heart,
  "party-bus-rental": Wine,
  "black-car-service": Briefcase,
  "suv-limo-service": Crown,
  "sprinter-van-rental": Briefcase,
  "luxury-car-rental": Crown,
};

const SHOWCASE_SLIDES = [
  {
    image: "/images/pexels-photo-5288741.webp",
    subtitle: "Capitol Hill",
    title: "Where the Capital's most discerning travelers begin their day.",
  },
  {
    image: "/images/pexels-photo-11732276.webp",
    subtitle: "Lincoln Memorial",
    title: "Monumental moments deserve monumental arrivals.",
  },
  {
    image: "/images/pexels-photo-17893166.webp",
    subtitle: "After Hours",
    title: "Washington never sleeps. Neither do we.",
  },
  {
    image: "/images/pexels-photo-8425047.webp",
    subtitle: "The Fleet",
    title: "Hand-detailed, garage-kept, never more than three years young.",
  },
  {
    image: "/images/new%20car.webp",
    subtitle: "Wedding Service",
    title: "From first look to last dance, every moment perfectly choreographed.",
  },
  {
    image: "/images/pexels-photo-33598033.webp",
    subtitle: "Dulles & Reagan",
    title: "Flight-tracked airport transfers, twenty-four hours a day.",
  },
];

const BG_IMAGES = {
  services: "/images/new%20car.webp",
  showcase:
    "/images/pexels-photo-5288741.webp",
  fleet:
    "/images/pexels-photo-9411658.webp",
  whyUs:
    "/images/pexels-photo-8425047.webp",
  locations:
    "/images/pexels-photo-1545732.webp",
  testimonials:
    "/images/pexels-photo-14011664.webp",
  cta:
    "/images/pexels-photo-34440729.webp",
};

gsap.registerPlugin(useGSAP);

export default function Home() {
  const heroRef = useRef<HTMLElement>(null);
  const [vehicles, setVehicles] = useState<any[]>([]);

  const fleetRef = useRef<HTMLDivElement>(null);
  const bandVideoRef = useRef<HTMLElement>(null);
  const [bandVideoVisible, setBandVideoVisible] = useState(false);

  const scrollToQuote = () => {
    document.getElementById("quick-quote")?.scrollIntoView({ behavior: "smooth" });
  };

  // Load the experience-band video only when it nears the viewport.
  useEffect(() => {
    const el = bandVideoRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setBandVideoVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "600px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          fetchHomeVehicles();
          observer.disconnect();
        }
      },
      { rootMargin: "600px" } // Load well before it comes into view
    );
    if (fleetRef.current) observer.observe(fleetRef.current);
    return () => observer.disconnect();
  }, []);

  const fetchHomeVehicles = async () => {
    try {
      const response = await getVehicles();
      if (response.success) {
        setVehicles(response.vehicles);
      }
    } catch (error) {
      console.error("Error fetching vehicles for home carousel:", error);
    }
  };

  useGSAP(
    () => {
      const el = heroRef.current;
      if (!el) return;

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      const fadeEls = el.querySelectorAll("[data-home-fade]");
      const sidebarEl = el.querySelectorAll("[data-home-sidebar]");

      if (fadeEls.length > 0) {
        tl.fromTo(
          fadeEls,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 1.1, stagger: 0.12, force3D: true, lazy: false }
        );
      }

      if (sidebarEl.length > 0) {
        tl.fromTo(
          sidebarEl,
          { opacity: 0, x: -20 },
          { opacity: 1, x: 0, duration: 0.8, stagger: 0.1, force3D: true, lazy: false },
          0.5
        );
      }
    },
    { scope: heroRef }
  );

  return (
    <div className="route-fade bg-black text-white">
      <SEO pageKey="home" />
      {/* HERO */}
      <section ref={heroRef} className="relative min-h-screen flex items-center pt-20 pb-16 sm:pt-24 sm:pb-20 overflow-hidden bg-[#111111]">
        {/* Background — the three-vehicle fleet photo (Escalade, S-Class,
            Sprinter), with a strong dark gradient so text and form contrast stay constant. */}
        <div className="absolute inset-x-0 top-0 h-[56.25vw] xl:inset-0 xl:h-auto z-0 bg-[#111111]">
          <img
            src="/images/hero-fleet-dark-1280.jpg" srcSet="/images/hero-fleet-dark-768.jpg 768w, /images/hero-fleet-dark-1280.jpg 1280w, /images/hero-fleet-dark.jpg 1920w" sizes="100vw" fetchPriority="high" decoding="async"
            alt="Black Cadillac Escalade, Mercedes S-Class and Mercedes Sprinter at night"
            width="1920"
            height="1080"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/55 to-black/75" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-[#111111]" />
        </div>


        <div className="relative mx-auto max-w-7xl px-6 w-full flex flex-col xl:flex-row items-center gap-12 mt-12 xl:mt-0 z-10">
          {/* Left Content — title first, above the quote form on mobile; on desktop it stays left of the form. */}
          <div className="flex-1 text-left relative z-10 ml-0 xl:ml-24 order-1">

            <p className="text-gold tracking-[0.35em] text-xs sm:text-sm font-semibold mb-3">ARRIVE SHINING</p>
            <h1 className="font-orbitron font-bold text-3xl sm:text-5xl lg:text-6xl leading-tight text-white max-w-full break-words">Luxury Black Car Service in Washington, DC, Northern Virginia &amp; Maryland</h1>

            <div className="mt-4 space-y-1.5" data-home-fade>
              <p className="text-white/90 text-base sm:text-lg md:text-xl font-semibold tracking-widest uppercase">
                Premium Chauffeur Service
              </p>
              <p className="text-[#d4af37] text-sm sm:text-base md:text-lg font-semibold tracking-widest uppercase">
                VIRGINIA • WASHINGTON, DC • MARYLAND
              </p>
              <p className="text-white/55 text-xs sm:text-sm font-medium tracking-wide">
                Serving clients nationwide
              </p>
            </div>

          </div>

          {/* Quick quote — inline in the hero, visible on load */}
          <div id="quick-quote" className="w-full max-w-xl xl:w-[480px] xl:shrink-0 relative z-10 scroll-mt-28 order-2" data-home-fade>
            <Suspense fallback={<div className="h-96 animate-pulse bg-white/5 rounded-3xl"></div>}>
              <QuickQuote />
            </Suspense>
          </div>

        </div>


      </section><TrustStrip /><DownloadAppSection /><FleetCapacityCards /><OccasionLinks />

      {/* TRUST STRIP — quiet, below the hero */}
      <section className="border-b border-white/5 bg-black py-4 px-6">
        <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-xs sm:text-sm text-white/70 font-medium">
          <span className="flex items-center gap-1.5"><span className="text-[#d4af37] font-bold">✓</span> $1 Million Commercial Insurance</span>
          <span className="flex items-center gap-1.5"><span className="text-[#d4af37] font-bold">✓</span> Professionally Trained Chauffeurs</span>
          <span className="flex items-center gap-1.5"><span className="text-[#d4af37] font-bold">✓</span> Luxury Fleet</span>
          <span className="flex items-center gap-1.5"><span className="text-[#d4af37] font-bold">✓</span> Fully Licensed & Insured</span>
        </div>
      </section>

      {/* MARQUEE BRANDS */}
      <section className="py-10 border-y border-white/5 overflow-hidden bg-black" aria-hidden="true">
        <div className="flex marquee w-max gap-16 text-white/40 text-xl md:text-2xl tracking-[0.3em] font-serif-lux">
          {[
            "FIRST CLASS / LUXURY SEDAN", "CADILLAC ESCALADE", "CHEVROLET SUBURBAN", "LINCOLN NAVIGATOR",
            "FIRST CLASS / LUXURY SEDAN", "CADILLAC ESCALADE", "CHEVROLET SUBURBAN", "LINCOLN NAVIGATOR",
          ].map((b, i) => (
            <span key={i} className="whitespace-nowrap">✦ {b}</span>
          ))}
        </div>
      </section>

      {/* SERVICES with 3D tilt cards */}
      <SectionBackground image={BG_IMAGES.services} overlay="dark" parallax className="py-24 px-6">
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <SectionHeading
              eyebrow="Services"
              title={<>Executive & <em className="text-white not-italic">VIP Transportation</em></>}
              subtitle="Whether you need an executive airport car service or hourly VIP transportation, our luxury chauffeur service guarantees a seamless and prestigious ride."
            />
          </Reveal>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s, i) => {
              const Icon = SERVICE_ICONS[s.slug] || Briefcase;
              return (
                <Reveal key={s.slug} variant="3d" delay={i * 80}>
                  <Link to={`/services/${s.slug}`}>
                    <TiltCard className="rounded-2xl h-full">
                      <div className="glass rounded-2xl p-6 h-full group glow-on-hover flex flex-col justify-between">
                        <div className="flex flex-col gap-4">
                          <div className="glass-gold w-12 h-12 rounded-xl flex items-center justify-center shrink-0">
                            <Icon className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <h3 className="font-serif-lux text-xl text-white group-hover:text-white transition-colors">{s.title}</h3>
                            <p className="mt-2 text-sm text-white/80 leading-relaxed font-light">{s.short}</p>
                          </div>
                        </div>
                        <div className="mt-6 flex items-center gap-2 text-[10px] text-white tracking-widest uppercase transition-colors group-hover:text-zinc-300">
                          Read more <ArrowRight className="h-3.5 w-3.5" />
                        </div>
                      </div>
                    </TiltCard>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </SectionBackground>

      {/* IMAGE CAROUSEL — DC Showcase */}
      <SectionBackground image={BG_IMAGES.showcase} overlay="dark" parallax className="py-24 px-6">
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <SectionHeading
              eyebrow="The Washington Experience"
              title={<>A city of <em className="text-white not-italic">moments</em>. A fleet of <em className="text-white not-italic">memories</em>.</>}
              subtitle="Swipe through the experiences that define ShineLimos."
            />
          </Reveal>
          <Reveal variant="3d" delay={150} className="mt-14">
            <Suspense fallback={<div className="h-96 w-full animate-pulse bg-white/5 rounded-2xl"></div>}>
              <Carousel items={SHOWCASE_SLIDES} autoplay={5500} />
            </Suspense>
          </Reveal>
        </div>
      </SectionBackground>

      {/* 3D FLEET CAROUSEL */}
      <div ref={fleetRef}>
        <SectionBackground image={BG_IMAGES.fleet} overlay="dark" parallax className="py-24 px-6">
          <div className="mx-auto max-w-7xl">
            <Reveal>
              <SectionHeading
                eyebrow="The Fleet"
                title={<>Our <span className="text-white">Luxury Fleet.</span></>}
                subtitle="Discover our luxury fleet. From executive sedans to luxury SUVs, experience premium ground transportation tailored to your specific needs."
              />
            </Reveal>
            <Reveal variant="3d" delay={150} className="mt-14">
              <Suspense fallback={<div className="h-[400px] w-full animate-pulse bg-white/5 rounded-2xl"></div>}>
                <FleetCarousel3D vehicles={vehicles} />
              </Suspense>
            </Reveal>
            <div className="mt-8 text-center">
              <GoldButton to="/fleet" variant="outline">
                View Full Fleet <ArrowRight className="h-4 w-4" />
              </GoldButton>
            </div>
          </div>
        </SectionBackground>
      </div>

      {/* PARALLAX VIDEO STORY SECTION */}
      <section className="relative py-32 px-6 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={SECONDARY_IMAGE}
            alt="The ShineLimos Standard"
            loading="lazy"
            width="1920"
            height="1080"
            className="absolute inset-0 w-full h-full object-cover scale-110"
          />
          <div className="absolute inset-0 bg-black/70" />
        </div>
        <div className="relative mx-auto max-w-4xl text-center">
          <Reveal>
            <div className="text-[11px] tracking-[0.5em] text-white uppercase mb-5">
              ✦ The ShineLimos Standard ✦
            </div>
            <h2 className="font-serif-lux text-4xl md:text-6xl text-white leading-tight">
              Every door opened.<br />
              Every detail anticipated.<br />
              <em className="text-white/80">Every time.</em>
            </h2>
          </Reveal>
          <Reveal delay={300}>
            <p className="mt-8 text-white/70 max-w-2xl mx-auto text-lg leading-relaxed">
              From the suited chauffeur waiting fifteen minutes early to the chilled bottle
              of water in your cup-holder — we measure success in moments you'll remember
              and worries you'll never have.
            </p>
          </Reveal>
        </div>
      </section>

      {/* WHY US — split with parallax image */}
      <SectionBackground image={BG_IMAGES.whyUs} overlay="dark" parallax className="py-24 px-6 overflow-hidden">
        <div className="mx-auto max-w-7xl grid lg:grid-cols-2 gap-12 items-center">
          <Reveal variant="left">
            <Parallax speed={0.2}>
              <div className="relative">
                <TiltCard className="rounded-3xl">
                  <div className="relative rounded-3xl overflow-hidden aspect-4/5 glass">
                    <img
                      src="/images/car service.webp"
                      alt="Luxury Mercedes S-Class"
                      loading="lazy"
                      width="800"
                      height="1000"
                      className="absolute inset-0 w-full h-full object-contain p-4"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent" />
                    <div className="absolute bottom-6 left-6 right-6 glass-dark rounded-2xl p-5">
                      <div className="text-[10px] tracking-[0.3em] text-white uppercase mb-1">Award Winning</div>
                      <div className="font-serif-lux text-2xl text-white">"Best Chauffeur Service in DC" — Washingtonian Magazine</div>
                    </div>
                  </div>
                </TiltCard>
                <div className="absolute -top-6 -right-6 hidden md:block">
                  <div className="glass-gold rounded-2xl px-6 py-5 text-center w-44 float-3d">
                    <div className="font-serif-lux text-5xl text-white">15+</div>
                    <div className="text-[10px] tracking-[0.25em] text-white/70 mt-1">YEARS OF SERVICE</div>
                  </div>
                </div>
              </div>
            </Parallax>
          </Reveal>

          <Reveal variant="right">
            <SectionHeading
              align="left"
              eyebrow="The ShineLimos Difference"
              title={<>Premium car service, <span className="text-white">every detail.</span></>}
            />
            <div className="mt-10 space-y-6">
              {[
                { title: "Vetted, Suited Chauffeurs", body: "Background-checked, defensive-driving certified, and trained in the protocols of diplomatic and executive travel." },
                { title: "Flight & Traffic Intelligence", body: "Our dispatch system monitors every flight and traffic incident in real time, adjusting your pickup automatically." },
                { title: "Transparent Pricing", body: "No surge pricing, no hidden fees — your rate with gratuity and fees folded into the one all-in price, confirmed before you book." },
                { title: "Discretion Guaranteed", body: "NDAs available on request. Manifests, routes and passenger lists handled with absolute confidentiality." },
              ].map((f, i) => (
                <Reveal key={f.title} delay={i * 100} variant="right">
                  <div className="flex gap-4">
                    <div className="glass-gold rounded-xl w-11 h-11 flex items-center justify-center shrink-0">
                      <Crown className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-serif-lux text-xl text-white">{f.title}</h4>
                      <p className="text-sm text-white/60 mt-1.5 leading-relaxed">{f.body}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </Reveal>
        </div>
      </SectionBackground>

      {/* NATIONWIDE — chauffeured service across the United States.
          The DMV stays the home base (Locations section below); the
          cities below are the launch metros. */}
      <SectionBackground image={BG_IMAGES.locations} overlay="dark" parallax className="py-24 px-6">
        <div className="mx-auto max-w-5xl text-center">
          <Reveal>
            <SectionHeading
              eyebrow="Nationwide Service"
              title={<>Wherever you're going, <em className="text-white not-italic">we have a chauffeur.</em></>}
              subtitle="Shine Limos arranges chauffeured black car service in major cities across the United States. Book online — your fixed fare is quoted before you book, and your chauffeur is confirmed by our dispatch team."
            />
          </Reveal>
          <Reveal delay={150}>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              {["New York", "Los Angeles", "Chicago", "Miami", "Boston", "Atlanta", "San Francisco", "Dallas"].map((city) => (
                <span key={city} className="glass rounded-full px-5 py-2 text-sm text-white/85 tracking-wide">{city}</span>
              ))}
            </div>
            <p className="mt-8 text-sm text-white/55 max-w-xl mx-auto">
              Don&rsquo;t see your city? Book anyway — send your trip and dispatch will confirm your chauffeur and fixed fare.
            </p>
          </Reveal>
        </div>
      </SectionBackground>
      {/* LOCATIONS with 3D tilt */}
      <SectionBackground image={BG_IMAGES.locations} overlay="dark" parallax className="py-24 px-6">
        <div className="mx-auto max-w-5xl">
          <Reveal>
            <SectionHeading
              eyebrow="Our Locations"
              title={<>The <em className="text-white not-italic">DMV</em>, perfected.</>}
              subtitle="Providing luxury limo service and premium car service across Washington DC, Virginia, and Maryland."
            />
          </Reveal>
          <div className="mt-12 grid gap-4 grid-cols-2 sm:grid-cols-2 md:grid-cols-4">
            {LOCATIONS.map((l) => (
              <Link key={l.slug} to={`/locations/${l.slug}`}>
                <TiltCard intensity={15} className="rounded-2xl">
                  <div className="relative h-28 sm:h-36 md:h-40 rounded-2xl overflow-hidden glass group bg-gradient-to-b from-neutral-900/90 via-black to-neutral-950 border border-white/10 flex items-center justify-center p-1">
                    {/* Top-Left Location Header */}
                    <div className="absolute top-0 inset-x-0 p-2 sm:p-3 z-10 bg-linear-to-b from-black/90 via-black/50 to-transparent pointer-events-none">
                      <div className="flex items-center gap-1 sm:gap-1.5 mb-0.5">
                        <MapPin className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#c9a96e] shrink-0" />
                        <div className="font-bold text-xs sm:text-sm text-white uppercase tracking-wider leading-tight drop-shadow-md">
                          {l.city}
                        </div>
                      </div>
                      <div className="text-[9px] sm:text-[10px] tracking-[0.2em] text-[#c9a96e] uppercase font-medium ml-4 sm:ml-5 drop-shadow-sm">{l.region}</div>
                    </div>

                    <img
                      src={l.hero}
                      alt={l.city}
                      loading="lazy"
                      width="600"
                      height="337"
                      className={`w-full h-full ${
                        l.hero.endsWith('.jpeg') || l.hero.endsWith('.jpg') 
                          ? "object-cover scale-108 group-hover:scale-115" 
                          : "object-contain scale-110 sm:scale-115 group-hover:scale-120"
                      } opacity-95 group-hover:opacity-100 transition-all duration-500 drop-shadow-xl`}
                    />
                  </div>
                </TiltCard>
              </Link>
            ))}
          </div>
        </div>
      </SectionBackground>

      {/* TESTIMONIALS with Live Google Reviews showcase */}
      <SectionBackground image={BG_IMAGES.testimonials} overlay="dark" parallax className="py-24 px-6">
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <div className="text-center max-w-2xl mx-auto mb-6">
              <div className="inline-flex items-center gap-3 bg-white/5 border border-white/15 px-4 py-2 rounded-full mb-4 shadow-lg">
                <svg className="h-5 w-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                </svg>
                <div className="flex items-center gap-1.5 text-xs text-white">
                  <span className="font-bold text-gold">5.0</span>
                  <div className="flex text-gold">
                    {[...Array(5)].map((_, i) => <Star key={i} className="h-3 w-3 fill-current" />)}
                  </div>
                  <span className="text-white/60 font-light">· Verified Google Reviews</span>
                </div>
                <a 
                  href="https://maps.app.goo.gl/j7o5c1tepntGjpSf7?g_st=ic" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-[11px] text-gold hover:underline font-semibold pl-2 border-l border-white/20"
                >
                  View All →
                </a>
              </div>
            </div>

            <SectionHeading
              eyebrow="Client Reviews"
              title={<>The capital's most <em className="text-white not-italic">discerning</em> clients</>}
            />
          </Reveal>
          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {TESTIMONIALS.map((t, i) => (
              <Reveal key={t.name} variant="3d" delay={i * 100}>
                <TiltCard className="rounded-2xl h-full">
                  <GlassCard className="h-full flex flex-col justify-between p-6">
                    <div>
                      <div className="flex justify-between items-center mb-3">
                        <div className="flex gap-0.5 text-gold">
                          {[...Array(5)].map((_, j) => <Star key={j} className="h-3.5 w-3.5 fill-current" />)}
                        </div>
                        <span className="text-[10px] uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                          Verified
                        </span>
                      </div>
                      <p className="text-sm text-white/80 leading-relaxed italic">"{t.quote}"</p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-white/10">
                      <div className="text-white font-medium text-sm">{t.name}</div>
                      <div className="text-[11px] text-white/50 tracking-wider uppercase mt-0.5">{t.role}</div>
                    </div>
                  </GlassCard>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </SectionBackground>

      {/* THE SHINE EXPERIENCE — video band (the hero video, moved down
          the page so it adds atmosphere without fighting the booking form) */}
      <section ref={bandVideoRef} className="relative py-28 md:py-36 px-6 overflow-hidden bg-[#111111]">
        {bandVideoVisible && (
          <video
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            poster="/video/hero-still-night.jpg"
            className="absolute inset-0 w-full h-full object-cover"
          >
            <source src="/video/hero-720.mp4" type="video/mp4" media="(max-width: 768px)" />
            <source src="/video/hero-1080.mp4" type="video/mp4" />
          </video>
        )}
        <div className="absolute inset-0 bg-black/55" />
        <div className="relative mx-auto max-w-3xl text-center">
          <Reveal>
            <div className="text-[11px] tracking-[0.5em] text-[#d4af37] uppercase mb-5">
              ✦ The Shine Experience ✦
            </div>
            <h2 className="font-serif-lux text-4xl md:text-5xl text-white leading-tight">
              Sit back. We&rsquo;ll drive.
            </h2>
            <p className="mt-5 text-white/70 max-w-xl mx-auto leading-relaxed">
              A quiet cabin, a professional chauffeur, and the city moving past your window.
            </p>
          </Reveal>
        </div>
      </section>

      <GoldDivider />

      {/* CTA */}
      <SectionBackground image={BG_IMAGES.cta} overlay="dark" parallax className="py-24 px-6">
        <Reveal variant="3d">
          <div className="mx-auto max-w-5xl glass-dark rounded-3xl p-10 md:p-16 text-center relative overflow-hidden">
            <div className="absolute inset-0 glow-bg opacity-50" />
            <div className="relative">
              <div className="text-[11px] tracking-[0.5em] text-white uppercase mb-5">
                ✦ Reserve Your Chauffeur ✦
              </div>
              <h2 className="font-serif-lux text-4xl md:text-6xl text-white leading-tight">
                Your next arrival
                <br />
                should be unforgettable.
              </h2>
              <p className="mt-6 text-white/65 max-w-xl mx-auto">
                Book in 60 seconds. Available 24/7. Trusted by ambassadors, executives and discerning travelers — in Washington, DC and cities across the United States.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <GoldButton onClick={scrollToQuote}>Quote & Book <ArrowRight className="h-4 w-4" /></GoldButton>
                <GoldButton href={`tel:${COMPANY.phoneRaw}`} variant="outline">
                  Call {COMPANY.phone}
                </GoldButton>
              </div>
            </div>
          </div>
        </Reveal>
      </SectionBackground>
    </div>
  );
}
