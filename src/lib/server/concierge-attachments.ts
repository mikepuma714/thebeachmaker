import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { getRoomTypeSleeps, sleepsBadgeLabel } from "@/data/roomTypes";
import {
  DAVIDSON_DISCLAIMER,
  DAVIDSON_KING_DOUBLE_QUEEN,
  DAVIDSON_SUITES,
  detectRoomCategoryId,
  findActiveUnitsByCategory,
  findUnitByNumber,
  formatUsd,
  type PrivateUnit,
} from "@/lib/server/private-concierge-data";
import type {
  ConciergeFloorplanAttachment,
  ConciergeInventoryUnitAttachment,
  ConciergeProjectionAttachment,
} from "@/lib/concierge-types";

type FloorplanDef = {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  match: RegExp;
  defaultSpecs: { label: string; value: string }[];
  suiteKeys: string[];
};

const FLOORPLAN_DEFS: FloorplanDef[] = [
  {
    id: "king-suite-a",
    title: "King Residence",
    subtitle: "King Suite A architectural plan",
    imageUrl: "/images/floorplans/floorplan-king-suite-a.webp",
    match: /\bking\b/i,
    suiteKeys: ["king"],
    defaultSpecs: [
      { label: "AC", value: "≈451 SF" },
      { label: "Balcony", value: "≈90 SF" },
      { label: "Total", value: "≈541 SF" },
    ],
  },
  {
    id: "king-suite-a-alt",
    title: "King Residence · Variation",
    subtitle: "Alternate King Suite plan",
    imageUrl: "/images/floorplans/floorplan-king-suite-a-alt.webp",
    match: /\bking\b.*\b(alt|variation|alternate)\b/i,
    suiteKeys: ["king-alt"],
    defaultSpecs: [
      { label: "AC", value: "≈451 SF" },
      { label: "Balcony", value: "≈90–227 SF" },
      { label: "Total", value: "≈541–678 SF" },
    ],
  },
  {
    id: "double-queen-suite-a",
    title: "Double Queen Residence",
    subtitle: "Double Queen Suite A architectural plan",
    imageUrl: "/images/floorplans/floorplan-double-queen-suite-a.webp",
    match: /\bdouble\s*queen\b/i,
    suiteKeys: ["double-queen", "double queen"],
    defaultSpecs: [
      { label: "AC", value: "≈534 SF" },
      { label: "Balcony", value: "≈27–141 SF" },
      { label: "Total", value: "≈561–675 SF" },
    ],
  },
  {
    id: "cabana-suite",
    title: "Cabana Residence",
    subtitle: "Cabana Suite architectural plan",
    imageUrl: "/images/floorplans/floorplan-cabana-suite.webp",
    match: /\bcabana\b/i,
    suiteKeys: ["cabana"],
    defaultSpecs: [
      { label: "AC", value: "≈424 SF" },
      { label: "Balcony", value: "≈153 SF" },
      { label: "Total", value: "≈577 SF" },
    ],
  },
  {
    id: "1br-villa-a",
    title: "One-Bedroom Villa",
    subtitle: "1 Bedroom Villa A architectural plan",
    imageUrl: "/images/floorplans/floorplan-1br-villa-a.webp",
    match: /\b(1\s*bedroom\s*villa|one[-\s]?bedroom\s*villa|\bvilla\b)/i,
    suiteKeys: ["villa", "1 bedroom villa"],
    defaultSpecs: [
      { label: "AC", value: "≈765–814 SF" },
      { label: "Balcony", value: "≈90–638 SF" },
      { label: "Total", value: "≈855–1,452 SF" },
    ],
  },
  {
    id: "1br-bunk-villa-e",
    title: "Family / Bunk Villa",
    subtitle: "1 Bedroom Family Suite with bunks",
    imageUrl: "/images/floorplans/floorplan-1br-bunk-villa-e.webp",
    match: /\b(family\s*suite|bunk|bunk\s*villa)\b/i,
    suiteKeys: ["family", "bunk"],
    defaultSpecs: [
      { label: "AC", value: "≈804–818 SF" },
      { label: "Balcony", value: "≈90–366 SF" },
      { label: "Total", value: "≈894–1,184 SF" },
    ],
  },
  {
    id: "hospitality-suite",
    title: "Hospitality Residence",
    subtitle: "Hospitality Suite architectural plan",
    imageUrl: "/images/floorplans/floorplan-hospitality-suite-double-queen.webp",
    match: /\bhospitality\b/i,
    suiteKeys: ["hospitality"],
    defaultSpecs: [
      { label: "AC", value: "≈735–817 SF" },
      { label: "Balcony", value: "≈254–786 SF" },
      { label: "Total", value: "≈989–1,603 SF" },
    ],
  },
];

function hmacSecret() {
  return (
    process.env.CONCIERGE_HMAC_SECRET ||
    process.env.GOOGLE_SHEETS_WEBHOOK_URL ||
    "beachmaker-concierge-local-dev"
  );
}

export function signProjectionToken(type: "suites" | "king-queen", ttlMs = 20 * 60 * 1000) {
  const exp = Date.now() + ttlMs;
  const payload = `${type}.${exp}`;
  const sig = createHmac("sha256", hmacSecret()).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function verifyProjectionToken(token: string): "suites" | "king-queen" | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [type, expStr, sig] = parts;
  if (type !== "suites" && type !== "king-queen") return null;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || Date.now() > exp) return null;
  const payload = `${type}.${expStr}`;
  const expected = createHmac("sha256", hmacSecret()).update(payload).digest("hex");
  try {
    const a = Buffer.from(sig, "utf8");
    const b = Buffer.from(expected, "utf8");
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }
  return type;
}

function specsFromUnit(unit: PrivateUnit): { label: string; value: string }[] {
  const total = unit.totalSqft || unit.acSqft + unit.balconySqft;
  return [
    { label: "AC", value: `${unit.acSqft.toLocaleString("en-US")} SF` },
    { label: "Balcony", value: `${unit.balconySqft.toLocaleString("en-US")} SF` },
    { label: "Total", value: `${total.toLocaleString("en-US")} SF` },
    { label: "Floor", value: String(unit.floor) },
    { label: "Status", value: unit.status },
  ];
}

function toAttachment(def: FloorplanDef, unit?: PrivateUnit): ConciergeFloorplanAttachment {
  return {
    kind: "floorplan",
    id: unit ? `${def.id}-${unit.unit}` : def.id,
    title: unit ? `Unit ${unit.unit} · ${def.title}` : def.title,
    subtitle: unit ? unit.type : def.subtitle,
    imageUrl: def.imageUrl,
    specs: unit ? specsFromUnit(unit) : def.defaultSpecs,
  };
}

function matchDefForUnit(unit: PrivateUnit): FloorplanDef | undefined {
  const hay = `${unit.category} ${unit.type}`.toLowerCase();
  if (/family|bunk/.test(hay)) return FLOORPLAN_DEFS.find((d) => d.id === "1br-bunk-villa-e");
  if (/hospitality/.test(hay)) return FLOORPLAN_DEFS.find((d) => d.id === "hospitality-suite");
  if (/cabana/.test(hay)) return FLOORPLAN_DEFS.find((d) => d.id === "cabana-suite");
  if (/double\s*queen/.test(hay)) return FLOORPLAN_DEFS.find((d) => d.id === "double-queen-suite-a");
  if (/\bking\b/.test(hay)) return FLOORPLAN_DEFS.find((d) => d.id === "king-suite-a");
  if (/villa|1\s*bedroom/.test(hay)) return FLOORPLAN_DEFS.find((d) => d.id === "1br-villa-a");
  return undefined;
}

export function wantsFloorPlan(message: string): boolean {
  return /\b(floor\s*plans?|layout|dimensions?|blueprint|show me.*(plan|villa|king|queen|cabana|family|hospitality|penthouse)|plan for)\b/i.test(
    message,
  );
}

export function resolveFloorplanAttachments(message: string): ConciergeFloorplanAttachment[] {
  const unitMatch = message.match(/\b(?:unit\s*#?\s*)?(\d{3}\+?)\b/i);
  const unit = unitMatch ? findUnitByNumber(unitMatch[1]) : undefined;

  if (unit) {
    if (unit.floor === 8) return [];
    const def = matchDefForUnit(unit);
    return def ? [toAttachment(def, unit)] : [];
  }

  const generalShowAll = /\b(show me floor plans?|all floor plans?|floor plans?)\b/i.test(message);
  if (generalShowAll && !/\b(villa|king|queen|cabana|family|hospitality|bunk|penthouse)\b/i.test(message)) {
    return FLOORPLAN_DEFS.filter((d) => d.id !== "king-suite-a-alt").map((d) => toAttachment(d));
  }

  const hits: ConciergeFloorplanAttachment[] = [];
  const seen = new Set<string>();

  if (/\b(family|bunk)\b/i.test(message)) {
    const def = FLOORPLAN_DEFS.find((d) => d.id === "1br-bunk-villa-e");
    if (def && !seen.has(def.id)) {
      seen.add(def.id);
      hits.push(toAttachment(def));
    }
  }
  if (/\b(1\s*bedroom\s*villa|one[-\s]?bedroom\s*villa|\bvilla\b)/i.test(message) && !/\bfamily|bunk\b/i.test(message)) {
    const def = FLOORPLAN_DEFS.find((d) => d.id === "1br-villa-a");
    if (def && !seen.has(def.id)) {
      seen.add(def.id);
      hits.push(toAttachment(def));
    }
  }
  if (/\bdouble\s*queen\b/i.test(message)) {
    const def = FLOORPLAN_DEFS.find((d) => d.id === "double-queen-suite-a");
    if (def && !seen.has(def.id)) {
      seen.add(def.id);
      hits.push(toAttachment(def));
    }
  }
  if (/\bking\b/i.test(message) && !/\bfamily\b/i.test(message)) {
    const primary = FLOORPLAN_DEFS.find((d) => d.id === "king-suite-a");
    if (primary && !seen.has(primary.id)) {
      seen.add(primary.id);
      hits.push(toAttachment(primary));
    }
    if (/\b(alt|variation|alternate)\b/i.test(message)) {
      const alt = FLOORPLAN_DEFS.find((d) => d.id === "king-suite-a-alt");
      if (alt && !seen.has(alt.id)) {
        seen.add(alt.id);
        hits.push(toAttachment(alt));
      }
    }
  }
  if (/\bcabana\b/i.test(message)) {
    const def = FLOORPLAN_DEFS.find((d) => d.id === "cabana-suite");
    if (def && !seen.has(def.id)) {
      seen.add(def.id);
      hits.push(toAttachment(def));
    }
  }
  if (/\bhospitality\b/i.test(message)) {
    const def = FLOORPLAN_DEFS.find((d) => d.id === "hospitality-suite");
    if (def && !seen.has(def.id)) {
      seen.add(def.id);
      hits.push(toAttachment(def));
    }
  }

  if (hits.length) return hits;

  if (wantsFloorPlan(message)) {
    return FLOORPLAN_DEFS.filter((d) => d.id !== "king-suite-a-alt").map((d) => toAttachment(d));
  }

  return [];
}

function projectionFrom(
  id: "davidson-suites" | "davidson-king-queen",
  data: typeof DAVIDSON_SUITES | typeof DAVIDSON_KING_DOUBLE_QUEEN,
  type: "suites" | "king-queen",
): ConciergeProjectionAttachment {
  const token = signProjectionToken(type);
  return {
    kind: "projection",
    id,
    title: data.label,
    subtitle: "Davidson Hospitality Group — stabilized 3rd-party projection",
    downloadUrl: `/api/concierge/projection-doc?type=${type}&token=${encodeURIComponent(token)}`,
    metrics: [
      { label: "Occupancy", value: `${data.occupancyPct}%` },
      { label: "ADR", value: formatUsd(data.adr) },
      { label: "Owner Share", value: `${data.ownerSharePct}%` },
      { label: "DSCR", value: data.dscr.toFixed(2), highlight: true },
      { label: "Cash on Cash", value: `${data.cashOnCashPct}%`, highlight: true },
    ],
    sections: [
      {
        heading: "Hotel revenue (stabilized)",
        rows: [
          { label: "Nights / year", value: String(data.nightsPerYear) },
          { label: "Annual revenue", value: formatUsd(data.annualRevenue) },
          { label: "Annual owner income", value: formatUsd(data.annualOwnerIncome) },
        ],
      },
      {
        heading: "Example purchase costs",
        rows: [
          { label: "Sales price", value: formatUsd(data.salesPrice) },
          { label: "25% down payment", value: formatUsd(data.downPayment25Pct) },
          { label: "Loan", value: formatUsd(data.loan) },
        ],
      },
      {
        heading: "Annual costs of ownership",
        rows: [
          { label: "Est. property tax", value: formatUsd(data.propertyTax) },
          { label: "Est. insurance H06", value: formatUsd(data.insuranceH06) },
          { label: "Condo fees & shared expenses", value: formatUsd(data.condoFees) },
          { label: "Total before P&I", value: formatUsd(data.totalAnnualExpensesBeforePI) },
        ],
      },
      {
        heading: "Returns",
        rows: [
          { label: "Annual profit before P&I", value: formatUsd(data.annualProfitBeforePI) },
          { label: "P&I (5%)", value: formatUsd(data.principalAndInterest5Pct) },
          { label: "Annual net profit", value: formatUsd(data.annualNetProfit) },
          { label: "DSCR", value: data.dscr.toFixed(2) },
          { label: "Cash on cash", value: `${data.cashOnCashPct}%` },
        ],
      },
    ],
    disclaimer: DAVIDSON_DISCLAIMER,
  };
}

export function resolveProjectionAttachments(
  message: string,
): ConciergeProjectionAttachment[] {
  const focus = /king|double queen/i.test(message)
    ? "king"
    : /suite overview|suites overview|\bsuites\b/i.test(message) && !/king|queen/i.test(message)
      ? "suites"
      : "both";

  const out: ConciergeProjectionAttachment[] = [];
  if (focus === "suites" || focus === "both") {
    out.push(projectionFrom("davidson-suites", DAVIDSON_SUITES, "suites"));
  }
  if (focus === "king" || focus === "both") {
    out.push(
      projectionFrom("davidson-king-queen", DAVIDSON_KING_DOUBLE_QUEEN, "king-queen"),
    );
  }
  return out;
}

export function getProjectionDocData(type: "suites" | "king-queen") {
  return type === "suites" ? DAVIDSON_SUITES : DAVIDSON_KING_DOUBLE_QUEEN;
}

function roomTypeIdForUnit(unit: PrivateUnit): string {
  const hay = `${unit.category} ${unit.type}`.toLowerCase();
  if (/family|bunk/.test(hay)) return "family";
  if (/hospitality/.test(hay)) return "hospitality";
  if (/cabana/.test(hay)) return "cabana";
  if (/double\s*queen/.test(hay)) return "double-queen";
  if (/penthouse/.test(hay) || unit.floor === 8) return "penthouse";
  if (/\bking\b/.test(hay)) return "king";
  if (/villa|1\s*bedroom/.test(hay)) return "villa";
  return "king";
}

export function toInventoryAttachment(unit: PrivateUnit): ConciergeInventoryUnitAttachment {
  const total = unit.totalSqft || unit.acSqft + unit.balconySqft;
  const sleeps = getRoomTypeSleeps(roomTypeIdForUnit(unit));
  if (unit.price == null) {
    throw new Error(`Active inventory unit ${unit.unit} is missing retail price`);
  }
  return {
    kind: "inventory-unit",
    id: `unit-${unit.unit}`,
    unit: unit.unit,
    floor: unit.floor,
    type: unit.type,
    category: unit.category,
    acSqft: unit.acSqft,
    balconySqft: unit.balconySqft,
    totalSqft: total,
    priceLabel: formatUsd(unit.price),
    status: unit.status,
    sleepsLabel: sleepsBadgeLabel(sleeps),
    detailPrompt: `tell me more about ${unit.unit}`,
  };
}

export function wantsInventoryList(message: string): boolean {
  return (
    /\b(available|availability|what\s+\w+\s+(suites?|residences?|villas?|cabanas?|penthouses?)\s+are|show\s+me\s+(king|double|family|villa|cabana|hospitality|penthouse)|list\s+(king|double|family|villa|cabana|hospitality|penthouse)|which\s+\w+\s+are\s+available)\b/i.test(
      message,
    ) || Boolean(detectRoomCategoryId(message) && /\b(price|pricing|cost|how much|\$)\b/i.test(message))
  );
}

export function resolveInventoryAttachments(message: string): ConciergeInventoryUnitAttachment[] {
  if (!detectRoomCategoryId(message) && !wantsInventoryList(message)) return [];
  const units = findActiveUnitsByCategory(message);
  return units.map(toInventoryAttachment);
}
