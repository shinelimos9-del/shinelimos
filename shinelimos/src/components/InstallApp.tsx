import { useEffect, useState } from "react";
import {
  Apple,
  CalendarCheck,
  Phone,
  Play,
  Share,
  Smartphone,
  X,
} from "lucide-react";
import { COMPANY } from "../data";
type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
};
let deferred: InstallEvent | null = null;
const listeners = new Set<() => void>();
function notify() {
  listeners.forEach((fn) => fn());
}
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e as InstallEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    notify();
  });
}
function useInstall() {
  const [, setTick] = useState(0);
  const [help, setHelp] = useState<"ios" | "android" | "desktop" | null>(null);
  useEffect(() => {
    const fn = () => setTick((t) => t + 1);
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  }, []);
  const ua = typeof navigator === "undefined" ? "" : navigator.userAgent;
  const isIOS =
    /iPhone|iPad|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const installed =
    typeof window !== "undefined" &&
    (window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true);
  async function install(platform: "ios" | "android") {
    if (deferred) {
      await deferred.prompt();
      await deferred.userChoice;
      deferred = null;
      notify();
      return;
    }
    setHelp(
      platform === "ios" || isIOS
        ? "ios"
        : /Android/.test(ua)
          ? "android"
          : "desktop",
    );
  }
  return { canInstall: !!deferred, help, setHelp, install, installed, isIOS };
}
function StoreButtons({
  install,
}: {
  install: (p: "ios" | "android") => void;
}) {
  const cls =
    "flex min-w-52 items-center gap-3 rounded-xl border border-white/25 bg-black px-4 py-2.5 text-left text-white transition hover:border-amber-300/70 hover:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-amber-300";
  return (
    <div className="flex flex-wrap gap-3">
      <button
        type="button"
        onClick={() => install("ios")}
        className={cls}
        aria-label="Get the Shine App for iPhone and iPad - install the web app"
      >
        <Apple className="h-8 w-8 shrink-0" aria-hidden="true" />
        <span>
          <span className="block text-[11px] uppercase tracking-wider text-white/70">
            Get the Shine App
          </span>
          <span className="block text-lg font-semibold leading-tight">
            iPhone &amp; iPad
          </span>
        </span>
      </button>
      <button
        type="button"
        onClick={() => install("android")}
        className={cls}
        aria-label="Get the Shine App for Android - install the web app"
      >
        <Play className="h-7 w-7 shrink-0 fill-current" aria-hidden="true" />
        <span>
          <span className="block text-[11px] uppercase tracking-wider text-white/70">
            Get the Shine App
          </span>
          <span className="block text-lg font-semibold leading-tight">
            Android
          </span>
        </span>
      </button>
    </div>
  );
}
function Help({ help }: { help: "ios" | "android" | "desktop" | null }) {
  if (!help) return null;
  const text =
    help === "ios"
      ? 'On iPhone or iPad: tap the Share button in Safari, then choose "Add to Home Screen" and tap Add.'
      : help === "android"
        ? 'On Android: open your browser menu and choose "Install app" or "Add to Home screen".'
        : 'In your browser, use the install icon in the address bar or choose "Install app" / "Add to Home screen" from the browser menu.';
  return (
    <p
      role="status"
      className="mt-4 flex max-w-xl items-start gap-2 rounded-xl border border-amber-300/30 bg-amber-300/10 p-3 text-sm text-amber-50"
    >
      <Share className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      {text}
    </p>
  );
}
export function DownloadAppSection({
  variant = "home",
}: {
  variant?: "home" | "footer";
}) {
  const { help, install, installed } = useInstall();
  if (variant === "footer") {
    return (
      <div className="mt-8 border-t border-white/10 pt-6">
        <h3 className="font-serif-lux text-xl text-white">Get the Shine App</h3>
        <p className="mt-2 max-w-md text-sm text-white/65">
          Save our installable web app to your home screen for easy future ride
          requests and one-tap calling. It is not an App Store or Google Play
          download.
        </p>
        <div className="mt-4">
          <StoreButtons install={install} />
        </div>
        <Help help={help} />
      </div>
    );
  }
  return (
    <section
      aria-labelledby="download-app-heading"
      className="relative overflow-hidden bg-zinc-950 px-5 py-14 text-white sm:px-8"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-300">
            Download App
          </p>
          <h2
            id="download-app-heading"
            className="mt-3 font-serif-lux text-4xl leading-tight sm:text-5xl"
          >
            Get the Shine App, right on your home screen.
          </h2>
          <p className="mt-4 max-w-2xl text-white/70">
            This is an installable web app, not an App Store or Google Play
            download. Save it once, then open Shine Limos in one tap when you
            want to request a ride, get a quote, or call us.
          </p>
          <div className="mt-6">
            <StoreButtons install={install} />
          </div>
          <Help help={help} />
          {installed ? (
            <p className="mt-4 text-sm text-amber-200">
              You are using the installed Shine web app.
            </p>
          ) : null}
          <p className="mt-4 text-xs text-white/45">
            iPhone/iPad: use Safari Share, then Add to Home Screen. Android: use
            Install app when your browser offers it.
          </p>
        </div>
        <div className="grid gap-3">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <CalendarCheck
              className="h-6 w-6 text-amber-300"
              aria-hidden="true"
            />
            <h3 className="mt-3 font-semibold">Request a ride faster</h3>
            <p className="mt-1 text-sm text-white/65">
              Open the saved web app and start a booking or instant-quote
              request without searching for the website.
            </p>
          </div>
          <a
            href={"tel:" + COMPANY.phoneRaw}
            className="rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:border-amber-300/50"
          >
            <Phone className="h-6 w-6 text-amber-300" aria-hidden="true" />
            <h3 className="mt-3 font-semibold">Call Shine Limos</h3>
            <p className="mt-1 text-sm text-white/65">
              {COMPANY.phone} - tap to call from the app.
            </p>
          </a>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <Smartphone className="h-6 w-6 text-amber-300" aria-hidden="true" />
            <h3 className="mt-3 font-semibold">Saved for future requests</h3>
            <p className="mt-1 text-sm text-white/65">
              Keep Shine on your home screen for easy future requests. No
              app-store account or separate download is needed.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
export function InstallPromptBanner() {
  const { canInstall, help, install, installed, isIOS } = useInstall();
  const [dismissed, setDismissed] = useState(true);
  useEffect(() => {
    const until = Number(
      localStorage.getItem("shine-install-dismissed-until") || 0,
    );
    setDismissed(Date.now() < until);
  }, []);
  if (installed || dismissed || (!canInstall && !isIOS)) return null;
  function close() {
    localStorage.setItem(
      "shine-install-dismissed-until",
      String(Date.now() + 14 * 24 * 60 * 60 * 1000),
    );
    setDismissed(true);
  }
  return (
    <div
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-2xl border border-amber-300/30 bg-black/95 p-4 text-white shadow-2xl backdrop-blur sm:inset-x-auto sm:right-5 sm:mx-0"
      role="dialog"
      aria-label="Install the Shine web app"
    >
      <button
        type="button"
        onClick={close}
        aria-label="Dismiss install prompt"
        className="absolute right-2 top-2 rounded-full p-1 text-white/60 hover:text-white"
      >
        <X className="h-4 w-4" />
      </button>
      <div className="flex gap-3 pr-6">
        <img
          src="/icons/icon-192.png"
          alt=""
          width="48"
          height="48"
          className="h-12 w-12 rounded-xl"
        />
        <div>
          <p className="font-semibold">Get the Shine App</p>
          <p className="mt-1 text-sm text-white/65">
            Save our web app to your home screen for easy future ride requests
            and calling. No app-store download.
          </p>
          <button
            type="button"
            onClick={() => install(isIOS ? "ios" : "android")}
            className="mt-3 rounded-full bg-amber-300 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-200"
          >
            {canInstall ? "Install web app" : "How to add it"}
          </button>
          <Help help={help} />
        </div>
      </div>
    </div>
  );
}
