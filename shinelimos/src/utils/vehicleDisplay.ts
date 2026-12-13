// Customer-facing vehicle class names. The S-Class vehicle class is shown
// to customers as "First Class"; internal vehicle IDs, slugs, pricing keys
// and admin logic keep their existing values. Display-only mapping.
export const FIRST_CLASS_NAME = "First Class";
export const FIRST_CLASS_EXAMPLES =
  "Mercedes-Benz S-Class, BMW 5 Series or similar";

const S_CLASS_PATTERN = /s[-\s]?class/i;

export function isFirstClassVehicle(
  ...values: Array<string | null | undefined>
): boolean {
  return values.some((value) => !!value && S_CLASS_PATTERN.test(value));
}

export function displayVehicleName(
  name?: string | null,
  className?: string | null,
): string {
  if (isFirstClassVehicle(name, className)) return FIRST_CLASS_NAME;
  return name ?? className ?? "";
}

export function displayVehicleClass(
  className?: string | null,
  name?: string | null,
): string {
  if (isFirstClassVehicle(className, name)) return FIRST_CLASS_NAME;
  return className ?? name ?? "";
}

export function vehicleExamples(
  name?: string | null,
  className?: string | null,
): string | null {
  return isFirstClassVehicle(name, className) ? FIRST_CLASS_EXAMPLES : null; } /* Executive Sedan picture: black Mercedes-Benz E-Class studio image on a black background (matches the SUV style), served locally from public/images. Replaces the Cadillac XTS picture; class name unchanged. */ export const EXECUTIVE_SEDAN_IMAGE = "/images/executive-sedan-e-class.jpg"; export function displayVehicleImage(imageUrl?: string | null, name?: string | null, className?: string | null): string | undefined { const label = `${name ?? ""} ${className ?? ""}`; if (/executive sedan|cadillac|xts/i.test(label)) return EXECUTIVE_SEDAN_IMAGE; void imageUrl; return undefined; /* caller falls back to its existing image URL */
}
