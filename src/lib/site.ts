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
  { href: "/#penthouses", label: "Penthouses" },
  { href: "/#floor-plans", label: "Floor Plans" },
  { href: "/#amenities", label: "Amenities" },
  { href: "/#area", label: "Area" },
  { href: "/insights", label: "Insights" },
] as const;

export const INTERESTS = [
  "Resort Residence",
  "Private Penthouse Residence",
  "Founders Club",
] as const;

export type Interest = (typeof INTERESTS)[number];

export const ENTITY_DEFINITION =
  "The Beachmaker, Autograph Collection Residences is a preconstruction condominium in Madeira Beach, Florida, approximately one mile from John's Pass. The offering includes 161 Resort Residences on floors 4–7, each with recorded title and up to 90 days of owner personal use per year under the declaration, with remaining time eligible for Autograph Collection hotel operations outside personal stays — expertly managed, effortless ownership; plus 10 Private Penthouse Residences (Units 801–810) with deeded title, unlimited personal use / full-time living permitted, and 30-day rental eligibility, sharing full resort amenity access.";

/** Occupancy-driver callouts — replaces the old numeric STAT_STRIP. No invented figures. */
export const STAT_STRIP = [
  {
    value: "Events",
    label: "Event & Wedding Venues",
    detail: "Grand and intimate venues sized for top events and destination weddings on-site.",
  },
  {
    value: "~4M",
    label: "Millions of Annual Visitors",
    detail: "John's Pass Village & Boardwalk draws roughly four million visitors a year — one mile away.",
  },
  {
    value: "Beach",
    label: "Steps to Award-Winning Beaches",
    detail: "Gulf beaches at the door via the Town Center pedestrian bridge and coastal walk.",
  },
  {
    value: "161",
    label: "Only 161 Rooms",
    detail: "Boutique Resort Residence inventory — designed to stay busy so your Residence stays booked.",
  },
] as const;

/** Intro copy directly under the hero — occupancy drivers, luxury tone. */
export const INTRO_OCCUPANCY =
  "Nothing else in the area matches this resort level. The Beachmaker is engineered to stay busy — event venues filled with top celebrations and weddings, millions of annual visitors at John's Pass, world-class shopping and dining on property and around Madeira Beach, award-winning beaches steps away, two resort pools, and only 161 Resort Residences. When the resort stays full, your Residence stays booked.";

export const OWNERSHIP_PILLARS = [
  {
    title: "161 Resort Residences",
    body: "Floors four through seven hold one hundred sixty-one deeded condominiums — you own your specific Residence. This is not a timeshare interval. Each owner holds title within the declaration of condominium.",
  },
  {
    title: "90 personal-use days each year",
    body: "Resort Residence owners enjoy up to ninety days of personal use annually as set forth in the governing documents. Outside those stays, the home may participate in Autograph Collection hotel operations — hands-off ownership with professional hospitality.",
  },
  {
    title: "10 Private Penthouse Residences",
    body: "Units eight hundred one through eight hundred ten crown the building with deeded ownership and unlimited personal use, including full-time living where permitted. Expansive interiors, private terraces, and flagship finishes distinguish the penthouse tier.",
  },
  {
    title: "Expertly managed, effortless ownership.",
    body: "Outside personal stays, Resort Residences participate in Autograph Collection hotel operations — guest services, housekeeping, maintenance, security, and brand standards handled professionally. Owners experience resort life without landlord operations.",
  },
] as const;

export const TIMESHARE_COMPARISON = [
  {
    topic: "Legal title",
    beachmaker:
      "Recorded deed to a specific condominium unit — you own your Residence outright in a Florida condo regime.",
    timeshare: "Often a license, membership, or fractional interest with limited or no deeded real estate.",
  },
  {
    topic: "Ownership rights",
    beachmaker:
      "Resort Residences: up to 90 personal-use days yearly per declaration. Penthouses: unlimited personal use.",
    timeshare: "Fixed or floating week/points schedules with use rights defined by the vacation plan.",
  },
  {
    topic: "Equity potential",
    beachmaker: "Deeded real estate that may appreciate or decline with the Gulf Coast market and improvements.",
    timeshare: "Resale values are typically weak; equity buildup is not the primary economic model.",
  },
  {
    topic: "Personal use",
    beachmaker:
      "Defined owner calendar for Resort tier; unlimited owner occupancy for Private Penthouse Residences.",
    timeshare: "Rotating availability tied to exchange programs, seasons, and inventory rules.",
  },
  {
    topic: "Operations",
    beachmaker:
      "Expertly managed, effortless ownership — Autograph Collection hotel operations outside personal stays for participating Resort Residences.",
    timeshare: "Resort or exchange-company operations with maintenance fees and club assessments.",
  },
] as const;

export const OCCUPANCY_DRIVERS = [
  {
    title: "Scarcity — 161 Resort Residences",
    body: "Only one hundred sixty-one Resort Residences and ten Private Penthouse Residences share a single Gulf-front Autograph Collection address in Madeira Beach — a finite inventory on a barrier island.",
  },
  {
    title: "Marriott Bonvoy™ Gold Elite Status",
    body: "Your ownership grants you Marriott Bonvoy™ Gold Elite Status (One Gold Elite upgrade per Unit) across 30+ brands, with extended access through 2029—offering you elevated perks, priority recognition, and exceptional experiences worldwide.",
  },
  {
    title: "Destination amenities on-site",
    body: "Madeira Town Center’s park and third-floor pedestrian bridge to the beach; dual pools; Cozina fine dining; Bom Bom Pool Bar; Archie’s Bodega Coffee House; Lobby Bar; and grand and intimate event venues animate the resort year-round.",
  },
  {
    title: "John's Pass — ~4M visitors",
    body: "John's Pass Village & Boardwalk sits roughly one mile away, drawing approximately four million visitors annually for dining, fishing charters, watersports, and family recreation.",
  },
] as const;

export const HERITAGE = {
  johnsPass: {
    title: "John's Pass Village & Boardwalk",
    body: "Carved by a hurricane on September 27, 1848, the pass took its name from pirate John Levique, who made the first passage. Today it is a historic turn-of-the-century fishing village and Pinellas County’s #1 tourist attraction — 100+ merchants, waterfront dining, a fishing fleet, dolphin and shelling tours, and boating — just one mile from The Beachmaker.",
  },
  madeiraFounding: {
    title: "Madeira Beach’s 1920s founding",
    body: "Named after the Portuguese island of Madeira (“wood”) for its wooded mangrove shoreline, Madeira Beach was pioneered by 1920s developers Noel Mitchell and Alfred Archibald. Their friendly chess-match gamble named the iconic Mitchell Bridge — Mitchell named it; Archibald drove the first vehicle across — before they opened a casino, bath house, and restaurant for friends and family.",
  },
  townCenter: {
    title: "Madeira Beach’s new Town Center",
    body: "Modern Art Deco architecture with a casual beach vibe sits on a triangular block between downtown Madeira and Archibald Memorial Park, anchored by a public ground-level park and a 3rd-floor pedestrian bridge that leads directly to the Gulf beach.",
  },
} as const;

export const FOUNDERS_PRIVILEGES = [
  {
    title: "First selection of premier Residences",
    body: "Founders Club members choose first among the finest available Resort Residences and Private Penthouse Residences — securing preferred floor, orientation, and plan before the wider release.",
  },
  {
    title: "Luxury furniture package included",
    body: "Arrive to a fully furnished Residence. The Founders Club luxury furniture package is included for qualifying purchases, aligned with Autograph Collection hospitality standards from day one.",
  },
  {
    title: "Full resort amenity access",
    body: "Enjoy complete access to The Beachmaker’s amenity world — dining, pools, lounges, coffee house, and event venues — as a defining privilege of Founders ownership.",
  },
  {
    title: "Marriott Bonvoy™ Gold Elite Status",
    body: "Your ownership grants you Marriott Bonvoy™ Gold Elite Status (One Gold Elite upgrade per Unit) across 30+ brands, with extended access through 2029—offering you elevated perks, priority recognition, and exceptional experiences worldwide.",
  },
] as const;

export const PROCESS_STEPS = [
  {
    step: "01",
    title: "Residence & Penthouse Selection",
    body: "Explore Resort Residences and Private Penthouse Residences. Review renderings, floor plans, and confirmed square footages with the sales team to identify layout, floor, and orientation under deeded ownership.",
  },
  {
    step: "02",
    title: "Refundable Reservation & Document Review",
    body: "Reserve your preferred unit with a refundable reservation while you study the Florida offering documents, declaration, and disclosure materials required under §718.503 — deliberate due diligence with clear paperwork.",
  },
  {
    step: "03",
    title: "Purchase Deposit & Founders Confirmation",
    body: "Secure your Residence with a purchase deposit and, for qualifying earliest buyers, confirm Founders Club privileges — premier selection, the included luxury furniture package, and full amenity access.",
  },
  {
    step: "04",
    title: "Closing & Recorded Title",
    body: "Complete closing and receive recorded title to your Beachmaker Residence. Your Gulf Coast address is deeded in your name — personal, financeable real estate subject to condominium documents.",
  },
  {
    step: "05",
    title: "Personal Use & Autograph Operations",
    body: "Enjoy personal stays within your tier’s use rights, with Autograph Collection hotel operations covering eligible Resort Residences outside those days. Expertly managed, effortless ownership — turnkey coastal life.",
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
        src: "/images/exterior-gulf-side-pool-deck.webp",
        alt: "Gulf-side view of The Beachmaker with pool deck, cabanas and balconies",
        width: 1600,
        height: 1183,
      },
      {
        src: "/images/exterior-pool-terrace-aerial.webp",
        alt: "Aerial view of The Beachmaker pool terrace and Gulf-side facade",
        width: 1600,
        height: 1143,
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
    name: "One Bedroom Villa",
    summary:
      "A One Bedroom Villa with expanded living space — true one-bedroom separation for unhurried coastal stays.",
    features: [
      "True one-bedroom villa living",
      "Expanded living and sleeping separation",
      "Private bath with stone finishes",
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
        alt: "Architectural floor plan for the One Bedroom Villa at The Beachmaker",
        width: 1080,
        height: 891,
        label: "One Bedroom Villa Plan",
      },
    ],
  },
  {
    id: "family",
    name: "Family Suite",
    summary:
      "A Family Suite with a king bedroom plus bunk sleeping — built for multi-generational Gulf Coast stays.",
    features: [
      "King sleeping chamber plus bunk room",
      "Expanded living lounge",
      "Family Suite E / D King PLUS Bunk plan family",
      "Founders Club turnkey furniture package available",
    ],
    renderings: [
      {
        src: "/images/suite-king-bedroom.webp",
        alt: "Family Suite king bedroom at The Beachmaker",
        width: 1600,
        height: 900,
      },
      {
        src: "/images/suite-king-living-area.webp",
        alt: "Family Suite living area at The Beachmaker",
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
        src: "/images/floorplans/floorplan-1br-bunk-villa-e.webp",
        alt: "Architectural floor plan for the Family Suite bunk villa at The Beachmaker",
        width: 1080,
        height: 885,
        label: "Family Suite · King PLUS Bunk Plan",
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
  { id: "8", label: "Penthouses" },
] as const;

export const PENTHOUSE_UNITS = [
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

export const PENTHOUSE_HIGHLIGHTS = [
  {
    title: "Units 801–810",
    body: "Ten Private Penthouse Residences crown The Beachmaker — deeded homes above the Resort Residence floors with dedicated elevator access and panoramic Gulf perspectives.",
  },
  {
    title: "2,180–2,986 SF interiors",
    body: "Confirmed interior square footages from architectural drawings, verified by PEACE Architecture, Architect of Record. Dimensions are approximate and confirmed in offering documents.",
  },
  {
    title: "Unlimited personal use · 30-day rentals",
    body: "Unlike the ninety-day Resort tier, Private Penthouse Residence owners may enjoy unlimited personal use and full-time living where permitted — and may rent as 30-day rentals under the declaration and association rules.",
  },
  {
    title: "Balconies up to 1,474 SF",
    body: "Expansive outdoor living extends each Private Penthouse Residence toward the Gulf and the Madeira Beach horizon.",
  },
  {
    title: "Wolf · Cove · Kohler · Electrolux",
    body: "Flagship appliance and fixture finishes elevate every Private Penthouse Residence kitchen and bath.",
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
        alt: "Private Penthouse Residence living room in Whitewashed Driftwood",
        width: 1600,
        height: 1070,
      },
      {
        id: "kitchen-bar",
        label: "Kitchen & Bar",
        src: "/images/schemes/scheme-a-whitewashed-driftwood-kitchen-bar.webp",
        alt: "Private Penthouse Residence kitchen and bar in Whitewashed Driftwood",
        width: 1600,
        height: 1070,
      },
      {
        id: "primary-bedroom",
        label: "Primary Bedroom",
        src: "/images/schemes/scheme-a-whitewashed-driftwood-primary-bedroom.webp",
        alt: "Private Penthouse Residence primary bedroom in Whitewashed Driftwood",
        width: 1600,
        height: 1070,
      },
      {
        id: "primary-bathroom",
        label: "Primary Bath",
        src: "/images/schemes/scheme-a-whitewashed-driftwood-primary-bathroom.webp",
        alt: "Private Penthouse Residence primary bathroom in Whitewashed Driftwood",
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
        alt: "Private Penthouse Residence living room in Forest Storm",
        width: 1600,
        height: 1070,
      },
      {
        id: "kitchen-bar",
        label: "Kitchen & Bar",
        src: "/images/schemes/scheme-b-forest-storm-kitchen-bar.webp",
        alt: "Private Penthouse Residence kitchen and bar in Forest Storm",
        width: 1600,
        height: 1070,
      },
      {
        id: "primary-bedroom",
        label: "Primary Bedroom",
        src: "/images/schemes/scheme-b-forest-storm-primary-bedroom.webp",
        alt: "Private Penthouse Residence primary bedroom in Forest Storm",
        width: 1600,
        height: 1070,
      },
      {
        id: "primary-bathroom",
        label: "Primary Bath",
        src: "/images/schemes/scheme-b-forest-storm-primary-bathroom.webp",
        alt: "Private Penthouse Residence primary bathroom in Forest Storm",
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
        alt: "Private Penthouse Residence living room in Sand Comber",
        width: 1600,
        height: 1070,
      },
      {
        id: "kitchen-bar",
        label: "Kitchen & Bar",
        src: "/images/schemes/scheme-c-sand-comber-kitchen-bar.webp",
        alt: "Private Penthouse Residence kitchen and bar in Sand Comber",
        width: 1600,
        height: 1070,
      },
      {
        id: "primary-bedroom",
        label: "Primary Bedroom",
        src: "/images/schemes/scheme-c-sand-comber-primary-bedroom.webp",
        alt: "Private Penthouse Residence primary bedroom in Sand Comber",
        width: 1600,
        height: 1070,
      },
      {
        id: "primary-bathroom",
        label: "Primary Bath",
        src: "/images/schemes/scheme-c-sand-comber-primary-bathroom.webp",
        alt: "Private Penthouse Residence primary bathroom in Sand Comber",
        width: 1593,
        height: 1593,
      },
    ],
  },
] as const;

export const CURATED_RENDERINGS = [
  {
    src: "/images/exterior-gulf-side-sunset-hero.webp",
    alt: "Golden-hour Gulf-side sunset rendering of The Beachmaker resort",
    width: 1600,
    height: 900,
  },
  {
    src: "/images/exterior-front-arrival.webp",
    alt: "Front arrival rendering of The Beachmaker from Gulf Boulevard",
    width: 1600,
    height: 900,
  },
  {
    src: "/images/exterior-porte-cochere.webp",
    alt: "Porte cochere and arrival court at The Beachmaker",
    width: 1600,
    height: 900,
  },
  {
    src: "/images/exterior-street-front.webp",
    alt: "Street-front elevation of The Beachmaker at Madeira Town Center",
    width: 1600,
    height: 900,
  },
  {
    src: "/images/exterior-gulf-side-pool-deck.webp",
    alt: "Gulf-side pool deck and cabanas at The Beachmaker",
    width: 1600,
    height: 1183,
  },
  {
    src: "/images/exterior-pool-terrace-aerial.webp",
    alt: "Aerial rendering of The Beachmaker pool terrace and Gulf facade",
    width: 1600,
    height: 1143,
  },
  {
    src: "/images/suite-king-bedroom.webp",
    alt: "King Residence bedroom rendering at The Beachmaker",
    width: 1600,
    height: 900,
  },
  {
    src: "/images/suite-king-living-area.webp",
    alt: "King Residence living area rendering at The Beachmaker",
    width: 1600,
    height: 900,
  },
  {
    src: "/images/amenity-cozina-restaurant-dusk.webp",
    alt: "Cozina fine dining restaurant at dusk at The Beachmaker",
    width: 1600,
    height: 1143,
  },
  {
    src: "/images/amenity-bom-bom-pool-bar.webp",
    alt: "Bom Bom Pool Bar and Restaurant at The Beachmaker",
    width: 1600,
    height: 900,
  },
  {
    src: "/images/amenity-lobby.webp",
    alt: "Lobby lounge at The Beachmaker",
    width: 1600,
    height: 1196,
  },
  {
    src: "/images/amenity-ballroom.webp",
    alt: "Grand event ballroom at The Beachmaker",
    width: 1600,
    height: 1143,
  },
] as const;

export const AMENITY_SHOWCASE = [
  {
    title: "Cozina Fine Dining",
    body: "Three-meal restaurant with exhibition pizza kitchen — a signature Autograph Collection culinary destination.",
    image: {
      src: "/images/amenity-cozina-restaurant-day.webp",
      alt: "Cozina fine dining restaurant at The Beachmaker in daylight",
      width: 1600,
      height: 1143,
    },
  },
  {
    title: "Bom Bom Pool Bar",
    body: "Poolside dining and cocktails with Gulf views and sunset energy.",
    image: {
      src: "/images/amenity-bom-bom-pool-bar.webp",
      alt: "Bom Bom Pool Bar and Restaurant at The Beachmaker",
      width: 1600,
      height: 900,
    },
  },
  {
    title: "Dual Pools",
    body: "Family beach-style pool and club-style pool with infinity-edge sunset jacuzzi and cabanas.",
    image: {
      src: "/images/exterior-gulf-side-pool-deck.webp",
      alt: "Gulf-side dual pools and cabanas at The Beachmaker",
      width: 1600,
      height: 1183,
    },
  },
  {
    title: "Lobby Bar & Lounge",
    body: "Lobby lounge for evening cocktails amid warm coastal interiors.",
    image: {
      src: "/images/amenity-lobby.webp",
      alt: "Lobby Bar and Lounge at The Beachmaker",
      width: 1600,
      height: 1196,
    },
  },
  {
    title: "Archie's Bodega",
    body: "Morning coffee, pastries, and provisions in a relaxed neighborhood setting.",
    image: {
      src: "/images/amenity-archies-bodega-coffee.webp",
      alt: "Archie's Bodega Coffee House at The Beachmaker",
      width: 1600,
      height: 900,
    },
  },
  {
    title: "Event Venues",
    body: "Approximately two-hundred-guest and one-hundred-guest venues for weddings and celebrations.",
    image: {
      src: "/images/amenity-ballroom.webp",
      alt: "Grand ballroom event venue at The Beachmaker set for a formal gathering",
      width: 1600,
      height: 1143,
    },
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
        src: "/images/exterior-gulf-side-pool-deck.webp",
        alt: "Gulf-side pool deck with loungers and cabanas at The Beachmaker",
        width: 1600,
        height: 1183,
      },
    ],
  },
] as const;

export const RESIDENCE_SUMMARY = {
  resortResidences: {
    floors: "4–7",
    ownership: "161 Resort Residences with recorded title",
    personalUse: "Up to 90 personal-use days per year per declaration",
    management: "Expertly managed, effortless ownership — Autograph Collection hotel operations outside personal stays",
  },
  penthouses: {
    units: "801–810",
    ownership: "10 Private Penthouse Residences with deeded title",
    sf: "Approx. 2,180–2,986 SF interiors; balconies up to 1,474 SF",
    personalUse:
      "Unlimited personal use / full-time living where permitted; eligible for 30-day rentals",
  },
  amenities: [
    "Cozina fine dining restaurant",
    "Exhibition pizza kitchen at Cozina",
    "Bom Bom Pool Bar & Restaurant",
    "Archie's Bodega Coffee House",
    "Lobby Bar & Lounge",
    "Family beach-style pool",
    "Club-style pool with infinity-edge sunset jacuzzi",
    "Gulf-side pool deck and cabanas",
    "Sunset terrace with fire pits",
    "Grand event venue (~200 guests)",
    "Intimate event venue (~100 guests)",
    "Lower lobby and arrival experience",
    "Entry lounge",
    "Madeira Beach Town Center public park",
    "Third-floor pedestrian bridge to the Gulf",
    "Archibald Memorial Park",
    "Autograph Collection hotel services",
    "Marriott Bonvoy participation",
  ],
  interactive: [
    {
      id: "63028",
      aspect: "1461 / 1080",
      label: "Gulf-Side & Pool Elevation",
      detail:
        "79 residences on floors 4–7 plus 10 amenities — interactive Gulf-front and pool elevation with Private Penthouse Residences above.",
    },
    {
      id: "63019",
      aspect: "1448 / 1080",
      label: "Street-Front Elevation",
      detail:
        "82 residences on floors 4–7 plus 8 amenities — interactive street-front elevation at Madeira Beach Town Center.",
    },
  ],
} as const;

export const FAQS = [
  {
    question: "Is The Beachmaker a timeshare?",
    answer:
      "No. The Beachmaker is recorded condominium real estate in Florida—not a timeshare or points club. Each buyer receives a deed to a specific Residence. Resort Residences on floors four through seven include up to ninety personal-use days yearly under the declaration, with hotel operations outside those stays.",
  },
  {
    question: "How do ninety personal-use days differ from Private Penthouse Residences?",
    answer:
      "Resort Residences allow up to ninety owner personal-use days per year; continuous full-time occupancy is not permitted for that tier. Each Private Penthouse Residence—Units 801 through 810—permits unlimited personal use and full-time living where the declaration allows, and may be rented as 30-day rentals. Both tiers are deeded ownership; use rights differ.",
  },
  {
    question: "How does expert management work for owners?",
    answer:
      "Expertly managed, effortless ownership: outside an owner's personal stays, eligible Resort Residences may participate in Marriott Autograph Collection hotel operations with a qualified operator. Guest services, housekeeping, maintenance, and brand standards are handled professionally. Program enrollment, revenue allocation, and owner obligations are defined in the condominium documents and hotel management agreement.",
  },
  {
    question: "What supports occupancy and long-term demand?",
    answer:
      "Finite inventory—only 161 Resort Residences and 10 Private Penthouse Residences—pairs with Marriott Bonvoy distribution, on-site dining and dual pools, Town Center park and pedestrian beach bridge access, and proximity to John's Pass Village, which draws roughly four million visitors annually to Madeira Beach.",
  },
  {
    question: "Can purchasers use a 1031 exchange or Rev. Proc. 2008-16?",
    answer:
      "Some buyers explore Section 1031 like-kind exchanges for qualifying investment property. IRS Revenue Procedure 2008-16 outlines a safe harbor for certain fractional co-ownership structures but does not automatically apply to every condominium deed. Tax outcomes depend on use, holding period, and structure—consult qualified tax counsel.",
  },
  {
    question: "How does Florida Senate Bill 4-D apply?",
    answer:
      "Florida SB 4-D and related laws require structural integrity reserve studies, milestone inspections, and reporting for many condominiums. As new construction, The Beachmaker must comply with applicable building codes and statutes at completion and turnover. Reserve funding, inspections, and owner assessments are detailed in the association documents furnished at purchase.",
  },
  {
    question: "Why Madeira Beach and John's Pass?",
    answer:
      "The property sits in Madeira Beach, about one mile from John's Pass Village and Boardwalk—a Gulf Coast gathering place for dining, charters, and family recreation with roughly four million annual visitors. Madeira's scale, beaches, and Town Center park create a walkable coastal address.",
  },
  {
    question: "What is the Founders Club?",
    answer:
      "Founders Club is an early-owner program offering first selection among available Residences, an included luxury furniture package for qualifying purchases, and full resort amenity access during the initial sales period. Privileges are contractual and do not alter deeded ownership or association assessments defined in the offering.",
  },
  {
    question: "What are Private Penthouse Residences?",
    answer:
      "Private Penthouse Residences are Units 801–810—ten deeded homes with approximately 2,180–2,986 interior square feet, balconies up to 1,474 square feet, Wolf, Cove, Kohler, and Electrolux finishes, and three Design Poole interior schemes. Owners enjoy unlimited personal use and full resort amenity access per governing documents.",
  },
  {
    question: "What is the path to purchase?",
    answer:
      "Buyers typically select a Residence or Private Penthouse, place a refundable reservation while reviewing §718.503 disclosure materials, submit a purchase deposit (and Founders confirmation if applicable), close with recorded title, then use the home within their tier's personal-use rights. Pricing and timing are confirmed with sales.",
  },
] as const;

export const DISCLOSURE = [
  "ORAL REPRESENTATIONS CANNOT BE RELIED UPON AS CORRECTLY STATING REPRESENTATIONS OF THE DEVELOPER. FOR CORRECT REPRESENTATIONS, MAKE REFERENCE TO THIS BROCHURE AND TO THE DOCUMENTS REQUIRED BY SECTION 718.503, FLORIDA STATUTES, TO BE FURNISHED BY A DEVELOPER TO A BUYER OR LESSEE.",
  "SKETCHES AND ILLUSTRATIONS ARE ARTIST'S RENDERINGS. DETAILS AND FIELD VARIATIONS ARE SUBJECT TO CHANGE. ALL DIMENSIONS ARE APPROXIMATE, AND ALL FLOOR PLANS AND DEVELOPMENT PLANS ARE SUBJECT TO CHANGE.",
  "THERE ARE VARIOUS METHODS FOR CALCULATING THE TOTAL SQUARE FOOTAGE OF A CONDOMINIUM UNIT, AND DEPENDING ON THE METHOD OF CALCULATION, THE QUOTED SQUARE FOOTAGE MAY VARY BY MORE THAN A NOMINAL AMOUNT. DIMENSIONS STATED ARE MEASURED TO THE EXTERIOR BOUNDARIES OF THE EXTERIOR WALLS AND THE CENTERLINE OF INTERIOR DEMISING WALLS AND MAY BE LARGER THAN THE \"CONDOMINIUM UNIT\" AS DEFINED IN THE APPLICABLE DECLARATION OF CONDOMINIUM.",
] as const;