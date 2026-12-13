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
  return isFirstClassVehicle(name, className) ? FIRST_CLASS_EXAMPLES : null;
}
