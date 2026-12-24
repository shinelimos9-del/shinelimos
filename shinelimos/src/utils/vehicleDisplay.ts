// Admin vehicle records are the single source of truth for name, description,
// capacity, price and photos. These helpers only repair legacy records that
// predate the admin-default sync (old main photo / XTS-era copy); once an
// admin edits a field, the edited value is what every surface shows.
export const FLEET_IMAGES = {
  sedan: "/images/media-generation-photorealistic-black-mercedes-0-c3e94d5e-b361-484d-8867-d2ef9ef3f66c.webp",
  suv: "/images/media-generation-photorealistic-black-2025-cadi-0-ac417d5a-8d30-48d1-ba35-6f3198f35d6a.webp",
  first: "/images/media-generation-photorealistic-black-mercedes-0-d375c845-bfe2-4c9e-a6ca-08adbee4a813.webp",
  sprinter: "/images/media-generation-photorealistic-black-mercedes-0-7b74ad48-e23e-4c98-b08f-cdfdc8f75aae.webp",
  miniBus2428: "/images/media-generation-edit-this-black-mini-bus-same-0-82f8c9c6-3328-439d-b2ae-5ef117e95ae9.webp",
  miniBus3236: "/images/media-generation-photorealistic-luxury-fleet-ph-0-c7a82f4b-0aaf-4347-985c-67d15d8777b4.webp",
  motorCoach55: "/images/media-generation-photorealistic-luxury-fleet-ph-0-47c4e4c4-0a61-4c42-9f0f-2c24d11c2fba.webp",
};

const LEGACY_MAIN_IDS = ["mkxzqmmhyway2cf9mv3c", "cagpvi3hyqav8ot5fd9i", "w19ews4eyisykndf8b9w", "jzefpldxmmal2hqpwqgw"];
const LEGACY_NAMES: Record<string, string> = {
  "executive-luxury-suv": "Luxury SUV",
  "mercedes-benz s-class": "First Class",
  "luxury sprinter executive van": "Luxury Sprinter Van",
};

export type VehicleKind = "sedan" | "suv" | "first" | "sprinter" | "minibus" | "coach" | "other";

export function vehicleKind(name?: string | null, vehicleClass?: string | null): VehicleKind {
  const hay = `${name || ""} ${vehicleClass || ""}`.toLowerCase();
  if (/sprinter/.test(hay)) return "sprinter";
  if (/s-class|first/.test(hay)) return "first";
  if (/suv|escalade/.test(hay)) return "suv";
  if (/coach|55/.test(hay)) return "coach";
  if (/mini.?bus|24|28|32|36/.test(hay)) return "minibus";
  if (/sedan|e-class/.test(hay)) return "sedan";
  return "other";
}

const MODEL_LABEL: Record<VehicleKind, string> = {
  sedan: "Mercedes-Benz E-Class",
  suv: "Cadillac Escalade ESV",
  first: "Mercedes-Benz S-Class",
  sprinter: "Mercedes-Benz Sprinter",
  minibus: "Mini Bus",
  coach: "Motor Coach",
  other: "",
};
const FALLBACK_NAME: Record<VehicleKind, string> = {
  sedan: "Executive Sedan", suv: "Luxury SUV", first: "First Class",
  sprinter: "Luxury Sprinter Van", minibus: "Mini Bus", coach: "Motor Coach", other: "Vehicle",
};
const CANONICAL_DESCRIPTION: Partial<Record<VehicleKind, string>> = {
  sedan: "The Mercedes-Benz E-Class is a sophisticated executive sedan designed for exceptional comfort, elegance, and performance. Its spacious interior, premium materials, and advanced technology provide a refined and relaxing driving experience. Ideal for executive travel, airport transfers, or special occasions, the Mercedes-Benz E-Class offers timeless luxury and style.",
  suv: "The Cadillac Escalade ESV is a bold full-size luxury SUV that combines a commanding presence with premium comfort. Its spacious cabin, handcrafted interior, and advanced technology provide a first-class experience for every passenger. Perfect for family trips, executive travel, or special events, the Escalade ESV stands as an icon of luxury and prestige.",
  first: "The Mercedes-Benz S-Class is the ultimate expression of luxury, comfort, and cutting-edge technology. Its elegant design, handcrafted interior, and premium materials create a first-class driving experience. Perfect for business travel or special occasions, the S-Class sets the benchmark for luxury sedans worldwide.",
  sprinter: "The Mercedes-Benz Sprinter Limo offers a perfect blend of luxury, space, and modern comfort for group transportation. Its premium interior features plush seating, ambient lighting, entertainment systems, and ample legroom for a first-class experience. Ideal for corporate events, weddings, airport transfers, and group travel, the Sprinter delivers style, elegance, and reliability.",
};

/** Admin name verbatim (legacy pre-sync names map to their synced names). */
export function displayVehicleName(name?: string | null, vehicleClass?: string | null): string {
  const clean = (name || "").trim();
  if (!clean) return FALLBACK_NAME[vehicleKind(name, vehicleClass)];
  return LEGACY_NAMES[clean.toLowerCase()] || clean;
}

export function displayVehicleExamples(name?: string | null, vehicleClass?: string | null): string {
  return MODEL_LABEL[vehicleKind(name, vehicleClass)];
}

/** Admin description verbatim, unless it is legacy copy naming the wrong model. */
export function displayVehicleDescription(name?: string | null, vehicleClass?: string | null, description?: string | null): string {
  const kind = vehicleKind(name, vehicleClass);
  const d = (description || "").trim();
  const wrongModel =
    /\bXTS\b/i.test(d) ||
    (kind === "suv" && /escalade(?!\s*ESV)/i.test(d)) ||
    (kind === "sedan" && /s-class|cadillac/i.test(d)) ||
    (kind === "first" && /e-class|cadillac/i.test(d));
  if (!d || wrongModel) return CANONICAL_DESCRIPTION[kind] || d;
  return d;
}

// XTS-era sedan sub-images: hidden until admin uploads replacements (new uploads are preserved).
const LEGACY_XTS_SUB_IDS = ["o4rzupd74pyshuypbhtq", "fwehjrq137rl7e27rrnh", "pm3esbgtnowmyrcuc7o9", "v56h88nwlhkheycwnyki"];
const isLegacyXtsSub = (url?: string | null) => !!url && LEGACY_XTS_SUB_IDS.some((id) => url.includes(id));
const isLegacyMain = (image?: string | null) => !image || LEGACY_MAIN_IDS.some((id) => image.includes(id));

/** Admin main photo; the matched photo only stands in for a legacy/missing one. */
export function displayVehicleImage(name?: string | null, vehicleClass?: string | null, image?: string | null): string {
  if (image && !isLegacyMain(image)) return image;
  const kind = vehicleKind(name, vehicleClass);
  return (FLEET_IMAGES as Record<string, string>)[kind] || image || "";
}

/** Main photo first, then every admin sub-image (gallery). */
export function displayVehicleGallery(
  name?: string | null, vehicleClass?: string | null, image?: string | null, images?: string[] | null,
): string[] {
  const main = displayVehicleImage(name, vehicleClass, image);
  const subs = (images || []).filter((img) => img && img !== main && img !== image && !LEGACY_MAIN_IDS.some((id) => img.includes(id)) && !isLegacyXtsSub(img));
  return [main, ...subs].filter(Boolean);
}

export const EXECUTIVE_SEDAN_IMAGE = FLEET_IMAGES.sedan;
/** Admin class verbatim; model label only when the record has no class. */
export function displayVehicleClass(className?: string | null, name?: string | null): string {
  return (className || "").trim() || MODEL_LABEL[vehicleKind(name, className)];
}
export function vehicleExamples(name?: string | null, className?: string | null): string {
  return displayVehicleExamples(name, className);
}
export function displayVehicleImageClass(name?: string | null, className?: string | null, slug?: string | null): string {
  const kind = vehicleKind(name, `${className || ""} ${slug || ""}`);
  return kind === "sedan" || kind === "first" || kind === "sprinter" ? "scale-[1.12]" : "";
}
