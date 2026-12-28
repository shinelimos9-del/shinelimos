import { useEffect, useMemo, useRef, useState } from "react";
import { Clock, MapPin, Route } from "lucide-react";

export type MapLoc = { address: string; lat: number | null; lng: number | null };
type Pt = { lat: number; lng: number };
type RouteInfo = { coords: Pt[]; miles: number; minutes: number; estimated: boolean };

const DC: Pt = { lat: 38.9072, lng: -77.0369 };
const TILE = 256;
const clampLat = (lat: number) => Math.max(-85.0511, Math.min(85.0511, lat));
const project = (p: Pt, zoom: number) => {
  const scale = TILE * 2 ** zoom;
  const x = ((p.lng + 180) / 360) * scale;
  const s = Math.sin((clampLat(p.lat) * Math.PI) / 180);
  const y = (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * scale;
  return { x, y };
};
const haversineMiles = (a: Pt, b: Pt) => {
  const R = 3958.8, dLat = ((b.lat - a.lat) * Math.PI) / 180, dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
const fmtTime = (min: number) => min < 60 ? `${Math.max(1, Math.round(min))} min` : `${Math.floor(min / 60)} hr ${Math.round(min % 60)} min`;

// Peak-hour estimate for the map badge only; the guaranteed price comes
// from the server quote (Mapbox driving-traffic at pickup time).
const peakDelay = (normal: number, date?: string, time?: string) => {
  if (!normal || !date) return 0;
  const dow = new Date(date.slice(0, 10) + "T12:00:00Z").getUTCDay();
  if (dow === 0 || dow === 6) return 0;
  const m = /^(\d{1,2}):(\d{2})/.exec(time || ""); if (!m) return 0;
  const mins = Number(m[1]) * 60 + Number(m[2]);
  const f = mins >= 420 && mins < 570 ? 0.3 : mins >= 960 && mins < 1140 ? 0.4
    : (mins >= 390 && mins < 420) || (mins >= 570 && mins < 600) || (mins >= 930 && mins < 960) || (mins >= 1140 && mins < 1170) ? 0.15 : 0;
  return Math.round(normal * f);
};

export default function LiveRouteMap({ pickup, dropoff, tripType, duration, height = 240, badgeTop = false, pickupDate, pickupTime }: {
  pickup: MapLoc; dropoff: MapLoc; tripType: "one-way" | "round-trip" | "hourly"; duration?: number; height?: number; badgeTop?: boolean; pickupDate?: string; pickupTime?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(390);
  const [route, setRoute] = useState<RouteInfo | null>(null);
  const a: Pt | null = pickup.lat != null && pickup.lng != null ? { lat: pickup.lat, lng: pickup.lng } : null;
  const b: Pt | null = tripType !== "hourly" && dropoff.lat != null && dropoff.lng != null ? { lat: dropoff.lat, lng: dropoff.lng } : null;

  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(() => setWidth(ref.current?.clientWidth || 390));
    ro.observe(ref.current); return () => ro.disconnect();
  }, []);

  useEffect(() => {
    setRoute(null);
    if (!a || !b) return;
    const straight = haversineMiles(a, b);
    const fallback: RouteInfo = { coords: [a, b], miles: straight * 1.25, minutes: (straight * 1.25 / 28) * 60, estimated: true };
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 6000);
    fetch(`https://router.project-osrm.org/route/v1/driving/${a.lng},${a.lat};${b.lng},${b.lat}?overview=full&geometries=geojson`, { signal: ctl.signal })
      .then((r) => r.json())
      .then((d) => {
        const r0 = d?.routes?.[0];
        if (!r0?.geometry?.coordinates?.length) { setRoute(fallback); return; }
        setRoute({
          coords: r0.geometry.coordinates.map(([lng, lat]: number[]) => ({ lat, lng })),
          miles: r0.distance / 1609.344, minutes: r0.duration / 60, estimated: false,
        });
      })
      .catch(() => setRoute(fallback))
      .finally(() => clearTimeout(t));
    return () => { ctl.abort(); clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [a?.lat, a?.lng, b?.lat, b?.lng]);

  const view = useMemo(() => {
    const pts = route?.coords?.length ? route.coords : [a, b].filter(Boolean) as Pt[];
    if (!pts.length) return { zoom: 11, cx: project(DC, 11).x, cy: project(DC, 11).y };
    if (pts.length === 1) { const p = project(pts[0], 13); return { zoom: 13, cx: p.x, cy: p.y }; }
    for (let zoom = 15; zoom >= 5; zoom--) {
      const ps = pts.map((p) => project(p, zoom));
      const xs = ps.map((p) => p.x), ys = ps.map((p) => p.y);
      if (Math.max(...xs) - Math.min(...xs) <= width - 72 && Math.max(...ys) - Math.min(...ys) <= height - 72)
        return { zoom, cx: (Math.max(...xs) + Math.min(...xs)) / 2, cy: (Math.max(...ys) + Math.min(...ys)) / 2 };
    }
    const ps = pts.map((p) => project(p, 5));
    return { zoom: 5, cx: (Math.max(...ps.map(p => p.x)) + Math.min(...ps.map(p => p.x))) / 2, cy: (Math.max(...ps.map(p => p.y)) + Math.min(...ps.map(p => p.y))) / 2 };
  }, [route, a, b, width, height]);

  const toXY = (p: Pt) => { const q = project(p, view.zoom); return { x: q.x - view.cx + width / 2, y: q.y - view.cy + height / 2 }; };
  const tiles: { key: string; src: string; left: number; top: number }[] = [];
  const n = 2 ** view.zoom;
  const x0 = Math.floor((view.cx - width / 2) / TILE), x1 = Math.floor((view.cx + width / 2) / TILE);
  const y0 = Math.floor((view.cy - height / 2) / TILE), y1 = Math.floor((view.cy + height / 2) / TILE);
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) {
    if (y < 0 || y >= n) continue;
    const tx = ((x % n) + n) % n;
    tiles.push({ key: `${x}-${y}`, src: `https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/${view.zoom}/${y}/${tx}`, left: x * TILE - view.cx + width / 2, top: y * TILE - view.cy + height / 2 });
  }
  const line = route?.coords?.map((p) => { const q = toXY(p); return `${q.x},${q.y}`; }).join(" ");
  const pin = (p: Pt, label: string, cls: string) => { const q = toXY(p); return (
    <div key={label} className="absolute z-10 -translate-x-1/2 -translate-y-full" style={{ left: q.x, top: q.y }}>
      <div className={`grid h-8 w-8 place-items-center rounded-full text-sm font-extrabold text-white shadow-lg ring-2 ring-white ${cls}`}>{label}</div>
      <div className={`mx-auto -mt-1 h-3 w-3 rotate-45 ring-2 ring-white ${cls}`} />
    </div>); };

  return (
    <div ref={ref} className="relative w-full overflow-hidden bg-[#e8e4da]" style={{ height }} role="img"
      aria-label={a && b ? `Map route from ${pickup.address} to ${dropoff.address}` : a ? `Map of pickup ${pickup.address}` : "Map of Washington DC"}>
      {tiles.map((t) => <img key={t.key} src={t.src} alt="" draggable={false} className="absolute h-64 w-64 max-w-none select-none" style={{ left: t.left, top: t.top }} />)}
      {line && <svg className="absolute inset-0 z-[5] h-full w-full" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        <polyline points={line} fill="none" stroke="#111827" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" opacity="0.35" />
        <polyline points={line} fill="none" stroke="#f59e0b" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>}
      {a && pin(a, "A", "bg-neutral-900")}
      {b && pin(b, "B", "bg-amber-500 !text-neutral-950")}
      <div className={`absolute ${badgeTop ? "top-24" : "bottom-2.5"} left-2.5 z-20 flex max-w-[calc(100%-1.25rem)] flex-wrap items-center gap-1.5`}>
        {tripType === "hourly" && a && <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-950/90 px-3 py-1.5 text-xs font-bold text-white shadow"><MapPin className="h-3.5 w-3.5 text-amber-400" /> Pickup · {duration || 2} hours as directed</span>}
        {route && <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-950/90 px-3 py-1.5 text-xs font-bold text-white shadow"><Route className="h-3.5 w-3.5 text-amber-400" /> {route.miles.toFixed(1)} mi · <Clock className="h-3.5 w-3.5 text-amber-400" /> {fmtTime(route.minutes + peakDelay(route.minutes, pickupDate, pickupTime))}{peakDelay(route.minutes, pickupDate, pickupTime) > 0 ? ` peak traffic (normally ${fmtTime(route.minutes)})` : route.estimated ? " est." : ""}</span>}
        {route && tripType === "round-trip" && <span className="rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-neutral-800 shadow">Return B → A · total {(route.miles * 2).toFixed(1)} mi</span>}
        {!a && <span className="rounded-full bg-neutral-950/85 px-3 py-1.5 text-xs font-semibold text-white shadow">Pick A and B — live route appears here</span>}
      </div>
      <a href="https://www.esri.com" target="_blank" rel="noreferrer" className="absolute bottom-1 right-1 z-20 rounded bg-white/80 px-1 text-[9px] text-neutral-600">Tiles © Esri</a>
    </div>
  );
}
