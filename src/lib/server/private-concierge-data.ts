import "server-only";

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
  "Hotel revenues have been prepared by Davidson utilizing local market knowledge and data points from in-market comparable hotels and resorts. Investment returns and costs of ownership are hypothetical and for illustrative purposes only. This material is not a recommendation or investment advice, and prospective buyers are encouraged to complete their own diligence. *Hotel revenues are shown on a stabilized basis.";

export const DAVIDSON_SUITES = {
  label: "Suites overview",
  occupancyPct: 79,
  adr: 860,
  nightsPerYear: 365,
  annualRevenue: 248080,
  ownerSharePct: 60,
  annualOwnerIncome: 148848,
  salesPrice: 1898594,
  downPaymentPct: 25,
  downPayment25Pct: 474649,
  loan: 1423946,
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
  status: "Active" | "Pending";
  price: number;
};

const PRIVATE_UNITS_RAW = `
401|4|Hospitality Villa|1 bedroom Hospitality Viila F with Verandah|814|2059|Active|1775000
402|4|Hospitality Villa|1 bedroom Hospitality Villa A with extra large wraparound Verandah|760|671|Active|1775000
403|4|Villa / 1 Bedroom Villa|1 Bedroom Villa J with Verandah|812|275|Active|1750000
404|4|Cabana Suite|Cabana Suite ADA|424|153|Pending|789890
405|4|Villa / 1 Bedroom Villa|1 Bedroom Villa H with Verandah|785|275|Active|1750000
406|4|Cabana Suite|Cabana Suite|424|153|Pending|837583
407|4|Double Queen Suite|Double Queen Suite A with Verendah|534|137|Active|775000
408|4|Cabana Suite|Cabana Suite|424|153|Pending|789890
409|4|King Suite|Verandah King B Suite|534|137|Active|775000
410|4|Cabana Suite|Cabana Suite|422|153|Pending|789890
411|4|Double Queen Suite|Verandah Double Queen A Suite ADA|534|137|Active|775000
412|4|Cabana Suite|Cabana Suite|422|153|Pending|789890
413|4|King Suite|King B Suite with Verandah|534|137|Active|775000
414|4|Cabana Suite|Cabana Suite|422|153|Pending|789890
416|4|Cabana Suite|Cabana Suite|422|153|Pending|789890
418|4|Cabana Suite|Cabana Suite|429|153|Pending|789890
501|5|Villa / 1 Bedroom Villa|1Bedroom Villa F with wraparound balcony|814|638|Active|1750000
502|5|Villa / 1 Bedroom Villa|1 Bedroom Villa A with wraparound balcony|765|254|Active|1750000
503|5|Villa / 1 Bedroom Villa|1Bedroom Villa M|793|90|Active|1750000
504|5|Double Queen Suite|Double Queen A Suite|536|27|Pending|635548
505|5|Villa / 1 Bedroom Villa|1 Bedroom Villa Suite L with 2 balconies|702|115|Active|1750000
506|5|King Suite|King Suite A|449|90|Pending|635548
507|5|Double Queen Suite|Double Queen Suite A|534|27|Active|775000
508|5|Double Queen Suite|Double Queen Suite A|534|27|Pending|775000
509|5|King Suite|King Suite A|451|90|Active|775000
510|5|King Suite|King Suite A|451|90|Active|775000
511|5|Double Queen Suite|Double Queen Suite A|535|27|Active|775000
512|5|Double Queen Suite|Double Queen Suite A|535|27|Pending|775000
513|5|King Suite|King Suite A|451|90|Active|775000
514|5|King Suite|King Suite A|451|90|Pending|775000
515|5|Double Queen Suite|Double Queen Suite A|535|27|Active|775000
516|5|Double Queen Suite|Double Queen Suite A|535|27|Pending|775000
517|5|King Suite|King Suite A|451|90|Active|775000
518|5|King Suite|King Suite A|451|90|Active|775000
519|5|Double Queen Suite|Double Queen Suite A|535|27|Active|775000
520|5|Double Queen Suite|Double Queen Suite A|535|27|Pending|775000
521|5|King Suite|Verandah King A Suite|451|227|Active|795000
522|5|King Suite|King Suite A|451|90|Active|775000
523|5|Double Queen Suite|Double Queen Suite A with Verandah|530|141|Pending|795000
524|5|Hospitality Suite Connector (sold with adjacent units)|Hospitality Suite connector sold with 526 & 528|389|160|Pending|1775000
525|5|Family Suite (King + Bunk)|Family Suite E King PLUS Bunk with Verandah|818|366|Active|1775000
526+|5|Hospitality Suite Connector (sold with adjacent units)|Hospitality Entertainment Suite Sold with 524 & 528|761|733|Pending|1775000
527|5|Family Suite (King + Bunk)|Family Suite E King PLUS Bunk with Verandah|818|366|Active|1775000
528|5|Hospitality Suite Connector (sold with adjacent units)|Hospitality Suite connector sold with 524 & 526|367|160|Pending|1775000
529|5|Double Queen Suite|Double Queen Suite A with Verandah|535|141|Active|795000
530|5|King Suite|King Suite A|451|90|Pending|635548
531|5|King Suite|King Suite A with Verandah|447|222|Active|795000
532|5|Double Queen Suite|Double Queen Suite A|532|90|Pending|635548
533|5|Double Queen Suite|Double Queen Suite A with Verandah|534|141|Pending|795000
534|5|King Suite|King Suite A|534|27|Pending|635548
535|5|King Suite|King Suite with Verandah|449|222|Active|795000
536|5|Double Queen Suite|Double Queen Suite A|449|90|Pending|635548
537|5|Double Queen Suite|Double Queen Suite A with Verandah|534|141|Pending|795000
538|5|King Suite|King Suite A|534|27|Pending|635548
539|5|King Suite|King Suite with Verandah|449|222|Pending|645548
540|5|Double Queen Suite|Double Queen Suite A|449|90|Pending|635548
541|5|Family Suite (King + Bunk)|1 Bedroom Family Suite D PLUS Bunk with Verandah|804|363|Active|1775000
542|5|King Suite|King Suite A|510|27|Pending|775000
543|5|Villa / 1 Bedroom Villa|Villa Suite B with Verandah|675|363|Active|1750000
544|5|King Suite|King Suite C|510|27|Pending|635548
545|5|Double Queen Suite|Double Queen B Suite with Verandah|526|141|Pending|775000
546|5|1 Bedroom Suite|1 Bedroom Suite C w Double Balcony|838|107|Pending|1518564
547|5|1 Bedroom Suite|1 Bedroom Suite K with Verandah|844|363|Pending|1775000
548|5|1 Bedroom Suite|1 Bedroom Entertainment Suite A Wraparound|764|286|Pending|1543564
549|5|1 Bedroom Suite|1 Bedroom Entertainment Suite F Wraparound|817|786|Pending|1543564
601|6|Villa / 1 Bedroom Villa|1 Bedroom Villa F with wraparound balcony|814|638|Active|1750000
602|6|Villa / 1 Bedroom Villa|1 Bedroom Villa A with wraparound balcony|765|254|Active|1750000
603|6|Villa / 1 Bedroom Villa|1 Bedroom Villa M|793|90|Active|1750000
604|6|Double Queen Suite|Double Queen Suite A|536|27|Pending|635548
605|6|Villa / 1 Bedroom Villa|1 Bedroom Villa Suite L with 2 balconies|702|115|Active|1750000
606|6|King Suite|King Suite A|449|90|Pending|635548
607|6|Double Queen Suite|Double Queen Suite A|534|27|Active|775000
608|6|Double Queen Suite|Double Queen Suite A|534|27|Pending|635548
609|6|King Suite|King Suite A|451|90|Active|775000
610|6|King Suite|King Suite A|451|90|Pending|635548
611|6|Double Queen Suite|Double Queen Suite A|535|27|Active|775000
612|6|Double Queen Suite|Double Queen Suite A|535|27|Pending|635548
613|6|King Suite|King Suite A|451|90|Active|775000
614|6|King Suite|King Suite A|451|90|Pending|635548
615|6|Double Queen Suite|Double Queen Suite A|535|27|Active|775000
616|6|Double Queen Suite|Double Queen Suite A|535|27|Pending|635548
617|6|King Suite|King Suite A|451|90|Active|775000
618|6|King Suite|King Suite A|451|90|Pending|635548
619|6|Double Queen Suite|Double Queen Suite A|535|27|Active|775000
620|6|Double Queen Suite|Double Queen Suite A|535|27|Pending|635548
621|6|King Suite|King Suite A|451|90|Active|775000
622|6|King Suite|King Suite A|449|90|Pending|635548
623|6|Double Queen Suite|Double Queen Suite A|530|141|Active|775000
624|6|Hospitality Suite|Hospitality Suite G Large Verandah|735|624|Pending|1543564
625|6|Family Suite (King + Bunk)|Family Suite E - King PLUS Bunk|818|90|Active|1775000
627|6|Family Suite (King + Bunk)|Family Suite E ADA- King PLUS Bunk|818|90|Active|1775000
628|6|Hospitality Suite|Hospitality Suite G Large Verandah|735|624|Pending|1775000
629|6|Double Queen Suite|Double Queen Suite A|534|27|Active|775000
630|6|King Suite|King Suite A|449|90|Pending|635548
631|6|King Suite|King Suite A|449|90|Active|775000
632|6|Double Queen Suite|Double Queen Suite A|534|27|Pending|635548
633|6|Double Queen Suite|Double Queen Suite A|534|27|Active|775000
634|6|King Suite|King Suite A|449|90|Pending|635548
635|6|King Suite|King Suite A|449|90|Active|775000
636|6|Double Queen Suite|Double Queen Suite A|534|27|Pending|635548
637|6|Double Queen Suite|Double Queen Suite A|534|27|Active|775000
638|6|King Suite|King Suite A|449|90|Pending|635548
639|6|King Suite|King Suite A|449|90|Active|775000
640|6|Double Queen Suite|Double Queen Suite A|534|27|Pending|775000
641|6|Family Suite (King + Bunk)|1 Bedroom Family Suite D PLUS Bunk with 2 balconies|804|363|Active|1775000
642|6|King Suite|King Suite A|449|90|Pending|775000
643|6|1 Bedroom Suite|Executive 1 Bedroom Suite B Double Balcony|672|27|Active|1750000
644|6|King Suite|King Suite *C variation|510|27|Pending|655548
645|6|Double Queen Suite|Double Queen B Suite|526|141|Pending|775000
646|6|1 Bedroom Suite|Executive 1 Bedroom Suite C|838|117|Pending|1750000
647|6|1 Bedroom Suite|1 Bedroom Suite K|844|363|Active|1750000
648|6|1 Bedroom Suite|1 Bedroom Entertainment Suite A Wraparound|760|286|Pending|1543564
649|6|1 Bedroom Suite|1 Bedroom Entertainment Suite F Wraparound|817|786|Pending|1543564
701|7|Villa / 1 Bedroom Villa|1 bedroom Villa F with wraparound balcony|814|638|Active|1750000
702|7|Villa / 1 Bedroom Villa|1 Bedroom Villa A with wraparound balcony|765|254|Pending|1543564
703|7|Villa / 1 Bedroom Villa|1 Bedroom Villa M|793|90|Active|1750000
704|7|Double Queen Suite|Double Queen Suite A|534|27|Pending|635548
705|7|Villa / 1 Bedroom Villa|1 Bedroom Villa Suite L with 2 balconies|702|115|Active|1750000
706|7|King Suite|King Suite A|449|90|Pending|775000
707|7|Double Queen Suite|Double Queen Suite A|534|27|Active|775000
708|7|Double Queen Suite|Double Queen Suite A|534|27|Pending|635548
709|7|King Suite|King Suite A|449|90|Active|775000
710|7|King Suite|King Suite A|449|90|Pending|635548
711|7|Double Queen Suite|Double Queen Suite A|534|27|Active|775000
712|7|Double Queen Suite|Double Queen Suite A|534|27|Pending|635548
713|7|King Suite|King Suite A|449|90|Active|775000
714|7|King Suite|King Suite A|449|90|Pending|775000
715|7|Double Queen Suite|Double Queen Suite A|534|27|Active|775000
716|7|Double Queen Suite|Double Queen Suite A|534|27|Pending|775000
717|7|King Suite|King Suite A|449|90|Active|775000
718|7|King Suite|King Suite A|449|90|Pending|775000
719|7|Double Queen Suite|Double Queen Suite A|534|27|Active|775000
720|7|Double Queen Suite|Double Queen Suite A|534|27|Pending|775000
721|7|King Suite|King Suite A|449|90|Active|775000
722|7|King Suite|King Suite A|449|90|Pending|775000
723|7|Double Queen Suite|Double Queen Suite A|534|27|Active|775000
724|7|Hospitality Suite|Hospitality Suite G Large Verandah|735|254|Pending|1543564
725|7|Family Suite (King + Bunk)|Family Suite E - King PLUS Bunk|818|90|Active|1775000
727|7|Family Suite (King + Bunk)|Family Suite E - King PLUS Bunk|818|90|Active|1775000
728|7|Hospitality Suite|Hospitality Suite G Large Verandah|735|254|Pending|1750000
729|7|Double Queen Suite|Double Queen Suite A|534|90|Active|775000
730|7|King Suite|King Suite A|449|90|Pending|635548
731|7|King Suite|King Suite A|449|90|Active|775000
732|7|Double Queen Suite|Double Queen Suite A|534|90|Pending|635548
733|7|Double Queen Suite|Double Queen Suite A|534|90|Active|775000
734|7|King Suite|King Suite A ADA|449|90|Pending|635548
735|7|King Suite|King Suite A|449|90|Pending|635548
736|7|Double Queen Suite|Double Queen Suite A|534|90|Pending|635548
737|7|Double Queen Suite|Double Queen Suite A|534|90|Pending|635548
738|7|King Suite|King Suite A|449|90|Pending|635548
739|7|King Suite|King Suite A|449|90|Active|775000
740|7|Double Queen Suite|Double Queen Suite A|534|90|Pending|635548
741|7|Family Suite (King + Bunk)|1 Bedroom Family Suite D PLUS Bunk with2 balconies|804|27|Pending|1543564
742|7|King Suite|King Suite A|449|90|Pending|635548
743|7|1 Bedroom Suite|Executive 1 Bedroom Suite B Double Balcony|672|117|Active|1750000
744|7|King Suite|King Suite C|510|27|Pending|635548
745|7|Double Queen Suite|Double Queen B Suite|526|141|Pending|635548
746|7|1 Bedroom Suite|Executive 1 Bedroom Suite C|838|117|Pending|1594492
747|7|1 Bedroom Suite|1 Bedroom Suite K|844|363|Pending|1743564
748|7|1 Bedroom Suite|1 Bedroom Entertainment Suite A Wraparound|760|286|Pending|1743564
749|7|1 Bedroom Suite|1 Bedroom Entertainment Suite F Wraparound|817|786|Pending|1543564
801|8|Private Penthouse Residence|Penthouse|2960|1369|Active|4440000
802|8|Private Penthouse Residence|Penthouse|3099|929|Active|4648500
803|8|Private Penthouse Residence|Penthouse|2285|569|Active|3427500
804|8|Private Penthouse Residence|Penthouse|2486|682|Active|3729000
805|8|Private Penthouse Residence|Penthouse|2178|569|Active|3267000
806|8|Private Penthouse Residence|Penthouse|2498|682|Active|3747000
807|8|Private Penthouse Residence|Penthouse|2178|569|Active|3267000
808|8|Private Penthouse Residence|Penthouse|2186|569|Active|3279000
809|8|Private Penthouse Residence|Penthouse|2600|929|Active|3900000
810|8|Private Penthouse Residence|Penthouse|2970|1369|Pending|4455000
`.trim();

function parsePrivateUnitLine(line: string): PrivateUnit {
  const [unit, floor, category, type, acSqft, balconySqft, status, price] =
    line.split("|");
  return {
    unit,
    floor: Number(floor),
    category,
    type,
    acSqft: Number(acSqft),
    balconySqft: Number(balconySqft),
    status: status as PrivateUnit["status"],
    price: Number(price),
  };
}

export const PRIVATE_UNITS: PrivateUnit[] = PRIVATE_UNITS_RAW.split("\n").map(
  parsePrivateUnitLine,
);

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
    test: /\bhospitality\b/i,
    match: /hospitality/i,
  },
  {
    id: "villa",
    test: /\bvilla\b|\b1\s*bedroom\b|\bone[-\s]?bedroom\b/i,
    match: /villa\s*\/\s*1\s*bedroom|1\s*bedroom\s*villa|\bvilla\b/i,
  },
  {
    id: "penthouse",
    test: /\bpenthouse\b|\b801\b|\b8\d{2}\b/i,
    match: /penthouse|private\s*penthouse/i,
  },
  {
    id: "king",
    test: /\bking\b/i,
    match: /\bking\s*suite\b|\bverandah\s*king\b|\bking\s*[abc]\b|\bking\b/i,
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
      // Keep Hospitality Villas out of One Bedroom Villa asks.
      if (/hospitality/i.test(haystack)) return false;
      return /villa\s*\/\s*1\s*bedroom|1\s*bedroom\s*villa|\bvilla\b/i.test(haystack);
    }
    if (matcher.id === "king") {
      // Keep Family Suite (King + Bunk) out of King Suite asks.
      if (/family|bunk/i.test(haystack)) return false;
      return /\bking\b/i.test(haystack);
    }
    return matcher.match.test(haystack);
  });
}

export function findActiveUnitsByCategory(query: string): PrivateUnit[] {
  return findUnitsByCategory(query)
    .filter((u) => u.status === "Active")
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