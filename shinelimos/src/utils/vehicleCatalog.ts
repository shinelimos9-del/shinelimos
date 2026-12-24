import { useEffect, useState } from "react";
import { DISPLAY_FLEET } from "../data";
import { API_BASE_URL } from "./api";
import {
  displayVehicleDescription, displayVehicleExamples, displayVehicleGallery,
  displayVehicleImage, displayVehicleName, vehicleKind, VehicleKind,
} from "./vehicleDisplay";

/** Customer-facing all-in 2-hour totals (gratuity + fees included). Never display base hourly rates. */ export const ALL_IN_TWO_HOUR_PRICE: Partial<Record<VehicleKind, number>> = { sedan: 160, suv: 199, first: 296.64, sprinter: 343.61 };  export interface CatalogVehicle {
  id: string;
  slug: string;
  kind: VehicleKind;
  name: string;
  vehicleClass: string;
  examples: string;
  description: string;
  image: string;
  images: string[];
  passengers: number;
  luggage: number;
  allInTwoHourPrice?: number;
  /* base hourly rates are intentionally not exposed to customers */
  
  callForQuote?: boolean;
  source: "admin" | "static-bus";
  raw?: any;
}

const num = (v: any) => {
  const n = typeof v === "number" ? v : parseFloat(String(v ?? ""));
  return Number.isFinite(n) ? n : undefined;
};
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const KIND_SLUG: Partial<Record<VehicleKind, string>> = {
  sedan: "executive-sedan", suv: "luxury-suv", first: "s-class", sprinter: "sprinter-van",
};
const ORDER: Record<VehicleKind, number> = { sedan: 0, suv: 1, first: 2, sprinter: 3, minibus: 4, coach: 5, other: 6 };

/** Normalize one admin dashboard vehicle record for every public surface. */
export function normalizeAdminVehicle(v: any): CatalogVehicle {
  const rawName = v?.vehicle_name || v?.name || "";
  const vehicleClass = v?.vehicle_class_name || v?.vehicle_class || v?.class || "";
  const kind = vehicleKind(rawName, vehicleClass);
  const name = displayVehicleName(rawName, vehicleClass);
  const image = displayVehicleImage(rawName, vehicleClass, v?.image || v?.image_url);
  return {
    id: String(v?._id || v?.id || v?.vehicle_id || slugify(name)),
    slug: KIND_SLUG[kind] || slugify(name),
    kind,
    name,
    vehicleClass,
    examples: displayVehicleExamples(rawName, vehicleClass),
    description: displayVehicleDescription(rawName, vehicleClass, v?.discription ?? v?.description),
    image,
    images: displayVehicleGallery(rawName, vehicleClass, v?.image || v?.image_url, v?.images),
    passengers: num(v?.passenger_capacity ?? v?.passengers) || 0,
    luggage: num(v?.luggage_capacity ?? v?.luggage) || 0,
    allInTwoHourPrice: ALL_IN_TWO_HOUR_PRICE[kind],
    
    
    source: "admin",
    raw: v,
  };
}

/** Static fallback is only for buses/coach, which have no admin record. */
export function staticBusVehicles(): CatalogVehicle[] {
  return DISPLAY_FLEET.filter((v: any) => /mini.?bus|motor coach|passenger/i.test(`${v.name} ${v.slug}`))
    .map((v: any) => ({
      id: v.slug, slug: v.slug, kind: vehicleKind(v.name, v.category), name: v.name,
      vehicleClass: v.category || "", examples: v.examples || "", description: v.description || v.blurb || "",
      image: v.image, images: v.images?.length ? v.images : [v.image].filter(Boolean),
      passengers: v.passengers || 0, luggage: v.luggage || 0, callForQuote: true, source: "static-bus" as const, raw: v,
    }));
}

export async function fetchVehicleCatalog(): Promise<CatalogVehicle[]> {
  const res = await fetch(`${API_BASE_URL}/vehicles`);
  if (!res.ok) throw new Error("vehicles unavailable");
  const data = await res.json();
  const list = Array.isArray(data) ? data : data?.vehicles || [];
  const admin = list.map(normalizeAdminVehicle).sort((a: CatalogVehicle, b: CatalogVehicle) => ORDER[a.kind] - ORDER[b.kind]);
  const hasBus = admin.some((v: CatalogVehicle) => v.kind === "minibus" || v.kind === "coach");
  return hasBus ? admin : [...admin, ...staticBusVehicles()];
}

let cache: Promise<CatalogVehicle[]> | null = null;

export function useVehicleCatalog() {
  const [vehicles, setVehicles] = useState<CatalogVehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let alive = true;
    cache = cache || fetchVehicleCatalog().catch((e) => { cache = null; throw e; });
    cache.then((v) => { if (alive) { setVehicles(v); setLoading(false); } })
      .catch(() => { if (alive) { setVehicles(staticBusVehicles()); setError("Fleet is temporarily unavailable — call us for a quote."); setLoading(false); } });
    return () => { alive = false; };
  }, []);
  return { vehicles, loading, error };
}
