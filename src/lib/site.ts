export const SITE_NAME = "The Beachmaker, Autograph Collection Residences";
export const SITE_SHORT = "The Beachmaker";
export const TAGLINE = "The glamour of your everyday";
export const BRAND_ESSENCE = "Laid back luxury.";

export function siteUrl() {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  return fromEnv || "https://thebeachmaker.com";
}

export const NAV = [
  { href: "/#ownership", label: "Ownership" },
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

export const STAT_STRIP = [
  { value: "161", label: "Resort Residences" },
  { value: "10", label: "Level 8 Private Homes" },
  { value: "1 Mile", label: "to John's Pass" },
  { value: "100%", label: "Turnkey Hotel-Managed" },
] as const;

export const OWNERSHIP_PILLARS = [
  {
    title: "Deed it. Live it.",
    body: "You own your Residence outright — a true Gulf Coast address you can use personally whenever you choose. This is deeded ownership, not a timeshare and not a hotel booking.",
  },
  {
    title: "Autograph Collection managed",
    body: "Outside of your personal stays, your Residence operates seamlessly as part of Marriott’s Autograph Collection hotel — so the property remains elevated, animated, and professionally presented year-round.",
  },
  {
    title: "Zero landlord headaches",
    body: "Professional hotel operations cover guest services, front desk, housekeeping, maintenance, security, and hospitality standards. Ownership stays turnkey, coastal, and hands-off.",
  },
  {
    title: "Resort life on demand",
    body: "From Cozina and Bom Bom to dual pools, event venues, and the lobby lounge, the resort lifestyle is built into daily ownership — not bolted on after the fact.",
  },
] as const;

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
    detail: "Premier selection for earliest owners",
  },
] as const;

export const FOUNDERS_PRIVILEGES = [
  {
    title: "First selection of premier Residences",
    body: "Founders Club members choose first among the finest Residences in the building — securing preferred floor, orientation, and residence type before the wider release.",
  },
  {
    title: "Luxury furniture package included",
    body: "Arrive to a fully furnished Residence. The Founders Club luxury furniture package is included, so your home is ready for personal use and Autograph Collection hospitality standards from day one.",
  },
  {
    title: "Full resort amenity access",
    body: "Enjoy complete access to The Beachmaker’s amenity world — dining, pools, lounges, coffee house, and event venues — as a defining privilege of Founders ownership.",
  },
] as const;

export const PROCESS_STEPS = [
  {
    step: "01",
    title: "Residence Selection & Floor Plans",
    body: "Explore the Residence collection and Level 8 private homes. Review renderings, floor plans, and confirmed square footages with the sales team to identify the layout, floor, and orientation that fit your coastal lifestyle.",
  },
  {
    step: "02",
    title: "Refundable Reservation & Document Review",
    body: "Reserve your preferred Residence with a refundable reservation while you review the offering documents. This is the deliberate due-diligence chapter — no pressure, clear paperwork, and time to understand the ownership structure.",
  },
  {
    step: "03",
    title: "Purchase Deposit & Founders Club Confirmation",
    body: "Secure your Residence with a purchase deposit and, for earliest owners, confirm Founders Club privileges — premier selection, the included luxury furniture package, and full amenity access.",
  },
  {
    step: "04",
    title: "Closing & Deeded Ownership",
    body: "Complete closing and take deeded ownership of your Beachmaker Residence. Your Gulf Coast address becomes yours — recorded, personal, and ready for the lifestyle ahead.",
  },
  {
    step: "05",
    title: "Turnkey Beachmaker Lifestyle",
    body: "Begin living — and letting the Autograph Collection operate — with professional hotel management handling hospitality outside your personal stays. Hands-off ownership. Pure coastal ease.",
  },
] as const;

export type SuiteType = {
  id: string;
  name: string;
  summary: string;
  features: string[];
  renderings: { src: string; alt: string; width: number; height: number }[];
  floorplans: {
    src: string;
    alt: string;
    width: number;
    height: number;
    label: string;
  }[];
};

export const SUITE_TYPES: SuiteType[] = [
  {
    id: "king",
    name: "King Residence",
    summary:
      "A refined King Residence with a distinct living area, lattice detailing, and a private bath — designed for unhurried Gulf Coast living.",
    features: [
      "King sleeping chamber with living lounge",
      "Lattice architectural detailing",
      "Private bath with stone finishes",
      "Founders Club turnkey furniture package available",
    ],
    renderings: [
      {
        src: "/images/suite-king-bedroom.webp",
        alt: "King Residence bedroom at The Beachmaker with wood lattice headboard wall",
        width: 1600,
        height: 900,
      },
      {
        src: "/images/suite-king-living-area.webp",
        alt: "King Residence living area with seating and lattice screen at The Beachmaker",
        width: 1600,
        height: 900,
      },
      {
        src: "/images/suite-bathroom.webp",
        alt: "Residence bathroom with stone finishes and wood vanity at The Beachmaker",
        width: 1600,
        height: 1154,
      },
    ],
    floorplans: [
      {
        src: "/images/floorplans/floorplan-king-suite-a.webp",
        alt: "Architectural floor plan for the King Residence at The Beachmaker",
        width: 1080,
        height: 869,
        label: "King Residence Plan",
      },
      {
        src: "/images/floorplans/floorplan-king-suite-a-alt.webp",
        alt: "Alternate architectural floor plan for the King Residence at The Beachmaker",
        width: 1080,
        height: 869,
        label: "King Residence Plan · Variation",
      },
    ],
  },
  {
    id: "double-queen",
    name: "Double Queen Residence",
    summary:
      "A Double Queen Residence arranged for shared stays, with a desk, lattice divider, and private bath.",
    features: [
      "Two queen sleeping arrangements",
      "Desk and lattice divider",
      "Private bath",
      "Founders Club turnkey furniture package available",
    ],
    renderings: [
      {
        src: "/images/suite-double-queen-room.webp",
        alt: "Double Queen Residence with two beds at The Beachmaker",
        width: 1600,
        height: 900,
      },
      {
        src: "/images/suite-double-queen-bedroom.webp",
        alt: "Double Queen Residence with desk and lattice divider at The Beachmaker",
        width: 1600,
        height: 1051,
      },
      {
        src: "/images/suite-bathroom.webp",
        alt: "Residence bathroom with stone finishes and wood vanity at The Beachmaker",
        width: 1600,
        height: 1154,
      },
    ],
    floorplans: [
      {
        src: "/images/floorplans/floorplan-double-queen-suite-a.webp",
        alt: "Architectural floor plan for the Double Queen Residence at The Beachmaker",
        width: 1080,
        height: 869,
        label: "Double Queen Residence Plan",
      },
    ],
  },
  {
    id: "cabana",
    name: "Cabana Residence",
    summary:
      "A Cabana Residence oriented toward palms and the water — an intimate coastal retreat within the collection.",
    features: [
      "Water-oriented Cabana Residence",
      "Palm and Gulf proximity",
      "Intimate coastal footprint",
      "Founders Club turnkey furniture package available",
    ],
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
        alt: "Architectural floor plan for the Cabana Residence at The Beachmaker",
        width: 1080,
        height: 891,
        label: "Cabana Residence Plan",
      },
    ],
  },
  {
    id: "villa",
    name: "One-Bedroom Villa Residence",
    summary:
      "A One-Bedroom Villa Residence with expanded living space — including Villa and bunk-villa plan variations within the collection.",
    features: [
      "True one-bedroom villa living",
      "Expanded living and sleeping separation",
      "Villa and bunk-villa plan variations",
      "Founders Club turnkey furniture package available",
    ],
    renderings: [
      {
        src: "/images/suite-king-living-area.webp",
        alt: "Villa Residence living area with seating and lattice screen at The Beachmaker",
        width: 1600,
        height: 900,
      },
      {
        src: "/images/suite-bathroom.webp",
        alt: "Residence bathroom with stone finishes and wood vanity at The Beachmaker",
        width: 1600,
        height: 1154,
      },
    ],
    floorplans: [
      {
        src: "/images/floorplans/floorplan-1br-villa-a.webp",
        alt: "Architectural floor plan for the One-Bedroom Villa Residence at The Beachmaker",
        width: 1080,
        height: 891,
        label: "One-Bedroom Villa Plan",
      },
      {
        src: "/images/floorplans/floorplan-1br-bunk-villa-e.webp",
        alt: "Architectural floor plan for the One-Bedroom Bunk Villa Residence at The Beachmaker",
        width: 1080,
        height: 885,
        label: "One-Bedroom Bunk Villa Plan",
      },
    ],
  },
  {
    id: "hospitality",
    name: "Hospitality Residence",
    summary:
      "A Hospitality Residence configured for flexible hosting — generous sleeping arrangements with a polished coastal interior.",
    features: [
      "Flexible hospitality layout",
      "Double-queen sleeping configuration",
      "Polished coastal interior",
      "Founders Club turnkey furniture package available",
    ],
    renderings: [
      {
        src: "/images/suite-double-queen-bedroom.webp",
        alt: "Hospitality Residence with desk and lattice divider at The Beachmaker",
        width: 1600,
        height: 1051,
      },
      {
        src: "/images/suite-bathroom.webp",
        alt: "Residence bathroom with stone finishes and wood vanity at The Beachmaker",
        width: 1600,
        height: 1154,
      },
    ],
    floorplans: [
      {
        src: "/images/floorplans/floorplan-hospitality-suite-double-queen.webp",
        alt: "Architectural floor plan for the Hospitality Residence at The Beachmaker",
        width: 1080,
        height: 880,
        label: "Hospitality Residence Plan",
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

export const LEVEL8_HIGHLIGHTS = [
  {
    title: "Units 801–810",
    body: "Ten private Residences crowning The Beachmaker — a flagship address above the resort Residence floors.",
  },
  {
    title: "2,180–2,986 SF interiors",
    body: "Confirmed interior square footages from the Level 8 unit diagram, verified by PEACE Architecture, Architect of Record. Dimensions are approximate.",
  },
  {
    title: "Balconies up to 1,474 SF",
    body: "Expansive outdoor living extends the Residence toward the Gulf and the Madeira Beach horizon.",
  },
  {
    title: "Wolf · Cove · Kohler · Electrolux",
    body: "Flagship appliance and fixture finishes elevate every Level 8 Private Residence.",
  },
  {
    title: "Three Design Poole schemes",
    body: "Whitewashed Driftwood, Forest Storm, and Sand Comber — full interior narratives for living, kitchen & bar, primary bedroom, and primary bath.",
  },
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
        alt: "Level 8 Residence living room in Whitewashed Driftwood",
        width: 1600,
        height: 1070,
      },
      {
        id: "kitchen-bar",
        label: "Kitchen & Bar",
        src: "/images/schemes/scheme-a-whitewashed-driftwood-kitchen-bar.webp",
        alt: "Level 8 Residence kitchen and bar in Whitewashed Driftwood",
        width: 1600,
        height: 1070,
      },
      {
        id: "primary-bedroom",
        label: "Primary Bedroom",
        src: "/images/schemes/scheme-a-whitewashed-driftwood-primary-bedroom.webp",
        alt: "Level 8 Residence primary bedroom in Whitewashed Driftwood",
        width: 1600,
        height: 1070,
      },
      {
        id: "primary-bathroom",
        label: "Primary Bath",
        src: "/images/schemes/scheme-a-whitewashed-driftwood-primary-bathroom.webp",
        alt: "Level 8 Residence primary bathroom in Whitewashed Driftwood",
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
        alt: "Level 8 Residence living room in Forest Storm",
        width: 1600,
        height: 1070,
      },
      {
        id: "kitchen-bar",
        label: "Kitchen & Bar",
        src: "/images/schemes/scheme-b-forest-storm-kitchen-bar.webp",
        alt: "Level 8 Residence kitchen and bar in Forest Storm",
        width: 1600,
        height: 1070,
      },
      {
        id: "primary-bedroom",
        label: "Primary Bedroom",
        src: "/images/schemes/scheme-b-forest-storm-primary-bedroom.webp",
        alt: "Level 8 Residence primary bedroom in Forest Storm",
        width: 1600,
        height: 1070,
      },
      {
        id: "primary-bathroom",
        label: "Primary Bath",
        src: "/images/schemes/scheme-b-forest-storm-primary-bathroom.webp",
        alt: "Level 8 Residence primary bathroom in Forest Storm",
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
        alt: "Level 8 Residence living room in Sand Comber",
        width: 1600,
        height: 1070,
      },
      {
        id: "kitchen-bar",
        label: "Kitchen & Bar",
        src: "/images/schemes/scheme-c-sand-comber-kitchen-bar.webp",
        alt: "Level 8 Residence kitchen and bar in Sand Comber",
        width: 1600,
        height: 1070,
      },
      {
        id: "primary-bedroom",
        label: "Primary Bedroom",
        src: "/images/schemes/scheme-c-sand-comber-primary-bedroom.webp",
        alt: "Level 8 Residence primary bedroom in Sand Comber",
        width: 1600,
        height: 1070,
      },
      {
        id: "primary-bathroom",
        label: "Primary Bath",
        src: "/images/schemes/scheme-c-sand-comber-primary-bathroom.webp",
        alt: "Level 8 Residence primary bathroom in Sand Comber",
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
      "The Beachmaker, Autograph Collection Residences is a preconstruction address in Madeira Beach, Florida, offering 161 exclusive Residences and 10 ultra-luxury private homes on Level 8. It is part of the Marriott Autograph Collection Residences.",
  },
  {
    question: "How does hands-off Autograph Collection ownership work?",
    answer:
      "You own your Residence outright and may use it personally whenever you choose. Outside of your personal stays, the Residence operates as part of Marriott’s Autograph Collection hotel, with professional hotel operations covering guest services, front desk, housekeeping, maintenance, security, and hospitality standards.",
  },
  {
    question: "Where is The Beachmaker located?",
    answer:
      "The Beachmaker is in Madeira Beach, Florida, just a mile from John's Pass. Madeira Beach welcomes nearly four million visitors each year, with shops, restaurants, watersports, and the Gulf shoreline close at hand.",
  },
  {
    question: "What Residence types are offered?",
    answer:
      "The Residence collection includes King Residences, Double Queen Residences, Cabana Residences, One-Bedroom Villa Residences, and Hospitality Residences on the Residence floors, plus 10 private homes on Level 8.",
  },
  {
    question: "What are the Level 8 private homes?",
    answer:
      "Level 8 holds 10 private Residences, Units 801 through 810, with interiors from 2,180 to 2,986 SF and balconies up to 1,474 SF. Finishes include Wolf, Cove, Kohler, and Electrolux. Three Design Poole interior schemes are shown: Whitewashed Driftwood, Forest Storm, and Sand Comber. Exact bedroom counts, exposures, and final measurements are confirmed in the offering documents.",
  },
  {
    question: "What is the Founders Club?",
    answer:
      "The Founders Club is an exclusive membership for the earliest owners. Members receive first selection of premier Residences, a luxury furniture package, and full access to The Beachmaker amenities.",
  },
  {
    question: "What amenities are included?",
    answer:
      "Amenities include Cozina fine dining, Bom Bom Pool Bar and Restaurant, a Lobby Bar and Lounge, Archies Bodega Coffee House, two pools — an adult club pool and a family pool — and two event venues for approximately 200 and 100 guests.",
  },
  {
    question: "How does the path to ownership work?",
    answer:
      "The path has five milestones: Residence selection and floor plans, refundable reservation and document review, purchase deposit and Founders Club confirmation, closing and deeded ownership, then the turnkey Beachmaker lifestyle with Autograph Collection hotel management outside your personal stays.",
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
