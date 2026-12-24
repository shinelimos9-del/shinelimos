// Canonical admin defaults for the core fleet.
// The admin vehicle record is the single source of truth for every public
// surface. These defaults only repair legacy records (old main photo,
// XTS-era copy, missing gallery/capacity) — an admin edit made afterwards
// is never overwritten because the legacy markers no longer match.
const SITE = process.env.PUBLIC_SITE_URL || 'https://shinelimos.com';

const CORE = [
  {
    key: 'sedan',
    match: /(executive|business|luxury)[ -]?sedan|e-?class/i,
    exclude: /s-?class|first/i,
    vehicle_name: 'Executive Sedan',
    vehicle_class_name: 'Luxury sedan',
    image: `${SITE}/images/media-generation-photorealistic-black-mercedes-0-c3e94d5e-b361-484d-8867-d2ef9ef3f66c.webp`,
    legacyImages: ['mkxzqmmhyway2cf9mv3c', 'o4rzupd74pyshuypbhtq', 'fwehjrq137rl7e27rrnh', 'pm3esbgtnowmyrcuc7o9', 'v56h88nwlhkheycwnyki' ],
    description: 'The Mercedes-Benz E-Class is a sophisticated executive sedan designed for exceptional comfort, elegance, and performance. Its spacious interior, premium materials, and advanced technology provide a refined and relaxing driving experience. Ideal for executive travel, airport transfers, or special occasions, the Mercedes-Benz E-Class offers timeless luxury and style.',
    passenger_capacity: '3', luggage_capacity: '3',
  },
  {
    key: 'suv',
    match: /suv|escalade/i,
    vehicle_name: 'Luxury SUV',
    vehicle_class_name: 'Luxury SUV',
    image: `${SITE}/images/media-generation-photorealistic-black-2025-cadi-0-ac417d5a-8d30-48d1-ba35-6f3198f35d6a.webp`,
    legacyImages: ['cagpvi3hyqav8ot5fd9i'],
    description: 'The Cadillac Escalade ESV is a bold full-size luxury SUV that combines a commanding presence with premium comfort. Its spacious cabin, handcrafted interior, and advanced technology provide a first-class experience for every passenger. Perfect for family trips, executive travel, or special events, the Escalade ESV stands as an icon of luxury and prestige.',
    passenger_capacity: '6', luggage_capacity: '6',
  },
  {
    key: 'first',
    match: /s-?class|first/i,
    vehicle_name: 'First Class',
    vehicle_class_name: 'S-Class Sedan',
    image: `${SITE}/images/media-generation-photorealistic-black-mercedes-0-d375c845-bfe2-4c9e-a6ca-08adbee4a813.webp`,
    legacyImages: ['w19ews4eyisykndf8b9w'],
    description: 'The Mercedes-Benz S-Class is the ultimate expression of luxury, comfort, and cutting-edge technology. Its elegant design, handcrafted interior, and premium materials create a first-class driving experience. Perfect for business travel or special occasions, the S-Class sets the benchmark for luxury sedans worldwide.',
    passenger_capacity: '3', luggage_capacity: '3',
  },
  {
    key: 'sprinter',
    match: /sprinter/i,
    vehicle_name: 'Luxury Sprinter Van',
    vehicle_class_name: 'Sprinter Limo',
    image: `${SITE}/images/media-generation-photorealistic-black-mercedes-0-7b74ad48-e23e-4c98-b08f-cdfdc8f75aae.webp`,
    legacyImages: ['jzefpldxmmal2hqpwqgw'],
    description: 'The Mercedes-Benz Sprinter Limo offers a perfect blend of luxury, space, and modern comfort for group transportation. Its premium interior features plush seating, ambient lighting, entertainment systems, and ample legroom for a first-class experience. Ideal for corporate events, weddings, airport transfers, and group travel, the Sprinter delivers style, elegance, and reliability.',
    passenger_capacity: '14', luggage_capacity: '10',
  },
];

const LEGACY_NAMES = new Set(['executive-luxury-suv', 'mercedes-benz s-class', 'luxury sprinter executive van']);
const text = (v) => (typeof v === 'string' ? v.trim() : '');

function coreFor(vehicle = {}) {
  const hay = `${vehicle.vehicle_name || ''} ${vehicle.vehicle_class_name || vehicle.vehicle_class || ''}`;
  return CORE.find((c) => c.match.test(hay) && !(c.exclude && c.exclude.test(hay))) || null;
}

function isLegacyMain(core, image) {
  const img = text(image);
  return !img || core.legacyImages.some((id) => img.includes(id));
}

function descriptionNeedsRepair(core, description) {
  const d = text(description);
  if (!d) return true;
  if (/\bXTS\b/i.test(d)) return true;
  if (core.key === 'suv' && /escalade(?!\s*ESV)/i.test(d)) return true;
  if (core.key === 'sedan' && /s-class|cadillac/i.test(d)) return true;
  if (core.key === 'first' && /e-class|xts|cadillac/i.test(d)) return true;
  return false;
}

/** Returns the field updates needed to bring a legacy record up to date. */
function vehicleDefaultUpdates(vehicle = {}) {
  const core = coreFor(vehicle);
  if (!core) return {};
  const updates = {};
  const name = text(vehicle.vehicle_name);
  if (!name || LEGACY_NAMES.has(name.toLowerCase())) updates.vehicle_name = core.vehicle_name;
  if (!text(vehicle.vehicle_class_name)) updates.vehicle_class_name = core.vehicle_class_name;
  const description = vehicle.discription ?? vehicle.description;
  if (descriptionNeedsRepair(core, description)) updates.discription = core.description;
  if (!text(String(vehicle.passenger_capacity ?? ''))) updates.passenger_capacity = core.passenger_capacity;
  if (!text(String(vehicle.luggage_capacity ?? ''))) updates.luggage_capacity = core.luggage_capacity;
  const gallery = Array.isArray(vehicle.images) ? vehicle.images.filter(Boolean) : [];
  if (isLegacyMain(core, vehicle.image)) {
    // Preserve the currently matched main photo (angle/background) as the
    // admin default; keep every existing sub-image in the gallery after it.
    updates.image = core.image;
    const subs = gallery.filter((img) => img !== vehicle.image && !core.legacyImages.some((id) => String(img).includes(id)));
    updates.images = [core.image, ...subs];
  } else if (gallery.some((img) => core.legacyImages.some((id) => String(img).includes(id)))) {
    // Main already synced (e.g. sedan): drop legacy-era sub-images only,
    // preserving any newer admin uploads in the gallery.
    const subs = gallery.filter((img) => img !== vehicle.image && !core.legacyImages.some((id) => String(img).includes(id)));
    updates.images = [vehicle.image, ...subs];
  } else if (!gallery.length) {
    updates.images = [vehicle.image];
  } else if (!gallery.includes(vehicle.image)) {
    updates.images = [vehicle.image, ...gallery];
  }
  return updates;
}

module.exports = { CORE, coreFor, vehicleDefaultUpdates };

async function syncVehicleDefaults(vehicles) {
  for (const vehicle of vehicles) {
    const updates = vehicleDefaultUpdates(vehicle.toObject ? vehicle.toObject() : vehicle);
    if (Object.keys(updates).length) {
      Object.assign(vehicle, updates);
      vehicle.updated_at = Date.now();
      if (vehicle.save) await vehicle.save();
    }
  }
  return vehicles;
}
module.exports.syncVehicleDefaults = syncVehicleDefaults;
