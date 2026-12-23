// Customer-facing vehicle class names and photorealistic black-studio fleet images.
export const FIRST_CLASS_NAME = "First Class";
export const FIRST_CLASS_EXAMPLES = "Mercedes S-Class or similar"; export const EXECUTIVE_SEDAN_EXAMPLES = "Mercedes E-Class or similar";
const S_CLASS_PATTERN = /s[-\s]?class/i;
export function isFirstClassVehicle(...values: Array<string | null | undefined>): boolean {
  return values.some((value) => !!value && S_CLASS_PATTERN.test(value));
}
export function displayVehicleName(name?: string | null, className?: string | null): string {
  if (/executive sedan|business sedan/i.test(`${name ?? ""} ${className ?? ""}`)) return name ?? "Executive Sedan"; if (isFirstClassVehicle(name, className)) return FIRST_CLASS_NAME;
  return name ?? className ?? "";
}
export function displayVehicleClass(className?: string | null, name?: string | null): string {
  if (isFirstClassVehicle(className, name)) return FIRST_CLASS_NAME;
  return className ?? name ?? "";
}
export function vehicleExamples(name?: string | null, className?: string | null): string | null {
  const v = `${name ?? ""} ${className ?? ""}`.toLowerCase(); if (/executive sedan|business sedan/.test(v)) return EXECUTIVE_SEDAN_EXAMPLES; return isFirstClassVehicle(name, className) || /first class/.test(v) ? FIRST_CLASS_EXAMPLES : null;
}
// Photorealistic black-studio images, matching the bus backgrounds.
// Order: Executive Sedan, Luxury SUV Escalade ESV, First Class S-Class, Sprinter.
export const FLEET_IMAGES = {
  sedan: "/images/media-generation-photorealistic-black-mercedes-0-3787abd1-0192-4e4c-963f-3bbd0cbbb322.webp",
  suv: "/images/media-generation-photorealistic-luxury-fleet-ph-0-526ec136-eba3-4539-90a9-399b6a4ce98e.webp",
  first: "/images/media-generation-photorealistic-black-mercedes-0-92b0c6ed-d3cb-4258-9af4-065105e8401f.webp",
  sprinter: "/images/media-generation-photorealistic-luxury-fleet-ph-0-362dfec6-1a92-4c73-aee0-6e15ef11b483.webp",
  miniBus2428: "/images/media-generation-edit-this-black-mini-bus-same-0-82f8c9c6-3328-439d-b2ae-5ef117e95ae9.webp",
  miniBus3236: "/images/media-generation-photorealistic-luxury-fleet-ph-0-c7a82f4b-0aaf-4347-985c-67d15d8777b4.webp",
  motorCoach55: "/images/media-generation-photorealistic-luxury-fleet-ph-0-47c4e4c4-0a61-4c42-9f0f-2c24d11c2fba.webp",
} as const;
export const EXECUTIVE_SEDAN_IMAGE = FLEET_IMAGES.sedan;
// Sedan, First Class and Sprinter sit closer / fill the frame more, whole vehicle visible.
export function displayVehicleImageClass(name?: string | null, className?: string | null, slug?: string | null): string {
  const v = `${name ?? ""} ${className ?? ""} ${slug ?? ""}`.toLowerCase();
  if (/executive sedan|business sedan|first class|s[-\s]?class|sprinter/.test(v)) return "scale-[1.12]";
  return "";
}
export function displayVehicleImage(name?: string | null, className?: string | null, fallback?: string | null): string | null {
  const v = `${name ?? ""} ${className ?? ""}`.toLowerCase();
  if (/55|motor coach/.test(v)) return FLEET_IMAGES.motorCoach55;
  if (/32-36/.test(v)) return FLEET_IMAGES.miniBus3236;
  if (/24-28/.test(v)) return FLEET_IMAGES.miniBus2428;
  if (/sprinter/.test(v)) return FLEET_IMAGES.sprinter;
  if (/executive sedan|business sedan/.test(v)) return FLEET_IMAGES.sedan; if (isFirstClassVehicle(name, className) || /first class/.test(v)) return FLEET_IMAGES.first;
  if (/escalade|luxury suv|business suv|premium suv/.test(v)) return FLEET_IMAGES.suv;
  if (/executive sedan|business sedan/.test(v)) return FLEET_IMAGES.sedan;
  return fallback ?? null;
}
