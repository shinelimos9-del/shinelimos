// Customer-facing vehicle class names and photorealistic black-studio fleet images.
export const FIRST_CLASS_NAME = "First Class";
export const FIRST_CLASS_EXAMPLES = "Mercedes S-Class or similar"; export const EXECUTIVE_SEDAN_EXAMPLES = "Mercedes E-Class or similar";
export const LUXURY_SUV_NAME = "Luxury SUV";
export const LUXURY_SUV_EXAMPLES = "Cadillac Escalade ESV or similar";

/** DB names may be hyphen/underscore separated ("Executive-Luxury-SUV"); normalize before matching. */
export function normalizeVehicleText(...parts: Array<string | null | undefined>): string {
  return parts.filter(Boolean).join(" ").toLowerCase().replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
}

export function isLuxurySuvVehicle(name?: string | null, className?: string | null): boolean {
  const v = normalizeVehicleText(name, className);
  return /\b(?:executive |luxury |premium |business )?suv\b/.test(v) || /escalade/.test(v);
}

const S_CLASS_PATTERN = /s[-\s]?class/i;
export function isFirstClassVehicle(...values: Array<string | null | undefined>): boolean {
  return values.some((value) => !!value && S_CLASS_PATTERN.test(normalizeVehicleText(value)));
}
export function displayVehicleName(name?: string | null, className?: string | null): string {
  if (isLuxurySuvVehicle(name, className)) return LUXURY_SUV_NAME;
  if (/executive sedan|business sedan/.test(normalizeVehicleText(name, className))) return "Executive Sedan"; if (isFirstClassVehicle(name, className)) return FIRST_CLASS_NAME;
  return name ?? className ?? "";
}
export function displayVehicleClass(className?: string | null, name?: string | null): string {
  if (isLuxurySuvVehicle(name, className)) return LUXURY_SUV_NAME;
  if (isFirstClassVehicle(className, name)) return FIRST_CLASS_NAME;
  return className ?? name ?? "";
}
export function vehicleExamples(name?: string | null, className?: string | null): string | null {
  if (isLuxurySuvVehicle(name, className)) return LUXURY_SUV_EXAMPLES;
  const v = normalizeVehicleText(name, className); if (/executive sedan|business sedan/.test(v)) return EXECUTIVE_SEDAN_EXAMPLES; return isFirstClassVehicle(name, className) || /first class/.test(v) ? FIRST_CLASS_EXAMPLES : null;
}
// Photorealistic black-studio images, matching the bus backgrounds.
// Order: Executive Sedan, Luxury SUV Escalade ESV, First Class S-Class, Sprinter.
export const FLEET_IMAGES = {
  sedan: "/images/media-generation-photorealistic-black-mercedes-0-c3e94d5e-b361-484d-8867-d2ef9ef3f66c.webp",
  suv: "/images/media-generation-photorealistic-black-2025-cadi-0-ac417d5a-8d30-48d1-ba35-6f3198f35d6a.webp",
  first: "/images/media-generation-photorealistic-black-mercedes-0-d375c845-bfe2-4c9e-a6ca-08adbee4a813.webp",
  sprinter: "/images/media-generation-photorealistic-black-mercedes-0-7b74ad48-e23e-4c98-b08f-cdfdc8f75aae.webp",
  miniBus2428: "/images/media-generation-edit-this-black-mini-bus-same-0-82f8c9c6-3328-439d-b2ae-5ef117e95ae9.webp",
  miniBus3236: "/images/media-generation-photorealistic-luxury-fleet-ph-0-c7a82f4b-0aaf-4347-985c-67d15d8777b4.webp",
  motorCoach55: "/images/media-generation-photorealistic-luxury-fleet-ph-0-47c4e4c4-0a61-4c42-9f0f-2c24d11c2fba.webp",
} as const;
export const EXECUTIVE_SEDAN_IMAGE = FLEET_IMAGES.sedan;
// Sedan, First Class and Sprinter sit closer / fill the frame more, whole vehicle visible.
export function displayVehicleImageClass(name?: string | null, className?: string | null, slug?: string | null): string {
  const v = normalizeVehicleText(name, className, slug);
  if (/executive sedan|business sedan|first class|s[-\s]?class|sprinter/.test(v)) return "scale-[1.12]";
  return "";
}
export function displayVehicleImage(name?: string | null, className?: string | null, fallback?: string | null): string | null {
  const v = normalizeVehicleText(name, className);
  if (isLuxurySuvVehicle(name, className)) return FLEET_IMAGES.suv;
  if (/55|motor coach/.test(v)) return FLEET_IMAGES.motorCoach55;
  if (/32-36/.test(v)) return FLEET_IMAGES.miniBus3236;
  if (/24-28/.test(v)) return FLEET_IMAGES.miniBus2428;
  if (/sprinter/.test(v)) return FLEET_IMAGES.sprinter;
  if (/executive sedan|business sedan/.test(v)) return FLEET_IMAGES.sedan; if (isFirstClassVehicle(name, className) || /first class/.test(v)) return FLEET_IMAGES.first;
  if (/escalade|luxury suv|business suv|premium suv/.test(v)) return FLEET_IMAGES.suv;
  if (/executive sedan|business sedan/.test(v)) return FLEET_IMAGES.sedan;
  return fallback ?? null;
}
