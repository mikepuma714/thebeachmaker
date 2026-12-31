import "server-only";

import pricingFile from "./pricing-2026-12-29.json";

export function computeDepositSchedule(price: number) {
  const totalDeposit20Pct = Math.round(price * 0.2);
  return {
    dueAtSigning: 5000,
    totalDeposit20Pct,
    additionalAfter15DayReview: Math.round(price * 0.2) - 5000,
    dueAtClosing80Pct: price - Math.round(price * 0.2),
  };
}

export const DAVIDSON_DISCLAIMER =
  "Hotel revenues have been prepared by Davidson utilizing local market knowledge and data points from in-market comparable hotels and resorts. Investment returns and costs of ownership are hypothetical and for illustrative purposes only. This material is not a recommendation or investment advice, and prospective buyers are encouraged to complete their own diligence. *Hotel revenues are shown on a stabilized basis. These projections were prepared by Davidson Hospitality Group using generic sample deal assumptions. Because rates, occupancy, and operating variables are always subject to change, buyers who want a unit-specific projection should consult directly with Davidson—reach out to our team and we'll be glad to schedule that conversation.";

export const DAVIDSON_SUITES = {
  label: "Suites overview",
  occupancyPct: 79,
  adr: 860,
  nightsPerYear: 365,
  annualRevenue: 248080,
  ownerSharePct: 60,
  annualOwnerIncome: 148848,
  salesPrice: 1898593,
  downPaymentPct: 25,
  downPayment25Pct: 474648,
  loan: 1423945,
  propertyTax: 17088,
  insuranceH06: 1800,
  condoFees: 18456,
  totalAnnualExpensesBeforePI: 37344,
  annualProfitBeforePI: 111504,
  piRatePct: 5,
  principalAndInterest5Pct: 92630,
  annualNetProfit: 18874,
  dscr: 1.2,
  cashOnCashPct: 5.9,
} as const;

export const DAVIDSON_KING_DOUBLE_QUEEN = {
  label: "King & Double Queen",
  occupancyPct: 79,
  adr: 430,
  nightsPerYear: 365,
  annualRevenue: 123991,
  ownerSharePct: 60,
  annualOwnerIncome: 74394,
  salesPrice: 837583,
  downPaymentPct: 25,
  downPayment25Pct: 209396,
  loan: 628187,
  propertyTax: 10140,
  insuranceH06: 1800,
  condoFees: 10968,
  totalAnnualExpensesBeforePI: 22908,
  annualProfitBeforePI: 51486,
  piRatePct: 5,
  principalAndInterest5Pct: 40864,
  annualNetProfit: 10622,
  dscr: 1.26,
  cashOnCashPct: 6.1,
} as const;

export type PrivateUnit = {
  unit: string;
  floor: number;
  category: string;
  type: string;
  acSqft: number;
  balconySqft: number;
  totalSqft: number;
  status: "Active" | "Sold" | "Pending";
  available: boolean;
  /** Retail price from the private pricing sheet. Null when Sold / unavailable. */
  price: number | null;
};

type PricingFileUnit = {
  unit: string;
  floor: number;
  type: string;
  status: string;
  available: boolean;
  price: number | null;
  ac_sqft: number;
  balcony_sqft: number;
  total_sqft: number;
};

type PricingFile = {
  source?: string;
  as_of?: string;
  units: PricingFileUnit[];
};

function categoryFromType(type: string): string {
  const s = type.toLowerCase();
  if (/family|bunk/.test(s)) return "Family Suite";
  if (/hospitality|entertainment|executive/.test(s)) return "Hospitality";
  if (/cabana/.test(s)) return "Cabana Suite";
  if (/double\s*queen/.test(s)) return "Double Queen Suite";
  if (/penthouse/.test(s)) return "Private Penthouse Residence";
  if (/villa|1\s*bedroom|one[\s-]?bedroom/.test(s)) return "Villa / 1 Bedroom Villa";
  if (/\bking\b/.test(s)) return "King Suite";
  return type;
}

function normalizeStatus(status: string): PrivateUnit["status"] {
  const s = status.trim().toLowerCase();
  if (s === "active") return "Active";
  if (s === "sold") return "Sold";
  return "Pending";
}

function mapPricingUnit(row: PricingFileUnit): PrivateUnit {
  return {
    unit: String(row.unit),
    floor: Number(row.floor),
    category: categoryFromType(row.type),
    type: row.type,
    acSqft: Math.round(Number(row.ac_sqft) || 0),
    balconySqft: Math.round(Number(row.balcony_sqft) || 0),
    totalSqft: Math.round(Number(row.total_sqft) || 0),
    status: normalizeStatus(row.status),
    available: Boolean(row.available),
    price: row.price == null ? null : Number(row.price),
  };
}

const file = pricingFile as PricingFile;

export const PRIVATE_UNITS: PrivateUnit[] = file.units.map(mapPricingUnit);

function normalizeUnitQuery(query: string): string {
  return query.trim().replace(/^#/, "").toLowerCase();
}

function unitIdBase(unitId: string): string {
  return unitId.replace(/\+$/, "");
}

export function findUnitByNumber(query: string): PrivateUnit | undefined {
  const normalized = normalizeUnitQuery(query);
  const queryBase = unitIdBase(normalized);
  return PRIVATE_UNITS.find((u) => {
    const id = u.unit.toLowerCase();
    return id === normalized || unitIdBase(id) === queryBase;
  });
}

/** Ordered matchers — first hit wins so Family doesn't fall through to King. */
const CATEGORY_MATCHERS: { id: string; test: RegExp; match: RegExp }[] = [
  { id: "family", test: /\bfamily\b|\bbunk\b/i, match: /family\s*suite|bunk/i },
  {
    id: "double-queen",
    test: /\bdouble\s*queen\b|\bdq\b/i,
    match: /double\s*queen/i,
  },
  { id: "cabana", test: /\bcabana\b/i, match: /cabana/i },
  {
    id: "hospitality",
    test: /\bhospitality\b|\bentertainment\b|\bexecutive\b/i,
    match: /hospitality|entertainment|executive/i,
  },
  {
    id: "villa",
    test: /\bvilla\b|\b1\s*bedroom\b|\bone[-\s]?bedroom\b/i,
    match: /villa|1\s*bedroom|one[-\s]?bedroom/i,
  },
  {
    id: "penthouse",
    test: /\bpenthouse\b/i,
    match: /penthouse|private\s*penthouse/i,
  },
  {
    id: "king",
    test: /\bking\b/i,
    match: /\bking\b/i,
  },
];

export function detectRoomCategoryId(query: string): string | null {
  const q = query.trim();
  if (!q) return null;
  for (const item of CATEGORY_MATCHERS) {
    if (item.test.test(q)) return item.id;
  }
  return null;
}

export function findUnitsByCategory(query: string): PrivateUnit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const matcher = CATEGORY_MATCHERS.find((item) => item.test.test(q));
  if (!matcher) return [];

  return PRIVATE_UNITS.filter((u) => {
    const haystack = `${u.category} ${u.type}`;
    if (matcher.id === "villa") {
      if (/hospitality|entertainment|executive|family|bunk/i.test(haystack)) return false;
      return /villa|1\s*bedroom|one[\s-]?bedroom/i.test(haystack);
    }
    if (matcher.id === "king") {
      if (/family|bunk/i.test(haystack)) return false;
      return /\bking\b/i.test(haystack);
    }
    if (matcher.id === "hospitality") {
      return /hospitality|entertainment|executive/i.test(haystack);
    }
    return matcher.match.test(haystack);
  });
}

export function findActiveUnitsByCategory(query: string): PrivateUnit[] {
  return findUnitsByCategory(query)
    .filter((u) => u.status === "Active" && u.available && u.price != null)
    .sort((a, b) => a.floor - b.floor || a.unit.localeCompare(b.unit, undefined, { numeric: true }));
}

export function formatUsd(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

export function formatDepositSummary(price: number): string {
  const schedule = computeDepositSchedule(price);
  return [
    `${formatUsd(schedule.dueAtSigning)} due at signing`,
    `${formatUsd(schedule.additionalAfter15DayReview)} additional after the 15-day review period (${formatUsd(schedule.totalDeposit20Pct)} total deposit, 20%)`,
    `${formatUsd(schedule.dueAtClosing80Pct)} due at closing (80%)`,
  ].join("; ");
}
