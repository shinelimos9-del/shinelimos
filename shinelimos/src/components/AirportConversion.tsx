declare global { interface Window { gtag?: (...args: unknown[]) => void } }

export const GOOGLE_REVIEW_URL = 'https://g.page/r/CeQ4pKwwZis_EBE/review';
export const YELP_PROFILE_URL = 'https://yelp.to/X04cle8ooL';
export const SHINE_PHONE = '+12029517172';

export function trackConversion(event: string, params: Record<string, string> = {}) {
  window.gtag?.('event', event, { event_category: 'conversion', ...params });
}

export function quoteUrl(params: Record<string, string>) {
  return '/booking?' + new URLSearchParams({ utm_source: 'airport_page', ...params }).toString();
}

const hourlyExamples = [
  ['Luxury Sedan', '$160'],
  ['Luxury SUV', '$199'],
  ['First Class', '$296.64'],
  ['Sprinter', '$343.61'],
];

const faqs = [
  ['Is the quoted price the full price?', 'Yes. One price with no gratuity or card fee added, and tolls are not charged. Optional meet-and-greet and child seats are $20 each when selected.'],
  ['What if my flight is delayed?', 'Airport pickups include 60 minutes of wait time; additional wait is $1 per minute. Share your flight details so pickup can be adjusted.'],
  ['When can I cancel?', 'Cancel free of charge up to 24 hours before pickup.'],
  ['How far ahead should I book?', 'Online booking requires at least 1 hour of lead time. For sooner pickups, call us.'],
  ['Are you licensed and insured?', 'Shine Limos has served the Washington, DC area from Herndon, Virginia since 2016, holds a Virginia DMV Contract Passenger Carrier certificate, and is commercially insured.'],
];

export default function AirportConversion() {
  const slug = window.location.pathname.split('/').filter(Boolean).pop() || '';
  const airportCode = slug.includes('reagan') ? 'DCA' : slug.includes('dulles') ? 'IAD' : slug.includes('bwi') ? 'BWI' : '';
  if (!airportCode) return null;
  const source = 'airport_' + slug;
  const quote = quoteUrl({ airport: airportCode, source });
  return (
    <>
    <section className="mx-auto max-w-5xl px-4 pb-24 pt-32" aria-label={airportCode + ' prices, trust and FAQ'}>
      <h2 className="text-3xl font-bold">Transparent {airportCode} pricing</h2>
      <p className="mt-3 text-neutral-300">Existing Shine Limos rates, shown before you book. Your exact route price is confirmed in the live quote before payment.</p>
      <div className="mt-6 overflow-x-auto rounded-xl border border-neutral-800">
        <table className="w-full text-left">
          <thead><tr className="border-b border-neutral-800"><th className="p-4">Example</th><th className="p-4">Price</th><th className="p-4">Next step</th></tr></thead>
          <tbody>
            {airportCode === 'DCA' && (
              <tr className="border-b border-neutral-900"><td className="p-4">DCA airport transfer — Luxury Sedan example</td><td className="p-4 font-semibold">$116.18</td><td className="p-4"><a className="underline" href={quoteUrl({ airport: 'DCA', vehicle: 'sedan', source })} onClick={() => trackConversion('quote_deep_link_click', { airport: 'DCA', vehicle: 'sedan', source })}>Get my DCA quote</a></td></tr>
            )}
            {hourlyExamples.map(([vehicle, price]) => (
              <tr key={vehicle} className="border-b border-neutral-900"><td className="p-4">2-hour chauffeur service — {vehicle}</td><td className="p-4 font-semibold">{price}</td><td className="p-4"><a className="underline" href={quoteUrl({ airport: airportCode, vehicle, service: 'hourly', source })} onClick={() => trackConversion('quote_deep_link_click', { airport: airportCode, vehicle, source })}>Check availability</a></td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {['Since 2016 · Herndon, VA', 'Virginia DMV Contract Passenger Carrier certificate', 'Commercially insured', 'One price — no gratuity or card fee'].map((item) => <li key={item} className="rounded-lg border border-neutral-800 p-4">{item}</li>)}
      </ul>
      <h3 className="mt-12 text-2xl font-bold">{airportCode} booking questions</h3>
      <div className="mt-4 divide-y divide-neutral-800">
        {faqs.map(([q, a]) => <details key={q} className="py-4"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-2 text-neutral-300">{a}</p></details>)}
      </div>
      <div className="mt-10 rounded-xl border border-neutral-800 p-6">
        <h3 className="text-xl font-bold">Rode with Shine Limos?</h3>
        <p className="mt-2 text-neutral-300">Every customer is welcome to share honest feedback about their ride.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a className="underline" href={GOOGLE_REVIEW_URL} target="_blank" rel="noreferrer" onClick={() => trackConversion('review_link_click', { platform: 'google', source })}>Review us on Google</a>
          <a className="underline" href={YELP_PROFILE_URL} target="_blank" rel="noreferrer" onClick={() => trackConversion('review_link_click', { platform: 'yelp_profile', source })}>View Shine Limos on Yelp</a>
        </div>
      </div>
    </section>
    <nav aria-label="Call or get a quote" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 border-t border-neutral-800 bg-black/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:left-auto md:right-4 md:bottom-4 md:w-96 md:rounded-full md:border">
      <a className="rounded-full border border-neutral-600 px-4 py-3 text-center font-semibold" href={'tel:' + SHINE_PHONE} onClick={() => trackConversion('call_click', { airport: airportCode, source, placement: 'sticky' })}>Call (202) 951-7172</a>
      <a className="rounded-full bg-white px-4 py-3 text-center font-semibold text-black" href={quote} onClick={() => trackConversion('quote_click', { airport: airportCode, source, placement: 'sticky' })}>Get instant quote</a>
    </nav>
    </>
  );
}
