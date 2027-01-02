import { trackEvent } from './ConversionTools';

export const GOOGLE_REVIEW_URL = 'https://g.page/r/CeQ4pKwwZis_EBE/review';
export const YELP_PROFILE_URL = 'https://yelp.to/X04cle8ooL';
export const SHINE_PHONE = '+12029517172';

// Sticky bar and call/quote events are global (ConversionTools, PR110).
// Only review-link clicks are tracked in this component.


export function quoteUrl(params: Record<string, string>) {
  return '/booking?' + new URLSearchParams({ utm_source: 'airport_page', ...params }).toString();
}

const hourlyExamples = [
  ['Executive Sedan', '$160'],
  ['Luxury SUV', '$190'],
  ['First Class', '$271.92'],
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
  const quote = quoteUrl({ airport: airportCode, source }); const transferPrice = airportCode === 'DCA' ? '$104.57' : airportCode === 'IAD' ? '$140.48' : '$166.12'; // Executive Sedan totals airport to 1600 Pennsylvania Ave NW after Jan 2 2027 -10% transfer test (DCA at scaled minimum fare; IAD/BWI = prior verified totals x 0.90).
  return (
    <>
    <section className="mx-auto max-w-5xl px-4 pb-16 pt-16" aria-label={airportCode + ' prices, trust and FAQ'}>
      <h2 className="text-3xl font-bold">Transparent {airportCode} pricing</h2>
      <p className="mt-3 text-neutral-300">Existing Shine Limos rates, shown before you book. Your exact route price is confirmed in the live quote before payment.</p>
      <div className="mt-6 overflow-x-auto rounded-xl border border-neutral-800">
        <table className="w-full text-left">
          <thead><tr className="border-b border-neutral-800"><th className="p-4">Example</th><th className="p-4">Price</th><th className="p-4">Next step</th></tr></thead>
          <tbody>
            {airportCode && (
              <tr className="border-b border-neutral-900"><td className="p-4">{airportCode} to Downtown DC (1600 Pennsylvania Ave NW) — Executive Sedan example</td><td className="p-4 font-semibold">{transferPrice}</td><td className="p-4"><a className="underline" href={quoteUrl({ airport: airportCode, vehicle: 'sedan', source })} onClick={() => trackEvent('quote_deep_link_click', { airport: airportCode, vehicle: 'sedan', source })}>Get my {airportCode} quote</a></td></tr>
            )}
            {hourlyExamples.map(([vehicle, price]) => (
              <tr key={vehicle} className="border-b border-neutral-900"><td className="p-4">2-hour chauffeur service — {vehicle}</td><td className="p-4 font-semibold">{price}</td><td className="p-4"><a className="underline" href={quoteUrl({ airport: airportCode, vehicle, service: 'hourly', source })} onClick={() => trackEvent('quote_deep_link_click', { airport: airportCode, vehicle, source })}>Check availability</a></td></tr>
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
          <a className="underline" href={GOOGLE_REVIEW_URL} target="_blank" rel="noreferrer" onClick={() => trackEvent('review_link_click', { platform: 'google', source })}>Review us on Google</a>
          <a className="underline" href={YELP_PROFILE_URL} target="_blank" rel="noreferrer" onClick={() => trackEvent('review_link_click', { platform: 'yelp_profile', source })}>View Shine Limos on Yelp</a>
        </div>
      </div>
    </section>
      {/* Global sticky Call/Quote bar is rendered in App (PR110). */}



    </>
  );
}
