import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, Phone, ChevronDown, Mail } from "lucide-react";
import { API_BASE_URL } from "../utils/api";
import Logo from "./Logo";
import { COMPANY, SERVICES, LOCATIONS } from "../data";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openSub, setOpenSub] = useState<string | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  useEffect(() => {
    let cancelled = false;
    fetch(`${API_BASE_URL}/customer/me`, { credentials: "include" })
      .then((r) => { if (!cancelled) setSignedIn(r.ok); })
      .catch(() => { if (!cancelled) setSignedIn(false); });
    return () => { cancelled = true; };
  }, [location.pathname]);
  const signOut = async () => {
    try { await fetch(`${API_BASE_URL}/customer/logout`, { method: "POST", credentials: "include" }); } catch { /* still clear local state */ }
    setSignedIn(false); setOpen(false);
  };

  // Scroll to the inline quick-quote form in the hero. From another
  // page, navigate home first, then poll for the element — the form
  // is lazy-loaded, so it may not exist on the first paint.
  const scrollToQuote = () => {
    const tryScroll = (tries = 0) => {
      const el = document.getElementById("quick-quote");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        return;
      }
      if (tries < 20) setTimeout(() => tryScroll(tries + 1), 100);
    };
    if (location.pathname !== "/") navigate("/");
    tryScroll();
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // close on route change
  useEffect(() => {
    setOpen(false);
    setOpenSub(null);
  }, [location.pathname]);

  const navLinkBase =
    "nav-underline text-xs tracking-[0.05em] min-[1440px]:text-[13px] min-[1440px]:tracking-[0.08em] 2xl:text-sm 2xl:tracking-[0.12em] uppercase font-light text-white/85 hover:text-white transition-colors whitespace-nowrap";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        // The opaque class goes on the header itself (round 2), not
        // just the nav pill: the fixed header's transparent strips
        // above/below the pill and at the sides let page text show
        // through while scrolling. At the top the header stays
        // transparent over the hero.
        scrolled ? "py-1.5 sm:py-2 navbar-scrolled" : "py-2.5 sm:py-4"
      }`}
    >
      {/* Glass bar */}
      <div
        className={`mx-auto max-w-7xl xl:max-w-[1560px] px-4 sm:px-6 xl:px-4 2xl:px-6 transition-all duration-500 ${
          scrolled ? "scale-[0.99]" : "scale-100"
        }`}
      >
        <nav
          className={`glass-dark rounded-2xl px-5 sm:px-7 xl:px-5 2xl:px-6 py-3 flex items-center justify-between gap-3 min-w-0 transition-all ${
            scrolled ? "shadow-2xl shadow-black/60 navbar-scrolled" : ""
          }`}
        >
          <Link to="/" aria-label="Home" className="shrink-0 xl:[&_img]:h-9 2xl:[&_img]:h-10">
            <Logo />
          </Link>

          {/* Desktop nav — font/gaps tightened at laptop widths
              (xl-1440px) and the bar widened at xl, so the logo, links,
              phone pill and QUOTE & BOOK all fit without overflow. */}
          <ul className="hidden xl:flex items-center gap-3 min-[1440px]:gap-5 2xl:gap-6 ml-2 2xl:ml-6 min-w-0">
            <li>
              <NavLink to="/" className={({ isActive }) => `${navLinkBase} ${isActive ? "active text-gold" : ""}`}>
                Home
              </NavLink>
            </li>
            <li>
              <NavLink to="/about" className={({ isActive }) => `${navLinkBase} ${isActive ? "active text-gold" : ""}`}>
                About
              </NavLink>
            </li>
            <li>
              <NavLink to="/fleet" className={({ isActive }) => `${navLinkBase} ${isActive ? "active text-gold" : ""}`}>
                Fleet
              </NavLink>
            </li>

            {/* Services dropdown */}
            <li
              className="relative"
              onMouseEnter={() => setOpenSub("services")}
              onMouseLeave={() => setOpenSub(null)}
            >
              <NavLink
                to="/services"
                className={({ isActive }) =>
                  `${navLinkBase} flex items-center gap-1 ${isActive ? "active text-gold" : ""}`
                }
              >
                Services <ChevronDown className="h-3 w-3" />
              </NavLink>
              <div
                className={`absolute left-1/2 -translate-x-1/2 top-full pt-4 w-[640px] transition-all duration-300 ${
                  openSub === "services" ? "opacity-100 visible translate-y-0" : "opacity-0 invisible -translate-y-2"
                }`}
              >
                <div className="glass-dark rounded-2xl p-6 grid grid-cols-2 gap-2">
                  {SERVICES.map((s) => (
                    <Link
                      key={s.slug}
                      to={`/services/${s.slug}`}
                      className="group rounded-xl px-4 py-3 hover:bg-white/5 transition-colors"
                    >
                      <div className="font-serif-lux text-base text-white group-hover:text-gold transition-colors">
                        {s.title}
                      </div>
                      <div className="text-xs text-white/55 mt-0.5 line-clamp-1">{s.short}</div>
                    </Link>
                  ))}
                </div>
              </div>
            </li>

            {/* Locations dropdown */}
            <li
              className="relative"
              onMouseEnter={() => setOpenSub("locations")}
              onMouseLeave={() => setOpenSub(null)}
            >
              <NavLink
                to="/locations"
                className={({ isActive }) =>
                  `${navLinkBase} flex items-center gap-1 ${isActive ? "active text-gold" : ""}`
                }
              >
                Locations <ChevronDown className="h-3 w-3" />
              </NavLink>
              <div
                className={`absolute left-1/2 -translate-x-1/2 top-full pt-4 w-[400px] transition-all duration-300 ${
                  openSub === "locations" ? "opacity-100 visible translate-y-0" : "opacity-0 invisible -translate-y-2"
                }`}
              >
                <div className="glass-dark rounded-2xl p-4">
                  {LOCATIONS.map((l) => (
                    <Link
                      key={l.slug}
                      to={`/locations/${l.slug}`}
                      className="group flex items-center justify-between rounded-lg px-4 py-3 hover:bg-white/5 transition-colors"
                    >
                      <span className="font-serif-lux text-white group-hover:text-gold transition-colors">
                        {l.city}
                      </span>
                      <span className="text-[10px] tracking-widest text-white/50">{l.region}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </li>

            <li>
              <NavLink to="/corporate" className={({ isActive }) => `${navLinkBase} ${isActive ? "active text-gold" : ""}`}>
                Corporate
              </NavLink>
            </li>
            <li>
              <NavLink to="/contact" className={({ isActive }) => `${navLinkBase} ${isActive ? "active text-gold" : ""}`}>
                Contact
              </NavLink>
            </li>
            <li>
              <a href="https://blog.shinelimosllc.com" target="_blank" rel="noopener noreferrer" className={navLinkBase}>
                Blog
              </a>
            </li>
          </ul>

          {/* Right CTAs — the phone number is shown as text next to
              the icon (item 21), tap-to-call. */}
 <div className="hidden shrink-0 items-center gap-2 2xl:gap-3 xl:flex">
            {signedIn ? (<>
              <Link to="/accounts?section=rides" className="whitespace-nowrap text-[13px] font-semibold text-white/85 transition-colors hover:text-gold">My Trips</Link>
              <button type="button" onClick={signOut} className="whitespace-nowrap rounded-full border border-gold/60 px-3.5 py-2 text-[13px] font-semibold text-gold transition-colors hover:bg-gold hover:text-black">Sign out</button>
            </>) : (<>
              <Link to="/accounts?mode=login" className="whitespace-nowrap text-[13px] font-semibold text-white/85 transition-colors hover:text-gold">Sign in</Link>
              <Link to="/accounts?mode=register" className="whitespace-nowrap rounded-full border border-gold/60 px-3.5 py-2 text-[13px] font-semibold text-gold transition-colors hover:bg-gold hover:text-black">Register</Link>
            </>)}
            <a
              href={`tel:${COMPANY.phoneRaw}`}
              className="flex h-[42px] items-center justify-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3 min-[1440px]:px-3.5 text-gold hover:bg-gold hover:text-black transition-all duration-300 shadow-md hover:scale-105 whitespace-nowrap"
              aria-label={`Call ${COMPANY.phone}`}
              title={`Call ${COMPANY.phone}`}
            >
              <Phone className="h-4 w-4 shrink-0 fill-gold/20" />
              <span className="text-xs min-[1440px]:text-[13px] font-medium tracking-wide">{COMPANY.phone}</span>
            </a>
            <button
              onClick={scrollToQuote}
              className="relative flex h-[42px] items-center justify-center rounded-full bg-gradient-to-r from-[#d4af37] via-[#f3e5ab] to-[#aa7c11] px-4 min-[1440px]:px-5 2xl:px-6 text-xs font-bold tracking-[0.08em] 2xl:tracking-[0.12em] uppercase text-black transition-all duration-300 hover:scale-105 hover:shadow-[0_0_20px_rgba(212,175,55,0.6)] pulse-gold cursor-pointer whitespace-nowrap"
            >
              Quote & Book
            </button>
          </div>

          {/* Mobile Right Controls — the number is shown as text
              from 380px up (item 21), so it is visible and
              tap-to-call on phones; below that only the icon shows. */}
          <div className="flex xl:hidden items-center gap-2.5 shrink-0">
            <a
              href={`tel:${COMPANY.phoneRaw}`}
              className="flex items-center justify-center gap-1.5 rounded-full bg-gold/15 border border-gold/40 px-3 py-2.5 text-gold hover:bg-gold hover:text-black transition-all active:scale-95 shadow-[0_0_12px_rgba(212,175,55,0.3)] whitespace-nowrap"
              aria-label={`Call ${COMPANY.phone}`}
              title={`Call ${COMPANY.phone}`}
            >
              <Phone className="h-5 w-5 shrink-0 fill-gold/20" />
              <span className="hidden min-[380px]:inline text-xs font-medium tracking-wide">{COMPANY.phone}</span>
            </a>
            <button
              onClick={() => setOpen((v) => !v)}
              className="glass rounded-full p-2.5 flex items-center justify-center text-gold hover:text-white transition-colors"
              aria-label="Toggle menu"
            >
              {open ? <X className="h-5 w-5 text-gold" /> : <Menu className="h-5 w-5 text-gold" />}
            </button>
          </div>
        </nav>
      </div>

      {open && (
          <div id="mobile-menu" role="dialog" aria-modal="true" aria-label="Site menu" className="fixed inset-0 z-[80] flex flex-col overflow-y-auto bg-[#050505] px-6 pb-8 pt-5 xl:hidden">
            <div className="flex items-center justify-between">
              <span className="font-serif-lux text-lg tracking-[0.18em] text-white">SHINE <span className="text-gold">LIMOS</span></span>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:border-gold hover:text-gold"><X className="h-5 w-5" /></button>
            </div>
            <nav className="mt-6 flex flex-col" aria-label="Mobile">
              <MobileNav />
            </nav>
            <div className="mt-auto pt-10">
              {signedIn ? (<>
                <Link to="/accounts?section=rides" onClick={() => setOpen(false)} className="block rounded-full bg-[#c9a227] py-3.5 text-center text-sm font-bold tracking-[0.14em] text-black">MY TRIPS</Link>
                <button type="button" onClick={signOut} className="mt-3 block w-full rounded-full border border-white/30 py-3.5 text-center text-sm font-bold tracking-[0.14em] text-white transition-colors hover:border-gold hover:text-gold">SIGN OUT</button>
              </>) : (<>
                <Link to="/accounts?mode=register" onClick={() => setOpen(false)} className="block rounded-full bg-[#c9a227] py-3.5 text-center text-sm font-bold tracking-[0.14em] text-black">SIGN UP</Link>
                <Link to="/accounts?mode=login" onClick={() => setOpen(false)} className="mt-3 block rounded-full border border-white/30 py-3.5 text-center text-sm font-bold tracking-[0.14em] text-white transition-colors hover:border-gold hover:text-gold">LOG IN</Link>
              </>)}
              <div className="mt-7 space-y-2.5 text-sm text-white/75">
                <a href={`mailto:${COMPANY.email}`} className="flex items-center gap-2.5 transition-colors hover:text-gold"><Mail className="h-4 w-4 shrink-0 text-gold" />{COMPANY.email}</a>
                <a href={`tel:${COMPANY.phoneRaw}`} className="flex items-center gap-2.5 transition-colors hover:text-gold"><Phone className="h-4 w-4 shrink-0 text-gold" />{COMPANY.phone}</a>
              </div>
            </div>
          </div>
        )}
</header>
  );
}

function MobileNav() {
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const itemBase =
    "block py-3 text-sm tracking-[0.18em] uppercase text-white/85 hover:text-gold transition-colors border-b border-white/5";
  return (
    <ul>
      <li><NavLink to="/" className={itemBase}>Home</NavLink></li>
      <li><NavLink to="/about" className={itemBase}>About</NavLink></li>
      <li><NavLink to="/fleet" className={itemBase}>Fleet</NavLink></li>
      <li>
        <button
          onClick={() => setOpenGroup(openGroup === "s" ? null : "s")}
          className={`${itemBase} w-full flex items-center justify-between`}
        >
          Services <ChevronDown className={`h-4 w-4 transition-transform ${openGroup === "s" ? "rotate-180 text-gold" : ""}`} />
        </button>
        {openGroup === "s" && (
          <div className="py-2 pl-3">
            <NavLink to="/services" className="block py-2 text-xs text-gold/90">All Services →</NavLink>
            {SERVICES.map((s) => (
              <NavLink key={s.slug} to={`/services/${s.slug}`} className="block py-1.5 text-xs text-white/65 hover:text-gold">
                {s.title}
              </NavLink>
            ))}
          </div>
        )}
      </li>
      <li>
        <button
          onClick={() => setOpenGroup(openGroup === "l" ? null : "l")}
          className={`${itemBase} w-full flex items-center justify-between`}
        >
          Locations <ChevronDown className={`h-4 w-4 transition-transform ${openGroup === "l" ? "rotate-180 text-gold" : ""}`} />
        </button>
        {openGroup === "l" && (
          <div className="py-2 pl-3">
            <NavLink to="/locations" className="block py-2 text-xs text-gold/90">All Locations →</NavLink>
            {LOCATIONS.map((l) => (
              <NavLink key={l.slug} to={`/locations/${l.slug}`} className="block py-1.5 text-xs text-white/65 hover:text-gold">
                {l.city}, {l.region}
              </NavLink>
            ))}
          </div>
        )}
      </li>
      <li><NavLink to="/corporate" className={itemBase}>Corporate</NavLink></li>
      <li><NavLink to="/contact" className={itemBase}>Contact</NavLink></li>
      <li><a href="https://blog.shinelimosllc.com" target="_blank" rel="noopener noreferrer" className={itemBase}>Blog</a></li>
    </ul>
  );
}
