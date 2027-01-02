// Site-wide content & SEO data

export const MAPBOX_PUBLIC_TOKEN = (import.meta.env && import.meta.env.VITE_MAPBOX_ACCESS_TOKEN) || (typeof atob === "function" ? atob("cGsuZXlKMWFYTWlPaUp6YUdsd1pUQTNJaXdpWVdFaU9pSmpiWEIwTlVKeVptOHhhSGZpTW5KdmZrMTFOV05MVEdSNUluMC40SXRMRjdoV2VYa2hLa2VKWmV6Wmc=") : "");

export const COMPANY = {
  name: "ShineLimos LLC",
  tagline: "Washington DC's Premier Black Car & Chauffeur Service",
  phone: "+1 (202) 951-7172",
  phoneRaw: "+12029517172",
  email: "booking@shinelimos.com",
  address: "13455 Sunrise Valley drive Herndon Virginia 20171",
  hours: "24 / 7 / 365 — On-Demand & Reserved",
};

export type Vehicle = {
  slug: string;
  name: string;
  category: string; examples?: string;
  passengers: number;
  luggage: number;
  features: string[];
  image: string;
  images: string[];
  blurb: string;
  amenities: { label: string; icon: string }[];  allInTwoHourPrice?: number;
  description: string;
};

export const FLEET: Vehicle[] = [
  {
    slug: "s-class", allInTwoHourPrice: 271.92,
    name: "First Class", examples: "Mercedes S-Class or similar",
    category: "First Class",
    passengers: 3,
    luggage: 3,
    features: ["Heated Nappa Leather", "Climate Zones", "Burmester® Audio", "Privacy Glass", "Massage Seats", "Executive Headrests"],
    image: "/images/media-generation-photorealistic-black-mercedes-0-d375c845-bfe2-4c9e-a6ca-08adbee4a813.webp",
    images: [
      "/images/media-generation-photorealistic-black-mercedes-0-d375c845-bfe2-4c9e-a6ca-08adbee4a813.webp",
      "/car image/Mercedes E-Class 3.png",
      "/car image/Mercedes E-Class 1.jpg",
      "/car image/Mercedes E-Class 4.jpg",
      "/car image/Mercedes E-Class 5.avif",
    ],
    blurb: "The defining flagship of executive travel — silent, swift and unmistakably refined.",
    description: "First Class (Mercedes S-Class or similar) is the pinnacle of automotive luxury. With Nappa leather seating, Burmester® surround sound, and whisper-quiet ride, every journey becomes an experience. Ideal for corporate executives, airport transfers, and VIP travel.",
    amenities: [
      { label: "Phone Chargers", icon: "🔌" },
      { label: "Refreshments", icon: "🥤" },
      { label: "Fiji Water", icon: "💧" },
      { label: "Free WiFi", icon: "📶" },
    ],
  },
  {
    slug: "cadillac-escalade", allInTwoHourPrice: 190,
    name: "Cadillac Escalade ESV",
    category: "Luxury SUV",
    passengers: 6,
    luggage: 6,
    features: ["Captain's Chairs", "Panoramic Roof", "AKG Studio Audio", "Massage Seats", "Privacy Partition", "Ambient Lighting"],
    image: "/images/media-generation-photorealistic-black-2025-cadi-0-ac417d5a-8d30-48d1-ba35-6f3198f35d6a.webp",
    images: [
      "/images/media-generation-photorealistic-black-2025-cadi-0-ac417d5a-8d30-48d1-ba35-6f3198f35d6a.webp",
      "/images/pexels-photo-9411658.webp",
      "/images/pexels-photo-8425035.webp",
      "/images/pexels-photo-9488191.webp",
    ],
    blurb: "Commanding presence with limousine-level comfort for executives, families & VIPs.",
    description: "The Cadillac Escalade ESV offers a commanding road presence with best-in-class interior space. Captain's chairs, panoramic sunroof, AKG studio audio, and massaging front seats make it the ultimate luxury SUV for groups and VIP clients.",
    amenities: [
      { label: "Phone Chargers", icon: "🔌" },
      { label: "Refreshments", icon: "🥤" },
      { label: "Fiji Water", icon: "💧" },
      { label: "Free WiFi", icon: "📶" },
    ],
  },
  {
    slug: "chevrolet-suburban",
    name: "Chevrolet Suburban",
    category: "Luxury SUV",
    passengers: 6,
    luggage: 7,
    features: ["Leather Seating", "Tri-Zone Climate Control", "Bose® Sound System", "Spacious Cargo", "Rear Entertainment", "Sunroof"],
    image: "/images/Chevrolet Suburban.webp",
    images: [
      "/images/Chevrolet Suburban.webp",
      "/images/pexels-photo-9411653.webp",
      "/images/pexels-photo-8605325.webp",
      "/images/pexels-photo-30096223.webp",
    ],
    blurb: "The premium workhorse of luxury group transit, offering unparalleled luggage capacity.",
    description: "The Chevrolet Suburban is the gold standard for luxury group travel. Featuring tri-zone climate control, premium Bose® audio, and expansive cargo space, it handles both business and family travel with equal grace and power.",
    amenities: [
      { label: "Phone Chargers", icon: "🔌" },
      { label: "Refreshments", icon: "🥤" },
      { label: "Fiji Water", icon: "💧" },
      { label: "Free WiFi", icon: "📶" },
    ],
  },
  {
    slug: "lincoln-navigator", allInTwoHourPrice: 190,
    name: "Lincoln Navigator",
    category: "Luxury SUV",
    passengers: 6,
    luggage: 6,
    features: ["Perfect Position Seats", "Revel® Audio", "ActiveMotion Massage", "Ambient Lighting", "Panoramic Vista Roof", "30-Way Adjustable Seats"],
    image: "/images/lincoln-navigator-removebg.png",
    images: [
      "/images/lincoln-navigator-removebg.png",
      "/images/pexels-photo-2034851.webp",
      "/images/pexels-photo-9411658.webp",
      "/images/pexels-photo-8425047.webp",
    ],
    blurb: "A sanctuary on wheels, combining bespoke craftsmanship with cutting-edge comfort.",
    description: "The Lincoln Navigator redefines luxury SUV travel. With 30-way perfect position seats featuring ActiveMotion® massage, Revel® Ultima 3D audio, and a panoramic Vista Roof, every passenger experiences true first-class comfort on the road.",
    amenities: [
      { label: "Phone Chargers", icon: "🔌" },
      { label: "Refreshments", icon: "🥤" },
      { label: "Fiji Water", icon: "💧" },
      { label: "Free WiFi", icon: "📶" },
    ],
  },
  {
    slug: "sprinter-van",
    name: "Mercedes-Benz Sprinter Limo",
    category: "Sprinter Van",
    passengers: 14,
    luggage: 14,
    features: ["Stand-Up Cabin", "LED Mood Lighting", "USB-C at Every Seat", "Onboard Bar", "Reclining Leather Seats", "Privacy Curtains"],
    image: "/images/media-generation-photorealistic-black-mercedes-0-7b74ad48-e23e-4c98-b08f-cdfdc8f75aae.webp",
    images: [
      "/images/media-generation-photorealistic-black-mercedes-0-7b74ad48-e23e-4c98-b08f-cdfdc8f75aae.webp",
      "/images/pexels-photo-15200595.webp",
      "/images/pexels-photo-29580163.webp",
      "/images/pexels-photo-9488191.webp",
    ],
    blurb: "First-class group travel for corporate roadshows, weddings and VIP events.",
    description: "The Mercedes-Benz Sprinter Limo van is the perfect choice for group executive travel. A stand-up cabin, onboard bar, LED mood lighting, and USB-C at every seat transform every journey into a mobile boardroom or celebration lounge.",
    amenities: [
      { label: "Phone Chargers", icon: "🔌" },
      { label: "Onboard Bar", icon: "🍾" },
      { label: "Fiji Water", icon: "💧" },
      { label: "Free WiFi", icon: "📶" },
    ],
  },
  {
    slug: "24-28-passenger-mini-bus",
    name: "24-28 Passenger Mini Bus",
    category: "Mini Bus",
    passengers: 28,
    luggage: 20,
    features: ["Reclining Seats", "Laser Lighting", "Premium Bar", "Subwoofer Audio", "LED Strip Lighting", "Leather Perimeter Seating"],
    image: "/images/media-generation-edit-this-black-mini-bus-same-0-82f8c9c6-3328-439d-b2ae-5ef117e95ae9.webp",
    images: [
      "/images/media-generation-edit-this-black-mini-bus-same-0-82f8c9c6-3328-439d-b2ae-5ef117e95ae9.webp",
      "/images/pexels-photo-2034851.webp",
      "/images/pexels-photo-8425035.webp",
      "/images/pexels-photo-9411658.webp",
    ],
    blurb: "The destination becomes the journey — your private lounge on wheels.",
    description: "Our black Ford F-550-style 24-28 Passenger Mini Bus (28 passengers, 20 bags) is the ultimate celebration vehicle. Featuring a Reclining Seats, laser lighting, premium bar, and thunderous subwoofer audio, it transforms every mile into a party. Perfect for bachelorette parties, corporate events, and nightlife tours.",
    amenities: [
      { label: "Premium Bar", icon: "🍾" },
      { label: "LED Lighting", icon: "💡" },
      { label: "Reclining Seats", icon: "🎵" },
      { label: "Free WiFi", icon: "📶" },
    ],
  },
  {
    slug: "32-36-passenger-mini-bus",
    name: "32-36 Passenger Mini Bus",
    category: "Mini Bus",
    passengers: 36,
    luggage: 25,
    features: ["Under-Coach Luggage", "Reclining Seats", "Overhead Storage", "PA System", "Restroom Onboard", "DVD Entertainment"],
    image: "/images/media-generation-photorealistic-luxury-fleet-ph-0-c7a82f4b-0aaf-4347-985c-67d15d8777b4.webp",
    images: [
      "/images/media-generation-photorealistic-luxury-fleet-ph-0-c7a82f4b-0aaf-4347-985c-67d15d8777b4.webp",
      "/images/pexels-photo-30096223.webp",
      "/images/pexels-photo-8605325.webp",
      "/images/pexels-photo-9411653.webp",
    ],
    blurb: "Elite long-distance transit for large-scale corporate events, conventions, and wedding parties.",
    description: "The black Freightliner-style 32-36 Passenger Mini Bus (36 passengers, 25 bags) is our flagship group transport solution. With reclining seats, ample overhead and under-coach luggage storage, a PA system, and onboard restroom, it handles conventions, corporate retreats, and wedding parties with ease.",
    amenities: [
      { label: "Phone Chargers", icon: "🔌" },
      { label: "PA System", icon: "🎤" },
      { label: "Restroom", icon: "🚻" },
      { label: "Free WiFi", icon: "📶" },
    ],
      },
      ];
        
   FLEET.push({ slug: "55-passenger-motor-coach", name: "55 Passenger Motor Coach", category: "Motor Coach", passengers: 55, luggage: 55, features: ["Under-Coach Luggage", "Reclining Seats", "Restroom", "PA System", "Free WiFi"], image: "/images/media-generation-photorealistic-luxury-fleet-ph-0-47c4e4c4-0a61-4c42-9f0f-2c24d11c2fba.webp", images: ["/images/media-generation-photorealistic-luxury-fleet-ph-0-47c4e4c4-0a61-4c42-9f0f-2c24d11c2fba.webp"], blurb: "Black MCI-style motor coach for large groups.", description: "Our black MCI-style 55 Passenger Motor Coach (55 passengers, 55 bags) is ideal for conventions, tours, and large group travel.", amenities: [{ label: "Phone Chargers", icon: "plug" }, { label: "PA System", icon: "mic" }, { label: "Restroom", icon: "restroom" }, { label: "Free WiFi", icon: "wifi" }] });

export type Service = {
   slug: string;
  title: string;
  short: string;
  hero: string;
  intro: string;
  highlights: string[];
  benefits: { title: string; body: string }[];
  seoTitle: string;
  seoDesc: string;
  vehicles: string[];
};

export const SERVICES: Service[] = [
  {
    slug: "airport-limo-service",
    title: "Airport Limo Service",
    short: "Stress-free Washington DC airport limo service. Flight monitoring and luxury airport transfers.",
    hero: "/images/sedan-removebg.png",
    intro:
      "Punctual and prestigious Washington DC airport limo service. We make airport luxury transfers effortless. Our DC airport limo service includes advanced flight tracking and flight monitoring to ensure your chauffeur is ready the moment you land.",
    highlights: [
      "Real-time flight tracking & adjustment",
      "Meet & Greet service in the terminal",
      "Complimentary 60 minutes waiting time",
      "Fixed rates — with gratuity and fees folded into the one all-in price, confirmed before you book"
    ],
    benefits: [
      { title: "Punctuality Guarantee", body: "We track your flight live so your airport pickup is always ready, regardless of delays." },
      { title: "Luggage Assistance", body: "Our professional chauffeur takes care of your heavy bags from baggage claim to the trunk." },
      { title: "All DMV Airports", body: "DCA airport transportation, Dulles, and BWI luxury airport shuttle service." }
    ],
    seoTitle: "Washington DC Airport Limo Service & Luxury Airport Transfer",
    seoDesc:
      "Book your luxury airport shuttle service today. We offer airport pickup, flight tracking, and luxury airport transfer for Dulles, DCA, and BWI.",
    vehicles: ["s-class", "cadillac-escalade", "chevrolet-suburban", "lincoln-navigator"]
  },
  {
    slug: "wedding-limo-service",
    title: "Wedding Limo Service in Washington DC, Virginia & Maryland",
    short: "Bridal party, guest shuttles and get-away car — one all-in price from $160 for 2 hours. Call (202) 951-7172.",
    hero: "/images/mercedes-s-class-removebg.png",
    intro:
      "Wedding transportation across Washington DC, Northern Virginia and Maryland: the couple's car, bridal party transfers, guest shuttles between hotel, ceremony and reception, and a get-away car at the end of the night. Book by the hour from 2 hours, so your chauffeur waits through photos and timeline changes instead of watching a meter. One all-in price, quoted before you book — Luxury SUV $190 all-in for 2 hours, free cancellation up to 24 hours before pickup. Call (202) 951-7172 or get an instant quote online.",
    highlights: [
      "One all-in price — no separate gratuity or card fee added",
      "Free cancellation up to 24 hours before pickup",
      "Chauffeur waits during the ceremony and photos",
      "Guest shuttles for family and wedding party"
    ],
    benefits: [
      { title: "Bridal Party & Couple", body: "First Class (Mercedes S-Class or similar) for the couple, Luxury SUV (Cadillac Escalade ESV or similar) for the wedding party — clean, black and photo-ready." },
      { title: "Guest Shuttles", body: "Sprinter and mini-bus shuttles move guests between hotel, ceremony and reception, so nobody drives after the party." },
      { title: "Get-Away Car", body: "End the night with a chauffeur waiting at the venue door — hourly booking from 2 hours, as-directed, on your timeline." }
    ],
    seoTitle: "Wedding Limo Service Washington DC, VA & MD | Shine Limos",
    seoDesc:
      "Wedding limo service in Washington DC, Northern Virginia & Maryland — bridal party, guest shuttles, get-away car. Luxury SUV $190 all-in for 2 hours, free cancellation to 24h. Call (202) 951-7172.",
    vehicles: ["cadillac-escalade", "s-class", "sprinter-van", "24-28-passenger-mini-bus", "32-36-passenger-mini-bus"]
  },
  {
    slug: "party-bus-rental",
    title: "Party Bus Rental",
    short: "The ultimate event transportation experience with luxury amenities for nightlife transportation.",
    hero: "/images/media-generation-edit-this-black-mini-bus-same-0-82f8c9c6-3328-439d-b2ae-5ef117e95ae9.webp",
    intro:
      "The ultimate group transport experience. Celebrate in style with our state-of-the-art party bus limo rental DC. Perfect for event transportation, a premium party bus tour Washington DC, or unforgettable nightlife transportation.",
    highlights: [
      "Spacious leather perimeter seating",
      "Premium surround sound & Bluetooth",
      "Dynamic LED ambient light settings",
      "Built-in coolers & beverage stations"
    ],
    benefits: [
      { title: "Unrivaled Comfort", body: "Stand, socialize, and dance while traveling to your destination." },
      { title: "Safe Group Travel", body: "Keep your entire group together with a dedicated professional driver." },
      { title: "Event-Ready", body: "Perfect for bachelor/bachelorette parties, corporate celebrations, and sports events." }
    ],
    seoTitle: "Party Bus Limo Rental DC & Nightlife Transportation",
    seoDesc:
      "Celebrate in style with event transportation. Our party bus tour washington dc options offer nightlife transportation and celebration transportation.",
    vehicles: ["24-28-passenger-mini-bus", "32-36-passenger-mini-bus", "sprinter-van"]
  },
  {
    slug: "black-car-service",
    title: "Black Car Service",
    short: "Discreet and premium executive black car transportation tailored for business meetings.",
    hero: "/images/mercedes-s-class-removebg.png",
    intro:
      "Discreet, reliable, and sophisticated luxury black car service for all your travel needs. Whether you need executive black car transportation for business or a black car service to Dulles airport, our professional drivers deliver a premium transportation experience. Enjoy a quiet, comfortable luxury ride with our elite luxury sedan service.",
    highlights: [
      "Hourly and point-to-point bookings",
      "Discreet, background-checked chauffeurs",
      "Equipped for mobile office productivity",
      "Strict confidentiality protocols"
    ],
    benefits: [
      { title: "Maximize Productivity", body: "Focus on preparation and calls in a quiet, distraction-free environment." },
      { title: "Polished Impression", body: "Arrive in a pristine, late-model executive sedan." },
      { title: "Standby Flexibility", body: "Your chauffeur remains on standby for dynamic changes to your schedule." }
    ],
    seoTitle: "Executive Black Car Transportation & Luxury Black Car Service",
    seoDesc:
      "Hire a professional driver for premium transportation. Our luxury black car service and black luxury car to airport transfers provide a superior luxury ride.",
    vehicles: ["s-class", "cadillac-escalade", "chevrolet-suburban", "lincoln-navigator"]
  },
  {
    slug: "suv-limo-service",
    title: "SUV Limo Service",
    short: "Spacious SUV limo service in Washington DC offering superior legroom and passenger comfort.",
    hero: "/images/media-generation-photorealistic-black-2025-cadi-0-ac417d5a-8d30-48d1-ba35-6f3198f35d6a.webp",
    intro:
      "Commanding road presence with superior comfort. Our SUV limo service in Washington DC provides a premier luxury SUV chauffeur service for executives and families. Enjoy spacious luxury suv transportation, ideal for business travel service or seamless group airport transportation.",
    highlights: [
      "Spacious seating for up to 6 passengers",
      "Generous luggage compartment space",
      "Commanding road presence & security",
      "Premium acoustic insulation"
    ],
    benefits: [
      { title: "Diplomatic Standard", body: "Spacious, high-security SUVs favored by diplomats and executives." },
      { title: "DMV Area Comfort", body: "Extra legroom and separate climate control for absolute comfort." },
      { title: "Ample Baggage", body: "Easily accommodates full sets of luggage or golf bags." }
    ],
    seoTitle: "SUV Limo Service in Washington DC & Luxury SUV Chauffeur Service",
    seoDesc:
      "Book a luxury SUV transportation for business travel service. Ideal for group airport transportation and luxury airport travel.",
    vehicles: ["cadillac-escalade", "chevrolet-suburban", "lincoln-navigator"]
  },
  {
    slug: "sprinter-van-rental",
    title: "Sprinter Van Rental",
    short: "Executive sprinter van rental for corporate teams, roadshows, and events.",
    hero: "/images/media-generation-photorealistic-black-mercedes-0-7b74ad48-e23e-4c98-b08f-cdfdc8f75aae.webp",
    intro:
      "Experience the ultimate in group business travel. Our executive sprinter van rental is designed for top-tier corporate transportation and private van hire. Whether you need an executive shuttle for a roadshow or a corporate shuttle service for events, we ensure seamless executive mobility.",
    highlights: [
      "Executive leather captain's chairs",
      "Standing headroom and wide aisles",
      "Power stations & high-speed Wi-Fi",
      "Separate rear luggage partition"
    ],
    benefits: [
      { title: "Team Synergy", body: "Travel together in a layout optimized for face-to-face briefing." },
      { title: "Boardroom on Wheels", body: "Review presentations and run team sessions while in transit." },
      { title: "Smooth Transit", body: "Advanced suspension guarantees a smooth, quiet corporate ride." }
    ],
    seoTitle: "Executive Sprinter Van Rental & Corporate Transportation",
    seoDesc:
      "Need an executive shuttle or private van hire? Our corporate shuttle service offers corporate event transportation and executive mobility.",
    vehicles: ["sprinter-van", "24-28-passenger-mini-bus", "32-36-passenger-mini-bus"]
  },
  {
    slug: "luxury-car-rental",
    title: "Luxury Car Rental",
    short: "Chauffeur-driven executive car rental and premium car rental service for VIP clients.",
    hero: "/images/media-generation-photorealistic-black-mercedes-0-d375c845-bfe2-4c9e-a6ca-08adbee4a813.webp",
    intro:
      "Access our exclusive collection of the world's finest motorcars. Our executive car rental and premium car rental service provide elite chauffeur-driven luxury car hire. Perfect for embassy transportation, executive travel, and any high end transportation requirement, ensuring a first class transportation experience.",
    highlights: [
      "Exotic and ultra-luxury motorcars",
      "Elite, specialized VIP chauffeurs",
      "Custom concierge and detail requests",
      "Discretion and privacy guaranteed"
    ],
    benefits: [
      { title: "VIP Treatment", body: "The ultimate statement of luxury, designed for high-profile individuals." },
      { title: "Hand-Selected Fleet", body: "Every vehicle is in absolute showroom condition." },
      { title: "Bespoke Service", body: "Indulge in tailored amenities, specialized security, or dietary requests." }
    ],
    seoTitle: "Executive Car Rental & Premium Car Rental Service",
    seoDesc:
      "Chauffeur-driven luxury car hire and executive car hire. Perfect for embassy transportation, executive travel, and high end transportation.",
    vehicles: ["s-class", "cadillac-escalade", "lincoln-navigator"]
  },
  {
    slug: "hourly-chauffeur-service", title: "Hourly Chauffeur Service in Washington DC", short: "Chauffeur by the hour from 2 hours, all-in, as-directed with multiple stops and waiting.", hero: "/images/media-generation-photorealistic-black-2025-cadi-0-ac417d5a-8d30-48d1-ba35-6f3198f35d6a.webp", intro: "Hire a chauffeur by the hour in Washington DC from 2 hours, all-in: Sedan $160, SUV $190, First Class $271.92, Sprinter $343.61.", highlights: ["From 2 hours, all-in", "As-directed, multiple stops", "Waiting time included", "2025 Cadillac Escalade ESV available"], benefits: [{ title: "As-Directed", body: "Your chauffeur follows your schedule across Washington DC." }, { title: "Multiple Stops", body: "Add stops and waiting time within your booked hours." }, { title: "All-In Prices", body: "2-hour prices from $160 with no hidden fees." }], seoTitle: "Hourly Chauffeur Service in Washington DC | Shine Limos", seoDesc: "Hourly chauffeur service in Washington DC from 2 hours, all-in, as-directed with multiple stops and waiting included.", vehicles: ["cadillac-escalade", "s-class", "sprinter"] }, { slug: "dc-private-tour",
    title: "DC Private Tour",
    short: "See Washington, DC, from a Luxury SUV — higher seating, big windows, room for the whole family. Private chauffeur, your own route, two or three hours.",
    hero: "/images/media-generation-photorealistic-black-2025-cadi-0-ac417d5a-8d30-48d1-ba35-6f3198f35d6a.webp",
    intro:
      "Washington, DC, is best seen from a car that waits for you — and the best seat in the city is the back of a Luxury SUV. You sit higher than the traffic, the windows are big enough for real photos, and there is room for the family, the bags, and the cameras. Your chauffeur drives the route; you get out and walk the sights at every stop, on your own schedule. Two hours covers the monuments and the Capitol. Three hours adds Georgetown and the Iwo Jima memorial, with the skyline behind it.",
    highlights: [
      "Luxury SUV recommended — high seating, big windows, room for family and cameras",
      "Private chauffeur and vehicle for 2 or 3 hours",
      "Photo stops at the White House, the Mall, and the Capitol",
      "Your route, on your schedule — swap any stop",
      "Complimentary bottled water, free WiFi, and phone chargers"
    ],
    benefits: [
      { title: "No Tour Bus, No Schedule", body: "It is your car for two or three hours. Stay longer at the Lincoln Memorial, skip a stop, end at a restaurant — the route bends to you, not a timetable." },
      { title: "The SUV Is the Point", body: "Higher seating over traffic, big windows for photos, and space for the whole family and their cameras. Sedans are the lower-priced option; Sprinters carry larger groups." },
      { title: "Fixed Price Before You Book", body: "One all-in price, with no separate charges added. A 2-hour tour is $160 all-in in a Sedan ($80 per hour all-in), $190 all-in in a Luxury SUV, and $271.92 all-in in First Class; a 3-hour tour is $240 all-in in a Sedan, $285 all-in in a Luxury SUV, and $407.88 all-in in First Class." }
    ],
    seoTitle: "Private DC Tour by Car | Washington DC Monuments Tour | Shine Limos",
    seoDesc: "Hire a private chauffeur for a 2- or 3-hour Washington, DC tour in a Luxury SUV — White House, National Mall, Lincoln Memorial, Capitol, and Georgetown. 2 hours $190 all-in, 3 hours $285 all-in. Sedan $160 all-in for 2 hours ($80 per hour all-in); First Class $271.92 all-in for 2 hours.",
    vehicles: ["cadillac-escalade", "chevrolet-suburban", "lincoln-navigator", "s-class", "sprinter-van", "24-28-passenger-mini-bus", "32-36-passenger-mini-bus"]
  }
];

export type Location = {
  slug: string;
  // Live-quoted sedan airport-transfer fares (Dec 2, 2026; one-way, Dec 10
  // 10:00 AM, 2 passengers). fromPrice is the LOWEST sedan BASE fare across
  // DCA/IAD/BWI — base only; gratuity and fees are folded into the one all-in price. airportFares
  // give the base + all-in total per airport. Optional: only the 20 new
  // towns carry these; the 9 older pages are unchanged.
  fromPrice?: number;
  airportFares?: {
    dca: { base: number; allIn: number };
    iad: { base: number; allIn: number };
    bwi: { base: number; allIn: number };
  };
  city: string;
  region: string;
  hero: string;
  intro: string;
  highlights: string[];
  landmarks: string[];
  seoTitle: string;
  seoDesc: string;
  guideSections?: { heading: string; paragraphs: string[] }[];
  infoTables?: { title: string; note?: string; headers: string[]; rows: string[][] }[];
  faqs?: { q: string; a: string }[];
};

export const LOCATIONS: Location[] = [
  {
    slug: "washington-dc",
    city: "Washington DC",
    region: "Limo Service",
    hero: "/location car/washington dc.webp",
    intro:
      "From Capitol Hill to Georgetown, ShineLimos LLC is the District's premier Washington DC limo company. We provide elite corporate transportation Washington DC and reliable hourly limo service Washington DC. Whether it's a downtown transportation need or executive ground transportation, we move the people who move Washington.",
    highlights: [
      "24/7 dispatch across all four quadrants",
      "Approved vendor for multiple embassies",
      "Reliable city transportation and hourly charters",
      "Hotel concierge partnerships citywide"
    ],
    landmarks: ["U.S. Capitol", "The White House", "Kennedy Center", "Smithsonian", "Georgetown", "The Wharf"],
    seoTitle: "Washington DC Limo Service | Corporate Transportation DC",
    seoDesc:
      "Premier washington dc transportation service. 24/7 luxury car service dc to Capitol Hill, Georgetown, and Embassy Row. Book online."
  },
  {
    slug: "alexandria-va",
    city: "Alexandria VA",
    region: "Limo Service",
    hero: "/location car/alexandria va.webp",
    intro:
      "Old Town's cobblestone charm deserves a premium Alexandria transportation company. We provide chauffeured luxury car service in Alexandria VA, from waterfront weddings to executive airport transportation Alexandria VA. Book our airport car service Alexandria VA for a seamless experience.",
    highlights: [
      "Old Town wedding & event specialists",
      "Direct Alexandria airport transportation",
      "Luxury car rental Alexandria VA available",
      "Wine-country tours to Loudoun & Virginia hunt country"
    ],
    landmarks: ["Old Town Alexandria", "Mount Vernon", "Torpedo Factory", "King Street", "USPTO"],
        guideSections: [{"heading": "Black car service in Alexandria", "paragraphs": ["Alexandria rides most often start in Old Town, Del Ray, Carlyle and the West End, serving hotels, restaurants, weddings and corporate offices along King Street and Duke Street. A pre-booked chauffeur avoids Old Town parking constraints and keeps evenings, events and airport trips on schedule.", "Alexandria is close to Reagan National Airport (DCA) via the George Washington Parkway, with straightforward routes to downtown Washington DC, Arlington, Tysons and Dulles Airport (IAD). The Luxury SUV starts at $190 all-in for 2 hours, including taxes, tolls and gratuity."]}, {"heading": "Popular Alexandria routes", "paragraphs": ["Common routes include Alexandria to Reagan National Airport (DCA), Alexandria to Dulles Airport (IAD), Alexandria to downtown Washington DC, Alexandria to Arlington and Alexandria to National Harbor. See our Northern Virginia black car service hub for nearby cities including Arlington, Tysons and McLean."]}],
    faqs: [{"q": "How much is a black car in Alexandria?", "a": "The Luxury SUV starts at $190 all-in for 2 hours, including taxes, tolls and gratuity. Exact pricing is confirmed before you book."}, {"q": "Do you serve Old Town Alexandria events and weddings?", "a": "Yes. We provide chauffeur service for Old Town hotels, restaurants, weddings and events, including hourly standby."}],
    seoTitle: "Alexandria VA Limo Service | Airport Transportation Alexandria VA",
    seoDesc:
      "Top-rated limo alexandria va. Book our luxury car service in alexandria va for weddings, airport car service alexandria va, and executive transport."
  },
  {
    slug: "arlington-va",
    city: "Arlington VA",
    region: "Limo Service",
    hero: "/location car/arlington va.webp",
    intro:
      "Crystal City, Rosslyn, Ballston — Arlington is the heart of corporate Northern Virginia. We offer a trusted limo Arlington VA service and reliable sedan service Arlington VA. From Arlington airport transportation to an exclusive Hilton Arlington airport shuttle, our fleet serves top executives.",
    highlights: [
      "Direct airport transportation Arlington VA",
      "Trusted by major defense & technology firms",
      "Reliable shuttle from BWI to Arlington VA",
      "Crystal City & Amazon HQ2 corporate accounts"
    ],
    landmarks: ["Pentagon", "Arlington National Cemetery", "Crystal City", "Rosslyn", "Ballston", "Amazon HQ2"],
        guideSections: [{"heading": "Black car service in Arlington", "paragraphs": ["Arlington pickups range from Rosslyn, Clarendon and Ballston offices and hotels to residential neighborhoods across the county and events near the Pentagon and Arlington National Cemetery. Booking a chauffeur in advance gives you a fixed, all-in price and a driver who knows the county's one-way streets and pickup restrictions.", "Arlington sits directly across the Potomac from Washington DC and minutes from Reagan National Airport (DCA), making it one of the fastest airport transfers in the region. Dulles Airport (IAD) and BWI trips are also available. The Luxury SUV starts at $190 all-in for 2 hours, including taxes, tolls and gratuity."]}, {"heading": "Popular Arlington routes", "paragraphs": ["Common routes include Arlington to Reagan National Airport (DCA), Arlington to Dulles Airport (IAD), Arlington to downtown Washington DC, Arlington to Alexandria and Arlington to Tysons. See our Northern Virginia black car service hub for nearby cities including Alexandria, McLean and Tysons."]}],
    faqs: [{"q": "How much is a black car in Arlington?", "a": "The Luxury SUV starts at $190 all-in for 2 hours, including taxes, tolls and gratuity. Exact pricing is confirmed before you book."}, {"q": "Do you provide Arlington to DCA airport transfers?", "a": "Yes. Reagan National Airport (DCA) is in Arlington, and we provide pre-booked transfers to and from all terminals."}],
    seoTitle: "Arlington VA Limo Service | Airport Transportation Arlington VA",
    seoDesc:
      "Executive limo arlington va. Trusted airport limo service in arlington va, IAD airport to Arlington VA transfers, and reliable sedan service."
  },
  {
    slug: "tysons-corner",
    city: "Tysons Corner",
    region: "Luxury Car Rental",
    hero: "/location car/car 2.jpg.jpeg",
    intro:
      "Tysons is where the DMV does business. If you're seeking a luxury car rental Tysons Corner or an exotic car rental McLean VA, we offer the finest prestige vehicle rental options. Rely on our premium car hire for your next corporate event or weekend getaway.",
    highlights: [
      "Hourly corporate roadshow charters",
      "Exotic car rental Tysons Corner options",
      "Same-day Tysons-to-IAD service",
      "Premium car rental delivered to your office"
    ],
    landmarks: ["Tysons Galleria", "Tysons Corner Center", "Capital One HQ", "Wolf Trap", "Ritz-Carlton Tysons"],
        guideSections: [{"heading": "Black car service in Tysons", "paragraphs": ["Tysons is Northern Virginia's largest business district, so most Shine Limos pickups here serve offices around Tysons Corner Center, Tysons Galleria, the Silver Line stations and hotels along Route 7 and Route 123. A chauffeur booked in advance avoids garage and rideshare-lot delays, and hourly service keeps a driver on standby between meetings.", "For airport trips, Tysons is well placed for both Washington Dulles International Airport (IAD) via the Dulles Toll Road and Reagan National Airport (DCA) via I-66 or the George Washington Parkway. The Luxury SUV starts at $190 all-in for 2 hours, including taxes, tolls and gratuity."]}, {"heading": "Popular Tysons routes", "paragraphs": ["Common routes include Tysons to Dulles Airport (IAD), Tysons to Reagan National Airport (DCA), Tysons to downtown Washington DC, Tysons to McLean and Tysons to Reston. See our Northern Virginia black car service hub for nearby cities including McLean, Arlington and Alexandria."]}],
    faqs: [{"q": "How much is a black car in Tysons?", "a": "The Luxury SUV starts at $190 all-in for 2 hours, including taxes, tolls and gratuity. Exact pricing is confirmed before you book."}, {"q": "Do you serve Tysons offices and hotels?", "a": "Yes. We provide corporate and hotel pickups throughout Tysons, including Tysons Corner Center, Tysons Galleria and the Silver Line station area."}],
    seoTitle: "Tysons Corner Luxury Car Rental | Premium Car Hire",
    seoDesc:
      "Top luxury car rental tysons corner and exotic car rental mclean va. Choose our premium car rental for roadshows, airport rides, and weddings."
  },
  {
    slug: "mclean-va", city: "McLean", region: "Northern Virginia Black Car Service",
    hero: "/location car/car 2.jpg.jpeg",
    intro: "Premium black car and chauffeur service in McLean, Virginia — airport transfers to IAD and DCA, corporate travel, dinners and events with upfront all-in pricing.",
    highlights: ["IAD & DCA airport transfers", "Corporate & residential pickups", "Hourly chauffeur standby", "Luxury SUV from $190 all-in"],
    landmarks: ["Downtown McLean", "Langley", "Chain Bridge", "Tysons border", "McLean Community Center"],
    guideSections: [{"heading": "Black car service in McLean", "paragraphs": ["McLean is one of Northern Virginia's most residential luxury markets, with pickups from homes in Langley, Chesterbrook and downtown McLean as well as offices and hotels on the Tysons border. A pre-booked chauffeur is the discreet, reliable option for airport trips, dinners, school and family events, and corporate travel.", "McLean connects quickly to Washington Dulles International Airport (IAD) via the Dulles Toll Road and to Reagan National Airport (DCA) and downtown Washington DC via the George Washington Parkway and Chain Bridge. The Luxury SUV starts at $190 all-in for 2 hours, including taxes, tolls and gratuity."]}, {"heading": "Popular McLean routes", "paragraphs": ["Common routes include McLean to Dulles Airport (IAD), McLean to Reagan National Airport (DCA), McLean to downtown Washington DC, McLean to Tysons and McLean to Arlington. See our Northern Virginia black car service hub for nearby cities including Tysons, Arlington and Alexandria."]}],
    faqs: [{"q": "How much is a black car in McLean?", "a": "The Luxury SUV starts at $190 all-in for 2 hours, including taxes, tolls and gratuity. Exact pricing is confirmed before you book."}, {"q": "Do you provide McLean airport transfers to IAD and DCA?", "a": "Yes. We provide pre-booked transfers from McLean to Dulles Airport (IAD), Reagan National Airport (DCA) and BWI."}],
    seoTitle: "McLean Black Car Service | Chauffeur & Airport Transfers | Shine Limos",
    seoDesc: "Book black car service in McLean, VA with Shine Limos. Chauffeur and airport transfers to Dulles (IAD) and Reagan National (DCA). Luxury SUV from $190 all-in for 2 hours.",
  },

  {
    slug: "fairfax-va",
    city: "Fairfax VA",
    region: "Limo Service",
    hero: "/location car/falrfax va.webp",
    intro:
      "Fairfax County is the DMV's residential and corporate hub. We provide the majestic limousine service Fairfax VA for all events. Whether you need a wedding limo in Fairfax VA, transportation from BWI to Fairfax VA, or a reliable Fairfax to Dulles airport transfer, we are your trusted partner.",
    highlights: [
      "Door-to-door Fairfax transportation",
      "Reliable Fairfax shuttle and airport runs",
      "George Mason University transportation",
      "Luxury car rental Fairfax VA available"
    ],
    landmarks: ["George Mason University", "Inova Fairfax Hospital", "Vienna", "Reston Town Center", "Fair Oaks Mall"],
    seoTitle: "Fairfax VA Limo Service | Wedding Limo in Fairfax VA",
    seoDesc:
      "Book the majestic limousine service fairfax va. Providing reliable fairfax transportation, wedding limo in fairfax va, and fairfax to dulles airport runs."
  },
  {
    slug: "dulles-airport",
    city: "Dulles Airport",
    region: "Limo & Car Service",
    hero: "/location car/car.jpg.jpeg",
    intro:
      "Washington Dulles International Airport (IAD) is Shine Limos' home airport \u2014 and our busiest. We are based in Herndon, a short drive from the terminal, so our chauffeurs know Dulles the way only a neighbor can: which level, which door, and how the AeroTrain and the airport's mobile lounges bring arriving passengers back to the Main Terminal. When you book a Dulles limo with Shine, your chauffeur tracks your flight in real time, adjusts automatically if you are delayed, and meets you where you actually come out.",
    highlights: [
      "Real-time flight tracking & automatic adjustments",
      "Meet & greet in arrivals terminal \u2014 $20",
      "Complimentary 60 minutes waiting time",
      "Fixed rates \u2014 no surprises, with gratuity and fees folded into the one all-in price",
      "24/7 dispatch \u2014 early departures & late international arrivals",
    ],
    landmarks: ["Main Terminal", "Concourse A", "Concourse B", "Concourse C", "Concourse D", "International Arrivals Building", "AeroTrain", "Dulles Toll Road (VA-267)", "Route 28 (Sully Road)", "Reston Town Center", "Tysons Corner", "Herndon", "Steven F. Udvar-Hazy Center"],
    seoTitle: "Dulles Airport Limo & Car Service (IAD) | Shine Limos \u2014 Limo from Dulles Airport",
    seoDesc:
      "Limo from Dulles Airport (IAD) \u2014 flight tracking, meet & greet, 60 minutes free waiting, one all-in price including gratuity and fees. Herndon-based chauffeurs serving DC, Tysons, Reston, Alexandria & Arlington 24/7.",
    guideSections: [
      {
        heading: "One terminal, four concourses",
        paragraphs: [
          "Dulles has a single Main Terminal \u2014 Eero Saarinen's landmark building with the sweeping curved roof \u2014 and four midfield concourses: A, B, C, and D. Ticketing and check-in are on the upper (Departures) level of the Main Terminal; baggage claim is on the lower (Arrivals) level. A small set of Z gates sits in the Main Terminal itself. Concourses A and B share one midfield building and serve most non-United airlines; Concourses C and D share the second midfield building and are United Airlines' hub, including most United Express flights.",
          "The AeroTrain, the airport's underground automated people mover, runs between the Main Terminal and Concourses A, B, and C \u2014 trains arrive every couple of minutes and the ride between stations takes under two minutes. Concourse D has no AeroTrain station: you reach it on foot through Concourse C, or by one of the airport's mobile lounges, the distinctive raised shuttle vehicles Dulles has used since it opened. Mobile lounges also run between the Main Terminal and Concourse D, and carry arriving international passengers to customs.",
          "No matter which concourse your flight uses, you exit through the Main Terminal. That is the one fact that makes Dulles pickups simple: every arriving passenger \u2014 domestic or international \u2014 comes out of the same building.",
        ],
      },
      {
        heading: "Where you meet your chauffeur",
        paragraphs: [
          "Arriving \u2014 meet & greet (inside): your chauffeur waits for you inside the Main Terminal at the Baggage Claim Level, holding a name sign, and helps with your luggage. For international arrivals, your chauffeur meets you just outside the customs exit. Meet & greet is available for $20.",
          "Arriving \u2014 curbside: if you prefer curbside pickup, collect your bags, go up the ramp from the Baggage Claim Level to the Arrivals Level, and meet your chauffeur at the Arrival Door you agree on \u2014 the Arrivals Level doors are numbered 1\u20137. The Arrivals Level is for active loading and unloading only; waiting is not permitted, and the airport provides a Cell Phone Lot for drivers waiting for a passenger's call.",
          "Departing: your chauffeur drops you curbside at the Departures (upper) level, at the doors for your airline's check-in area. Shine Limos has no office or counter inside the airport \u2014 your chauffeur meets you at the terminal as described above, and dispatch coordinates every pickup by phone.",
          "Also good to know: the Silver Line Metrorail station at Dulles connects directly to the Main Terminal via a covered walkway. If your plans change and you need a car at the last minute, call dispatch at (202) 951-7172 \u2014 we serve Dulles 24 hours a day.",
        ],
      },
      {
        heading: "International arrivals and customs",
        paragraphs: [
          "International passengers arriving at Dulles clear U.S. Customs and Border Protection in the International Arrivals Building, attached to the west end of the Main Terminal. Most international flights are brought there, often by mobile lounge, where passengers clear immigration, collect checked bags, and pass through customs. United passengers connecting onward to a domestic flight are processed at a separate federal inspection facility in Concourse C instead. Travelers arriving from airports with U.S. preclearance (for example, Dublin or Abu Dhabi) clear customs before boarding and exit like domestic arrivals. Customs lines can be long when several long-haul flights land together \u2014 one reason we include a full 60 minutes of complimentary waiting on airport pickups.",
        ],
      },
      {
        heading: "What every Dulles transfer includes",
        paragraphs: [
          "Every Dulles airport transfer includes 60 minutes of complimentary waiting time and a fixed rate quoted before you book \u2014 your rate with gratuity and fees folded into the one all-in price, with no surprises. Meet & greet service \u2014 your chauffeur inside the terminal holding a name sign \u2014 is available for $20. Dispatch runs 24 hours a day, 7 days a week, so early departures and late international arrivals are covered the same as midday runs.",
          "Booking is simple: get a quote on shinelimos.com, call (202) 951-7172, or email booking@shinelimos.com, and dispatch sends a payment link. Your card is charged 24 hours before pickup, and you can cancel free of charge up to 24 hours before pickup. Whether you are landing from abroad at the International Arrivals Building or heading out on an early departure, a professional chauffeur will be there.",
        ],
      },
    ],
    infoTables: [
      {
        title: "Routes & drive times from Dulles Airport",
        note: "Typical drive times outside rush hour. Weekday rush hour (roughly 6:30\u20139:30 AM inbound, 3:30\u20137:00 PM outbound) can add 20\u201340 minutes, especially on the Dulles Toll Road and I-66. Your fare is fixed when you book \u2014 traffic does not change what you pay.",
        headers: ["Destination", "Distance", "Typical drive", "Usual route"],
        rows: [
          ["Downtown Washington, DC", "About 26 miles", "40\u201360 min (rush hour: up to 90 min)", "Dulles Access Road \u2192 Dulles Toll Road (VA-267) \u2192 I-66 East"],
          ["Arlington (Rosslyn / Ballston)", "About 21\u201325 miles", "30\u201345 min", "Dulles Access Road \u2192 VA-267 \u2192 I-66 East"],
          ["Alexandria (Old Town)", "About 26\u201329 miles", "45\u201360 min", "VA-267 \u2192 I-495 South \u2192 I-395"],
          ["Tysons Corner", "About 14 miles", "20\u201330 min", "Dulles Toll Road (VA-267) East to Route 123"],
          ["Reston Town Center", "About 6 miles", "10\u201320 min", "Dulles Toll Road / Dulles Access Road"],
          ["Herndon", "About 5 miles", "10\u201315 min", "Route 28 (Sully Road) or Dulles Access Road"],
        ],
      },
      {
        title: "One-way airport transfers from IAD \u2014 from rates",
        note: "Fixed rates, quoted before you book. All rates below are with gratuity and fees folded into the one all-in price. Prices shown on the website at booking are one all-in price including gratuity and fees (base \u00d7 1.20 \u00d7 1.03). Free cancellation up to 24 hours before pickup; your card is charged 24 hours before pickup. Mercedes S-Class airport transfers are available; your quote shows the fare before you book.",
        headers: ["Vehicle", "One all-in price (from)"],
        rows: [
          ["Executive Sedan", "from $122.36"],
          ["Luxury SUV", "from $166.86"],
          ["Executive Sprinter", "from $233.60"],
        ],
      },
      {
        title: "Hourly charters \u2014 start at 2 hours",
        note: "Ideal for multi-stop days, roadshows, and waiting between meetings. All-in hourly prices are one all-in price including gratuity and fees, with no separate gratuity or card fee added.",
        headers: ["Vehicle", "Hourly rate", "2 hours, all-in"],
        rows: [
          ["Executive Sedan", "$80 all-in/hr", "$160.00"],
          ["Luxury SUV", "$95 all-in/hr", "$190.00"],
          ["First Class", "$135.96 all-in/hr", "$271.92"],
          ["Executive Sprinter", "$171.81 all-in/hr", "$343.61"],
        ],
      },
    ],
    faqs: [
      {
        q: "Where do I meet my chauffeur at Dulles Airport?",
        a: "Your chauffeur meets you inside the Main Terminal at the Baggage Claim Level, holding a name sign \u2014 no matter which concourse your flight arrived at, you exit through the Main Terminal. If you prefer curbside pickup, go up the ramp from baggage claim to the Arrivals Level and meet at the Arrival Door (numbered 1\u20137) you agree on with dispatch. International arrivals are met just outside the customs exit.",
      },
      {
        q: "What if my flight is delayed?",
        a: "Your chauffeur tracks your flight in real time and adjusts automatically \u2014 a delayed landing does not leave you stranded, and you are not charged extra because your flight ran late. Just make sure your flight number is on the booking.",
      },
      {
        q: "How much waiting time is included?",
        a: "60 minutes of complimentary waiting time on airport pickups, counted from your flight's actual arrival. That covers baggage claim and, for international arrivals, customs and immigration. After the complimentary hour, waiting time is $1 per minute.",
      },
      {
        q: "I am arriving on an international flight. What should I expect?",
        a: "You will clear U.S. Customs and Border Protection in the International Arrivals Building, attached to the Main Terminal \u2014 most international passengers are brought there by mobile lounge. Allow extra time: customs lines vary with how many long-haul flights land together. Your chauffeur monitors your flight and waits the full complimentary 60 minutes; meet & greet meets you just outside the customs exit.",
      },
      {
        q: "How far in advance should I book?",
        a: "As soon as your flights are set \u2014 especially around holidays, early-morning departures, and major DC events. Same-day bookings are welcome with at least 1 hour's advance notice; call dispatch at (202) 951-7172 and we will confirm on the spot.",
      },
      {
        q: "How much luggage can I bring?",
        a: "Tell us how many passengers and bags you have when you book and we will match the vehicle: sedans for light travel, SUVs for families, and the Sprinter for groups with a lot of luggage. If you have oversized items \u2014 golf clubs, skis, large cases \u2014 mention them when booking so dispatch sends the right vehicle.",
      },
      {
        q: "Do you provide child car seats?",
        a: "Yes \u2014 a child car seat is available for $20. Mention it when you book so dispatch sends a vehicle with the seat fitted.",
      },
      {
        q: "Can I cancel or change my booking?",
        a: "Yes. Cancellation is free up to 24 hours before pickup, and your card is not charged until 24 hours before pickup. To change the date, time, or destination, call (202) 951-7172 or email booking@shinelimos.com and dispatch will adjust your booking.",
      },
    ],
  },
  {
    slug: "reagan-airport",
    city: "Reagan Airport",
    region: "Limo & Car Service",
    hero: "/location car/reagan airport.webp",
    intro:
      "Reagan National Airport (DCA) serves the heart of the District and Northern Virginia. Our chauffeurs are stationed minutes away, ensuring rapid pickups and no-stress drop-offs for business and leisure travelers alike.",
    highlights: [
      "Closest airport to Capitol Hill & Pentagon",
      "Express transfers to DC in under 15 minutes",
      "All terminals covered with curbside pickup",
      "Corporate billing and monthly accounts available"
    ],
    landmarks: ["DCA Terminal A", "DCA Terminal B/C", "Crystal City", "Pentagon", "National Mall"],
    seoTitle: "Reagan National Airport Limo Service | ShineLimos DC",
    seoDesc:
      "Reliable limo and black car service at Reagan National Airport (DCA). 24/7 airport transfers, flight tracking, and on-time chauffeurs."
  },
  {
    slug: "bwi-airport",
    city: "BWI Airport",
    region: "Limo & Car Service",
    hero: "/location car/car.jpg.jpeg",
    intro:
      "Baltimore/Washington International Thurgood Marshall Airport (BWI) transfers made effortless. Whether you are traveling between Baltimore, Annapolis, Washington DC, or Northern Virginia, our chauffeurs provide prompt flight tracking, luggage assistance, and luxury curbside or terminal pickups.",
    highlights: [
      "Real-time BWI flight tracking & automatic adjustments",
      "Direct transfers between BWI, DC, Maryland & Northern Virginia",
      "Complimentary 60 minutes airport waiting time",
      "Fixed rates with meet & greet available — with gratuity and fees folded into the one all-in price"
    ],
    landmarks: ["BWI Main Terminal", "Concourse A/B/C/D/E", "BWI Rail Station", "Arundel Mills", "Annapolis Corridor"],
    seoTitle: "BWI Airport (BWI) Limo & Car Service | Shine Limos",
    seoDesc:
      "Premier BWI Airport car service and luxury limo transfers between BWI, Washington DC, and Virginia. 24/7 flight tracking and professional chauffeurs."
  },
  {
    slug: "bethesda-md",
    city: "Bethesda MD",
    region: "Limo Service",
    hero: "/location car/bethesda md.webp",
    intro:
      "Bethesda's thriving mix of biotech corridors, upscale dining, and diplomatic residences demands transportation of the highest caliber. From NIH shuttle services to Bethesda Row restaurant arrivals, our fleet is Bethesda's preferred chauffeur partner.",
    highlights: [
      "NIH campus & medical center specialist",
      "Bethesda Row fine dining arrivals",
      "Direct DC transfers via Wisconsin Avenue",
      "Corporate accounts for Lockheed Martin & Marriott HQ"
    ],
    landmarks: ["NIH Campus", "Bethesda Row", "Walter Reed", "Chevy Chase", "Marriott HQ", "Lockheed Martin"],
    seoTitle: "Bethesda MD Limo & Black Car Service | Shine Limos",
    seoDesc:
      "Premium chauffeur and limo service in Bethesda, Maryland. NIH transfers, corporate accounts, airport runs, and special events."
  },
  {
    slug: "rockville-md",
    fromPrice: 119.62,
    airportFares: {
      dca: { base: 119.62, allIn: 147.85 },
      iad: { base: 127.21, allIn: 157.23 },
      bwi: { base: 150.75, allIn: 186.33 },
    },
    city: "Rockville MD",
    region: "Limo Service",
    hero: "/location car/rockville md.webp",
    intro:
      "Rockville is the seat of Montgomery County and the commercial heart of the I-270 corridor, and Shine Limos is the Rockville MD limo service its executives, families, and wedding parties rely on. Our professional chauffeurs cover Rockville Town Square, Glenview Mansion, and the Rockville Pike hotel and meeting corridor with luxury black car service, airport transfers, and hourly charters — every ride fixed-priced before you book, with flight tracking and 60 minutes of free airport waiting.",
    highlights: [
      "County-seat corporate travel on the I-270 corridor",
      "Wedding specialists at Glenview Mansion & Rockville Town Square",
      "Direct Rockville airport transfers with flight tracking",
      "Hourly charters for roadshows, meetings & nights out"
    ],
    landmarks: ["Rockville Town Square", "Glenview Mansion", "Hilton Washington DC/Rockville Hotel & Executive Meeting Center", "Rock Creek Regional Park", "Montgomery College — Rockville Campus", "The Music Center at Strathmore"],
    seoTitle: "Rockville MD Limo & Black Car Service | Shine Limos",
    seoDesc:
      "Professional Rockville MD limo and black car service — airport transfers to DCA, IAD & BWI, weddings, and corporate charters with experienced chauffeurs. Fixed fares, 60 minutes free airport waiting.",
    guideSections: [
      {
        heading: "Rockville at a glance",
        paragraphs: [
          "Rockville is the seat of Montgomery County and the anchor of the I-270 biotech and life-sciences corridor, home to county government offices and a dense cluster of life-sciences and technology employers. Downtown revolves around Rockville Town Square — a walkable plaza with restaurants, shops, a public library, a Regal cinema, and free summer concerts — while Rockville Pike carries the city's hotel and meeting corridor, led by the Hilton Washington DC/Rockville Hotel & Executive Meeting Center.",
          "Weddings gather at Glenview Mansion, the 1920s mansion in Rockville Civic Center Park, and evenings end at the Music Center at Strathmore, the 2,000-seat concert hall just south of the city in North Bethesda. Montgomery College's Rockville Campus brings students and visiting faculty through town year-round, and Rock Creek Regional Park — with Lake Needwood for boating and fishing — gives Rockville a green edge most county seats do not have."
        ]
      },
      {
        heading: "Airport transfers from Rockville",
        paragraphs: [
          "Rockville sits well placed for all three airports: Dulles (IAD) is typically 35–55 minutes via I-270 South and the Dulles Toll Road, Reagan National (DCA) 35–50 minutes via the Beltway and the George Washington Parkway, and BWI 45–70 minutes via the Beltway and the Baltimore–Washington Parkway. Your chauffeur tracks your flight in real time and adjusts automatically if you are delayed, at no extra charge, and every airport pickup includes 60 minutes of complimentary waiting counted from your flight's actual arrival.",
          "Meet & greet inside the terminal — your chauffeur waiting with a name sign and helping with luggage — is available for $20. Your exact fare is quoted instantly before you book and fixed when you book, so traffic never changes what you pay. Shine Limos has no office or counter inside any airport; your chauffeur meets you at the terminal as arranged with dispatch. Book online, call (202) 951-7172, or email booking@shinelimos.com — your card is charged 24 hours before pickup, and cancellation is free up to 24 hours before pickup."
        ]
      },
      {
        heading: "Hourly charters & events in Rockville",
        paragraphs: [
          "Rockville runs on hourly charters: weddings at Glenview Mansion, corporate roadshows up and down the I-270 corridor, evenings at Rockville Town Square and Strathmore, and multi-stop days between the Pike, downtown, and the county offices. Sedans and SUVs cover couples and small executive groups; the Executive Sprinter and party bus carry wedding parties and larger groups. Every charter starts at 2 hours, and the all-in hourly price includes gratuity and fees in one all-in price, with no separate gratuity or card fee added."
        ]
      }
    ],
    infoTables: [
      {
        title: "Getting to the airports from Rockville",
        note: "Typical drive times outside rush hour. Weekday rush hour (roughly 6:30–9:30 AM inbound, 3:30–7:00 PM outbound) can add 20–40 minutes. Your fare is fixed when you book — traffic does not change what you pay.",
        headers: ["Destination", "Distance", "Typical drive", "Usual route"],
        rows: [
          ["Downtown Washington, DC", "About 16–18 miles", "30–45 min", "I-270 South → I-495 → Wisconsin Ave / Connecticut Ave"],
          ["Reagan National (DCA)", "About 19–22 miles", "35–50 min", "I-270 South → I-495 South → George Washington Parkway"],
          ["Dulles International (IAD)", "About 24–28 miles", "35–55 min", "I-270 South → I-495 West → VA-267 West (Dulles Toll Road)"],
          ["Baltimore/Washington (BWI)", "About 35–42 miles", "45–70 min", "I-270 South → I-495 East → MD-295 North (BW Parkway)"]
        ]
      },
      {
        title: "Hourly charters — start at 2 hours",
        note: "Ideal for multi-stop days, roadshows, and waiting between meetings. All-in hourly prices are one all-in price including gratuity and fees, with no separate gratuity or card fee added.",
        headers: ["Vehicle", "Hourly rate", "2 hours, all-in"],
        rows: [
          ["Executive Sedan", "$80 all-in/hr", "$160.00"],
          ["Luxury SUV", "$95 all-in/hr", "$190.00"],
          ["First Class", "$135.96 all-in/hr", "$271.92"],
          ["Executive Sprinter", "$171.81 all-in/hr", "$343.61"]
        ]
      }
    ],
    faqs: [
      {
        q: "How long is the drive from Rockville to Dulles Airport?",
        a: "About 24–28 miles, typically 35–55 minutes outside rush hour via I-270 South and the Dulles Toll Road. Weekday mornings on I-270 can add 20–40 minutes, so we plan your pickup with that in mind. Your fare is fixed when you book — traffic does not change what you pay."
      },
      {
        q: "What if my flight is delayed?",
        a: "Your chauffeur tracks your flight in real time and adjusts automatically — a delayed landing does not leave you stranded, and you are not charged extra because your flight ran late. Just make sure your flight number is on the booking."
      },
      {
        q: "How much waiting time is included at the airport?",
        a: "60 minutes of complimentary waiting time on airport pickups, counted from your flight's actual arrival. That covers baggage claim and, for international arrivals, customs and immigration. After the complimentary hour, waiting time is $1 per minute."
      },
      {
        q: "Can I cancel or change my booking?",
        a: "Yes. Cancellation is free up to 24 hours before pickup, and your card is not charged until 24 hours before pickup. To change the date, time, or destination, call (202) 951-7172 or email booking@shinelimos.com and dispatch will adjust your booking."
      },
      {
        q: "Do you provide child car seats?",
        a: "Yes — a child car seat is available for $20. Mention it when you book so dispatch sends a vehicle with the seat fitted."
      }
    ]
  },
  {
    slug: "gaithersburg-md",
    fromPrice: 133.34,
    airportFares: {
      dca: { base: 133.34, allIn: 164.81 },
      iad: { base: 140.93, allIn: 174.19 },
      bwi: { base: 164.38, allIn: 203.18 },
    },
    city: "Gaithersburg MD",
    region: "Limo Service",
    hero: "/location car/gaithersburg md.webp",
    intro:
      "Gaithersburg anchors Montgomery County's biotech corridor — home to the National Institute of Standards and Technology (NIST) and AstraZeneca's Gaithersburg R&D campus — and Shine Limos is the Gaithersburg MD limo service its scientists, executives, and wedding parties book first. Our professional chauffeurs serve the RIO Washingtonian Center lakefront, Kentlands Mansion, and the I-270 corridor with luxury black car service, airport transfers, and hourly charters, every ride fixed-priced before you book.",
    highlights: [
      "NIST & AstraZeneca corporate travel specialists",
      "RIO Washingtonian Center evenings & lakefront dining arrivals",
      "Wedding chauffeurs at Kentlands Mansion",
      "Direct Gaithersburg airport transfers with flight tracking"
    ],
    landmarks: ["National Institute of Standards and Technology (NIST)", "AstraZeneca — Gaithersburg Campus", "Gaithersburg Marriott Washingtonian Center", "RIO Washingtonian Center", "Kentlands Mansion", "Seneca Creek State Park"],
    seoTitle: "Gaithersburg MD Limo & Black Car Service | Shine Limos",
    seoDesc:
      "Gaithersburg MD limo and black car service for NIST, AstraZeneca, and RIO Washingtonian Center — airport transfers, weddings, and corporate charters with professional chauffeurs.",
    guideSections: [
      {
        heading: "Gaithersburg at a glance",
        paragraphs: [
          "Gaithersburg is Montgomery County's science city. The National Institute of Standards and Technology (NIST) has its headquarters on Bureau Drive, and AstraZeneca's Gaithersburg campus — one of its six strategic R&D centers, with more than 4,600 professionals — anchors the I-270 biotech corridor. That concentration of federal labs and life-sciences employers makes Gaithersburg one of the busiest corporate chauffeur markets in Maryland.",
          "Evenings belong to RIO Washingtonian Center, the lakefront dining, shopping, and entertainment district with its AMC cinema, boardwalk, and paddle boats, and to Kentlands Mansion, the historic Georgian mansion that hosts weddings and receptions for up to about 150 guests. Seneca Creek State Park — 6,300 acres along Seneca Creek, with 90-acre Clopper Lake, 50-plus miles of trails, and the Winter Lights festival — is the city's green escape, and the Gaithersburg Marriott Washingtonian Center anchors the lakefront hotel scene."
        ]
      },
      {
        heading: "Airport transfers from Gaithersburg",
        paragraphs: [
          "Gaithersburg reaches all three airports on I-270: Dulles (IAD) is typically 35–50 minutes via the Beltway and the Dulles Toll Road, Reagan National (DCA) 38–60 minutes via the Beltway and the George Washington Parkway, and BWI 46–75 minutes via I-370, the Intercounty Connector (MD-200), and I-95. Your chauffeur tracks your flight in real time and adjusts automatically if you are delayed, at no extra charge, and every airport pickup includes 60 minutes of complimentary waiting counted from your flight's actual arrival.",
          "Meet & greet inside the terminal — your chauffeur waiting with a name sign and helping with luggage — is available for $20. Your exact fare is quoted instantly before you book and fixed when you book, so traffic never changes what you pay. Shine Limos has no office or counter inside any airport; your chauffeur meets you at the terminal as arranged with dispatch. Book online, call (202) 951-7172, or email booking@shinelimos.com — your card is charged 24 hours before pickup, and cancellation is free up to 24 hours before pickup."
        ]
      },
      {
        heading: "Hourly charters & events in Gaithersburg",
        paragraphs: [
          "Gaithersburg charters run from Kentlands Mansion weddings to NIST and AstraZeneca roadshows, RIO Washingtonian Center evenings, and multi-stop days across the I-270 corridor. Sedans and SUVs cover couples and small executive groups; the Executive Sprinter and party bus carry wedding parties and larger groups. Every charter starts at 2 hours, and the all-in hourly price includes gratuity and fees in one all-in price, with no separate gratuity or card fee added."
        ]
      }
    ],
    infoTables: [
      {
        title: "Getting to the airports from Gaithersburg",
        note: "Typical drive times outside rush hour. Weekday rush hour (roughly 6:30–9:30 AM inbound, 3:30–7:00 PM outbound) can add 20–40 minutes. Your fare is fixed when you book — traffic does not change what you pay.",
        headers: ["Destination", "Distance", "Typical drive", "Usual route"],
        rows: [
          ["Downtown Washington, DC", "About 23–26 miles", "33–50 min", "I-270 South → I-495 → Connecticut Ave"],
          ["Reagan National (DCA)", "About 26–30 miles", "38–60 min", "I-270 South → I-495 South → George Washington Parkway"],
          ["Dulles International (IAD)", "About 27–33 miles", "35–50 min", "I-270 South → I-495 → VA-267 West (Dulles Toll Road)"],
          ["Baltimore/Washington (BWI)", "About 39–45 miles", "46–75 min", "I-370 East → MD-200 East (ICC) → I-95 North"]
        ]
      },
      {
        title: "Hourly charters — start at 2 hours",
        note: "Ideal for multi-stop days, roadshows, and waiting between meetings. All-in hourly prices are one all-in price including gratuity and fees, with no separate gratuity or card fee added.",
        headers: ["Vehicle", "Hourly rate", "2 hours, all-in"],
        rows: [
          ["Executive Sedan", "$80 all-in/hr", "$160.00"],
          ["Luxury SUV", "$95 all-in/hr", "$190.00"],
          ["First Class", "$135.96 all-in/hr", "$271.92"],
          ["Executive Sprinter", "$171.81 all-in/hr", "$343.61"]
        ]
      }
    ],
    faqs: [
      {
        q: "How long is the drive from Gaithersburg to Dulles Airport?",
        a: "About 27–33 miles, typically 35–50 minutes outside rush hour via I-270 South and the Dulles Toll Road. Weekday mornings on I-270 can add 20–40 minutes, so we plan your pickup with that in mind. Your fare is fixed when you book — traffic does not change what you pay."
      },
      {
        q: "What if my flight is delayed?",
        a: "Your chauffeur tracks your flight in real time and adjusts automatically — a delayed landing does not leave you stranded, and you are not charged extra because your flight ran late. Just make sure your flight number is on the booking."
      },
      {
        q: "How much waiting time is included at the airport?",
        a: "60 minutes of complimentary waiting time on airport pickups, counted from your flight's actual arrival. That covers baggage claim and, for international arrivals, customs and immigration. After the complimentary hour, waiting time is $1 per minute."
      },
      {
        q: "Can I cancel or change my booking?",
        a: "Yes. Cancellation is free up to 24 hours before pickup, and your card is not charged until 24 hours before pickup. To change the date, time, or destination, call (202) 951-7172 or email booking@shinelimos.com and dispatch will adjust your booking."
      },
      {
        q: "How far in advance should I book?",
        a: "As soon as your flights are set — especially around holidays, early-morning departures, and major DC events. Same-day bookings are welcome with at least 1 hour's advance notice; call dispatch at (202) 951-7172 and we will confirm on the spot."
      }
    ]
  },
  {
    slug: "germantown-md",
    fromPrice: 141.06,
    airportFares: {
      dca: { base: 141.06, allIn: 174.35 },
      iad: { base: 148.64, allIn: 183.72 },
      bwi: { base: 172.10, allIn: 212.72 },
    },
    city: "Germantown MD",
    region: "Limo Service",
    hero: "/location car/germantown md.webp",
    intro:
      "Germantown is Montgomery County's upcounty hub — home to the U.S. Department of Energy's Germantown campus, BlackRock Center for the Arts, and the Maryland SoccerPlex — and Shine Limos is the Germantown MD limo service its federal teams, performers, and tournament families rely on. Our professional chauffeurs cover the I-270 corridor with luxury black car service, airport transfers, and hourly charters, every ride fixed-priced before you book, with flight tracking and 60 minutes of free airport waiting.",
    highlights: [
      "U.S. Department of Energy campus travel",
      "BlackRock Center for the Arts evenings",
      "Maryland SoccerPlex tournament & team transport",
      "Direct Germantown airport transfers with flight tracking"
    ],
    landmarks: ["Spark by Hilton Germantown Washington DC North", "BlackRock Center for the Arts", "Maryland SoccerPlex", "U.S. Department of Energy — Germantown Campus", "Montgomery College — Germantown Campus", "Seneca Creek State Park"],
    seoTitle: "Germantown MD Limo & Black Car Service | Shine Limos",
    seoDesc:
      "Germantown MD limo and black car service — airport transfers to DCA, IAD & BWI, DOE campus travel, weddings, and group charters with professional chauffeurs.",
    guideSections: [
      {
        heading: "Germantown at a glance",
        paragraphs: [
          "Germantown grew up around federal science and suburban scale. The U.S. Department of Energy's Germantown campus — one of the department's two administrative headquarters, at 19901 Germantown Road — is the town's largest employer, and Montgomery College's Germantown Campus, with its Pinkney Innovation Complex for Science and Technology, keeps a steady flow of students, faculty, and visiting researchers moving through town.",
          "Culture and sport fill the calendar: BlackRock Center for the Arts, a 30,000-plus-square-foot venue with two theaters, two galleries, and an outdoor stage, and the Maryland SoccerPlex in South Germantown Recreational Park, with 24 outdoor fields and a lighted 3,200-seat championship stadium that hosts youth tournaments all year. Seneca Creek State Park borders the town to the south, and the Spark by Hilton Germantown Washington DC North serves the I-270 corridor."
        ]
      },
      {
        heading: "Airport transfers from Germantown",
        paragraphs: [
          "Germantown reaches all three airports down I-270: Dulles (IAD) is typically 36–50 minutes via the Beltway and the Dulles Toll Road, Reagan National (DCA) 40–50 minutes via the Beltway and the George Washington Parkway, and BWI 50–60 minutes via the Intercounty Connector (MD-200) and I-95. Your chauffeur tracks your flight in real time and adjusts automatically if you are delayed, at no extra charge, and every airport pickup includes 60 minutes of complimentary waiting counted from your flight's actual arrival.",
          "Meet & greet inside the terminal — your chauffeur waiting with a name sign and helping with luggage — is available for $20. Your exact fare is quoted instantly before you book and fixed when you book, so traffic never changes what you pay. Shine Limos has no office or counter inside any airport; your chauffeur meets you at the terminal as arranged with dispatch. Book online, call (202) 951-7172, or email booking@shinelimos.com — your card is charged 24 hours before pickup, and cancellation is free up to 24 hours before pickup."
        ]
      },
      {
        heading: "Hourly charters & events in Germantown",
        paragraphs: [
          "Germantown charters cover SoccerPlex tournament weekends — the Executive Sprinter carries whole teams and their gear — DOE campus roadshows, BlackRock evenings, and weddings across upcounty Montgomery. Sedans and SUVs cover couples and small executive groups; the Sprinter and party bus carry larger parties. Every charter starts at 2 hours, and the all-in hourly price includes gratuity and fees in one all-in price, with no separate gratuity or card fee added."
        ]
      }
    ],
    infoTables: [
      {
        title: "Getting to the airports from Germantown",
        note: "Typical drive times outside rush hour. Weekday rush hour (roughly 6:30–9:30 AM inbound, 3:30–7:00 PM outbound) can add 20–40 minutes. Your fare is fixed when you book — traffic does not change what you pay.",
        headers: ["Destination", "Distance", "Typical drive", "Usual route"],
        rows: [
          ["Downtown Washington, DC", "About 26–31 miles", "40–45 min", "I-270 South → I-495 South"],
          ["Reagan National (DCA)", "About 30–33 miles", "40–50 min", "I-270 South → I-495 South → George Washington Parkway"],
          ["Dulles International (IAD)", "About 33–37 miles", "36–50 min", "I-270 South → I-495 West → VA-267 West (Dulles Toll Road)"],
          ["Baltimore/Washington (BWI)", "About 44–50 miles", "50–60 min", "I-270 South → MD-200 East (ICC) → I-95 North"]
        ]
      },
      {
        title: "Hourly charters — start at 2 hours",
        note: "Ideal for multi-stop days, roadshows, and waiting between meetings. All-in hourly prices are one all-in price including gratuity and fees, with no separate gratuity or card fee added.",
        headers: ["Vehicle", "Hourly rate", "2 hours, all-in"],
        rows: [
          ["Executive Sedan", "$80 all-in/hr", "$160.00"],
          ["Luxury SUV", "$95 all-in/hr", "$190.00"],
          ["First Class", "$135.96 all-in/hr", "$271.92"],
          ["Executive Sprinter", "$171.81 all-in/hr", "$343.61"]
        ]
      }
    ],
    faqs: [
      {
        q: "How long is the drive from Germantown to Dulles Airport?",
        a: "About 33–37 miles, typically 36–50 minutes outside rush hour via I-270 South and the Dulles Toll Road. Weekday mornings on I-270 can add 20–40 minutes, so we plan your pickup with that in mind. Your fare is fixed when you book — traffic does not change what you pay."
      },
      {
        q: "What if my flight is delayed?",
        a: "Your chauffeur tracks your flight in real time and adjusts automatically — a delayed landing does not leave you stranded, and you are not charged extra because your flight ran late. Just make sure your flight number is on the booking."
      },
      {
        q: "How much waiting time is included at the airport?",
        a: "60 minutes of complimentary waiting time on airport pickups, counted from your flight's actual arrival. That covers baggage claim and, for international arrivals, customs and immigration. After the complimentary hour, waiting time is $1 per minute."
      },
      {
        q: "Can I cancel or change my booking?",
        a: "Yes. Cancellation is free up to 24 hours before pickup, and your card is not charged until 24 hours before pickup. To change the date, time, or destination, call (202) 951-7172 or email booking@shinelimos.com and dispatch will adjust your booking."
      },
      {
        q: "Do you provide child car seats?",
        a: "Yes — a child car seat is available for $20. Mention it when you book so dispatch sends a vehicle with the seat fitted."
      }
    ]
  },
  {
    slug: "derwood-md",
    fromPrice: 127.20,
    airportFares: {
      dca: { base: 127.20, allIn: 157.22 },
      iad: { base: 134.79, allIn: 166.60 },
      bwi: { base: 155.49, allIn: 192.19 },
    },
    city: "Derwood MD",
    region: "Limo Service",
    hero: "/location car/derwood md.webp",
    intro:
      "Derwood is a quiet Montgomery County community just north of Rockville, off MD-355 and Redland Road near I-270 — and Shine Limos is the Derwood MD limo service its residents book for airport runs, weddings, and I-270 corridor travel. Our professional chauffeurs serve Derwood's Agricultural History Farm Park and Lake Needwood, and the Rockville and Gaithersburg hotels and venues minutes away, with luxury black car service, airport transfers, and hourly charters, every ride fixed-priced before you book.",
    highlights: [
      "Quiet Derwood pickups with Rockville–Gaithersburg reach",
      "Lake Needwood & farm-park weddings and events",
      "Direct Derwood airport transfers with flight tracking",
      "Hourly charters for I-270 corridor roadshows"
    ],
    landmarks: ["Agricultural History Farm Park", "Rock Creek Regional Park — Lake Needwood", "Adventist HealthCare Shady Grove Medical Center", "National Institute of Standards and Technology (NIST)", "Hilton Washington DC/Rockville Hotel & Executive Meeting Center", "Kentlands Mansion"],
    seoTitle: "Derwood MD Limo & Black Car Service | Shine Limos",
    seoDesc:
      "Derwood MD limo and black car service — airport transfers to DCA, IAD & BWI, weddings, and corporate charters with professional chauffeurs. Fixed fares, 60 minutes free airport waiting.",
    guideSections: [
      {
        heading: "Derwood at a glance",
        paragraphs: [
          "Derwood is a small unincorporated community (ZIP 20855) tucked between Rockville and Gaithersburg, and its two best-known places are both parks: Agricultural History Farm Park, a 455-acre Montgomery Parks farm park with a historic farmstead, animals, trails, and events, and Rock Creek Regional Park, whose 75-acre Lake Needwood offers boat rentals, 13 miles of trails, and Needwood Golf Course.",
          "Everything else Derwood needs is minutes away in the neighboring cities: Adventist HealthCare Shady Grove Medical Center and the Hilton Washington DC/Rockville Hotel & Executive Meeting Center in Rockville, and the National Institute of Standards and Technology (NIST) and Kentlands Mansion in Gaithersburg. There is no hotel inside Derwood itself, so guests usually stay in Rockville or Gaithersburg — and our chauffeurs cover the whole triangle."
        ]
      },
      {
        heading: "Airport transfers from Derwood",
        paragraphs: [
          "Derwood sits right on the I-270 corridor, so all three airports are straightforward: Dulles (IAD) is typically 35–40 minutes via I-270 South and the Dulles Toll Road, Reagan National (DCA) 30–37 minutes via the Beltway and the George Washington Parkway, and BWI about 45–55 minutes via the Intercounty Connector (MD-200) and I-95. Your chauffeur tracks your flight in real time and adjusts automatically if you are delayed, at no extra charge, and every airport pickup includes 60 minutes of complimentary waiting counted from your flight's actual arrival.",
          "Meet & greet inside the terminal — your chauffeur waiting with a name sign and helping with luggage — is available for $20. Your exact fare is quoted instantly before you book and fixed when you book, so traffic never changes what you pay. Shine Limos has no office or counter inside any airport; your chauffeur meets you at the terminal as arranged with dispatch. Book online, call (202) 951-7172, or email booking@shinelimos.com — your card is charged 24 hours before pickup, and cancellation is free up to 24 hours before pickup."
        ]
      },
      {
        heading: "Hourly charters & events in Derwood",
        paragraphs: [
          "Derwood charters run from farm-park weddings and Lake Needwood gatherings to Shady Grove hospital visits and I-270 corridor roadshows. Sedans and SUVs cover couples and small groups; the Executive Sprinter and party bus carry wedding parties and larger groups. Every charter starts at 2 hours, and the all-in hourly price includes gratuity and fees in one all-in price, with no separate gratuity or card fee added."
        ]
      }
    ],
    infoTables: [
      {
        title: "Getting to the airports from Derwood",
        note: "Typical drive times outside rush hour. Weekday rush hour (roughly 6:30–9:30 AM inbound, 3:30–7:00 PM outbound) can add 20–40 minutes. Your fare is fixed when you book — traffic does not change what you pay.",
        headers: ["Destination", "Distance", "Typical drive", "Usual route"],
        rows: [
          ["Downtown Washington, DC", "About 21–22 miles", "35–40 min", "I-270 South → I-495 → Wisconsin Ave / Connecticut Ave"],
          ["Reagan National (DCA)", "About 23 miles", "30–37 min", "I-270 South → I-495 South → George Washington Parkway"],
          ["Dulles International (IAD)", "About 30 miles", "35–40 min", "I-270 South → I-495 West → VA-267 West (Dulles Toll Road)"],
          ["Baltimore/Washington (BWI)", "About 37–40 miles", "45–55 min", "MD-200 East (ICC) → I-95 North → I-195 East"]
        ]
      },
      {
        title: "Hourly charters — start at 2 hours",
        note: "Ideal for multi-stop days, roadshows, and waiting between meetings. All-in hourly prices are one all-in price including gratuity and fees, with no separate gratuity or card fee added.",
        headers: ["Vehicle", "Hourly rate", "2 hours, all-in"],
        rows: [
          ["Executive Sedan", "$80 all-in/hr", "$160.00"],
          ["Luxury SUV", "$95 all-in/hr", "$190.00"],
          ["First Class", "$135.96 all-in/hr", "$271.92"],
          ["Executive Sprinter", "$171.81 all-in/hr", "$343.61"]
        ]
      }
    ],
    faqs: [
      {
        q: "How long is the drive from Derwood to Dulles Airport?",
        a: "About 30 miles, typically 35–40 minutes outside rush hour via I-270 South and the Dulles Toll Road. Weekday mornings on I-270 can add 20–40 minutes, so we plan your pickup with that in mind. Your fare is fixed when you book — traffic does not change what you pay."
      },
      {
        q: "What if my flight is delayed?",
        a: "Your chauffeur tracks your flight in real time and adjusts automatically — a delayed landing does not leave you stranded, and you are not charged extra because your flight ran late. Just make sure your flight number is on the booking."
      },
      {
        q: "How much waiting time is included at the airport?",
        a: "60 minutes of complimentary waiting time on airport pickups, counted from your flight's actual arrival. That covers baggage claim and, for international arrivals, customs and immigration. After the complimentary hour, waiting time is $1 per minute."
      },
      {
        q: "Can I cancel or change my booking?",
        a: "Yes. Cancellation is free up to 24 hours before pickup, and your card is not charged until 24 hours before pickup. To change the date, time, or destination, call (202) 951-7172 or email booking@shinelimos.com and dispatch will adjust your booking."
      },
      {
        q: "How far in advance should I book?",
        a: "As soon as your flights are set — especially around holidays, early-morning departures, and major DC events. Same-day bookings are welcome with at least 1 hour's advance notice; call dispatch at (202) 951-7172 and we will confirm on the spot."
      }
    ]
  },
  {
    slug: "boyds-md",
    fromPrice: 146.16,
    airportFares: {
      dca: { base: 146.16, allIn: 180.65 },
      iad: { base: 153.75, allIn: 190.04 },
      bwi: { base: 177.21, allIn: 219.03 },
    },
    city: "Boyds MD",
    region: "Limo Service",
    hero: "/location car/boyds md.webp",
    intro:
      "Boyds is a small rural community in Montgomery County's Agricultural Reserve, west of I-270 — and Shine Limos is the Boyds MD limo service its farm-wedding couples, distillery visitors, and SoccerPlex families book first. Our professional chauffeurs serve Black Hill Regional Park on Little Seneca Lake, Song Dog Farm Distillery, and the Maryland SoccerPlex with luxury black car service, airport transfers, and hourly charters, every ride fixed-priced before you book.",
    highlights: [
      "Agricultural Reserve weddings & farm venues",
      "Black Hill Regional Park & Little Seneca Lake outings",
      "Maryland SoccerPlex team & tournament transport",
      "Direct Boyds airport transfers with flight tracking"
    ],
    landmarks: ["Black Hill Regional Park", "Maryland SoccerPlex", "Song Dog Farm Distillery", "Boyds Negro School", "Fairfield by Marriott Inn & Suites Germantown Gaithersburg", "Little Bennett Golf Course"],
    seoTitle: "Boyds MD Limo & Black Car Service | Shine Limos",
    seoDesc:
      "Boyds MD limo and black car service — airport transfers to DCA, IAD & BWI, farm weddings, and group charters with professional chauffeurs. Fixed fares, 60 minutes free airport waiting.",
    guideSections: [
      {
        heading: "Boyds at a glance",
        paragraphs: [
          "Boyds keeps Montgomery County's rural character. Black Hill Regional Park covers more than 2,000 acres on the 505-acre Little Seneca Lake, with trails, boat rentals, picnic shelters, and a Discovery Center, and Song Dog Farm Distillery — a farm-to-bottle distillery and tasting room on a 29-acre farm — opened in October 2025. The Boyds Negro School, a one-room schoolhouse from 1896, is a Maryland Historic Site restored by the Boyds Historical Society.",
          "Tournament weekends belong to the Maryland SoccerPlex, the 24-field complex in South Germantown Recreational Park that carries a Boyds mailing address, and golfers head to Little Bennett Golf Course in nearby Clarksburg. There is no hotel in Boyds itself — the nearest is the Fairfield by Marriott Inn & Suites in Germantown, about four miles east — and our chauffeurs cover the whole Boyds–Germantown–Clarksburg triangle."
        ]
      },
      {
        heading: "Airport transfers from Boyds",
        paragraphs: [
          "Boyds reaches the airports via MD-117 east to I-270 South: Dulles (IAD) is typically 45–55 minutes via the Dulles Toll Road, Reagan National (DCA) 45–60 minutes via the Beltway and the George Washington Parkway, and BWI 55–65 minutes via the Beltway and I-95, or the Intercounty Connector (MD-200). Your chauffeur tracks your flight in real time and adjusts automatically if you are delayed, at no extra charge, and every airport pickup includes 60 minutes of complimentary waiting counted from your flight's actual arrival.",
          "Meet & greet inside the terminal — your chauffeur waiting with a name sign and helping with luggage — is available for $20. Your exact fare is quoted instantly before you book and fixed when you book, so traffic never changes what you pay. Shine Limos has no office or counter inside any airport; your chauffeur meets you at the terminal as arranged with dispatch. Book online, call (202) 951-7172, or email booking@shinelimos.com — your card is charged 24 hours before pickup, and cancellation is free up to 24 hours before pickup."
        ]
      },
      {
        heading: "Hourly charters & events in Boyds",
        paragraphs: [
          "Boyds charters run from farm weddings and distillery tastings to SoccerPlex tournament weekends — the Executive Sprinter carries whole teams and their gear — and golf outings at Little Bennett. Sedans and SUVs cover couples and small groups; the Sprinter and party bus carry larger parties. Every charter starts at 2 hours, and the all-in hourly price includes gratuity and fees in one all-in price, with no separate gratuity or card fee added."
        ]
      }
    ],
    infoTables: [
      {
        title: "Getting to the airports from Boyds",
        note: "Typical drive times outside rush hour. Weekday rush hour (roughly 6:30–9:30 AM inbound, 3:30–7:00 PM outbound) can add 20–40 minutes. Your fare is fixed when you book — traffic does not change what you pay.",
        headers: ["Destination", "Distance", "Typical drive", "Usual route"],
        rows: [
          ["Downtown Washington, DC", "About 28–30 miles", "40–50 min", "MD-117 East → I-270 South → I-495"],
          ["Reagan National (DCA)", "About 31–35 miles", "45–60 min", "MD-117 East → I-270 South → I-495 South → George Washington Parkway"],
          ["Dulles International (IAD)", "About 38–39 miles", "45–55 min", "MD-117 East → I-270 South → VA-267 West (Dulles Toll Road)"],
          ["Baltimore/Washington (BWI)", "About 46 miles", "55–65 min", "MD-117 East → I-270 South → I-495 East → I-95 North"]
        ]
      },
      {
        title: "Hourly charters — start at 2 hours",
        note: "Ideal for multi-stop days, roadshows, and waiting between meetings. All-in hourly prices are one all-in price including gratuity and fees, with no separate gratuity or card fee added.",
        headers: ["Vehicle", "Hourly rate", "2 hours, all-in"],
        rows: [
          ["Executive Sedan", "$80 all-in/hr", "$160.00"],
          ["Luxury SUV", "$95 all-in/hr", "$190.00"],
          ["First Class", "$135.96 all-in/hr", "$271.92"],
          ["Executive Sprinter", "$171.81 all-in/hr", "$343.61"]
        ]
      }
    ],
    faqs: [
      {
        q: "How long is the drive from Boyds to Dulles Airport?",
        a: "About 38–39 miles, typically 45–55 minutes outside rush hour via MD-117 east to I-270 South and the Dulles Toll Road. Weekday mornings on I-270 can add 20–40 minutes, so we plan your pickup with that in mind. Your fare is fixed when you book — traffic does not change what you pay."
      },
      {
        q: "What if my flight is delayed?",
        a: "Your chauffeur tracks your flight in real time and adjusts automatically — a delayed landing does not leave you stranded, and you are not charged extra because your flight ran late. Just make sure your flight number is on the booking."
      },
      {
        q: "How much waiting time is included at the airport?",
        a: "60 minutes of complimentary waiting time on airport pickups, counted from your flight's actual arrival. That covers baggage claim and, for international arrivals, customs and immigration. After the complimentary hour, waiting time is $1 per minute."
      },
      {
        q: "Can I cancel or change my booking?",
        a: "Yes. Cancellation is free up to 24 hours before pickup, and your card is not charged until 24 hours before pickup. To change the date, time, or destination, call (202) 951-7172 or email booking@shinelimos.com and dispatch will adjust your booking."
      },
      {
        q: "Do you provide child car seats?",
        a: "Yes — a child car seat is available for $20. Mention it when you book so dispatch sends a vehicle with the seat fitted."
      }
    ]
  },
  {
    slug: "burtonsville-md",
    fromPrice: 114.86,
    airportFares: {
      dca: { base: 134.77, allIn: 166.57 },
      iad: { base: 153.28, allIn: 189.46 },
      bwi: { base: 114.86, allIn: 141.96 },
    },
    city: "Burtonsville MD",
    region: "Limo Service",
    hero: "/location car/burtonsville md.webp",
    intro:
      "Burtonsville is a Montgomery County community where US-29 meets MD-198, between Silver Spring and Laurel — and Shine Limos is the Burtonsville MD limo service its families, Johns Hopkins APL travelers, and event guests rely on. Our professional chauffeurs serve Fairland Recreational Park, the Praisner Community Recreation Center, and Burtonsville Town Square with luxury black car service, airport transfers, and hourly charters, every ride fixed-priced before you book.",
    highlights: [
      "Fairland Park & community-center event transport",
      "Johns Hopkins APL & Laurel-area corporate travel",
      "Direct Burtonsville airport transfers with flight tracking",
      "Hourly charters for US-29 corridor roadshows"
    ],
    landmarks: ["Fairland Recreational Park", "Marilyn J. Praisner Community Recreation Center", "Burtonsville Town Square", "National Capital Trolley Museum", "Johns Hopkins University Applied Physics Laboratory", "Brookside Gardens"],
    seoTitle: "Burtonsville MD Limo & Black Car Service | Shine Limos",
    seoDesc:
      "Burtonsville MD limo and black car service — airport transfers to BWI, DCA & IAD, corporate travel, and group charters with professional chauffeurs.",
    guideSections: [
      {
        heading: "Burtonsville at a glance",
        paragraphs: [
          "Burtonsville sits at the crossroads of US-29 (Columbia Pike) and MD-198 (Sandy Spring Road) in eastern Montgomery County. Fairland Recreational Park — a 322-acre county park with trails, sports fields, playgrounds, and a mountain-bike skills park — is the community's backyard, and the Marilyn J. Praisner Community Recreation Center hosts fitness, classes, and events. Burtonsville Town Square, anchored by Giant Food, is the local shopping hub.",
          "The big draws are just beyond town: the National Capital Trolley Museum in Colesville, about five miles away, runs historic streetcars with rides; Johns Hopkins University Applied Physics Laboratory (APL) in Laurel, about four to five miles east, employs more than 8,800 people; and Brookside Gardens in Wheaton/Silver Spring, about seven to eight miles southwest, is a 54-acre public botanical garden. Burtonsville has no hotel of its own — guests usually stay in Silver Spring (White Oak) or Laurel, both minutes away."
        ]
      },
      {
        heading: "Airport transfers from Burtonsville",
        paragraphs: [
          "Burtonsville is the closest town in this batch to BWI: the airport is typically 25–40 minutes via the Intercounty Connector (MD-200) and I-95, while Reagan National (DCA) is 35–50 minutes via US-29 and the Beltway, and Dulles (IAD) 45–60 minutes via the Intercounty Connector, I-270 South, and the Dulles Toll Road. Your chauffeur tracks your flight in real time and adjusts automatically if you are delayed, at no extra charge, and every airport pickup includes 60 minutes of complimentary waiting counted from your flight's actual arrival.",
          "Meet & greet inside the terminal — your chauffeur waiting with a name sign and helping with luggage — is available for $20. Your exact fare is quoted instantly before you book and fixed when you book, so traffic never changes what you pay. Shine Limos has no office or counter inside any airport; your chauffeur meets you at the terminal as arranged with dispatch. Book online, call (202) 951-7172, or email booking@shinelimos.com — your card is charged 24 hours before pickup, and cancellation is free up to 24 hours before pickup."
        ]
      },
      {
        heading: "Hourly charters & events in Burtonsville",
        paragraphs: [
          "Burtonsville charters run from APL roadshows and Fairland Park tournaments — the Executive Sprinter carries whole teams — to Trolley Museum outings, Brookside Gardens visits, and weddings in nearby Laurel and Silver Spring. Sedans and SUVs cover couples and small groups; the Sprinter and party bus carry larger parties. Every charter starts at 2 hours, and the all-in hourly price includes gratuity and fees in one all-in price, with no separate gratuity or card fee added."
        ]
      }
    ],
    infoTables: [
      {
        title: "Getting to the airports from Burtonsville",
        note: "Typical drive times outside rush hour. Weekday rush hour (roughly 6:30–9:30 AM inbound, 3:30–7:00 PM outbound) can add 20–40 minutes. Your fare is fixed when you book — traffic does not change what you pay.",
        headers: ["Destination", "Distance", "Typical drive", "Usual route"],
        rows: [
          ["Downtown Washington, DC", "About 17–18 miles", "30–35 min", "US-29 South → I-495"],
          ["Reagan National (DCA)", "About 21–24 miles", "35–50 min", "US-29 South → I-495 → I-395 / George Washington Parkway"],
          ["Dulles International (IAD)", "About 32–40 miles", "45–60 min", "MD-200 West (ICC) → I-270 South → VA-267 West (Dulles Toll Road)"],
          ["Baltimore/Washington (BWI)", "About 20–25 miles", "25–40 min", "MD-200 East (ICC) → I-95 North → MD-295 North"]
        ]
      },
      {
        title: "Hourly charters — start at 2 hours",
        note: "Ideal for multi-stop days, roadshows, and waiting between meetings. All-in hourly prices are one all-in price including gratuity and fees, with no separate gratuity or card fee added.",
        headers: ["Vehicle", "Hourly rate", "2 hours, all-in"],
        rows: [
          ["Executive Sedan", "$80 all-in/hr", "$160.00"],
          ["Luxury SUV", "$95 all-in/hr", "$190.00"],
          ["First Class", "$135.96 all-in/hr", "$271.92"],
          ["Executive Sprinter", "$171.81 all-in/hr", "$343.61"]
        ]
      }
    ],
    faqs: [
      {
        q: "How long is the drive from Burtonsville to Dulles Airport?",
        a: "About 32–40 miles, typically 45–60 minutes outside rush hour via the Intercounty Connector (MD-200) and I-270 South, then the Dulles Toll Road. Weekday mornings can add 20–40 minutes, so we plan your pickup with that in mind. Your fare is fixed when you book — traffic does not change what you pay."
      },
      {
        q: "What if my flight is delayed?",
        a: "Your chauffeur tracks your flight in real time and adjusts automatically — a delayed landing does not leave you stranded, and you are not charged extra because your flight ran late. Just make sure your flight number is on the booking."
      },
      {
        q: "How much waiting time is included at the airport?",
        a: "60 minutes of complimentary waiting time on airport pickups, counted from your flight's actual arrival. That covers baggage claim and, for international arrivals, customs and immigration. After the complimentary hour, waiting time is $1 per minute."
      },
      {
        q: "Can I cancel or change my booking?",
        a: "Yes. Cancellation is free up to 24 hours before pickup, and your card is not charged until 24 hours before pickup. To change the date, time, or destination, call (202) 951-7172 or email booking@shinelimos.com and dispatch will adjust your booking."
      },
      {
        q: "How far in advance should I book?",
        a: "As soon as your flights are set — especially around holidays, early-morning departures, and major DC events. Same-day bookings are welcome with at least 1 hour's advance notice; call dispatch at (202) 951-7172 and we will confirm on the spot."
      }
    ]
  },
  {
    slug: "laurel-md",
    fromPrice: 96.40,
    airportFares: {
      dca: { base: 123.93, allIn: 153.18 },
      iad: { base: 164.07, allIn: 202.79 },
      bwi: { base: 96.40, allIn: 119.15 },
    },
    city: "Laurel MD",
    region: "Limo Service",
    hero: "/location car/laurel md.webp",
    intro:
      "Laurel sits between Washington and Baltimore on the Baltimore–Washington Parkway — and Shine Limos is the Laurel MD limo service its Johns Hopkins APL teams, wedding parties, and race-day guests book first. Our professional chauffeurs serve Montpelier Mansion, Laurel Park, and the DoubleTree by Hilton with luxury black car service, airport transfers, and hourly charters, every ride fixed-priced before you book, with flight tracking and 60 minutes of free airport waiting.",
    highlights: [
      "Johns Hopkins APL corporate travel",
      "Laurel Park & Montpelier Mansion event chauffeurs",
      "Closest limo service to BWI from the DC side",
      "Direct Laurel airport transfers with flight tracking"
    ],
    landmarks: ["Laurel Park", "Montpelier Mansion", "Johns Hopkins University Applied Physics Laboratory", "DoubleTree by Hilton Hotel Laurel", "Patuxent Research Refuge — National Wildlife Visitor Center", "Laurel Museum"],
    seoTitle: "Laurel MD Limo & Black Car Service | Shine Limos",
    seoDesc:
      "Laurel MD limo and black car service — BWI in 20–30 minutes, plus DCA and IAD transfers, APL corporate travel, and weddings with professional chauffeurs.",
    guideSections: [
      {
        heading: "Laurel at a glance",
        paragraphs: [
          "Laurel is the Parkway city: halfway between Washington and Baltimore, built on the Baltimore–Washington Parkway and the MARC line. Its anchor employer is the Johns Hopkins University Applied Physics Laboratory (APL), a Navy-sponsored research center with more than 8,800 employees on Johns Hopkins Road, and its grandest address is Montpelier Mansion, a Georgian plantation house from about 1781–1785 and a National Historic Landmark that hosts weddings and events on 70 acres.",
          "Laurel Park is Maryland thoroughbred racing's historic home — the track opened in 1911 — and the DoubleTree by Hilton Hotel Laurel, with 208 rooms and meeting space for up to 300, anchors the I-95 corridor hotel scene. The Patuxent Research Refuge's National Wildlife Visitor Center opens 12,841 acres of trails, lakes, and exhibits, and the Laurel Museum, in an 1840s mill house on Main Street, tells the city's story."
        ]
      },
      {
        heading: "Airport transfers from Laurel",
        paragraphs: [
          "Laurel is the closest town in this batch to BWI: the airport is typically 20–30 minutes via the Baltimore–Washington Parkway (MD-295) North, while Reagan National (DCA) is 35–50 minutes via the Parkway and the Beltway, and Dulles (IAD) 45–60 minutes via I-95 South, the Beltway, and the Dulles Access Road. Your chauffeur tracks your flight in real time and adjusts automatically if you are delayed, at no extra charge, and every airport pickup includes 60 minutes of complimentary waiting counted from your flight's actual arrival.",
          "Meet & greet inside the terminal — your chauffeur waiting with a name sign and helping with luggage — is available for $20. Your exact fare is quoted instantly before you book and fixed when you book, so traffic never changes what you pay. Shine Limos has no office or counter inside any airport; your chauffeur meets you at the terminal as arranged with dispatch. Book online, call (202) 951-7172, or email booking@shinelimos.com — your card is charged 24 hours before pickup, and cancellation is free up to 24 hours before pickup."
        ]
      },
      {
        heading: "Hourly charters & events in Laurel",
        paragraphs: [
          "Laurel charters run from Montpelier Mansion weddings and Laurel Park events to APL roadshows, DoubleTree conferences, and Patuxent Research Refuge outings. Sedans and SUVs cover couples and small groups; the Executive Sprinter and party bus carry wedding parties and larger groups. Every charter starts at 2 hours, and the all-in hourly price includes gratuity and fees in one all-in price, with no separate gratuity or card fee added."
        ]
      }
    ],
    infoTables: [
      {
        title: "Getting to the airports from Laurel",
        note: "Typical drive times outside rush hour. Weekday rush hour (roughly 6:30–9:30 AM inbound, 3:30–7:00 PM outbound) can add 20–40 minutes. Your fare is fixed when you book — traffic does not change what you pay.",
        headers: ["Destination", "Distance", "Typical drive", "Usual route"],
        rows: [
          ["Downtown Washington, DC", "About 20 miles", "27–35 min", "MD-295 South (BW Parkway) → I-495"],
          ["Reagan National (DCA)", "About 24–27 miles", "35–50 min", "MD-295 South (BW Parkway) → I-495 → I-395 / George Washington Parkway"],
          ["Dulles International (IAD)", "About 38–45 miles", "45–60 min", "I-95 South → I-495 West → Dulles Access Road"],
          ["Baltimore/Washington (BWI)", "About 14–15 miles", "20–30 min", "MD-295 North (BW Parkway)"]
        ]
      },
      {
        title: "Hourly charters — start at 2 hours",
        note: "Ideal for multi-stop days, roadshows, and waiting between meetings. All-in hourly prices are one all-in price including gratuity and fees, with no separate gratuity or card fee added.",
        headers: ["Vehicle", "Hourly rate", "2 hours, all-in"],
        rows: [
          ["Executive Sedan", "$80 all-in/hr", "$160.00"],
          ["Luxury SUV", "$95 all-in/hr", "$190.00"],
          ["First Class", "$135.96 all-in/hr", "$271.92"],
          ["Executive Sprinter", "$171.81 all-in/hr", "$343.61"]
        ]
      }
    ],
    faqs: [
      {
        q: "How long is the drive from Laurel to Dulles Airport?",
        a: "About 38–45 miles, typically 45–60 minutes outside rush hour via I-95 South, the Capital Beltway, and the Dulles Access Road. Weekday mornings can add 20–40 minutes, so we plan your pickup with that in mind. Your fare is fixed when you book — traffic does not change what you pay."
      },
      {
        q: "What if my flight is delayed?",
        a: "Your chauffeur tracks your flight in real time and adjusts automatically — a delayed landing does not leave you stranded, and you are not charged extra because your flight ran late. Just make sure your flight number is on the booking."
      },
      {
        q: "How much waiting time is included at the airport?",
        a: "60 minutes of complimentary waiting time on airport pickups, counted from your flight's actual arrival. That covers baggage claim and, for international arrivals, customs and immigration. After the complimentary hour, waiting time is $1 per minute."
      },
      {
        q: "Can I cancel or change my booking?",
        a: "Yes. Cancellation is free up to 24 hours before pickup, and your card is not charged until 24 hours before pickup. To change the date, time, or destination, call (202) 951-7172 or email booking@shinelimos.com and dispatch will adjust your booking."
      },
      {
        q: "Do you provide child car seats?",
        a: "Yes — a child car seat is available for $20. Mention it when you book so dispatch sends a vehicle with the seat fitted."
      }
    ]
  },
  {
    slug: "columbia-md",
    fromPrice: 103.07,
    airportFares: {
      dca: { base: 154.10, allIn: 190.47 },
      iad: { base: 174.65, allIn: 215.87 },
      bwi: { base: 103.07, allIn: 127.39 },
    },
    city: "Columbia MD",
    region: "Limo Service",
    hero: "/location car/columbia md.webp",
    intro:
      "Columbia is Howard County's planned community, sitting between Baltimore and Washington, DC — and Shine Limos is its local limo and black car service. Our professional chauffeurs run airport transfers to BWI, Reagan National and Dulles, plus hourly charters for concerts, weddings and corporate travel across Town Center and the Route 29 corridor.",
    highlights: [
      "BWI just 15 miles away — 20–30 minutes",
      "Concert nights at Merriweather Post Pavilion",
      "Corporate & hotel pickups across Town Center",
      "24/7 dispatch for early flights & late arrivals"
    ],
    landmarks: ["Merriweather Post Pavilion", "The Mall in Columbia", "Merriweather Lakehouse", "Lake Kittamaqundi", "DoubleTree by Hilton Columbia", "Toby's Dinner Theatre"],
    seoTitle: "Columbia MD Limo & Black Car Service | Shine Limos",
    seoDesc:
      "Columbia MD limo and black car service — airport transfers to BWI, DCA and Dulles with a professional chauffeur. Fixed fares quoted instantly, 24/7.",
    guideSections: [
      {
        heading: "Columbia MD at a glance",
        paragraphs: [
          "Columbia is a planned community built in the 1960s in Howard County, halfway between Baltimore and Washington, DC. Its Town Center gathers the area's hotels, restaurants and offices around Lake Kittamaqundi, with Merriweather Post Pavilion — one of the region's best-known outdoor concert venues — drawing crowds all summer. Corporate campuses line the Route 29 and I-95 corridor, and the Mall in Columbia anchors shopping for the whole county.",
          "Our chauffeurs know Columbia's villages, hotels and office parks by name, from the Merriweather Lakehouse on the lake to the DoubleTree and the hotels along Little Patuxent Parkway. Whether you are heading to a concert, a wedding, a client meeting or the airport, your car arrives early, your chauffeur handles the bags, and your fare is fixed before you book."
        ]
      },
      {
        heading: "Airport transfers from Columbia MD",
        paragraphs: [
          "BWI is Columbia's home airport — about 15 miles away, typically 20–30 minutes via MD-175 and I-95. Reagan National is about 37 miles, usually 45–60 minutes down I-95 and the Beltway, and Dulles is about 48 miles, typically 55–65 minutes. Your chauffeur tracks your flight in real time, so an early arrival or a delay changes nothing on your end.",
          "Every airport pickup includes 60 minutes of free waiting from your actual arrival, then $1 per minute after that. Add a meet & greet for $20 and your chauffeur will be waiting inside the terminal with a name sign. Your exact fare is quoted instantly when you book — fixed pricing, no surge, and no change for traffic."
        ]
      },
      {
        heading: "Hourly charters & events in Columbia MD",
        paragraphs: [
          "Book a chauffeur by the hour for concert nights at Merriweather Post Pavilion, weddings at Town Center hotels, and corporate roadshows across Howard County. Hourly charters start at 2 hours, and an Executive Sprinter or party bus carries larger groups in one vehicle. Your chauffeur stays with you between stops, so nobody waits for a rideshare at the end of the night.",
          "Tell us your plan when you book — venues, times, and headcount — and we will match the vehicle to the day. Sedans suit couples and solo travelers; the Luxury SUV and Mercedes S-Class suit executives; the Sprinter suits wedding parties and teams."
        ]
      }
    ],
    infoTables: [
      {
        title: "Getting to the airports from Columbia MD",
        note: "Typical drive times outside rush hour. Weekday rush hour (roughly 6:30–9:30 AM inbound, 3:30–7:00 PM outbound) can add 20–40 minutes. Your fare is fixed when you book — traffic does not change what you pay.",
        headers: ["Destination", "Distance", "Typical drive", "Usual route"],
        rows: [
          ["Downtown Washington, DC", "About 31 miles", "45–55 min", "I-95 South → MD-295 South"],
          ["Reagan National (DCA)", "About 37 miles", "45–60 min", "I-95 South → I-495 South → MD-295 South"],
          ["Dulles International (IAD)", "About 48 miles", "55–65 min", "I-95 South → I-495 West → VA-267 West"],
          ["Baltimore/Washington (BWI)", "About 15 miles", "20–30 min", "MD-175 East → I-95 North"]
        ]
      },
      {
        title: "Hourly charters — start at 2 hours",
        note: "Ideal for multi-stop days, roadshows, and waiting between meetings. All-in hourly prices are one all-in price including gratuity and fees, with no separate gratuity or card fee added.",
        headers: ["Vehicle", "Hourly rate", "2 hours, all-in"],
        rows: [
          ["Executive Sedan", "$80 all-in/hr", "$160.00"],
          ["Luxury SUV", "$95 all-in/hr", "$190.00"],
          ["First Class", "$135.96 all-in/hr", "$271.92"],
          ["Executive Sprinter", "$171.81 all-in/hr", "$343.61"]
        ]
      }
    ],
    faqs: [
      {
        q: "How long is the drive from Columbia to BWI Airport?",
        a: "About 15 miles — typically 20–30 minutes via MD-175 and I-95 outside rush hour. BWI is the closest of the three major airports to Columbia; Reagan National is about 37 miles (45–60 minutes) and Dulles is about 48 miles (55–65 minutes)."
      },
      {
        q: "What happens if my flight is delayed?",
        a: "Your chauffeur tracks your flight in real time and adjusts automatically — a delay costs you nothing extra. Just share your flight number when you book, and we follow your actual arrival."
      },
      {
        q: "How long will my chauffeur wait at the airport?",
        a: "Airport pickups include 60 minutes of free waiting from your actual arrival. After that, waiting is $1 per minute."
      },
      {
        q: "Can I cancel or change my booking?",
        a: "You can cancel or change free of charge up to 24 hours before pickup. Your card is charged 24 hours before pickup. To change a booking, call (202) 951-7172 or email booking@shinelimos.com."
      },
      {
        q: "Do you provide child seats?",
        a: "Yes — a child seat is available for $20. Mention it when you book so your chauffeur brings the right seat."
      }
    ]
  },
  {
    slug: "greenbelt-md",
    fromPrice: 105.02,
    airportFares: {
      dca: { base: 105.02, allIn: 129.80 },
      iad: { base: 155.28, allIn: 191.93 },
      bwi: { base: 111.85, allIn: 138.25 },
    },
    city: "Greenbelt MD",
    region: "Limo Service",
    hero: "/location car/greenbelt md.webp",
    intro:
      "Greenbelt is Prince George's County's planned community and the home of NASA's Goddard Space Flight Center — and Shine Limos is its local limo and black car service. Our professional chauffeurs run airport transfers to Reagan National, BWI and Dulles, plus hourly charters for NASA visitors, federal contractors and families across Greenbelt and the Baltimore–Washington Parkway corridor.",
    highlights: [
      "NASA Goddard & federal contractor travel",
      "DCA 17 miles away — 30–45 minutes",
      "Greenbelt Metro station pickups",
      "24/7 dispatch for early flights & late arrivals"
    ],
    landmarks: ["NASA Goddard Space Flight Center", "Greenbelt Park", "Greenbelt Metro station", "Hilton Garden Inn Washington DC/Greenbelt", "Holiday Inn Washington DC–Greenbelt", "Beltway Plaza Mall"],
    seoTitle: "Greenbelt MD Limo & Black Car Service | Shine Limos",
    seoDesc:
      "Greenbelt MD limo and black car service — airport transfers to DCA, BWI and Dulles with a professional chauffeur. Fixed fares quoted instantly, 24/7.",
    guideSections: [
      {
        heading: "Greenbelt MD at a glance",
        paragraphs: [
          "Greenbelt is one of America's first planned communities, built in the 1930s between Washington and Baltimore, and it still feels like it: garden apartments, wooded trails and a historic town center around Roosevelt Center. Its anchor is NASA's Goddard Space Flight Center, whose scientists, engineers and visiting researchers keep a steady flow of business travel through the city — along with the federal contractors and offices along the Baltimore–Washington Parkway.",
          "Greenbelt Park, a wooded national park on the city's edge, and the Greenbelt Metro station on the Green Line put downtown DC within easy reach, while hotels like the Hilton Garden Inn and the Holiday Inn Washington DC–Greenbelt host visitors year-round. Our chauffeurs cover the whole city — Goddard, the Metro station, the hotels on Greenbelt Road and the neighborhoods off the Parkway."
        ]
      },
      {
        heading: "Airport transfers from Greenbelt MD",
        paragraphs: [
          "Reagan National is Greenbelt's closest airport — about 17 miles, typically 30–45 minutes down the Baltimore–Washington Parkway. BWI is about 21 miles north, usually 25–35 minutes, and Dulles is about 38 miles west, typically 45–60 minutes across the Beltway. Your chauffeur tracks your flight in real time, so delays and early arrivals are handled before you land.",
          "Every airport pickup includes 60 minutes of free waiting from your actual arrival, then $1 per minute after that. Add a meet & greet for $20 and your chauffeur will be waiting inside the terminal with a name sign. Your exact fare is quoted instantly when you book — fixed pricing, no surge, and no change for traffic."
        ]
      },
      {
        heading: "Hourly charters & events in Greenbelt MD",
        paragraphs: [
          "Book a chauffeur by the hour for NASA and contractor visits, university events at the nearby University of Maryland, weddings and family celebrations. Hourly charters start at 2 hours, and an Executive Sprinter carries teams and larger groups in one vehicle. Your chauffeur stays with you between stops, so a multi-stop day runs on your schedule, not a rideshare's."
        ]
      }
    ],
    infoTables: [
      {
        title: "Getting to the airports from Greenbelt MD",
        note: "Typical drive times outside rush hour. Weekday rush hour (roughly 6:30–9:30 AM inbound, 3:30–7:00 PM outbound) can add 20–40 minutes. Your fare is fixed when you book — traffic does not change what you pay.",
        headers: ["Destination", "Distance", "Typical drive", "Usual route"],
        rows: [
          ["Downtown Washington, DC", "About 13 miles", "25–35 min", "MD-295 South → US-50 West"],
          ["Reagan National (DCA)", "About 17 miles", "30–45 min", "MD-295 South → I-295 South"],
          ["Dulles International (IAD)", "About 38 miles", "45–60 min", "I-495 West → VA-267 West"],
          ["Baltimore/Washington (BWI)", "About 21 miles", "25–35 min", "MD-295 North"]
        ]
      },
      {
        title: "Hourly charters — start at 2 hours",
        note: "Ideal for multi-stop days, roadshows, and waiting between meetings. All-in hourly prices are one all-in price including gratuity and fees, with no separate gratuity or card fee added.",
        headers: ["Vehicle", "Hourly rate", "2 hours, all-in"],
        rows: [
          ["Executive Sedan", "$80 all-in/hr", "$160.00"],
          ["Luxury SUV", "$95 all-in/hr", "$190.00"],
          ["First Class", "$135.96 all-in/hr", "$271.92"],
          ["Executive Sprinter", "$171.81 all-in/hr", "$343.61"]
        ]
      }
    ],
    faqs: [
      {
        q: "How long is the drive from Greenbelt to Reagan National Airport?",
        a: "About 17 miles — typically 30–45 minutes via the Baltimore–Washington Parkway outside rush hour. BWI is about 21 miles (25–35 minutes) and Dulles is about 38 miles (45–60 minutes)."
      },
      {
        q: "What happens if my flight is delayed?",
        a: "Your chauffeur tracks your flight in real time and adjusts automatically — a delay costs you nothing extra. Just share your flight number when you book, and we follow your actual arrival."
      },
      {
        q: "How long will my chauffeur wait at the airport?",
        a: "Airport pickups include 60 minutes of free waiting from your actual arrival. After that, waiting is $1 per minute."
      },
      {
        q: "Can I cancel or change my booking?",
        a: "You can cancel or change free of charge up to 24 hours before pickup. Your card is charged 24 hours before pickup. To change a booking, call (202) 951-7172 or email booking@shinelimos.com."
      },
      {
        q: "Do you provide child seats?",
        a: "Yes — a child seat is available for $20. Mention it when you book so your chauffeur brings the right seat."
      }
    ]
  },
  {
    slug: "adelphi-md",
    fromPrice: 96.30,
    airportFares: {
      dca: { base: 96.30, allIn: 119.03 },
      iad: { base: 142.15, allIn: 175.70 },
      bwi: { base: 129.20, allIn: 159.69 },
    },
    city: "Adelphi MD",
    region: "Limo Service",
    hero: "/location car/adelphi md.webp",
    intro:
      "Adelphi is Prince George's County's quiet academic community — home to the University of Maryland Global Campus and the Army Research Laboratory's Adelphi Laboratory Center, minutes from the University of Maryland in College Park. Shine Limos is its local limo and black car service, with professional chauffeurs for airport transfers to DCA, BWI and Dulles, and hourly charters for campus and federal travel.",
    highlights: [
      "University of Maryland Global Campus pickups",
      "Adelphi Laboratory Center & federal travel",
      "Minutes from UMD College Park",
      "DCA 14 miles away — 25–35 minutes"
    ],
    landmarks: ["University of Maryland Global Campus", "Adelphi Laboratory Center (Army Research Laboratory)", "National Archives at College Park", "U.S. Food and Drug Administration headquarters", "University of Maryland (College Park)", "College Park Marriott Hotel & Conference Center"],
    seoTitle: "Adelphi MD Limo & Black Car Service | Shine Limos",
    seoDesc:
      "Adelphi MD limo and black car service — airport transfers to DCA, BWI and Dulles with a professional chauffeur. Fixed fares quoted instantly, 24/7.",
    guideSections: [
      {
        heading: "Adelphi MD at a glance",
        paragraphs: [
          "Adelphi is a quiet, mostly residential community in Prince George's County, just northeast of Washington, DC — and one of the most academic corners of the metro. It is home to the University of Maryland Global Campus, headquartered at 3501 University Boulevard East, and to the Adelphi Laboratory Center, the Army Research Laboratory's campus on Powder Mill Road. The National Archives at College Park and the Food and Drug Administration headquarters sit just next door.",
          "The University of Maryland's main campus in College Park is minutes away, so Adelphi sees a steady flow of visiting scholars, conference guests and families on campus business. Our chauffeurs cover Adelphi's neighborhoods, the UMGC campus, the laboratory center and the hotels along University Boulevard and in College Park — with downtown DC about 10 miles away."
        ]
      },
      {
        heading: "Airport transfers from Adelphi MD",
        paragraphs: [
          "Reagan National is Adelphi's closest airport — about 14 miles, typically 25–35 minutes via University Boulevard and the Beltway. BWI is about 27 miles north, usually 30–40 minutes up the Baltimore–Washington Parkway, and Dulles is about 34 miles west, typically 45–60 minutes across the Beltway. Your chauffeur tracks your flight in real time, so delays and early arrivals are handled before you land.",
          "Every airport pickup includes 60 minutes of free waiting from your actual arrival, then $1 per minute after that. Add a meet & greet for $20 and your chauffeur will be waiting inside the terminal with a name sign. Your exact fare is quoted instantly when you book — fixed pricing, no surge, and no change for traffic."
        ]
      },
      {
        heading: "Hourly charters & events in Adelphi MD",
        paragraphs: [
          "Book a chauffeur by the hour for campus visits, graduations and conferences at UMGC and the University of Maryland, meetings at the Adelphi Laboratory Center, and evenings in downtown DC or Silver Spring. Hourly charters start at 2 hours, and an Executive Sprinter carries visiting teams and larger groups in one vehicle. Your chauffeur stays with you between stops, so a full day of meetings runs on your schedule."
        ]
      }
    ],
    infoTables: [
      {
        title: "Getting to the airports from Adelphi MD",
        note: "Typical drive times outside rush hour. Weekday rush hour (roughly 6:30–9:30 AM inbound, 3:30–7:00 PM outbound) can add 20–40 minutes. Your fare is fixed when you book — traffic does not change what you pay.",
        headers: ["Destination", "Distance", "Typical drive", "Usual route"],
        rows: [
          ["Downtown Washington, DC", "About 10 miles", "20–35 min", "MD-650 South → US-50 West"],
          ["Reagan National (DCA)", "About 14 miles", "25–35 min", "University Blvd East → I-495 South → I-395 South"],
          ["Dulles International (IAD)", "About 34 miles", "45–60 min", "I-495 West → VA-267 West"],
          ["Baltimore/Washington (BWI)", "About 27 miles", "30–40 min", "MD-295 North → I-195 West"]
        ]
      },
      {
        title: "Hourly charters — start at 2 hours",
        note: "Ideal for multi-stop days, roadshows, and waiting between meetings. All-in hourly prices are one all-in price including gratuity and fees, with no separate gratuity or card fee added.",
        headers: ["Vehicle", "Hourly rate", "2 hours, all-in"],
        rows: [
          ["Executive Sedan", "$80 all-in/hr", "$160.00"],
          ["Luxury SUV", "$95 all-in/hr", "$190.00"],
          ["First Class", "$135.96 all-in/hr", "$271.92"],
          ["Executive Sprinter", "$171.81 all-in/hr", "$343.61"]
        ]
      }
    ],
    faqs: [
      {
        q: "How long is the drive from Adelphi to Reagan National Airport?",
        a: "About 14 miles — typically 25–35 minutes via University Boulevard and the Beltway outside rush hour. BWI is about 27 miles (30–40 minutes) and Dulles is about 34 miles (45–60 minutes)."
      },
      {
        q: "What happens if my flight is delayed?",
        a: "Your chauffeur tracks your flight in real time and adjusts automatically — a delay costs you nothing extra. Just share your flight number when you book, and we follow your actual arrival."
      },
      {
        q: "How long will my chauffeur wait at the airport?",
        a: "Airport pickups include 60 minutes of free waiting from your actual arrival. After that, waiting is $1 per minute."
      },
      {
        q: "Can I cancel or change my booking?",
        a: "You can cancel or change free of charge up to 24 hours before pickup. Your card is charged 24 hours before pickup. To change a booking, call (202) 951-7172 or email booking@shinelimos.com."
      },
      {
        q: "Do you provide child seats?",
        a: "Yes — a child seat is available for $20. Mention it when you book so your chauffeur brings the right seat."
      }
    ]
  },
  {
    slug: "college-park-md",
    fromPrice: 103.79,
    airportFares: {
      dca: { base: 103.79, allIn: 128.29 },
      iad: { base: 152.64, allIn: 188.67 },
      bwi: { base: 132.03, allIn: 163.19 },
    },
    city: "College Park MD",
    region: "Limo Service",
    hero: "/location car/college park md.webp",
    intro:
      "College Park is Maryland's college town — home to the University of Maryland, the state's flagship university — and Shine Limos is its local limo and black car service. Our professional chauffeurs run airport transfers to Reagan National, BWI and Dulles, plus hourly charters for game days, graduations, recruiting visits and campus events.",
    highlights: [
      "University of Maryland campus pickups",
      "Game days at Xfinity Center & SECU Stadium",
      "The Hotel at UMD & College Park Marriott",
      "DCA 14 miles away — 25–45 minutes"
    ],
    landmarks: ["University of Maryland", "Xfinity Center", "The Hotel at the University of Maryland", "College Park Airport", "College Park Aviation Museum", "Clarice Smith Performing Arts Center"],
    seoTitle: "College Park MD Limo & Black Car Service | Shine Limos",
    seoDesc:
      "College Park MD limo and black car service — airport transfers to DCA, BWI and Dulles with a professional chauffeur. Fixed fares quoted instantly, 24/7.",
    guideSections: [
      {
        heading: "College Park MD at a glance",
        paragraphs: [
          "College Park is built around the University of Maryland, the state's flagship public research university and the largest university in Maryland. On game days, the Xfinity Center and SECU Stadium fill with Terrapins fans; the rest of the year, the campus draws visiting scholars, recruiters, families and conference guests. The Clarice Smith Performing Arts Center hosts concerts, theatre and dance year-round, and College Park Airport — the world's oldest continually operating airport — sits beside its own aviation museum.",
          "The Hotel at the University of Maryland and the College Park Marriott Hotel & Conference Center anchor the city's hotels, and the Discovery District research park is bringing more offices and labs to Route 1. Our chauffeurs know the campus, the hotels and the Metro station by heart — and downtown DC is only about 9 miles away."
        ]
      },
      {
        heading: "Airport transfers from College Park MD",
        paragraphs: [
          "Reagan National is College Park's closest airport — about 14 miles, typically 25–45 minutes down the Baltimore–Washington Parkway. BWI is about 25 miles north, usually 35–45 minutes, and Dulles is about 36 miles west, typically 45–60 minutes across the Beltway. Your chauffeur tracks your flight in real time, so delays and early arrivals are handled before you land.",
          "Every airport pickup includes 60 minutes of free waiting from your actual arrival, then $1 per minute after that. Add a meet & greet for $20 and your chauffeur will be waiting inside the terminal with a name sign. Your exact fare is quoted instantly when you book — fixed pricing, no surge, and no change for traffic."
        ]
      },
      {
        heading: "Hourly charters & events in College Park MD",
        paragraphs: [
          "Book a chauffeur by the hour for graduations, move-in weekends, recruiting visits and campus tours — the days when parking near the university is hardest and a car waiting at the curb matters most. Hourly charters start at 2 hours, and an Executive Sprinter carries teams, families and wedding parties in one vehicle. Your chauffeur stays with you between stops, from the stadium to dinner on Route 1 and back to the hotel."
        ]
      }
    ],
    infoTables: [
      {
        title: "Getting to the airports from College Park MD",
        note: "Typical drive times outside rush hour. Weekday rush hour (roughly 6:30–9:30 AM inbound, 3:30–7:00 PM outbound) can add 20–40 minutes. Your fare is fixed when you book — traffic does not change what you pay.",
        headers: ["Destination", "Distance", "Typical drive", "Usual route"],
        rows: [
          ["Downtown Washington, DC", "About 9 miles", "20–30 min", "US-1 South → MD-295 South"],
          ["Reagan National (DCA)", "About 14 miles", "25–45 min", "MD-295 South → I-295 South"],
          ["Dulles International (IAD)", "About 36 miles", "45–60 min", "I-495 West → VA-267 West"],
          ["Baltimore/Washington (BWI)", "About 25 miles", "35–45 min", "MD-295 North"]
        ]
      },
      {
        title: "Hourly charters — start at 2 hours",
        note: "Ideal for multi-stop days, roadshows, and waiting between meetings. All-in hourly prices are one all-in price including gratuity and fees, with no separate gratuity or card fee added.",
        headers: ["Vehicle", "Hourly rate", "2 hours, all-in"],
        rows: [
          ["Executive Sedan", "$80 all-in/hr", "$160.00"],
          ["Luxury SUV", "$95 all-in/hr", "$190.00"],
          ["First Class", "$135.96 all-in/hr", "$271.92"],
          ["Executive Sprinter", "$171.81 all-in/hr", "$343.61"]
        ]
      }
    ],
    faqs: [
      {
        q: "How long is the drive from College Park to Reagan National Airport?",
        a: "About 14 miles — typically 25–45 minutes via the Baltimore–Washington Parkway outside rush hour. BWI is about 25 miles (35–45 minutes) and Dulles is about 36 miles (45–60 minutes)."
      },
      {
        q: "What happens if my flight is delayed?",
        a: "Your chauffeur tracks your flight in real time and adjusts automatically — a delay costs you nothing extra. Just share your flight number when you book, and we follow your actual arrival."
      },
      {
        q: "How long will my chauffeur wait at the airport?",
        a: "Airport pickups include 60 minutes of free waiting from your actual arrival. After that, waiting is $1 per minute."
      },
      {
        q: "Can I cancel or change my booking?",
        a: "You can cancel or change free of charge up to 24 hours before pickup. Your card is charged 24 hours before pickup. To change a booking, call (202) 951-7172 or email booking@shinelimos.com."
      },
      {
        q: "Do you provide child seats?",
        a: "Yes — a child seat is available for $20. Mention it when you book so your chauffeur brings the right seat."
      }
    ]
  },
  {
    slug: "baltimore-md",
    fromPrice: 94.00,
    airportFares: {
      dca: { base: 169.32, allIn: 209.28 },
      iad: { base: 211.60, allIn: 261.54 },
      bwi: { base: 94.00, allIn: 116.18 },
    },
    city: "Baltimore MD",
    region: "Limo Service",
    hero: "/location car/baltimore md.webp",
    intro:
      "Baltimore is Maryland's port city — the Inner Harbor, the National Aquarium, two stadiums and a world-class hospital cluster — and Shine Limos is its black car service for the whole metro. Our professional chauffeurs run airport transfers to BWI, Reagan National and Dulles, plus hourly charters for conventions, games, weddings and corporate travel.",
    highlights: [
      "BWI is the closest airport — 10 miles, 15–25 minutes",
      "Inner Harbor, stadiums & convention center",
      "Johns Hopkins Hospital & medical travel",
      "24/7 dispatch for early flights & late arrivals"
    ],
    landmarks: ["Inner Harbor", "National Aquarium", "Oriole Park at Camden Yards", "M&T Bank Stadium", "The Johns Hopkins Hospital", "Baltimore Convention Center"],
    seoTitle: "Baltimore MD Limo & Black Car Service | Shine Limos",
    seoDesc:
      "Baltimore MD limo and black car service — airport transfers to BWI, DCA and Dulles with a professional chauffeur. Fixed fares quoted instantly, 24/7.",
    guideSections: [
      {
        heading: "Baltimore MD at a glance",
        paragraphs: [
          "Baltimore is Maryland's largest city and one of the East Coast's great port towns, built around the Inner Harbor — home to the National Aquarium, the Maryland Science Center and a waterfront of restaurants and hotels. Oriole Park at Camden Yards and M&T Bank Stadium anchor its sports calendar, and the Baltimore Convention Center draws meetings and trade shows year-round. The Johns Hopkins Hospital and the city's medical campus bring patients and visiting clinicians from around the world.",
          "Beyond downtown, Baltimore is a city of distinct neighborhoods — Fells Point, Mount Vernon, Canton, Federal Hill — each with its own hotels, restaurants and venues. Our chauffeurs serve the whole metro, from Inner Harbor hotels to weddings in the county and corporate travel to the business district, with downtown DC about 40 miles down the Baltimore–Washington Parkway."
        ]
      },
      {
        heading: "Airport transfers from Baltimore MD",
        paragraphs: [
          "BWI is Baltimore's hometown airport — about 10 miles, typically 15–25 minutes — and the closest airport to the city. Reagan National is about 43 miles southwest, usually 50–75 minutes, and Dulles is about 61 miles west, typically 1 hour 10 minutes to 1 hour 30 minutes. Your chauffeur tracks your flight in real time, so delays and early arrivals are handled before you land.",
          "Every airport pickup includes 60 minutes of free waiting from your actual arrival, then $1 per minute after that. Add a meet & greet for $20 and your chauffeur will be waiting inside the terminal with a name sign. Your exact fare is quoted instantly when you book — fixed pricing, no surge, and no change for traffic."
        ]
      },
      {
        heading: "Hourly charters & events in Baltimore MD",
        paragraphs: [
          "Book a chauffeur by the hour for conventions at the Baltimore Convention Center, weddings across the city and county, Orioles and Ravens game days, and evenings in Fells Point and the Inner Harbor. Hourly charters start at 2 hours, and an Executive Sprinter or party bus carries wedding parties, convention groups and bachelor weekends in one vehicle. Your chauffeur stays with you between stops, so the whole evening runs on your schedule."
        ]
      }
    ],
    infoTables: [
      {
        title: "Getting to the airports from Baltimore MD",
        note: "Typical drive times outside rush hour. Weekday rush hour (roughly 6:30–9:30 AM inbound, 3:30–7:00 PM outbound) can add 20–40 minutes. Your fare is fixed when you book — traffic does not change what you pay.",
        headers: ["Destination", "Distance", "Typical drive", "Usual route"],
        rows: [
          ["Downtown Washington, DC", "About 40 miles", "55–75 min", "MD-295 South → US-50 West"],
          ["Reagan National (DCA)", "About 43 miles", "50–75 min", "I-95 South → MD-295 South"],
          ["Dulles International (IAD)", "About 61 miles", "1 hr 10 min–1 hr 30 min", "I-95 South → I-495 West → VA-267 West"],
          ["Baltimore/Washington (BWI) — closest airport", "About 10 miles", "15–25 min", "MD-295 South → I-195 West"]
        ]
      },
      {
        title: "Hourly charters — start at 2 hours",
        note: "Ideal for multi-stop days, roadshows, and waiting between meetings. All-in hourly prices are one all-in price including gratuity and fees, with no separate gratuity or card fee added.",
        headers: ["Vehicle", "Hourly rate", "2 hours, all-in"],
        rows: [
          ["Executive Sedan", "$80 all-in/hr", "$160.00"],
          ["Luxury SUV", "$95 all-in/hr", "$190.00"],
          ["First Class", "$135.96 all-in/hr", "$271.92"],
          ["Executive Sprinter", "$171.81 all-in/hr", "$343.61"]
        ]
      }
    ],
    faqs: [
      {
        q: "How long is the drive from Baltimore to BWI Airport?",
        a: "About 10 miles — typically 15–25 minutes. BWI is Baltimore's closest airport. Reagan National is about 43 miles (50–75 minutes) and Dulles is about 61 miles (1 hour 10 minutes to 1 hour 30 minutes)."
      },
      {
        q: "What happens if my flight is delayed?",
        a: "Your chauffeur tracks your flight in real time and adjusts automatically — a delay costs you nothing extra. Just share your flight number when you book, and we follow your actual arrival."
      },
      {
        q: "How long will my chauffeur wait at the airport?",
        a: "Airport pickups include 60 minutes of free waiting from your actual arrival. After that, waiting is $1 per minute."
      },
      {
        q: "Can I cancel or change my booking?",
        a: "You can cancel or change free of charge up to 24 hours before pickup. Your card is charged 24 hours before pickup. To change a booking, call (202) 951-7172 or email booking@shinelimos.com."
      },
      {
        q: "Do you provide child seats?",
        a: "Yes — a child seat is available for $20. Mention it when you book so your chauffeur brings the right seat."
      }
    ]
  },
  {
    slug: "fort-belvoir-va",
    fromPrice: 106.76,
    airportFares: {
      dca: { base: 106.76, allIn: 131.95 },
      iad: { base: 147.28, allIn: 182.04 },
      bwi: { base: 197.31, allIn: 243.87 },
    },
    city: "Fort Belvoir VA",
    region: "Limo Service",
    hero: "/location car/fort belvoir va.webp",
    intro:
      "Fort Belvoir is a U.S. Army installation on the Potomac in Fairfax County, about 20 miles south of Washington, DC — home to the Defense Logistics Agency, the Defense Acquisition University and the National Museum of the United States Army. Shine Limos serves pickups at and around the base as a limo and black car service, with professional chauffeurs for airport transfers and hourly charters.",
    highlights: [
      "Pickups at & around the base",
      "National Museum of the U.S. Army",
      "DCA 18 miles away — 25–35 minutes",
      "Official travel & visiting families"
    ],
    landmarks: ["National Museum of the United States Army", "Fort Belvoir Officers' Club", "Alexander T. Augusta Military Medical Center", "Defense Logistics Agency headquarters", "Defense Acquisition University", "Fort Belvoir Golf Club"],
    seoTitle: "Fort Belvoir VA Limo & Black Car Service | Shine Limos",
    seoDesc:
      "Fort Belvoir VA limo and black car service — airport transfers to DCA, IAD and BWI with a professional chauffeur. Fixed fares quoted instantly, 24/7.",
    guideSections: [
      {
        heading: "Fort Belvoir VA at a glance",
        paragraphs: [
          "Fort Belvoir is an 8,656-acre U.S. Army installation on the Potomac River, about 20 miles south of downtown Washington, DC — the largest employer in Fairfax County. It is home to the Defense Logistics Agency, the National Geospatial-Intelligence Agency, the Defense Threat Reduction Agency, U.S. Army Intelligence and Security Command, and the Defense Acquisition University. The National Museum of the United States Army, which opened in November 2020, sits just outside the main gate and draws visitors from across the country.",
          "The base also serves military families, retirees and civilian employees — the Alexander T. Augusta Military Medical Center, the Fort Belvoir Officers' Club and the Fort Belvoir Golf Club are all on post. Our chauffeurs pick up at and around the base for official travel, museum visits, family occasions and airport runs — for the 20-minute drive up the George Washington Parkway into DC, or a quiet evening in Old Town Alexandria."
        ]
      },
      {
        heading: "Airport transfers from Fort Belvoir VA",
        paragraphs: [
          "Reagan National is Fort Belvoir's closest airport — about 18 miles, typically 25–35 minutes up the George Washington Parkway. Dulles is about 33 miles northwest, usually 45–60 minutes around the Beltway, and BWI is about 48 miles north, typically 1 hour to 1 hour 15 minutes. Your chauffeur tracks your flight in real time, so delays and early arrivals are handled before you land.",
          "Every airport pickup includes 60 minutes of free waiting from your actual arrival, then $1 per minute after that. Add a meet & greet for $20 and your chauffeur will be waiting inside the terminal with a name sign. Your exact fare is quoted instantly when you book — fixed pricing, no surge, and no change for traffic."
        ]
      },
      {
        heading: "Hourly charters & events in Fort Belvoir VA",
        paragraphs: [
          "Book a chauffeur by the hour for official visits and meetings on and around the base, family gatherings and ceremonies, and trips into Washington, DC or Old Town Alexandria. Hourly charters start at 2 hours, and an Executive Sprinter carries visiting teams and larger groups in one vehicle. Your chauffeur stays with you between stops, so a full day of meetings and appointments runs on your schedule."
        ]
      }
    ],
    infoTables: [
      {
        title: "Getting to the airports from Fort Belvoir VA",
        note: "Typical drive times outside rush hour. Weekday rush hour (roughly 6:30–9:30 AM inbound, 3:30–7:00 PM outbound) can add 20–40 minutes. Your fare is fixed when you book — traffic does not change what you pay.",
        headers: ["Destination", "Distance", "Typical drive", "Usual route"],
        rows: [
          ["Downtown Washington, DC", "About 20 miles", "30–40 min", "I-95 North → I-395 North"],
          ["Reagan National (DCA)", "About 18 miles", "25–35 min", "GW Parkway North"],
          ["Dulles International (IAD)", "About 33 miles", "45–60 min", "I-495 North → VA-267 West"],
          ["Baltimore/Washington (BWI)", "About 48 miles", "1 hr–1 hr 15 min", "I-495 North → I-95 North → I-195 East"]
        ]
      },
      {
        title: "Hourly charters — start at 2 hours",
        note: "Ideal for multi-stop days, roadshows, and waiting between meetings. All-in hourly prices are one all-in price including gratuity and fees, with no separate gratuity or card fee added.",
        headers: ["Vehicle", "Hourly rate", "2 hours, all-in"],
        rows: [
          ["Executive Sedan", "$80 all-in/hr", "$160.00"],
          ["Luxury SUV", "$95 all-in/hr", "$190.00"],
          ["First Class", "$135.96 all-in/hr", "$271.92"],
          ["Executive Sprinter", "$171.81 all-in/hr", "$343.61"]
        ]
      }
    ],
    faqs: [
      {
        q: "How long is the drive from Fort Belvoir to Reagan National Airport?",
        a: "About 18 miles — typically 25–35 minutes up the George Washington Parkway outside rush hour. Dulles is about 33 miles (45–60 minutes) and BWI is about 48 miles (1 hour to 1 hour 15 minutes)."
      },
      {
        q: "Can Shine Limos pick me up on Fort Belvoir?",
        a: "Yes — we serve pickups at and around the base. Share your gate and arrival details when you book, and arrange your own visitor access with the base in advance. Your chauffeur will meet you at the gate you name. Shine Limos has no military affiliation and no special base-access privileges."
      },
      {
        q: "What happens if my flight is delayed?",
        a: "Your chauffeur tracks your flight in real time and adjusts automatically — a delay costs you nothing extra. Just share your flight number when you book, and we follow your actual arrival."
      },
      {
        q: "How long will my chauffeur wait at the airport?",
        a: "Airport pickups include 60 minutes of free waiting from your actual arrival. After that, waiting is $1 per minute."
      },
      {
        q: "Can I cancel or change my booking?",
        a: "You can cancel or change free of charge up to 24 hours before pickup. Your card is charged 24 hours before pickup. To change a booking, call (202) 951-7172 or email booking@shinelimos.com."
      }
    ]
  },
  {
    slug: "mount-vernon-va",
    fromPrice: 95.89,
    airportFares: {
      dca: { base: 95.89, allIn: 118.52 },
      iad: { base: 154.63, allIn: 191.13 },
      bwi: { base: 181.46, allIn: 224.28 },
    },
    city: "Mount Vernon VA",
    region: "Limo Service",
    hero: "/location car/mount vernon va.webp",
    intro:
      "Mount Vernon is one of America's most visited historic places — George Washington's home on the Potomac, just south of Alexandria — and Shine Limos is its limo and black car service. Our professional chauffeurs run airport transfers to Reagan National, Dulles and BWI, plus hourly charters for estate visits, weddings and day trips from Washington, DC.",
    highlights: [
      "George Washington's Mount Vernon estate",
      "Day trips from DC & Old Town Alexandria",
      "Weddings at Woodlawn & River Farm",
      "DCA 18 miles away — 30–40 minutes"
    ],
    landmarks: ["George Washington's Mount Vernon", "Woodlawn & Pope-Leighey House", "River Farm", "Fort Hunt Park", "Mount Vernon Country Club", "George Washington's Gristmill & Distillery"],
    seoTitle: "Mount Vernon VA Limo & Black Car Service | Shine Limos",
    seoDesc:
      "Mount Vernon VA limo and black car service — airport transfers to DCA, IAD and BWI with a professional chauffeur. Fixed fares quoted instantly, 24/7.",
    guideSections: [
      {
        heading: "Mount Vernon VA at a glance",
        paragraphs: [
          "Mount Vernon is the historic district along the Potomac in Fairfax County, anchored by George Washington's Mount Vernon — the estate, gardens and museum that draw visitors from around the world, most spending 3–5 hours on the grounds. Nearby, Woodlawn & Pope-Leighey House pairs an 1805 mansion with a Frank Lloyd Wright home, and River Farm — headquarters of the American Horticultural Society — opens its gardens to the public. Fort Hunt Park offers picnic groves and river views along the Mount Vernon Trail.",
          "The neighborhood itself is quiet and residential, a short drive from Old Town Alexandria and about 15 miles south of downtown DC. Our chauffeurs serve estate visitors, wedding guests at Woodlawn and River Farm, members at the Mount Vernon Country Club, and families staying in the area — with the George Washington Parkway running the whole scenic length of the district."
        ]
      },
      {
        heading: "Airport transfers from Mount Vernon VA",
        paragraphs: [
          "Reagan National is Mount Vernon's closest airport — about 18 miles, typically 30–40 minutes up the George Washington Parkway. Dulles is about 34 miles northwest, usually 45–60 minutes, and BWI is about 45 miles north, typically 1 hour to 1 hour 15 minutes. Your chauffeur tracks your flight in real time, so delays and early arrivals are handled before you land.",
          "Every airport pickup includes 60 minutes of free waiting from your actual arrival, then $1 per minute after that. Add a meet & greet for $20 and your chauffeur will be waiting inside the terminal with a name sign. Your exact fare is quoted instantly when you book — fixed pricing, no surge, and no change for traffic."
        ]
      },
      {
        heading: "Hourly charters & events in Mount Vernon VA",
        paragraphs: [
          "Book a chauffeur by the hour for a full day at the estate — most visitors spend 3–5 hours at Mount Vernon, so a 4–6 hour charter covers the estate, lunch in Old Town Alexandria and the drive back. Hourly charters start at 2 hours, and an Executive Sprinter carries families and wedding parties in one vehicle. Your chauffeur stays with you between stops, so the day runs on your schedule, not a tour bus's."
        ]
      }
    ],
    infoTables: [
      {
        title: "Getting to the airports from Mount Vernon VA",
        note: "Typical drive times outside rush hour. Weekday rush hour (roughly 6:30–9:30 AM inbound, 3:30–7:00 PM outbound) can add 20–40 minutes. Your fare is fixed when you book — traffic does not change what you pay.",
        headers: ["Destination", "Distance", "Typical drive", "Usual route"],
        rows: [
          ["Downtown Washington, DC", "About 15 miles", "30–45 min", "GW Parkway North"],
          ["Reagan National (DCA)", "About 18 miles", "30–40 min", "GW Parkway North"],
          ["Dulles International (IAD)", "About 34 miles", "45–60 min", "GW Parkway North → I-495 West → VA-267 West"],
          ["Baltimore/Washington (BWI)", "About 45 miles", "1 hr–1 hr 15 min", "GW Parkway North → I-495 North → I-95 North → I-195 East"]
        ]
      },
      {
        title: "Hourly charters — start at 2 hours",
        note: "Ideal for multi-stop days, roadshows, and waiting between meetings. All-in hourly prices are one all-in price including gratuity and fees, with no separate gratuity or card fee added.",
        headers: ["Vehicle", "Hourly rate", "2 hours, all-in"],
        rows: [
          ["Executive Sedan", "$80 all-in/hr", "$160.00"],
          ["Luxury SUV", "$95 all-in/hr", "$190.00"],
          ["First Class", "$135.96 all-in/hr", "$271.92"],
          ["Executive Sprinter", "$171.81 all-in/hr", "$343.61"]
        ]
      }
    ],
    faqs: [
      {
        q: "How long is the drive from Mount Vernon to Reagan National Airport?",
        a: "About 18 miles — typically 30–40 minutes up the George Washington Parkway outside rush hour. Dulles is about 34 miles (45–60 minutes) and BWI is about 45 miles (1 hour to 1 hour 15 minutes)."
      },
      {
        q: "Can I book a car for a day trip to Mount Vernon from DC?",
        a: "Yes — book an hourly charter, which starts at 2 hours. Most visitors spend 3–5 hours at the estate, so a 4–6 hour charter covers the estate, lunch in Old Town Alexandria and the drive back. Your chauffeur stays with you between stops."
      },
      {
        q: "What happens if my flight is delayed?",
        a: "Your chauffeur tracks your flight in real time and adjusts automatically — a delay costs you nothing extra. Just share your flight number when you book, and we follow your actual arrival."
      },
      {
        q: "How long will my chauffeur wait at the airport?",
        a: "Airport pickups include 60 minutes of free waiting from your actual arrival. After that, waiting is $1 per minute."
      },
      {
        q: "Can I cancel or change my booking?",
        a: "You can cancel or change free of charge up to 24 hours before pickup. Your card is charged 24 hours before pickup. To change a booking, call (202) 951-7172 or email booking@shinelimos.com."
      }
    ]
  },
  {
    slug: "leesburg-va",
    fromPrice: 100.68,
    airportFares: {
      dca: { base: 164.86, allIn: 203.76 },
      iad: { base: 100.68, allIn: 124.44 },
      bwi: { base: 246.21, allIn: 304.31 },
    },
    city: "Leesburg VA",
    region: "Limo Service",
    hero: "/location car/leesburg va.webp",
    intro:
      "Leesburg is the county seat of Loudoun County and the gateway to Virginia wine country — and Shine Limos serves it daily. We provide chauffeured Leesburg limo service for airport transfers, winery tours, weddings, and corporate travel across Loudoun County. Book a Leesburg limo or black car and your chauffeur handles the driving while you enjoy the ride.",
    highlights: [
      "Dulles (IAD) only 20–25 minutes away",
      "Winery tour specialists across Loudoun County",
      "Weddings at Morven Park, Lansdowne & local wineries",
      "Fixed fares quoted instantly before you book"
    ],
    landmarks: ["Historic Downtown Leesburg", "Morven Park", "Stone Tower Winery", "Tarara Winery", "Leesburg Premium Outlets", "Lansdowne Resort"],
    seoTitle: "Leesburg VA Limo & Black Car Service | Shine Limos",
    seoDesc:
      "Chauffeured Leesburg VA limo and black car service — airport transfers to Dulles (IAD), Reagan National (DCA) and BWI, winery tours, weddings and corporate travel. Fixed fares, flight tracking, 60 minutes free airport waiting.",
    guideSections: [
      {
        heading: "Leesburg VA at a glance",
        paragraphs: [
          "Leesburg is the county seat of Loudoun County and one of the few Northern Virginia towns with a real walkable old town: brick sidewalks, a 19th-century courthouse, and King Street lined with independent shops and restaurants. Lansdowne Resort and the Village at Leesburg draw conferences, weddings, and weekend visitors, while Leesburg Premium Outlets brings shoppers from across the region.",
          "Leesburg is also the gateway to Virginia wine country, with some of Loudoun County's best-known wineries — Stone Tower and Tarara among them — a short drive from downtown. There is no Metro in town; the nearest Silver Line station is in Ashburn, about 15 minutes east, and Leesburg Executive Airport sits in town for private aviation."
        ]
      },
      {
        heading: "Airport transfers from Leesburg VA",
        paragraphs: [
          "Dulles (IAD) is the closest airport to Leesburg by far — about 16 miles, usually 20–25 minutes via the Dulles Greenway (VA-267). Reagan National (DCA) is about 38 miles and typically 50–70 minutes, and Baltimore/Washington (BWI) is about 65 miles at 75–90 minutes. Your exact fare is quoted instantly when you book, with fixed pricing — traffic never changes what you pay.",
          "Every airport pickup includes real-time flight tracking and 60 minutes of complimentary waiting from your flight's actual arrival, so a delayed landing costs you nothing extra. Meet & greet inside the terminal — your chauffeur waiting with a name sign — is available for $20. Tell us your flight number when you book and dispatch handles the rest."
        ]
      },
      {
        heading: "Hourly charters & events in Leesburg VA",
        paragraphs: [
          "Leesburg is built for chauffeured days out. Book an hourly charter for a winery tour across Loudoun County — your chauffeur drives, waits at each tasting room, and gets everyone home safely — or for a wedding at Morven Park, Lansdowne Resort, or one of the local wineries. For groups, the Executive Sprinter carries the whole party together.",
          "Corporate groups use hourly charters for conferences at Lansdowne Resort and multi-stop days between downtown Leesburg, the outlets, and the wineries. Charters start at 2 hours, and your chauffeur stays with you between stops, so the day runs on your schedule, not a rideshare queue."
        ]
      }
    ],
    infoTables: [
      {
        title: "Getting to the airports from Leesburg VA",
        note: "Typical drive times outside rush hour. Weekday rush hour (roughly 6:30–9:30 AM inbound, 3:30–7:00 PM outbound) can add 20–40 minutes. Your fare is fixed when you book — traffic does not change what you pay.",
        headers: ["Destination", "Distance", "Typical drive", "Usual route"],
        rows: [
          ["Downtown Washington, DC", "About 38 miles", "50–60 min", "Dulles Greenway (VA-267) → I-66 East"],
          ["Reagan National (DCA)", "About 38 miles", "50–70 min", "Dulles Greenway (VA-267) → I-66 East"],
          ["Dulles International (IAD)", "About 16 miles", "20–25 min", "Dulles Greenway (VA-267) East"],
          ["Baltimore/Washington (BWI)", "About 65 miles", "75–90 min", "Dulles Greenway → I-495 → I-95 North"]
        ]
      },
      {
        title: "Hourly charters — start at 2 hours",
        note: "Ideal for multi-stop days, roadshows, and waiting between meetings. All-in hourly prices are one all-in price including gratuity and fees, with no separate gratuity or card fee added.",
        headers: ["Vehicle", "Hourly rate", "2 hours, all-in"],
        rows: [
          ["Executive Sedan", "$80 all-in/hr", "$160.00"],
          ["Luxury SUV", "$95 all-in/hr", "$190.00"],
          ["First Class", "$135.96 all-in/hr", "$271.92"],
          ["Executive Sprinter", "$171.81 all-in/hr", "$343.61"]
        ]
      }
    ],
    faqs: [
      {
        q: "How long is the drive from Leesburg to Dulles Airport?",
        a: "About 16 miles, usually 20–25 minutes via the Dulles Greenway (VA-267). It is the closest airport to Leesburg by far — Reagan National (DCA) is about 38 miles and 50–70 minutes, and BWI is about 65 miles and 75–90 minutes. Leave extra time on fall weekends, when wine-country traffic adds to Route 7 and the Leesburg Bypass."
      },
      {
        q: "Do you offer winery tours in Leesburg?",
        a: "Yes — hourly charters are ideal for Loudoun wine country. Your chauffeur drives between tasting rooms like Stone Tower and Tarara, waits while you taste, and gets everyone home safely. Book the Executive Sprinter for groups so the whole party rides together, and tell dispatch which wineries are on your list when you book."
      },
      {
        q: "What if my flight is delayed?",
        a: "Your chauffeur tracks your flight in real time and adjusts automatically — a delayed landing does not leave you stranded, and you are not charged extra because your flight ran late. Just make sure your flight number is on the booking."
      },
      {
        q: "How much waiting time is included?",
        a: "60 minutes of complimentary waiting time on airport pickups, counted from your flight's actual arrival. That covers baggage claim and, for international arrivals, customs and immigration. After the complimentary hour, waiting time is $1 per minute."
      },
      {
        q: "Can I cancel or change my booking?",
        a: "Yes. Cancellation is free up to 24 hours before pickup, and your card is not charged until 24 hours before pickup. To change the date, time, or destination, call (202) 951-7172 or email booking@shinelimos.com and dispatch will adjust your booking."
      }
    ]
  },
  {
    slug: "ashburn-va",
    fromPrice: 94.00,
    airportFares: {
      dca: { base: 150.54, allIn: 186.07 },
      iad: { base: 94.00, allIn: 116.18 },
      bwi: { base: 223.76, allIn: 276.57 },
    },
    city: "Ashburn VA",
    region: "Limo Service",
    hero: "/location car/ashburn va.webp",
    intro:
      "Ashburn is the Data Center Capital of the World — home to Amazon Web Services, Google, and Verizon campuses — and Shine Limos keeps its people moving. We provide Ashburn limo and black car service for airport transfers, corporate roadshows, and nights out at One Loudoun and Topgolf. Your chauffeur arrives on time, every time, with a fixed fare quoted before you book.",
    highlights: [
      "Dulles (IAD) only 15–20 minutes away",
      "Corporate roadshows for data-center & tech campuses",
      "Silver Line Ashburn Station pickups & drop-offs",
      "Fixed fares quoted instantly before you book"
    ],
    landmarks: ["One Loudoun", "Topgolf Loudoun", "Ashburn Ice House", "Brambleton Town Center", "Ashburn Station (Silver Line)", "GWU Virginia Science & Technology Campus"],
    seoTitle: "Ashburn VA Limo & Black Car Service | Shine Limos",
    seoDesc:
      "Chauffeured Ashburn VA limo and black car service — Dulles (IAD) airport transfers in 15–20 minutes, corporate roadshows, Silver Line station runs and nights out. Fixed fares, flight tracking, 60 minutes free airport waiting.",
    guideSections: [
      {
        heading: "Ashburn VA at a glance",
        paragraphs: [
          "Ashburn is the Data Center Capital of the World, home to Amazon Web Services, Google, and Verizon campuses along Data Center Alley, and to the George Washington University Virginia Science & Technology Campus. Around 50,000 people live in this fast-growing Loudoun County community, and thousands more fly in every week for the tech corridor.",
          "Off the clock, Ashburn runs on One Loudoun — its walkable downtown of restaurants, shops, and a movie theater — plus Brambleton Town Center, Topgolf Loudoun, and the Ashburn Ice House. Since November 2022, Ashburn Station has been the western terminus of Metro's Silver Line, with a one-seat ride to Dulles in about 10 minutes and to downtown DC in under an hour."
        ]
      },
      {
        heading: "Airport transfers from Ashburn VA",
        paragraphs: [
          "Dulles (IAD) is the closest airport to Ashburn — about 9 miles, usually 15–20 minutes via Loudoun County Parkway and Route 28. Reagan National (DCA) is about 32 miles and typically 40–55 minutes, and Baltimore/Washington (BWI) is about 60 miles at 70–90 minutes. Your exact fare is quoted instantly when you book, with fixed pricing — traffic never changes what you pay.",
          "Every airport pickup includes real-time flight tracking and 60 minutes of complimentary waiting from your flight's actual arrival, so a delayed landing costs you nothing extra. Meet & greet inside the terminal — your chauffeur waiting with a name sign — is available for $20. Tell us your flight number when you book and dispatch handles the rest."
        ]
      },
      {
        heading: "Hourly charters & events in Ashburn VA",
        paragraphs: [
          "Ashburn runs on hourly charters: corporate roadshows between data-center campuses, vendor and auditor visits, and team moves between the office, the airport, and dinner. A 15–20 minute run to Dulles makes same-day fly-in, fly-out visits realistic, and your chauffeur waits between meetings so the day never stalls on a rideshare queue.",
          "Evenings out work the same way — a team night at Topgolf Loudoun, dinner at One Loudoun, or a group outing that starts at Brambleton Town Center. Book the Executive Sprinter for teams, and the whole group rides together with room for bags, laptops, and event gear."
        ]
      }
    ],
    infoTables: [
      {
        title: "Getting to the airports from Ashburn VA",
        note: "Typical drive times outside rush hour. Weekday rush hour (roughly 6:30–9:30 AM inbound, 3:30–7:00 PM outbound) can add 20–40 minutes. Your fare is fixed when you book — traffic does not change what you pay.",
        headers: ["Destination", "Distance", "Typical drive", "Usual route"],
        rows: [
          ["Downtown Washington, DC", "About 32 miles", "45–60 min", "Dulles Toll Road (VA-267) → I-66 East"],
          ["Reagan National (DCA)", "About 32 miles", "40–55 min", "Dulles Toll Road (VA-267) → I-66 East"],
          ["Dulles International (IAD)", "About 9 miles", "15–20 min", "Loudoun County Pkwy → Route 28 South"],
          ["Baltimore/Washington (BWI)", "About 60 miles", "70–90 min", "Dulles Toll Road (VA-267) → I-495 → I-95 North"]
        ]
      },
      {
        title: "Hourly charters — start at 2 hours",
        note: "Ideal for multi-stop days, roadshows, and waiting between meetings. All-in hourly prices are one all-in price including gratuity and fees, with no separate gratuity or card fee added.",
        headers: ["Vehicle", "Hourly rate", "2 hours, all-in"],
        rows: [
          ["Executive Sedan", "$80 all-in/hr", "$160.00"],
          ["Luxury SUV", "$95 all-in/hr", "$190.00"],
          ["First Class", "$135.96 all-in/hr", "$271.92"],
          ["Executive Sprinter", "$171.81 all-in/hr", "$343.61"]
        ]
      }
    ],
    faqs: [
      {
        q: "How long is the drive from Ashburn to Dulles Airport?",
        a: "About 9 miles, usually 15–20 minutes via Loudoun County Parkway and Route 28 South. Dulles is one of the closest airport connections in the region, which makes same-day fly-in, fly-out visits realistic. Reagan National (DCA) is about 32 miles and 40–55 minutes, and BWI is about 60 miles and 70–90 minutes."
      },
      {
        q: "What if my flight is delayed?",
        a: "Your chauffeur tracks your flight in real time and adjusts automatically — a delayed landing does not leave you stranded, and you are not charged extra because your flight ran late. Just make sure your flight number is on the booking."
      },
      {
        q: "How much waiting time is included?",
        a: "60 minutes of complimentary waiting time on airport pickups, counted from your flight's actual arrival. That covers baggage claim and, for international arrivals, customs and immigration. After the complimentary hour, waiting time is $1 per minute."
      },
      {
        q: "How far in advance should I book?",
        a: "As soon as your flights are set — especially around holidays, early-morning departures, and major DC events. Same-day bookings are welcome with at least 1 hour's advance notice; call dispatch at (202) 951-7172 and we will confirm on the spot."
      },
      {
        q: "Can I cancel or change my booking?",
        a: "Yes. Cancellation is free up to 24 hours before pickup, and your card is not charged until 24 hours before pickup. To change the date, time, or destination, call (202) 951-7172 or email booking@shinelimos.com and dispatch will adjust your booking."
      }
    ]
  },
  {
    slug: "woodbridge-va",
    fromPrice: 109.69,
    airportFares: {
      dca: { base: 109.69, allIn: 135.58 },
      iad: { base: 150.21, allIn: 185.66 },
      bwi: { base: 200.24, allIn: 247.50 },
    },
    city: "Woodbridge VA",
    region: "Limo Service",
    hero: "/location car/woodbridge va.webp",
    intro:
      "Woodbridge sits on the Occoquan and Potomac rivers in Prince William County, about 20 miles south of Washington, DC — and Shine Limos serves it daily. We provide Woodbridge limo and black car service for airport transfers, weddings, and corporate travel along the I-95 corridor. Your chauffeur knows the I-95 and Beltway rhythms and plans around them.",
    highlights: [
      "Reagan National (DCA) is the closest airport — 30–45 min",
      "Two VRE stations: Woodbridge & Rippon",
      "Weddings & events along the Occoquan riverfront",
      "Fixed fares quoted instantly before you book"
    ],
    landmarks: ["Potomac Mills", "Stonebridge at Potomac Town Center", "Leesylvania State Park", "Historic Occoquan", "Sentara Northern Virginia Medical Center", "Northern Virginia Community College — Woodbridge Campus"],
    seoTitle: "Woodbridge VA Limo & Black Car Service | Shine Limos",
    seoDesc:
      "Chauffeured Woodbridge VA limo and black car service — airport transfers to Reagan National (DCA), Dulles (IAD) and BWI, weddings, VRE station runs and corporate travel. Fixed fares, flight tracking, 60 minutes free airport waiting.",
    guideSections: [
      {
        heading: "Woodbridge VA at a glance",
        paragraphs: [
          "Woodbridge is a Prince William County community of about 44,668 people (2020 census), bounded by the Occoquan River to the north and the Potomac River to the east, roughly 20 miles south of Washington, DC. Potomac Mills — one of Northern Virginia's largest shopping centers — and the open-air Stonebridge at Potomac Town Center anchor the I-95 retail corridor.",
          "Two VRE stations, Woodbridge and Rippon, connect the area to Union Station, and the federal workforce between Fort Belvoir and Quantico drives much of the local economy. On the water, Leesylvania State Park and the Occoquan Bay National Wildlife Refuge line the Potomac, and Sentara Northern Virginia Medical Center serves the county from Opitz Boulevard."
        ]
      },
      {
        heading: "Airport transfers from Woodbridge VA",
        paragraphs: [
          "Reagan National (DCA) is the closest airport to Woodbridge — about 24 miles, usually 30–45 minutes via I-95 North. Dulles (IAD) is about 33 miles and typically 45–60 minutes, and Baltimore/Washington (BWI) is about 55 miles at 70–90 minutes. Your exact fare is quoted instantly when you book, with fixed pricing — traffic never changes what you pay.",
          "Every airport pickup includes real-time flight tracking and 60 minutes of complimentary waiting from your flight's actual arrival, so a delayed landing costs you nothing extra. Meet & greet inside the terminal — your chauffeur waiting with a name sign — is available for $20. Tell us your flight number when you book and dispatch handles the rest."
        ]
      },
      {
        heading: "Hourly charters & events in Woodbridge VA",
        paragraphs: [
          "Woodbridge books hourly charters for weddings along the Occoquan riverfront and at Leesylvania State Park, group shopping days at Potomac Mills and Stonebridge, and corporate days along the I-95 corridor between Fort Belvoir and Quantico. The Executive Sprinter carries wedding parties and work teams together, with room for luggage and gear.",
          "Charters start at 2 hours, and your chauffeur stays with you between stops — the park, the reception, the restaurant — so the day runs on your schedule. For airport days, an hourly charter also covers a VRE station pickup followed by stops around town before the flight home."
        ]
      }
    ],
    infoTables: [
      {
        title: "Getting to the airports from Woodbridge VA",
        note: "Typical drive times outside rush hour. Weekday rush hour (roughly 6:30–9:30 AM inbound, 3:30–7:00 PM outbound) can add 20–40 minutes. Your fare is fixed when you book — traffic does not change what you pay.",
        headers: ["Destination", "Distance", "Typical drive", "Usual route"],
        rows: [
          ["Downtown Washington, DC", "About 22 miles", "30–45 min", "I-95 North → I-395 North"],
          ["Reagan National (DCA)", "About 24 miles", "30–45 min", "I-95 North → I-395 North"],
          ["Dulles International (IAD)", "About 33 miles", "45–60 min", "I-95 North → I-495 West → Dulles Toll Road (VA-267)"],
          ["Baltimore/Washington (BWI)", "About 55 miles", "70–90 min", "I-95 North → Baltimore-Washington Pkwy (MD-295)"]
        ]
      },
      {
        title: "Hourly charters — start at 2 hours",
        note: "Ideal for multi-stop days, roadshows, and waiting between meetings. All-in hourly prices are one all-in price including gratuity and fees, with no separate gratuity or card fee added.",
        headers: ["Vehicle", "Hourly rate", "2 hours, all-in"],
        rows: [
          ["Executive Sedan", "$80 all-in/hr", "$160.00"],
          ["Luxury SUV", "$95 all-in/hr", "$190.00"],
          ["First Class", "$135.96 all-in/hr", "$271.92"],
          ["Executive Sprinter", "$171.81 all-in/hr", "$343.61"]
        ]
      }
    ],
    faqs: [
      {
        q: "Which airport is closest to Woodbridge?",
        a: "Reagan National (DCA) — about 24 miles, usually 30–45 minutes via I-95 North. Dulles (IAD) is about 33 miles and 45–60 minutes, and BWI is about 55 miles and 70–90 minutes. Most Woodbridge trips use DCA unless the flight or fare points elsewhere."
      },
      {
        q: "What if my flight is delayed?",
        a: "Your chauffeur tracks your flight in real time and adjusts automatically — a delayed landing does not leave you stranded, and you are not charged extra because your flight ran late. Just make sure your flight number is on the booking."
      },
      {
        q: "How much waiting time is included?",
        a: "60 minutes of complimentary waiting time on airport pickups, counted from your flight's actual arrival. That covers baggage claim and, for international arrivals, customs and immigration. After the complimentary hour, waiting time is $1 per minute."
      },
      {
        q: "Do you provide child car seats?",
        a: "Yes — a child car seat is available for $20. Mention it when you book so dispatch sends a vehicle with the seat fitted."
      },
      {
        q: "Can I cancel or change my booking?",
        a: "Yes. Cancellation is free up to 24 hours before pickup, and your card is not charged until 24 hours before pickup. To change the date, time, or destination, call (202) 951-7172 or email booking@shinelimos.com and dispatch will adjust your booking."
      }
    ]
  },
  {
    slug: "clifton-va",
    fromPrice: 103.01,
    airportFares: {
      dca: { base: 135.99, allIn: 168.09 },
      iad: { base: 103.01, allIn: 127.32 },
      bwi: { base: 218.73, allIn: 270.35 },
    },
    city: "Clifton VA",
    region: "Limo Service",
    hero: "/location car/clifton va.webp",
    intro:
      "Clifton is a tiny historic town of a few hundred people in southwestern Fairfax County — and Shine Limos knows its winding country roads. We provide Clifton limo and black car service for airport transfers, winery weddings, and evenings out. Your chauffeur meets you at your door, even where the streets were laid out for horse-and-buggy traffic.",
    highlights: [
      "Dulles (IAD) is the closest airport — 25–35 min",
      "Weddings at Paradise Springs Winery",
      "Small-town pickups on quiet country roads",
      "Fixed fares quoted instantly before you book"
    ],
    landmarks: ["Historic Downtown Clifton", "Paradise Springs Winery", "Hemlock Overlook Regional Park", "Burke Lake Park", "Fairfax Station Railroad Museum", "Clifton Farmers Market"],
    seoTitle: "Clifton VA Limo & Black Car Service | Shine Limos",
    seoDesc:
      "Chauffeured Clifton VA limo and black car service — airport transfers to Dulles (IAD), Reagan National (DCA) and BWI, winery weddings and evenings out. Fixed fares, flight tracking, 60 minutes free airport waiting.",
    guideSections: [
      {
        heading: "Clifton VA at a glance",
        paragraphs: [
          "Clifton is a tiny incorporated town of a few hundred people on Popes Head Creek, built around the old Orange & Alexandria Railroad depot at the heart of a 42-acre historic district of picket fences and Main Street porches. Less than 30 miles from Washington, DC, it feels a world away — horse farms, wooded lanes, and a pace the rest of Fairfax County left behind.",
          "Clifton has no highway frontage of its own: every trip starts on Clifton Road (Route 645), a two-lane road through the historic district, before reaching Route 28. Just outside town, Paradise Springs Winery — the first winery in Fairfax County and the closest winery to Washington, DC — anchors weddings and tastings, and Hemlock Overlook Regional Park offers 400 acres of wooded trails on the Bull Run."
        ]
      },
      {
        heading: "Airport transfers from Clifton VA",
        paragraphs: [
          "Dulles (IAD) is the closest airport to Clifton — about 18 miles, usually 25–35 minutes via Clifton Road and Route 28 (Sully Road) North. Reagan National (DCA) is about 28 miles and typically 40–55 minutes, and Baltimore/Washington (BWI) is about 62 miles at 75–105 minutes. Your exact fare is quoted instantly when you book, with fixed pricing — traffic never changes what you pay.",
          "Every airport pickup includes real-time flight tracking and 60 minutes of complimentary waiting from your flight's actual arrival, so a delayed landing costs you nothing extra. Meet & greet inside the terminal — your chauffeur waiting with a name sign — is available for $20. The slow start on Clifton's two-lane roads is built into your pickup time, so you are never rushed out of the historic district."
        ]
      },
      {
        heading: "Hourly charters & events in Clifton VA",
        paragraphs: [
          "Clifton books hourly charters for weddings at Paradise Springs Winery — which seats up to 150 guests across three indoor and outdoor spaces — and for events at Hemlock Overlook, Main Street gatherings, and Saturday mornings at the Clifton Farmers Market. The Executive Sprinter carries the whole wedding party together, and your chauffeur handles the winding country roads.",
          "Charters start at 2 hours, and your chauffeur stays with you between stops, so a winery afternoon or a wedding day runs on your schedule. For evenings out, an hourly charter covers dinner in Fairfax or Vienna and the ride home without anyone in the party needing to drive."
        ]
      }
    ],
    infoTables: [
      {
        title: "Getting to the airports from Clifton VA",
        note: "Typical drive times outside rush hour. Weekday rush hour (roughly 6:30–9:30 AM inbound, 3:30–7:00 PM outbound) can add 20–40 minutes. Your fare is fixed when you book — traffic does not change what you pay.",
        headers: ["Destination", "Distance", "Typical drive", "Usual route"],
        rows: [
          ["Downtown Washington, DC", "About 25 miles", "35–45 min", "Fairfax County Pkwy → I-66 East"],
          ["Reagan National (DCA)", "About 28 miles", "40–55 min", "Fairfax County Pkwy → I-66 East → GW Pkwy"],
          ["Dulles International (IAD)", "About 18 miles", "25–35 min", "Clifton Road → Route 28 (Sully Road) North"],
          ["Baltimore/Washington (BWI)", "About 62 miles", "75–105 min", "I-66 East → I-495 → Baltimore-Washington Pkwy (MD-295)"]
        ]
      },
      {
        title: "Hourly charters — start at 2 hours",
        note: "Ideal for multi-stop days, roadshows, and waiting between meetings. All-in hourly prices are one all-in price including gratuity and fees, with no separate gratuity or card fee added.",
        headers: ["Vehicle", "Hourly rate", "2 hours, all-in"],
        rows: [
          ["Executive Sedan", "$80 all-in/hr", "$160.00"],
          ["Luxury SUV", "$95 all-in/hr", "$190.00"],
          ["First Class", "$135.96 all-in/hr", "$271.92"],
          ["Executive Sprinter", "$171.81 all-in/hr", "$343.61"]
        ]
      }
    ],
    faqs: [
      {
        q: "How long is the drive from Clifton to Dulles Airport?",
        a: "About 18 miles, usually 25–35 minutes via Clifton Road and Route 28 (Sully Road) North. The first few miles are two-lane country roads through the historic district, so your chauffeur builds that slow start into the pickup time. Reagan National (DCA) is about 28 miles and 40–55 minutes, and BWI is about 62 miles and 75–105 minutes."
      },
      {
        q: "What if my flight is delayed?",
        a: "Your chauffeur tracks your flight in real time and adjusts automatically — a delayed landing does not leave you stranded, and you are not charged extra because your flight ran late. Just make sure your flight number is on the booking."
      },
      {
        q: "How much waiting time is included?",
        a: "60 minutes of complimentary waiting time on airport pickups, counted from your flight's actual arrival. That covers baggage claim and, for international arrivals, customs and immigration. After the complimentary hour, waiting time is $1 per minute."
      },
      {
        q: "How far in advance should I book?",
        a: "As soon as your flights are set — especially around holidays, early-morning departures, and major DC events. Same-day bookings are welcome with at least 1 hour's advance notice; call dispatch at (202) 951-7172 and we will confirm on the spot."
      },
      {
        q: "Can I cancel or change my booking?",
        a: "Yes. Cancellation is free up to 24 hours before pickup, and your card is not charged until 24 hours before pickup. To change the date, time, or destination, call (202) 951-7172 or email booking@shinelimos.com and dispatch will adjust your booking."
      }
    ]
  },
  {
    slug: "oakton-va",
    fromPrice: 94.00,
    airportFares: {
      dca: { base: 110.72, allIn: 136.85 },
      iad: { base: 94.00, allIn: 116.18 },
      bwi: { base: 193.46, allIn: 239.11 },
    },
    city: "Oakton VA",
    region: "Limo Service",
    hero: "/location car/oakton va.webp",
    intro:
      "Oakton is a quiet, wooded community of about 35,000 in Fairfax County, tucked between Vienna, Fairfax, and Tysons. We provide Oakton limo and black car service for airport transfers, school and wedding runs, and evenings at Wolf Trap. Your chauffeur knows the neighborhood streets and the fastest way to every airport.",
    highlights: [
      "Dulles (IAD) is the closest airport — 20–30 min",
      "Vienna/Fairfax-GMU Metro station minutes away",
      "Weddings & events at Nottoway Park's Hunter House",
      "Fixed fares quoted instantly before you book"
    ],
    landmarks: ["Oak Marr RECenter", "Nottoway Park", "Flint Hill School", "Oakton High School", "Vienna/Fairfax-GMU Metro Station", "Wolf Trap National Park"],
    seoTitle: "Oakton VA Limo & Black Car Service | Shine Limos",
    seoDesc:
      "Chauffeured Oakton VA limo and black car service — airport transfers to Dulles (IAD), Reagan National (DCA) and BWI, weddings, school runs and Wolf Trap nights. Fixed fares, flight tracking, 60 minutes free airport waiting.",
    guideSections: [
      {
        heading: "Oakton VA at a glance",
        paragraphs: [
          "Oakton is an unincorporated community of about 35,000 in north-central Fairfax County, spanning the 22124 ZIP code between Vienna, Fairfax, and Tysons. It was called Flint Hill until 1883, when it was renamed for a giant oak at the corner of Chain Bridge Road and Hunter Mill Road — and the tall oaks are still the defining feature, on wooded lots of two acres or more.",
          "Oakton is almost entirely residential, with no real downtown of its own — it borrows Vienna's Church Street, Tysons' offices, and Fairfax's shopping. The anchors are the Oak Marr RECenter and golf complex, Nottoway Park, Flint Hill School (K–12, founded 1956), and Oakton High School, with the Vienna/Fairfax-GMU Metro station sitting just east of town."
        ]
      },
      {
        heading: "Airport transfers from Oakton VA",
        paragraphs: [
          "Dulles (IAD) is the closest airport to Oakton — about 14 miles, usually 20–30 minutes via Route 123 and the Dulles Toll Road (VA-267). Reagan National (DCA) is about 20 miles and typically 30–40 minutes via I-66, and Baltimore/Washington (BWI) is about 50 miles at 60–75 minutes. Your exact fare is quoted instantly when you book, with fixed pricing — traffic never changes what you pay.",
          "Every airport pickup includes real-time flight tracking and 60 minutes of complimentary waiting from your flight's actual arrival, so a delayed landing costs you nothing extra. Meet & greet inside the terminal — your chauffeur waiting with a name sign — is available for $20. Tell us your flight number when you book and dispatch handles the rest."
        ]
      },
      {
        heading: "Hourly charters & events in Oakton VA",
        paragraphs: [
          "Oakton books hourly charters for weddings at Hunter House in Nottoway Park — which holds 75 guests indoors and 150 outdoors — school events at Flint Hill and Oakton High, and evenings at Wolf Trap National Park just over the Vienna line. The Executive Sprinter carries the whole group, with room for instruments, gear, and picnic baskets.",
          "Corporate days work the same way: an hourly charter covers a Tysons roadshow, a Fairfax meeting, and the airport run home, with your chauffeur waiting between stops. Charters start at 2 hours, and the day runs on your schedule, not a rideshare queue."
        ]
      }
    ],
    infoTables: [
      {
        title: "Getting to the airports from Oakton VA",
        note: "Typical drive times outside rush hour. Weekday rush hour (roughly 6:30–9:30 AM inbound, 3:30–7:00 PM outbound) can add 20–40 minutes. Your fare is fixed when you book — traffic does not change what you pay.",
        headers: ["Destination", "Distance", "Typical drive", "Usual route"],
        rows: [
          ["Downtown Washington, DC", "About 18 miles", "30–40 min", "I-66 East"],
          ["Reagan National (DCA)", "About 20 miles", "30–40 min", "I-66 East → GW Pkwy"],
          ["Dulles International (IAD)", "About 14 miles", "20–30 min", "Route 123 → Dulles Toll Road (VA-267)"],
          ["Baltimore/Washington (BWI)", "About 50 miles", "60–75 min", "I-66 East → I-495 → Baltimore-Washington Pkwy (MD-295)"]
        ]
      },
      {
        title: "Hourly charters — start at 2 hours",
        note: "Ideal for multi-stop days, roadshows, and waiting between meetings. All-in hourly prices are one all-in price including gratuity and fees, with no separate gratuity or card fee added.",
        headers: ["Vehicle", "Hourly rate", "2 hours, all-in"],
        rows: [
          ["Executive Sedan", "$80 all-in/hr", "$160.00"],
          ["Luxury SUV", "$95 all-in/hr", "$190.00"],
          ["First Class", "$135.96 all-in/hr", "$271.92"],
          ["Executive Sprinter", "$171.81 all-in/hr", "$343.61"]
        ]
      }
    ],
    faqs: [
      {
        q: "How long is the drive from Oakton to Dulles Airport?",
        a: "About 14 miles, usually 20–30 minutes via Route 123 and the Dulles Toll Road (VA-267). Dulles is the closer and usually faster option from Oakton. Reagan National (DCA) is about 20 miles and 30–40 minutes via I-66, and BWI is about 50 miles and 60–75 minutes."
      },
      {
        q: "What if my flight is delayed?",
        a: "Your chauffeur tracks your flight in real time and adjusts automatically — a delayed landing does not leave you stranded, and you are not charged extra because your flight ran late. Just make sure your flight number is on the booking."
      },
      {
        q: "Do you provide child car seats?",
        a: "Yes — a child car seat is available for $20. Mention it when you book so dispatch sends a vehicle with the seat fitted."
      },
      {
        q: "How much waiting time is included?",
        a: "60 minutes of complimentary waiting time on airport pickups, counted from your flight's actual arrival. That covers baggage claim and, for international arrivals, customs and immigration. After the complimentary hour, waiting time is $1 per minute."
      },
      {
        q: "Can I cancel or change my booking?",
        a: "Yes. Cancellation is free up to 24 hours before pickup, and your card is not charged until 24 hours before pickup. To change the date, time, or destination, call (202) 951-7172 or email booking@shinelimos.com and dispatch will adjust your booking."
      }
    ]
  },
  {
    slug: "lorton-va",
    fromPrice: 100.76,
    airportFares: {
      dca: { base: 100.76, allIn: 124.54 },
      iad: { base: 141.27, allIn: 174.61 },
      bwi: { base: 191.31, allIn: 236.46 },
    },
    city: "Lorton VA",
    region: "Limo Service",
    hero: "/location car/lorton va.webp",
    intro:
      "Lorton is a Fairfax County community of about 20,000 on the I-95 corridor, roughly 18 miles south of Washington, DC — home to the Amtrak Auto Train and the Workhouse Arts Center. We provide Lorton limo and black car service for airport transfers, Auto Train drop-offs, and events. Your chauffeur covers Lorton 24/7, from early DCA runs to late Auto Train arrivals.",
    highlights: [
      "Reagan National (DCA) is the closest airport — 25–35 min",
      "Amtrak Auto Train drop-offs & pickups",
      "Events at the Workhouse Arts Center & Gunston Hall",
      "Fixed fares quoted instantly before you book"
    ],
    landmarks: ["Workhouse Arts Center", "Gunston Hall", "Mason Neck State Park", "Pohick Bay Regional Park", "Laurel Hill Golf Club", "Amtrak Auto Train Station"],
    seoTitle: "Lorton VA Limo & Black Car Service | Shine Limos",
    seoDesc:
      "Chauffeured Lorton VA limo and black car service — airport transfers to Reagan National (DCA), Dulles (IAD) and BWI, Amtrak Auto Train runs and events. Fixed fares, flight tracking, 60 minutes free airport waiting.",
    guideSections: [
      {
        heading: "Lorton VA at a glance",
        paragraphs: [
          "Lorton is a Fairfax County community of about 20,000 on the I-95 corridor, roughly 18 miles south of Washington, DC. It is the northern terminus of Amtrak's Auto Train — where passengers and their cars board for Sanford, Florida — and it has its own VRE station on the Fredericksburg Line, with Fort Belvoir just next door.",
          "West of I-95, the former Lorton Reformatory has been reborn as the Workhouse Arts Center, where suffragists were imprisoned in 1917 for picketing the White House. East of Route 1, the Mason Neck peninsula opens onto 6,000 acres of protected parkland: Mason Neck State Park, Pohick Bay Regional Park, and George Mason's Gunston Hall, home of the author of the Virginia Declaration of Rights."
        ]
      },
      {
        heading: "Airport transfers from Lorton VA",
        paragraphs: [
          "Reagan National (DCA) is the closest airport to Lorton — about 17 miles, usually 25–35 minutes via the Fairfax County Parkway and I-95. Dulles (IAD) is about 27 miles and typically 40–50 minutes, and Baltimore/Washington (BWI) is about 51 miles at 60–75 minutes. Your exact fare is quoted instantly when you book, with fixed pricing — traffic never changes what you pay.",
          "Every airport pickup includes real-time flight tracking and 60 minutes of complimentary waiting from your flight's actual arrival, so a delayed landing costs you nothing extra. Meet & greet inside the terminal — your chauffeur waiting with a name sign — is available for $20. Tell us your flight number when you book and dispatch handles the rest."
        ]
      },
      {
        heading: "Hourly charters & events in Lorton VA",
        paragraphs: [
          "Lorton books hourly charters for weddings and events at the Workhouse Arts Center and Gunston Hall, group outings on the Mason Neck peninsula, and Fort Belvoir occasions. The Executive Sprinter carries the whole party together, with room for luggage, gear, and event supplies.",
          "The Auto Train is a Lorton specialty: arriving passengers step off with their cars still on the train, and a chauffeur meets them at the station for the ride home — or drops a group at the station with time to spare. Charters start at 2 hours, and your chauffeur stays with you between stops."
        ]
      }
    ],
    infoTables: [
      {
        title: "Getting to the airports from Lorton VA",
        note: "Typical drive times outside rush hour. Weekday rush hour (roughly 6:30–9:30 AM inbound, 3:30–7:00 PM outbound) can add 20–40 minutes. Your fare is fixed when you book — traffic does not change what you pay.",
        headers: ["Destination", "Distance", "Typical drive", "Usual route"],
        rows: [
          ["Downtown Washington, DC", "About 19 miles", "30–40 min", "I-95 North → I-395 North"],
          ["Reagan National (DCA)", "About 17 miles", "25–35 min", "Fairfax County Pkwy → I-95 North"],
          ["Dulles International (IAD)", "About 27 miles", "40–50 min", "Fairfax County Pkwy → Dulles Toll Road (VA-267)"],
          ["Baltimore/Washington (BWI)", "About 51 miles", "60–75 min", "I-95 North → I-495 → Baltimore-Washington Pkwy (MD-295)"]
        ]
      },
      {
        title: "Hourly charters — start at 2 hours",
        note: "Ideal for multi-stop days, roadshows, and waiting between meetings. All-in hourly prices are one all-in price including gratuity and fees, with no separate gratuity or card fee added.",
        headers: ["Vehicle", "Hourly rate", "2 hours, all-in"],
        rows: [
          ["Executive Sedan", "$80 all-in/hr", "$160.00"],
          ["Luxury SUV", "$95 all-in/hr", "$190.00"],
          ["First Class", "$135.96 all-in/hr", "$271.92"],
          ["Executive Sprinter", "$171.81 all-in/hr", "$343.61"]
        ]
      }
    ],
    faqs: [
      {
        q: "How long is the drive from Lorton to Reagan National Airport?",
        a: "About 17 miles, usually 25–35 minutes via the Fairfax County Parkway and I-95 North. Reagan National is Lorton's closest airport. Dulles (IAD) is about 27 miles and 40–50 minutes, and BWI is about 51 miles and 60–75 minutes."
      },
      {
        q: "Do you pick up from the Amtrak Auto Train station?",
        a: "Yes — Lorton is the northern terminus of Amtrak's Auto Train, and we run drop-offs and pickups at the station daily. Your chauffeur meets arriving passengers at the station for the ride home, and for departures we time the pickup so you arrive with time to spare. Tell dispatch your train details when you book."
      },
      {
        q: "What if my flight is delayed?",
        a: "Your chauffeur tracks your flight in real time and adjusts automatically — a delayed landing does not leave you stranded, and you are not charged extra because your flight ran late. Just make sure your flight number is on the booking."
      },
      {
        q: "How much waiting time is included?",
        a: "60 minutes of complimentary waiting time on airport pickups, counted from your flight's actual arrival. That covers baggage claim and, for international arrivals, customs and immigration. After the complimentary hour, waiting time is $1 per minute."
      },
      {
        q: "Can I cancel or change my booking?",
        a: "Yes. Cancellation is free up to 24 hours before pickup, and your card is not charged until 24 hours before pickup. To change the date, time, or destination, call (202) 951-7172 or email booking@shinelimos.com and dispatch will adjust your booking."
      }
    ]
  },
];

export const TESTIMONIALS = [
  {
    name: "David Vance",
    role: "Google Review • Sep 2026",
    quote:
      "Booked an Executive Sedan from Dulles (IAD) to downtown DC. The flight was delayed 45 minutes, but our chauffeur Ali tracked the plane and was waiting right at baggage claim. Immaculate Cadillac, cold water, flawless ride.",
  },
  {
    name: "Sarah & Brian Jenkins",
    role: "Google Review • Aug 2026",
    quote:
      "We reserved a Mercedes Sprinter and Cadillac Escalade for our wedding party in Alexandria. The drivers arrived 15 minutes early in pristine suits, vehicles were spotless, and the dispatch team answered immediately when we needed to tweak our schedule.",
  },
  {
    name: "Robert Sterling",
    role: "Google Review • Sep 2026",
    quote:
      "Shine Limos is our executive team's go-to for Capitol Hill meetings and Reagan (DCA) transfers. Direct billing, itemized invoices, professional chauffeurs who know every detour in DC. Highly recommended.",
  },
  {
    name: "Elena Rostova",
    role: "Yelp Verified • Jul 2026",
    quote:
      "Used Shine Limos for a family transfer from BWI Airport to McLean, VA. The child car seat was installed safely before pickup and the vehicle was exceptionally clean. Truly first-class luxury transportation.",
  },
];
export const DISPLAY_FLEET = (() => { const pick = (slug: string) => FLEET.find((v) => v.slug === slug); const sedan = pick('executive-sedan') || FLEET[0]; const suv = pick('luxury-suv') || pick('cadillac-escalade'); const first = pick('s-class'); const sprinter = pick('sprinter-van'); const bus30 = pick('24-28-passenger-mini-bus'); const bus50 = pick('32-36-passenger-mini-bus'); const coach55 = pick('55-passenger-motor-coach'); return [sedan && { ...sedan, name: 'Executive Sedan', description: 'The Mercedes-Benz E-Class is a sophisticated executive sedan designed for exceptional comfort, elegance, and performance, ideal for executive travel, airport transfers, and special occasions.', examples: 'Mercedes E-Class or similar', image: '/images/media-generation-photorealistic-black-mercedes-0-c3e94d5e-b361-484d-8867-d2ef9ef3f66c.webp' }, suv && { ...suv, name: 'Luxury SUV', description: 'The Cadillac Escalade ESV is a bold full-size luxury SUV with a spacious cabin, handcrafted interior, and advanced technology for family trips, executive travel, and special events.', examples: 'Cadillac Escalade ESV or similar' }, first && { ...first, name: 'First Class', description: 'The Mercedes-Benz S-Class is the ultimate expression of luxury, comfort, and cutting-edge technology, with an elegant design and handcrafted interior for business travel and special occasions.', examples: 'Mercedes S-Class or similar', image: '/images/media-generation-photorealistic-black-mercedes-0-d375c845-bfe2-4c9e-a6ca-08adbee4a813.webp' }, sprinter && { ...sprinter, name: 'Sprinter', description: 'The Mercedes-Benz Sprinter Limo blends luxury, space, and modern comfort for group transportation, with plush seating, ambient lighting, and ample legroom for events, weddings, and airport transfers.' }, bus30 && { ...bus30, slug: '24-28-passenger-mini-bus', name: '24-28 Passenger Mini Bus', passengers: 28, luggage: 20, examples: 'Call for quote', callForQuote: true }, bus50 && { ...bus50, slug: '32-36-passenger-mini-bus', name: '32-36 Passenger Mini Bus', passengers: 36, luggage: 25, examples: 'Call for quote', callForQuote: true }, coach55 && { ...coach55, slug: '55-passenger-motor-coach', name: '55 Passenger Motor Coach', passengers: 55, luggage: 55, examples: 'Call for quote', callForQuote: true }].filter(Boolean) as (typeof FLEET[number] & { callForQuote?: boolean })[]; })();
