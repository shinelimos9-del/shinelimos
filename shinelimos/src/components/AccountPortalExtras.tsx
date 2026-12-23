import { useEffect, useState } from 'react';

const MENU = [
  ['My Trips', '#rides', 'Upcoming, past, cancelled, invoices, rebook'],
  ['Profile', '#profile', 'Name, phone, preferences, PIN'],
  ['Payments', '#payments', 'Cards, billing, receipts'],
  ['Favorites', '#favorites', 'Saved places and passengers'],
  ['Corporate / EA', '#corporate', 'Company, roles, book for others'],
  ['Notifications', '#notifications', 'Email, SMS, push preferences'],
  ['Support', '#support', 'Call, email, trip help'],
] as const;

export default function AccountPortalExtras() {
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    const handler = (e: Event) => { e.preventDefault(); setInstallPrompt(e); };
    window.addEventListener('beforeinstallprompt', handler);
    setInstalled(window.matchMedia('(display-mode: standalone)').matches);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);
  const install = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice?.outcome === 'accepted') setInstalled(true);
    setInstallPrompt(null);
  };
  return (
    <section id="account-menu" aria-label="Account menu" className="mx-auto max-w-6xl px-4 py-8">
      <h2 className="text-2xl font-semibold">Account menu</h2>
      <p className="mt-2 text-sm opacity-80">Trips, profile, payments, favorites, corporate travel, notifications, rebook and support in one place.</p>
      <nav className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {MENU.map(([label, href, desc]) => (
          <a key={href} href={href} className="rounded-2xl border p-4 shadow-sm hover:shadow">
            <span className="font-medium">{label}</span>
            <span className="mt-1 block text-sm opacity-75">{desc}</span>
          </a>
        ))}
        <a href="/booking" className="rounded-2xl border p-4 shadow-sm hover:shadow">
          <span className="font-medium">Book / Rebook a ride</span>
          <span className="mt-1 block text-sm opacity-75">Start a new booking or repeat a saved trip from My Trips.</span>
        </a>
      </nav>
      <div id="corporate" className="mt-8 rounded-2xl border p-5">
        <h3 className="font-semibold">Corporate / Executive Assistant</h3>
        <p className="mt-2 text-sm opacity-80">Book for others, save passengers, use company billing and download invoices from My Trips. Team invites and approval rules require an admin-enabled corporate account.</p>
        <a className="mt-3 inline-block underline" href="/corporate">Corporate travel</a>
      </div>
      <div id="support" className="mt-4 rounded-2xl border p-5">
        <h3 className="font-semibold">Support</h3>
        <p className="mt-2 text-sm opacity-80">For an active trip, call dispatch for the fastest help. Include your booking reference for invoice or receipt requests.</p>
        <p className="mt-3 flex flex-wrap gap-4 text-sm">
          <a className="underline" href="tel:+12029517172">Call support +1 (202) 951-7172</a>
          <a className="underline" href="mailto:support@shinelimos.com">Email support</a>
          <a className="underline" href="/contact">Contact page</a>
        </p>
      </div>
      <div className="mt-4 rounded-2xl border p-5">
        <h3 className="font-semibold">Install Shine Limos app</h3>
        <p className="mt-2 text-sm opacity-80">{installed ? 'App is installed on this device.' : 'Install the web app for faster access to trips, driver updates and rebooking.'}</p>
        {installPrompt && !installed ? <button type="button" onClick={install} className="mt-3 rounded-full bg-black px-5 py-2 text-white">Install app</button> : <p className="mt-3 text-sm opacity-75">On iPhone: Share → Add to Home Screen. On Android/Chrome: menu → Install app.</p>}
      </div>
    </section>
  );
}
