export const SITE_NAME = "The Beachmaker, Autograph Collection Residences";
export const SITE_SHORT = "The Beachmaker";
export const TAGLINE = "The glamour of your everyday";
export const BRAND_ESSENCE = "Laid back luxury.";

export function siteUrl() {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  return fromEnv || "https://thebeachmaker.com";
}

export const NAV = [
  { href: "/#residences", label: "Residences" },
  { href: "/#level-8", label: "Level 8" },
  { href: "/#floor-plans", label: "Floor Plans" },
  { href: "/#amenities", label: "Amenities" },
  { href: "/#area", label: "Area" },
  { href: "/articles", label: "Articles" },
] as const;

export const INTERESTS = [
  "Resort Residence",
  "Level 8 Private Home",
  "Founders Club",
] as const;

export type Interest = (typeof INTERESTS)[number];

export const AT_A_GLANCE = [
  {
    label: "Residences",
    value: "161 Exclusive Residences",
    detail: "Plus 10 Level 8 private homes",
  },
  {
    label: "Location",
    value: "Madeira Beach, FL",
    detail: "1 mile from John's Pass",
  },
  {
    label: "Collection",
    value: "Autograph Collection",
    detail: "Marriott Autograph Collection Residences",
  },
  {
    label: "Early ownership",
    value: "Founders Club",
    detail: "For the earliest owners",
  },
] as const;

export const FOUNDERS_PRIVILEGES = [
  {
    title: "First selection",
    body: "First selection of the finest residences in the building.",
  },
  {
    title: "Furniture package",
    body: "A luxury furniture package is included for Founders Club members.",
  },
  {
    title: "Full amenity access",
    body: "Full access to The Beachmaker amenities.",
  },
] as const;

export const PROCESS_STEPS = [
  {
    step: "01",
    title: "Select",
    body: "Select your preferred residence and discover the floor plans and features available.",
  },
  {
    step: "02",
    title: "Reserve",
    body: "Reserve your residence with a refundable deposit and take the time to review all documentation.",
  },
  {
    step: "03",
    title: "Secure",
    body: "Secure your residence with a purchase deposit, confirming your place among The Beachmaker's founding owners.",
  },
  {
    step: "04",
    title: "Close",
    body: "Complete your purchase at closing and take ownership of your new Gulf Coast address.",
  },
  {
    step: "05",
    title: "Begin",
    body: "Begin your Beachmaker lifestyle.",
  },
] as const;

export type SuiteType = {
  id: string;
  name: string;
  summary: string;
  renderings: { src: string; alt: string; width: number; height: number }[];
  floorplans: { src: string; alt: string; width: number; height: number }[];
};

export const SUITE_TYPES: SuiteType[] = [
  {
    id: "king",
    name: "King Suite",
    summary:
      "A king suite with a living area, lattice detailing, and a private bath. Floor plans shown are representative sheets from the residence collection.",
    renderings: [
      {
        src: "/images/suite-king-bedroom.webp",
        alt: "King suite bedroom at The Beachmaker with wood lattice headboard wall",
        width: 1600,
        height: 900,
      },
      {
        src: "/images/suite-king-living-area.webp",
        alt: "King suite living area with seating and lattice screen at The Beachmaker",
        width: 1600,
        height: 900,
      },
      {
        src: "/images/suite-bathroom.webp",
        alt: "Guest bathroom with stone finishes and wood vanity at The Beachmaker",
        width: 1600,
        height: 1154,
      },
    ],
    floorplans: [
      {
        src: "/images/floorplans/floorplan-king-suite-a.webp",
        alt: "Floor plan of King Suite A (KS-A) at The Beachmaker",
        width: 1080,
        height: 1080,
      },
      {
        src: "/images/floorplans/floorplan-king-suite-a-alt.webp",
        alt: "Floor plan of King Suite A at The Beachmaker (alternate sheet)",
        width: 1080,
        height: 1080,
      },
    ],
  },
  {
    id: "double-queen",
    name: "Double Queen Suite",
    summary:
      "A double queen suite arranged for shared stays, with a desk, lattice divider, and guest bath.",
    renderings: [
      {
        src: "/images/suite-double-queen-room.webp",
        alt: "Double queen guest room with two beds at The Beachmaker",
        width: 1600,
        height: 900,
      },
      {
        src: "/images/suite-double-queen-bedroom.webp",
        alt: "Double queen suite with desk and lattice divider at The Beachmaker",
        width: 1600,
        height: 1051,
      },
      {
        src: "/images/suite-bathroom.webp",
        alt: "Guest bathroom with stone finishes and wood vanity at The Beachmaker",
        width: 1600,
        height: 1154,
      },
    ],
    floorplans: [
      {
        src: "/images/floorplans/floorplan-double-queen-suite-a.webp",
        alt: "Floor plan of Double Queen Suite A (DQ-A) at The Beachmaker",
        width: 1080,
        height: 1080,
      },
    ],
  },
  {
    id: "cabana",
    name: "Cabana Suite",
    summary:
      "A cabana suite oriented toward palms and the water, with its own floor plan sheet.",
    renderings: [
      {
        src: "/images/exterior-cabana-view.webp",
        alt: "View from a Beachmaker cabana toward palms and the water",
        width: 1600,
        height: 900,
      },
      {
        src: "/images/exterior-gulf-side-pool-deck.webp",
        alt: "Gulf-side view of The Beachmaker with pool deck, cabanas and balconies",
        width: 1600,
        height: 1183,
      },
    ],
    floorplans: [
      {
        src: "/images/floorplans/floorplan-cabana-suite.webp",
        alt: "Floor plan of the Cabana Suite at The Beachmaker",
        width: 1080,
        height: 1080,
      },
    ],
  },
  {
    id: "villa",
    name: "1 Bedroom Villa Suite",
    summary:
      "A one-bedroom villa suite. Representative plans include Villa A and the 1 Bedroom/Bunk Villa E sheet.",
    renderings: [
      {
        src: "/images/suite-king-living-area.webp",
        alt: "King suite living area with seating and lattice screen at The Beachmaker",
        width: 1600,
        height: 900,
      },
      {
        src: "/images/suite-bathroom.webp",
        alt: "Guest bathroom with stone finishes and wood vanity at The Beachmaker",
        width: 1600,
        height: 1154,
      },
    ],
    floorplans: [
      {
        src: "/images/floorplans/floorplan-1br-villa-a.webp",
        alt: "Floor plan of 1 Bedroom Villa A (1BDRM-A) at The Beachmaker",
        width: 1080,
        height: 1080,
      },
      {
        src: "/images/floorplans/floorplan-1br-bunk-villa-e.webp",
        alt: "Floor plan of 1 Bedroom/Bunk Villa E (BDRM-E) at The Beachmaker",
        width: 1080,
        height: 1080,
      },
    ],
  },
  {
    id: "hospitality",
    name: "Hospitality Suite",
    summary:
      "A hospitality suite. The plan shown is the Hospitality Suite Double Queen sheet.",
    renderings: [
      {
        src: "/images/suite-double-queen-bedroom.webp",
        alt: "Double queen suite with desk and lattice divider at The Beachmaker",
        width: 1600,
        height: 1051,
      },
      {
        src: "/images/suite-bathroom.webp",
        alt: "Guest bathroom with stone finishes and wood vanity at The Beachmaker",
        width: 1600,
        height: 1154,
      },
    ],
    floorplans: [
      {
        src: "/images/floorplans/floorplan-hospitality-suite-double-queen.webp",
        alt: "Floor plan of the Hospitality Suite Double Queen (#624) at The Beachmaker",
        width: 1080,
        height: 1080,
      },
    ],
  },
];

export const FLOORS = [
  { id: "4", label: "4th Floor" },
  { id: "5", label: "5th Floor" },
  { id: "6", label: "6th Floor" },
  { id: "7", label: "7th Floor" },
  { id: "8", label: "Level 8" },
] as const;

export const LEVEL8_UNITS = [
  { unit: "801", sf: "2,893" },
  { unit: "802", sf: "2,853" },
  { unit: "803", sf: "2,287" },
  { unit: "804", sf: "2,499" },
  { unit: "805", sf: "2,181" },
  { unit: "806", sf: "2,491" },
  { unit: "807", sf: "2,180" },
  { unit: "808", sf: "2,185" },
  { unit: "809", sf: "2,598" },
  { unit: "810", sf: "2,986" },
] as const;

export const SCHEMES = [
  {
    id: "A",
    name: "Whitewashed Driftwood",
    slug: "whitewashed-driftwood",
    rooms: [
      {
        id: "living-room",
        label: "Living Room",
        src: "/images/schemes/scheme-a-whitewashed-driftwood-living-room.webp",
        alt: "Level 8 residence living room in the Whitewashed Driftwood interior scheme",
        width: 1600,
        height: 1070,
      },
      {
        id: "kitchen-bar",
        label: "Kitchen & Bar",
        src: "/images/schemes/scheme-a-whitewashed-driftwood-kitchen-bar.webp",
        alt: "Level 8 residence kitchen and bar in the Whitewashed Driftwood interior scheme",
        width: 1600,
        height: 1070,
      },
      {
        id: "primary-bedroom",
        label: "Primary Bedroom",
        src: "/images/schemes/scheme-a-whitewashed-driftwood-primary-bedroom.webp",
        alt: "Level 8 residence primary bedroom in the Whitewashed Driftwood interior scheme",
        width: 1600,
        height: 1070,
      },
      {
        id: "primary-bathroom",
        label: "Primary Bath",
        src: "/images/schemes/scheme-a-whitewashed-driftwood-primary-bathroom.webp",
        alt: "Level 8 residence primary bathroom in the Whitewashed Driftwood interior scheme",
        width: 1593,
        height: 1593,
      },
    ],
  },
  {
    id: "B",
    name: "Forest Storm",
    slug: "forest-storm",
    rooms: [
      {
        id: "living-room",
        label: "Living Room",
        src: "/images/schemes/scheme-b-forest-storm-living-room.webp",
        alt: "Level 8 residence living room in the Forest Storm interior scheme",
        width: 1600,
        height: 1070,
      },
      {
        id: "kitchen-bar",
        label: "Kitchen & Bar",
        src: "/images/schemes/scheme-b-forest-storm-kitchen-bar.webp",
        alt: "Level 8 residence kitchen and bar in the Forest Storm interior scheme",
        width: 1600,
        height: 1070,
      },
      {
        id: "primary-bedroom",
        label: "Primary Bedroom",
        src: "/images/schemes/scheme-b-forest-storm-primary-bedroom.webp",
        alt: "Level 8 residence primary bedroom in the Forest Storm interior scheme",
        width: 1600,
        height: 1070,
      },
      {
        id: "primary-bathroom",
        label: "Primary Bath",
        src: "/images/schemes/scheme-b-forest-storm-primary-bathroom.webp",
        alt: "Level 8 residence primary bathroom in the Forest Storm interior scheme",
        width: 1593,
        height: 1593,
      },
    ],
  },
  {
    id: "C",
    name: "Sand Comber",
    slug: "sand-comber",
    rooms: [
      {
        id: "living-room",
        label: "Living Room",
        src: "/images/schemes/scheme-c-sand-comber-living-room.webp",
        alt: "Level 8 residence living room in the Sand Comber interior scheme",
        width: 1600,
        height: 1070,
      },
      {
        id: "kitchen-bar",
        label: "Kitchen & Bar",
        src: "/images/schemes/scheme-c-sand-comber-kitchen-bar.webp",
        alt: "Level 8 residence kitchen and bar in the Sand Comber interior scheme",
        width: 1600,
        height: 1070,
      },
      {
        id: "primary-bedroom",
        label: "Primary Bedroom",
        src: "/images/schemes/scheme-c-sand-comber-primary-bedroom.webp",
        alt: "Level 8 residence primary bedroom in the Sand Comber interior scheme",
        width: 1600,
        height: 1070,
      },
      {
        id: "primary-bathroom",
        label: "Primary Bath",
        src: "/images/schemes/scheme-c-sand-comber-primary-bathroom.webp",
        alt: "Level 8 residence primary bathroom in the Sand Comber interior scheme",
        width: 1593,
        height: 1593,
      },
    ],
  },
] as const;

export const AMENITIES = [
  {
    title: "Event & Wedding Venues",
    body: "Two beautifully appointed event venues: one accommodating approximately 200 guests, and one accommodating approximately 100 guests. Elegant spaces for weddings, celebrations, business events, and private parties.",
    images: [
      {
        src: "/images/amenity-ballroom.webp",
        alt: "Ballroom event venue at The Beachmaker",
        width: 1600,
        height: 1143,
      },
      {
        src: "/images/amenity-ballroom-event.webp",
        alt: "Ballroom at The Beachmaker set for an event",
        width: 1600,
        height: 1051,
      },
    ],
  },
  {
    title: "Bom Bom Pool Bar & Restaurant",
    body: "Take in the sun while staying cool with a refreshing drink and delicious food.",
    images: [
      {
        src: "/images/amenity-bom-bom-pool-bar.webp",
        alt: "Bom Bom Pool Bar and Restaurant at The Beachmaker",
        width: 1600,
        height: 900,
      },
    ],
  },
  {
    title: "Cozina Fine Dining Restaurant",
    body: "Enjoy a memorable meal at an exquisite dining destination.",
    images: [
      {
        src: "/images/amenity-cozina-restaurant-day.webp",
        alt: "Cozina fine dining restaurant at The Beachmaker in daylight",
        width: 1600,
        height: 1143,
      },
      {
        src: "/images/amenity-cozina-restaurant-dusk.webp",
        alt: "Cozina fine dining restaurant at The Beachmaker at dusk",
        width: 1600,
        height: 1143,
      },
    ],
  },
  {
    title: "Lobby Bar & Lounge",
    body: "Enjoy the sounds and ambiance of The Beachmaker while sipping on a refreshing drink and lounging at the lobby bar.",
    images: [
      {
        src: "/images/amenity-lobby.webp",
        alt: "The Beachmaker lobby lounge with warm lighting and seating",
        width: 1600,
        height: 1196,
      },
      {
        src: "/images/amenity-entry-lounge.webp",
        alt: "Entry lounge with patterned tile floor at The Beachmaker",
        width: 1600,
        height: 900,
      },
    ],
  },
  {
    title: "Archies Bodega Coffee House",
    body: "Start your morning with premium coffee and pastries in a relaxed setting.",
    images: [
      {
        src: "/images/amenity-archies-bodega-coffee.webp",
        alt: "Archies Bodega Coffee House at The Beachmaker",
        width: 1600,
        height: 900,
      },
    ],
  },
  {
    title: "Two Pools",
    body: "The club pool offers a serene adult retreat while the family pool invites splashing and play for guests of all ages.",
    images: [
      {
        src: "/images/exterior-pool-terrace-aerial.webp",
        alt: "Aerial view of The Beachmaker pool terrace and Gulf-side facade",
        width: 1600,
        height: 1143,
      },
      {
        src: "/images/exterior-pool-terrace-overhead.webp",
        alt: "Overhead view of The Beachmaker pool terrace with loungers and palms",
        width: 1600,
        height: 900,
      },
    ],
  },
] as const;

export const FAQS = [
  {
    question: "What is The Beachmaker, Autograph Collection Residences?",
    answer:
      "The Beachmaker, Autograph Collection Residences is a preconstruction address in Madeira Beach, Florida, offering 161 exclusive residences and 10 ultra-luxury private homes on Level 8. It is part of the Marriott Autograph Collection Residences.",
  },
  {
    question: "Where is The Beachmaker located?",
    answer:
      "The Beachmaker is in Madeira Beach, Florida, just a mile from John's Pass. Madeira Beach welcomes nearly four million visitors each year, with shops, restaurants, watersports, and the Gulf shoreline close at hand.",
  },
  {
    question: "What residence types are offered?",
    answer:
      "The residence collection includes King Suites, Double Queen Suites, Cabana Suites, 1 Bedroom Villa Suites, and Hospitality Suites on the residence floors, plus 10 private homes on Level 8.",
  },
  {
    question: "What are the Level 8 private homes?",
    answer:
      "Level 8 holds 10 private residences, Units 801 through 810. The Design Poole Level 8 diagram lists square footages confirmed by PEACE Architecture, the architect of record. Three interior schemes are shown: Whitewashed Driftwood, Forest Storm, and Sand Comber. Bedroom counts, balcony areas, and exposures are confirmed in the offering documents.",
  },
  {
    question: "What is the Founders Club?",
    answer:
      "The Founders Club is an exclusive membership for the earliest owners. Members receive first selection of the finest residences, a luxury furniture package, and full access to The Beachmaker amenities.",
  },
  {
    question: "What amenities are included?",
    answer:
      "Amenities include Cozina fine dining, Bom Bom Pool Bar and Restaurant, a Lobby Bar and Lounge, Archies Bodega Coffee House, two pools — an adult club pool and a family pool — and two event venues for approximately 200 and 100 guests.",
  },
  {
    question: "How does ownership work?",
    answer:
      "The path to ownership has five steps: select your preferred residence, reserve it with a refundable deposit and review the documentation, secure it with a purchase deposit, complete the purchase at closing, and begin your Beachmaker lifestyle.",
  },
  {
    question: "Are prices and completion dates published on this site?",
    answer:
      "Pricing, availability, deposits, and timing are confirmed directly with the sales team and in the documents required for a purchase. This site does not publish unconfirmed figures.",
  },
  {
    question: "What should a buyer review before purchasing?",
    answer:
      "Oral representations cannot be relied upon as correctly stating representations of the developer. For correct representations, make reference to the brochure and to the documents required by Section 718.503, Florida Statutes, to be furnished by a developer to a buyer or lessee.",
  },
] as const;

export const DISCLOSURE = [
  "ORAL REPRESENTATIONS CANNOT BE RELIED UPON AS CORRECTLY STATING REPRESENTATIONS OF THE DEVELOPER. FOR CORRECT REPRESENTATIONS, MAKE REFERENCE TO THIS BROCHURE AND TO THE DOCUMENTS REQUIRED BY SECTION 718.503, FLORIDA STATUTES, TO BE FURNISHED BY A DEVELOPER TO A BUYER OR LESSEE.",
  "SKETCHES AND ILLUSTRATIONS ARE ARTIST'S RENDERINGS. DETAILS AND FIELD VARIATIONS ARE SUBJECT TO CHANGE. ALL DIMENSIONS ARE APPROXIMATE, AND ALL FLOOR PLANS AND DEVELOPMENT PLANS ARE SUBJECT TO CHANGE.",
  "THERE ARE VARIOUS METHODS FOR CALCULATING THE TOTAL SQUARE FOOTAGE OF A CONDOMINIUM UNIT, AND DEPENDING ON THE METHOD OF CALCULATION, THE QUOTED SQUARE FOOTAGE MAY VARY BY MORE THAN A NOMINAL AMOUNT. DIMENSIONS STATED ARE MEASURED TO THE EXTERIOR BOUNDARIES OF THE EXTERIOR WALLS AND THE CENTERLINE OF INTERIOR DEMISING WALLS AND MAY BE LARGER THAN THE \"CONDOMINIUM UNIT\" AS DEFINED IN THE APPLICABLE DECLARATION OF CONDOMINIUM.",
] as const;
