import { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { Phone } from "lucide-react";
// GA4 Dec 23 2026: key events = 0, no funnel events. No PII in params.
type Params = Record<string, string | number | boolean>;
export function trackEvent(event: string, params: Params = {}) {
  if (typeof window === "undefined") return;
  const w = window as any;
  const payload = { ...params, page_path: window.location.pathname };
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ event, ...payload });
  if (typeof w.gtag === "function") w.gtag("event", event, payload);
}
const once = (set: Set<string>, key: string, fn: () => void) => { if (set.has(key)) return; set.add(key); fn(); };
// quote_started, quote_results_viewed, vehicle_selected, contact_step_viewed,
// payment_step_viewed, payment_started, call_click, quote_cta_click.
// Mark quote_results_viewed/payment_started as GA4 key events in Admin.
export function FunnelAnalytics() {
  const location = useLocation();
  const seen = useRef<Set<string>>(new Set());
  useEffect(() => {
    seen.current = new Set();
    const checkSteps = () => {
      const text = document.body?.innerText || "";
      if (/Your vehicles & prices/i.test(text)) once(seen.current, "results", () => trackEvent("quote_results_viewed"));
      if (/Passenger Details/i.test(text)) once(seen.current, "contact", () => trackEvent("contact_step_viewed"));
      if (/Review & Pay|PAY IN FULL/i.test(text)) once(seen.current, "payment", () => trackEvent("payment_step_viewed"));
    };
    checkSteps();
    const observer = new MutationObserver(checkSteps);
    observer.observe(document.body, { childList: true, subtree: true });
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest("a,button") as HTMLElement | null;
      if (!el) return;
      const label = (el.innerText || el.getAttribute("aria-label") || "").trim();
      const href = el.getAttribute("href") || "";
      if (href.startsWith("tel:")) trackEvent("call_click", { cta_label: label.slice(0, 60) });
      else if (/see my prices/i.test(label)) trackEvent("quote_started");
      else if (/book this car/i.test(label)) trackEvent("vehicle_selected");
      else if (/pay in full|pay now|complete booking/i.test(label)) trackEvent("payment_started");
      else if (/book now|get.*quote|instant quote/i.test(label)) trackEvent("quote_cta_click", { cta_label: label.slice(0, 60) });
    };
    document.addEventListener("click", onClick, true);
    return () => { observer.disconnect(); document.removeEventListener("click", onClick, true); };
  }, [location.pathname]);
  return null;
}
// Mobile sticky Call / Instant Quote, hidden in booking/admin/payment.
// Trust copy repeats claims already published on the site.
export function StickyQuoteBar() {
  const { pathname } = useLocation();
  if (/^\/(booking|admin|payment|login|account)/.test(pathname)) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-black/95 px-3 pb-[env(safe-area-inset-bottom)] pt-2 backdrop-blur md:hidden">
      <p className="mb-1.5 text-center text-[10px] tracking-wide text-white/70">Licensed &amp; insured · Flight tracking · Free cancellation up to 24 hours before pickup</p>
      <div className="flex gap-2">
        <a href="tel:+12029517172" className="flex flex-1 items-center justify-center gap-2 rounded-full border border-gold/60 px-4 py-3 text-sm font-semibold text-gold"><Phone className="h-4 w-4" /> Call now</a>
        <Link to="/booking" className="flex flex-1 items-center justify-center rounded-full bg-gold px-4 py-3 text-sm font-semibold text-black">Get instant quote</Link>
      </div>
    </div>
  );
}
