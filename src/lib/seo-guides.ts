import type { GuideRelated, GuideSection } from "@/components/GuidePage";
import type { FaqItem } from "@/lib/seo";

export type SeoGuide = {
  path: string;
  title: string;
  description: string;
  eyebrow: string;
  lead: string;
  sections: GuideSection[];
  faqs: FaqItem[];
  related: GuideRelated[];
};

const DEPOSIT_BULLETS = [
  "$5,000 refundable reservation at signing while Florida §718.503 condominium documents are reviewed",
  "20% of the purchase price in total (including the $5,000) after the 15-day condominium document review period",
  "80% of the purchase price due at closing",
];

const ASK_CONCIERGE =
  "Current Residence pricing, construction schedule, and any third-party revenue projections are confirmed with the Beachmaker Concierge or sales team — they are not published as static figures on this site.";

export const CONDO_HOTEL_GUIDE: SeoGuide = {
  path: "/condo-hotel-ownership",
  title: "Condo-Hotel Ownership & Rental Program",
  description:
    "How fee-simple condo-hotel ownership works at The Beachmaker in Madeira Beach — 161 Resort Residences with 90 personal-use days, 10 Private Penthouse Residences, expertly managed, effortless ownership, and the deposit schedule.",
  eyebrow: "Ownership",
  lead:
    "The Beachmaker is recorded fee-simple condominium real estate — not a timeshare. Resort Residences combine personal Gulf Coast stays with Autograph Collection hotel operations outside your reserved days; Private Penthouse Residences allow unlimited personal use.",
  sections: [
    {
      heading: "Fee-simple Residences, expertly managed stays",
      body: [
        "Buyers receive a deed to a specific Residence at The Beachmaker, Autograph Collection Residences in Madeira Beach, Florida. The collection includes 161 fee-simple Resort Residences on floors 4–7 and 10 Private Penthouse Residences (Units 801–810).",
        "Resort Residence owners may enjoy up to 90 personal-use days per year under the declaration. Outside those stays, eligible Residences participate in Marriott Autograph Collection hotel operations with professional guest services.",
        "Private Penthouse Residences permit unlimited personal use and full-time living where the declaration allows, with full resort amenity access.",
      ],
    },
    {
      heading: "Fee-simple ownership vs. timeshare",
      body: [
        "A timeshare typically conveys usage rights or points — not a deeded condominium unit. At The Beachmaker, each purchaser records fee-simple title to a named Residence, with association assessments and hotel program terms defined in the Florida offering documents.",
        "That structure is why ownership here is described as condo-hotel real estate: you own the Residence; hotel operations may run when you are not in personal use (Resort tier).",
      ],
      bullets: [
        "Recorded deed to a specific Residence — not points or rotating inventory",
        "Resort tier: up to 90 owner personal-use days per year",
        "Private Penthouse tier: unlimited personal use / full-time living where permitted",
      ],
    },
    {
      heading: "Expertly managed, effortless ownership",
      body: [
        "Outside personal stays, Resort Residences are designed to operate under Marriott’s Autograph Collection brand standards, with day-to-day hotel operations handled by a qualified operator under the hotel management framework described in the offering documents.",
        "Housekeeping, front desk, maintenance, and guest services are handled professionally so ownership can remain hands-off when you are away. Confirm the current operator and program terms with the Beachmaker Concierge or sales team.",
        ASK_CONCIERGE,
      ],
    },
    {
      heading: "Confirmed deposit schedule",
      body: [
        "The purchase process uses a staged deposit schedule while buyers complete Florida condominium document review. Exact Residence pricing is confirmed with sales for the unit you select.",
      ],
      bullets: DEPOSIT_BULLETS,
    },
  ],
  faqs: [
    {
      question: "Is condo-hotel ownership the same as a timeshare?",
      answer:
        "No. The Beachmaker conveys recorded fee-simple title to a specific Residence in a Florida condominium — not timeshare points or rotating weeks. Resort Residences include up to ninety personal-use days yearly; Private Penthouse Residences allow unlimited personal use where permitted. Hotel operations outside personal stays follow the offering documents.",
    },
    {
      question: "How do the 90 personal-use days work?",
      answer:
        "Resort Residences on floors four through seven allow up to ninety owner personal-use days each year under the declaration. Continuous full-time occupancy is not the Resort tier model. Outside reserved personal stays, eligible Residences may operate as Autograph Collection hotel inventory with professional management.",
    },
    {
      question: "Who manages the hotel rental program?",
      answer:
        "Eligible Resort Residences are designed for Marriott Autograph Collection hotel operations under a hotel management agreement with a qualified operator. Guest services, housekeeping, and brand standards are handled professionally for participating owners. Ask the Concierge or sales team for the current operator and program documents.",
    },
    {
      question: "What is the deposit schedule?",
      answer:
        "Buyers typically place five thousand dollars at signing as a refundable reservation during the fifteen-day Florida condominium document review, bring total deposits to twenty percent of the purchase price after that review, and pay the remaining eighty percent at closing. Unit pricing is confirmed with sales.",
    },
  ],
  related: [
    { href: "/residences", label: "Residences & floor plans" },
    { href: "/investment-financing", label: "Investing & financing overview" },
    { href: "/1031-exchange", label: "1031 exchange considerations" },
    { href: "/faq", label: "Full FAQ hub" },
  ],
};

export const INVESTMENT_GUIDE: SeoGuide = {
  path: "/investment-financing",
  title: "Investing & Condo-Hotel Financing",
  description:
    "Overview of condo-hotel financing considerations at The Beachmaker — non-warrantable and portfolio lending concepts, deposit schedule, Florida reserve laws, and how to request current pricing from the Concierge.",
  eyebrow: "Investing",
  lead:
    "Many buyers explore portfolio, DSCR, or other specialty financing for condo-hotel Residences. This page is an educational overview only — not financial, tax, or legal advice.",
  sections: [
    {
      heading: "Financing condo-hotel Residences",
      body: [
        "Condo-hotel inventory is often treated differently from conventional primary-residence condominiums. Lenders may classify certain offerings as non-warrantable and underwrite through portfolio, private, or DSCR (debt-service coverage) programs rather than agency conforming loans.",
        "Loan availability, down-payment expectations, and reserve requirements depend on the lender, the borrower profile, and the condominium documents. Ask the Beachmaker Concierge or sales team for introductions to lenders experienced with similar Florida condo-hotel assets.",
      ],
    },
    {
      heading: "Deposit schedule",
      body: [
        "Independent of financing path, the purchase uses a staged deposit schedule while buyers complete Florida §718.503 document review.",
      ],
      bullets: DEPOSIT_BULLETS,
    },
    {
      heading: "Florida condo reserves & new construction",
      body: [
        "Florida Senate Bill 4-D and related statutes require structural integrity reserve studies, milestone inspections, and enhanced reporting for many condominiums. As new construction, The Beachmaker must meet applicable building codes and turnover requirements.",
        "Reserve funding and owner assessments are detailed in the association documents furnished with the purchase — review them with counsel rather than relying on marketing summaries.",
      ],
    },
    {
      heading: "Important notice",
      body: [
        "This page is not financial, tax, or legal advice. Financing outcomes, tax treatment, and investment performance vary. Do not rely on oral projections. Confirm current pricing, schedule, and any third-party analyses with the Beachmaker Concierge or sales team and your own advisors.",
        ASK_CONCIERGE,
      ],
    },
  ],
  faqs: [
    {
      question: "Can I get a conventional mortgage on a condo-hotel Residence?",
      answer:
        "Many condo-hotel Residences are underwritten outside standard agency conforming programs and may require portfolio, private, or DSCR lending. Eligibility depends on the lender, borrower, and condominium documents. Speak with lenders familiar with Florida condo-hotel collateral and confirm terms before you reserve a Residence.",
    },
    {
      question: "What deposits are required before closing?",
      answer:
        "The typical schedule is five thousand dollars at signing during the fifteen-day condominium document review, twenty percent of the purchase price in total after that review, and eighty percent at closing. Exact pricing for a specific Residence is confirmed with the sales team.",
    },
    {
      question: "Does new construction help with Florida reserve laws?",
      answer:
        "New construction must still satisfy applicable Florida building codes, structural integrity, and association reserve requirements at completion and turnover. SB 4-D style obligations are addressed in the offering and association documents — review those materials with qualified counsel rather than marketing copy alone.",
    },
    {
      question: "Where can I see ROI or revenue projections?",
      answer:
        "This public page does not publish return, cap-rate, or owner-split figures. Ask the Beachmaker Concierge or sales team for current pricing and any third-party projection materials that may be available for qualified inquiries, and verify them with your own advisors.",
    },
  ],
  related: [
    { href: "/condo-hotel-ownership", label: "Condo-hotel ownership basics" },
    { href: "/1031-exchange", label: "1031 exchange overview" },
    { href: "/residences", label: "Residence types & floor plans" },
    { href: "/inquire", label: "Inquire with the team" },
  ],
};

export const EXCHANGE_1031_GUIDE: SeoGuide = {
  path: "/1031-exchange",
  title: "1031 Exchange at The Beachmaker",
  description:
    "Educational overview of Section 1031 exchanges and IRS Rev. Proc. 2008-16 vacation-home concepts for buyers considering The Beachmaker in Madeira Beach — consult your qualified intermediary and tax advisor.",
  eyebrow: "1031 Exchange",
  lead:
    "Some investors explore a Section 1031 like-kind exchange when transitioning into qualifying real estate. Outcomes depend entirely on your facts, structure, and advisors — this page is educational only.",
  sections: [
    {
      heading: "1031 exchange basics",
      body: [
        "Section 1031 of the Internal Revenue Code allows deferral of certain capital gains when qualifying real property is exchanged for other qualifying like-kind real property, subject to strict rules on identification, timing, and use.",
        "Whether a Beachmaker Residence can participate in a deferred exchange depends on how the property is held and used, the relinquished property, and guidance from your qualified intermediary and tax counsel.",
      ],
    },
    {
      heading: "Rev. Proc. 2008-16 and personal-use days",
      body: [
        "IRS Revenue Procedure 2008-16 describes a safe harbor for certain dwelling-unit exchanges that involve limited personal use. It is a safe harbor — not a guarantee that every condo-hotel deed automatically qualifies.",
        "Resort Residences at The Beachmaker include up to 90 personal-use days per year under the declaration. How those days interact with exchange safe harbors is a fact-specific tax question for your advisor, not a marketing claim.",
      ],
    },
    {
      heading: "45 / 180-day timing & qualified intermediaries",
      body: [
        "Typical deferred exchanges require identification of replacement property within 45 days and completion within 180 days (or the tax-return due date, if earlier), working through a qualified intermediary who holds exchange proceeds.",
        "Consult your qualified intermediary and tax advisor before reserving a Residence or structuring an exchange. The Beachmaker sales team can coordinate timing around available inventory once your advisors define the structure.",
      ],
    },
  ],
  faqs: [
    {
      question: "Can I use a 1031 exchange to buy at The Beachmaker?",
      answer:
        "Some buyers explore Section 1031 for qualifying investment property, but eligibility depends on use, holding period, and structure. A condo-hotel deed does not automatically qualify. Work with a qualified intermediary and tax counsel before you commit to a Residence or exchange timeline.",
    },
    {
      question: "How does Rev. Proc. 2008-16 relate to personal-use days?",
      answer:
        "Revenue Procedure 2008-16 offers a safe harbor for certain dwelling units with limited personal use. Resort Residences allow up to ninety personal-use days yearly under the declaration. Whether your facts fit the safe harbor is a tax determination for your advisor — not a blanket project warranty.",
    },
    {
      question: "What are the 45- and 180-day deadlines?",
      answer:
        "In a typical deferred exchange, replacement property must be identified within forty-five days and the exchange completed within one hundred eighty days, working through a qualified intermediary. Confirm exact deadlines and documentation with your intermediary and tax advisor for your transaction.",
    },
  ],
  related: [
    { href: "/investment-financing", label: "Investing & financing overview" },
    { href: "/condo-hotel-ownership", label: "Ownership & rental program" },
    { href: "/faq", label: "FAQ hub" },
    { href: "/inquire", label: "Start an inquiry" },
  ],
};

export const MADEIRA_STR_GUIDE: SeoGuide = {
  path: "/madeira-beach-short-term-rentals",
  title: "Madeira Beach & Short-Term Rentals",
  description:
    "Why Madeira Beach and John's Pass support coastal demand — and how a purpose-built Autograph Collection condo-hotel offers turnkey managed ownership versus typical short-term rental houses.",
  eyebrow: "Madeira Beach",
  lead:
    "Madeira Beach sits on Florida’s Gulf Coast about one mile from John's Pass Village & Boardwalk. The Beachmaker is designed as a purpose-built Autograph Collection condo-hotel — a different ownership model than a typical short-term rental home.",
  sections: [
    {
      heading: "Madeira Beach & Pinellas demand",
      body: [
        "Madeira Beach offers walkable Gulf access, a growing Town Center with a public park, and a third-floor pedestrian bridge toward the beach — a setting built for repeat leisure travel.",
        "Pinellas County’s barrier-island communities draw year-round visitors for beaches, dining, and water recreation. Finite condominium inventory and brand distribution can matter as much as raw visitor counts when evaluating coastal real estate.",
      ],
    },
    {
      heading: "John's Pass Village & Boardwalk",
      body: [
        "John's Pass Village & Boardwalk — with roots dating to 1848 — sits roughly one mile from The Beachmaker and draws approximately four million visitors annually for dining, charters, shops, and family recreation.",
        "That proximity pairs resort hospitality with a lively boardwalk destination without placing the Residences inside the busiest pedestrian core.",
      ],
    },
    {
      heading: "Purpose-built condo-hotel vs. typical STRs",
      body: [
        "A typical short-term rental house or condominium often leaves owners managing cleaning, guest messaging, platform rules, and local ordinance compliance themselves — or paying a third-party manager ad hoc.",
        "The Beachmaker’s Resort Residences are designed for Autograph Collection hotel operations outside personal-use days, with professional front desk, housekeeping, and brand standards. Private Penthouse Residences support unlimited personal use with the same resort amenity access.",
        ASK_CONCIERGE,
      ],
    },
  ],
  faqs: [
    {
      question: "How far is The Beachmaker from John's Pass?",
      answer:
        "The Beachmaker is in Madeira Beach, Florida, approximately one mile from John's Pass Village and Boardwalk. The Pass draws roughly four million visitors each year for dining, fishing charters, watersports, and family recreation along the Gulf Coast.",
    },
    {
      question: "Is this the same as buying a short-term rental house?",
      answer:
        "No. Resort Residences are fee-simple condo-hotel real estate designed for Autograph Collection hotel operations outside up to ninety personal-use days yearly. Owners are not running a typical DIY short-term rental listing; hotel services and brand standards are part of the offering structure.",
    },
    {
      question: "What makes Madeira Beach attractive for coastal stays?",
      answer:
        "Madeira Beach combines Gulf beaches, Town Center park amenities, a pedestrian bridge toward the water, and nearby John's Pass energy within a more residential barrier-island scale. The Beachmaker adds purpose-built hospitality, dining, dual pools, and Autograph Collection distribution for visiting guests.",
    },
  ],
  related: [
    { href: "/condo-hotel-ownership", label: "Condo-hotel ownership" },
    { href: "/area", label: "Area & amenities context" },
    { href: "/residences", label: "Residence collection" },
    { href: "/insights", label: "Insights & journal" },
  ],
};

/** FAQ hub sections — every Q&A also emitted in FAQPage JSON-LD. */
export const FAQ_HUB_SECTIONS: { id: string; title: string; faqs: FaqItem[] }[] = [
  {
    id: "project",
    title: "Project",
    faqs: [
      {
        question: "What is The Beachmaker?",
        answer:
          "The Beachmaker, Autograph Collection Residences is a preconstruction condominium in Madeira Beach, Florida, about one mile from John's Pass. The offering includes one hundred sixty-one fee-simple Resort Residences and ten Private Penthouse Residences with full resort amenity access under the governing documents.",
      },
      {
        question: "Is The Beachmaker a timeshare?",
        answer:
          "No. The Beachmaker is recorded fee-simple condominium real estate in Florida—not a timeshare or points club. Each buyer receives a deed to a specific Residence. Resort Residences include up to ninety personal-use days yearly under the declaration, with hotel operations outside those stays.",
      },
      {
        question: "Who is the hotel operator?",
        answer:
          "Eligible Resort Residences are designed for Marriott Autograph Collection hotel operations under a hotel management agreement with a qualified operator. Confirm the current operator, services, and owner obligations in the Florida offering documents and with the Beachmaker Concierge or sales team.",
      },
    ],
  },
  {
    id: "residences",
    title: "Residences",
    faqs: [
      {
        question: "What Residence types are offered?",
        answer:
          "Resort Residences include King, Double Queen, Cabana, One-Bedroom Villa, Family or bunk-villa, and Hospitality layouts on floors four through seven. Ten Private Penthouse Residences, Units 801 through 810, offer larger private homes with unlimited personal use where permitted.",
      },
      {
        question: "How large are Private Penthouse Residences?",
        answer:
          "Private Penthouse Residences are Units 801–810 with approximately 2,180–2,986 interior square feet and balconies up to 1,474 square feet, per architectural drawings verified by PEACE Architecture. Exact dimensions are confirmed in the condominium documents.",
      },
      {
        question: "Where do I see floor plans and pricing?",
        answer:
          "Floor plans and renderings are published on the Residences and Floor Plans pages. Exact unit pricing, availability, and construction schedule are confirmed with the Beachmaker Concierge or sales team rather than listed as static figures on public pages.",
      },
    ],
  },
  {
    id: "ownership",
    title: "Ownership & Rental Program",
    faqs: [
      {
        question: "How do ninety personal-use days differ from Private Penthouse Residences?",
        answer:
          "Resort Residences allow up to ninety owner personal-use days per year; continuous full-time occupancy is not permitted for that tier. Each Private Penthouse Residence—Units 801 through 810—permits unlimited personal use and full-time living where the declaration allows.",
      },
      {
        question: "How does expert management work for owners?",
        answer:
          "Expertly managed, effortless ownership: outside an owner's personal stays, eligible Resort Residences may participate in Marriott Autograph Collection hotel operations with a qualified operator. Guest services, housekeeping, maintenance, and brand standards are handled professionally per the hotel management agreement.",
      },
      {
        question: "How are rental revenues shared with owners?",
        answer:
          "Owner participation terms, revenue allocation, and program obligations are defined in the condominium documents and hotel management agreement. Ask the Beachmaker Concierge or sales team for current program details and any third-party projections available to qualified buyers.",
      },
    ],
  },
  {
    id: "financing",
    title: "Financing",
    faqs: [
      {
        question: "What financing options are common for condo-hotels?",
        answer:
          "Condo-hotel Residences are often financed through portfolio, private, or DSCR programs rather than standard agency conforming loans. Lenders evaluate the borrower, condominium documents, and collateral type. This site does not provide financial advice — confirm terms with your lender.",
      },
      {
        question: "What is the deposit schedule?",
        answer:
          "Buyers typically place five thousand dollars at signing during the fifteen-day Florida condominium document review, bring deposits to twenty percent of the purchase price after that review, and pay eighty percent at closing. Unit pricing is confirmed with sales.",
      },
    ],
  },
  {
    id: "exchange",
    title: "1031 Exchange",
    faqs: [
      {
        question: "Can purchasers use a 1031 exchange or Rev. Proc. 2008-16?",
        answer:
          "Some buyers explore Section 1031 like-kind exchanges for qualifying investment property. IRS Revenue Procedure 2008-16 outlines a safe harbor for certain dwelling units but does not automatically apply to every condominium deed. Consult a qualified intermediary and tax counsel.",
      },
    ],
  },
  {
    id: "madeira",
    title: "Madeira Beach & John's Pass",
    faqs: [
      {
        question: "Why Madeira Beach and John's Pass?",
        answer:
          "The property sits in Madeira Beach, about one mile from John's Pass Village and Boardwalk—a Gulf Coast gathering place for dining, charters, and family recreation with roughly four million annual visitors. Town Center park amenities add a walkable coastal setting.",
      },
      {
        question: "What supports occupancy and long-term demand?",
        answer:
          "Finite inventory—only 161 Resort Residences and 10 Private Penthouse Residences—pairs with Marriott Bonvoy distribution, on-site dining and dual pools, Town Center park and pedestrian beach bridge access, and proximity to John's Pass Village.",
      },
    ],
  },
  {
    id: "buying",
    title: "Buying Process",
    faqs: [
      {
        question: "What is the path to purchase?",
        answer:
          "Buyers typically select a Residence or Private Penthouse, place a refundable reservation while reviewing §718.503 disclosure materials, submit purchase deposits on the stated schedule, close with recorded fee-simple title, then use the home within their tier's personal-use rights.",
      },
      {
        question: "What is the Founders Club?",
        answer:
          "Founders Club is an early-owner program offering first selection among available Residences, an included luxury furniture package for qualifying purchases, and full resort amenity access during the initial sales period. Privileges are contractual and detailed in the offering.",
      },
      {
        question: "How does Florida Senate Bill 4-D apply?",
        answer:
          "Florida SB 4-D and related laws require structural integrity reserve studies, milestone inspections, and reporting for many condominiums. As new construction, The Beachmaker must comply with applicable codes at completion and turnover. Details appear in association documents.",
      },
    ],
  },
];

export const FAQ_HUB_ALL: FaqItem[] = FAQ_HUB_SECTIONS.flatMap((section) => section.faqs);

export const RESIDENCE_SF_TABLE = {
  caption: "Residence types & approximate square footage",
  headers: ["Residence type", "Tier", "Approx. AC SF", "Approx. balcony SF", "Personal use"],
  rows: [
    ["King Suite / Residence", "Resort (floors 4–7)", "≈451", "≈90–227", "Up to 90 days / year"],
    ["Double Queen Suite", "Resort (floors 4–7)", "≈534", "≈27–141", "Up to 90 days / year"],
    ["Cabana Suite", "Resort (floors 4–7)", "≈424", "≈153", "Up to 90 days / year"],
    ["1 Bedroom Villa", "Resort (floors 4–7)", "≈765–814", "≈90–638", "Up to 90 days / year"],
    ["Family Suite (bunk villa)", "Resort (floors 4–7)", "≈804–818", "≈90–366", "Up to 90 days / year"],
    ["Hospitality Suite", "Resort (floors 4–7)", "≈735–817", "≈254–786", "Up to 90 days / year"],
    [
      "Private Penthouse Residences (801–810)",
      "Private Penthouse",
      "≈2,180–2,986 interior",
      "Up to ≈1,474",
      "Unlimited / full-time where permitted",
    ],
  ],
};
