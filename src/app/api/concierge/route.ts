import {
  computeDepositSchedule,
  DAVIDSON_DISCLAIMER,
  DAVIDSON_KING_DOUBLE_QUEEN,
  DAVIDSON_SUITES,
  findUnitByNumber,
  findUnitsByCategory,
  formatDepositSummary,
  formatUsd,
  PRIVATE_UNITS,
  type PrivateUnit,
} from "@/lib/server/private-concierge-data";

type ConciergeBody = {
  message?: string;
  unlocked?: boolean;
  history?: { role: string; content: string }[];
};

const GATED =
  /\b(price|pricing|cost|how much|\$|deposit|reservation|closing|davidson|projection|adr|occupancy\s*%|roi|dscr|cash[-\s]?on[-\s]?cash|condo fee|expenses|unit\s*#?\s*\d{3}|availability|pending|active\s+unit)\b/i;

const PUBLIC_TOPICS =
  /\b(timeshare|fee[-\s]?simple|90\s*day|personal use|penthouse|autograph|marriott|madeira|john'?s?\s*pass|amenit|founders|purchase|ownership|residence)\b/i;

function unitReply(unit: PrivateUnit): string {
  const schedule = computeDepositSchedule(unit.price);
  return [
    `Unit ${unit.unit} is a ${unit.type} on floor ${unit.floor} (${unit.category}).`,
    `Status: ${unit.status}. Interior about ${unit.acSqft.toLocaleString("en-US")} SF AC with roughly ${unit.balconySqft.toLocaleString("en-US")} SF balcony.`,
    `Current price: ${formatUsd(unit.price)}.`,
    `Reservation deposit math: ${formatUsd(schedule.dueAtSigning)} due at signing; ${formatUsd(schedule.additionalAfter15DayReview)} additional after the 15-day condo document review to continue (total 20% deposit ${formatUsd(schedule.totalDeposit20Pct)}); ${formatUsd(schedule.dueAtClosing80Pct)} remaining 80% due at closing when the building is complete.`,
  ].join(" ");
}

function davidsonReply(focus?: "suites" | "king" | "both"): string {
  const suites = [
    `${DAVIDSON_SUITES.label} (stabilized): Occupancy ${DAVIDSON_SUITES.occupancyPct}%, ADR ${formatUsd(DAVIDSON_SUITES.adr)}, ${DAVIDSON_SUITES.nightsPerYear} nights/year, annual revenue ${formatUsd(DAVIDSON_SUITES.annualRevenue)}, owner share ${DAVIDSON_SUITES.ownerSharePct}% = ${formatUsd(DAVIDSON_SUITES.annualOwnerIncome)} annual owner income.`,
    `Example purchase: sales price ${formatUsd(DAVIDSON_SUITES.salesPrice)}, 25% down ${formatUsd(DAVIDSON_SUITES.downPayment25Pct)}, loan ${formatUsd(DAVIDSON_SUITES.loan)}.`,
    `Annual costs before P&I: property tax ${formatUsd(DAVIDSON_SUITES.propertyTax)}, H06 insurance ${formatUsd(DAVIDSON_SUITES.insuranceH06)}, condo fees & shared expenses ${formatUsd(DAVIDSON_SUITES.condoFees)} (total ${formatUsd(DAVIDSON_SUITES.totalAnnualExpensesBeforePI)}).`,
    `Annual profit before P&I ${formatUsd(DAVIDSON_SUITES.annualProfitBeforePI)}; P&I (5%) ${formatUsd(DAVIDSON_SUITES.principalAndInterest5Pct)}; annual net profit ${formatUsd(DAVIDSON_SUITES.annualNetProfit)}; DSCR ${DAVIDSON_SUITES.dscr.toFixed(2)}; cash on cash ${DAVIDSON_SUITES.cashOnCashPct}%.`,
  ].join(" ");

  const king = [
    `${DAVIDSON_KING_DOUBLE_QUEEN.label} (stabilized): Occupancy ${DAVIDSON_KING_DOUBLE_QUEEN.occupancyPct}%, ADR ${formatUsd(DAVIDSON_KING_DOUBLE_QUEEN.adr)}, ${DAVIDSON_KING_DOUBLE_QUEEN.nightsPerYear} nights/year, annual revenue ${formatUsd(DAVIDSON_KING_DOUBLE_QUEEN.annualRevenue)}, owner share ${DAVIDSON_KING_DOUBLE_QUEEN.ownerSharePct}% = ${formatUsd(DAVIDSON_KING_DOUBLE_QUEEN.annualOwnerIncome)} annual owner income.`,
    `Example purchase: sales price ${formatUsd(DAVIDSON_KING_DOUBLE_QUEEN.salesPrice)}, 25% down ${formatUsd(DAVIDSON_KING_DOUBLE_QUEEN.downPayment25Pct)}, loan ${formatUsd(DAVIDSON_KING_DOUBLE_QUEEN.loan)}.`,
    `Annual costs before P&I: property tax ${formatUsd(DAVIDSON_KING_DOUBLE_QUEEN.propertyTax)}, H06 insurance ${formatUsd(DAVIDSON_KING_DOUBLE_QUEEN.insuranceH06)}, condo fees & shared expenses ${formatUsd(DAVIDSON_KING_DOUBLE_QUEEN.condoFees)} (total ${formatUsd(DAVIDSON_KING_DOUBLE_QUEEN.totalAnnualExpensesBeforePI)}).`,
    `Annual profit before P&I ${formatUsd(DAVIDSON_KING_DOUBLE_QUEEN.annualProfitBeforePI)}; P&I (5%) ${formatUsd(DAVIDSON_KING_DOUBLE_QUEEN.principalAndInterest5Pct)}; annual net profit ${formatUsd(DAVIDSON_KING_DOUBLE_QUEEN.annualNetProfit)}; DSCR ${DAVIDSON_KING_DOUBLE_QUEEN.dscr.toFixed(2)}; cash on cash ${DAVIDSON_KING_DOUBLE_QUEEN.cashOnCashPct}%.`,
  ].join(" ");

  const parts: string[] = [];
  if (focus === "suites") parts.push(suites);
  else if (focus === "king") parts.push(king);
  else parts.push(suites, king);
  parts.push(DAVIDSON_DISCLAIMER);
  return parts.join("\n\n");
}

function publicReply(message: string): string {
  if (/timeshare/i.test(message)) {
    return "The Beachmaker is not a timeshare. Buyers receive recorded fee-simple condominium title. The 161 Resort Residences on floors 4–7 include up to 90 personal-use days per year under the declaration, with Autograph Collection hotel management outside those stays. The 10 Private Penthouse Residences (Units 801–810) allow unlimited personal use / full-time living where permitted.";
  }
  if (/90|personal use|fee[-\s]?simple|ownership/i.test(message)) {
    return "Resort Residences (floors 4–7) are 100% owned fee-simple real estate with up to 90 personal-use days per year; outside personal stays, Marriott’s Autograph Collection hotel operates them hands-off. Private Penthouse Residences allow unlimited personal use and full-time living, with full resort amenity access.";
  }
  if (/john|madeira|pass|heritage|area/i.test(message)) {
    return "The Beachmaker sits in Madeira Beach, about one mile from John’s Pass Village & Boardwalk (~4M annual visitors). John’s Pass was carved by a hurricane on September 27, 1848. Madeira Beach was pioneered in the 1920s by Noel Mitchell and Alfred Archibald. The new Town Center includes a 3-acre public park and a 3rd-floor pedestrian bridge to the Gulf.";
  }
  if (/amenit|pool|cozina|bom bom|dining/i.test(message)) {
    return "Destination amenities include Cozina three-meal dining with exhibition pizza kitchen, Bom Bom Pool Bar, Archie’s Coffeehouse & Bodega, Lobby Bar, Family Beach-Style Pool, Club-Style Pool with infinity-edge sunset jacuzzi and cabanas, Sunset Terrace with fire pits, and ~200-guest and ~100-guest event venues — plus Town Center park and beach bridge access.";
  }
  if (/founders|purchase|process|buy/i.test(message)) {
    return "The path typically runs: Residence or Penthouse selection → refundable reservation while reviewing §718.503 documents → purchase deposit (and Founders Club confirmation if applicable) → closing with recorded fee-simple title → personal use within your tier’s rights, with Autograph Collection operations for eligible Resort Residences outside those days.";
  }
  if (/autograph|marriott|davidson|manag/i.test(message)) {
    return "Resort Residences participate in Marriott Autograph Collection hotel management outside owner personal stays. Davidson Hospitality Group is the hotel operator referenced for third-party stabilized projections (shared only after a brief lead unlock in this concierge).";
  }
  return "I can help with ownership (161 fee-simple Resort Residences with 90 personal-use days vs 10 Private Penthouse Residences), Autograph Collection management, amenities, Madeira Beach & John’s Pass, and the purchase path. For current unit pricing, deposit math, or Davidson Hospitality Group projections, share your name, email, and phone to unlock those details here.";
}

function deterministicUnlocked(message: string): string {
  const unitMatch = message.match(/\b(?:unit\s*#?\s*)?(\d{3}\+?)\b/i);
  if (unitMatch) {
    const unit = findUnitByNumber(unitMatch[1]);
    if (unit) return unitReply(unit);
  }

  if (/davidson|projection|adr|dscr|cash[-\s]?on[-\s]?cash|roi|occupancy/i.test(message)) {
    const focus = /king|double queen/i.test(message)
      ? "king"
      : /suite overview|suites overview|\bsuites\b/i.test(message)
        ? "suites"
        : "both";
    return davidsonReply(focus);
  }

  if (/deposit|20%|closing|signing|reservation/i.test(message)) {
    const sample = findUnitByNumber("507") || PRIVATE_UNITS[0];
    return `Exact reservation deposit calculator for any Residence price: $5,000 due at signing; additional amount after the 15-day condo document review equals 20% of price minus $5,000; remaining 80% is due at closing when the building is complete. Example for Unit ${sample.unit} at ${formatUsd(sample.price)}: ${formatDepositSummary(sample.price)}.`;
  }

  const categoryHits = findUnitsByCategory(message);
  if (categoryHits.length) {
    const available = categoryHits.filter((u) => u.status === "Active").slice(0, 5);
    const pending = categoryHits.filter((u) => u.status === "Pending").length;
    const lines = available.map(
      (u) =>
        `Unit ${u.unit}: ${formatUsd(u.price)} (${u.acSqft} SF AC) — ${formatDepositSummary(u.price)}`,
    );
    return [
      `I found ${categoryHits.length} residences matching that category (${categoryHits.filter((u) => u.status === "Active").length} Active, ${pending} Pending).`,
      lines.length ? `Sample Active pricing:\n${lines.join("\n")}` : "Ask for a specific unit number for full deposit math.",
      DAVIDSON_DISCLAIMER,
    ].join("\n\n");
  }

  return `${publicReply(message)}\n\nYou are unlocked — ask about a unit number (for example 507 or 801), deposit math, or Davidson projections for exact figures.`;
}

async function llmReply(message: string, unlocked: boolean): Promise<string | null> {
  const xai = process.env.XAI_API_KEY;
  const openai = process.env.OPENAI_API_KEY;
  const anthropic = process.env.ANTHROPIC_API_KEY;
  if (!xai && !openai && !anthropic) return null;

  const unitMatch = message.match(/\b(?:unit\s*#?\s*)?(\d{3}\+?)\b/i);
  const matched = unitMatch ? findUnitByNumber(unitMatch[1]) : undefined;
  const context = unlocked
    ? [
        matched ? unitReply(matched) : "",
        davidsonReply("both"),
        `Deposit formula: ${formatDepositSummary(775000)} (example at $775,000).`,
        `Private inventory count: ${PRIVATE_UNITS.length} residences.`,
      ]
        .filter(Boolean)
        .join("\n\n")
    : "Pricing and Davidson figures are gated.";

  const system = `You are the Beachmaker Site Concierge for Autograph Collection Residences in Madeira Beach. Be concise, luxury, factual. Never invent prices. Never mention Google Sheets or dump the full price list. Always include the Davidson disclaimer when sharing projections. Unlocked=${unlocked}. Context:\n${context}`;

  try {
    if (xai) {
      const res = await fetch("https://api.x.ai/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${xai}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "grok-2-latest",
          messages: [
            { role: "system", content: system },
            { role: "user", content: message },
          ],
          temperature: 0.2,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        return data.choices?.[0]?.message?.content || null;
      }
    }
    if (openai) {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${openai}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: system },
            { role: "user", content: message },
          ],
          temperature: 0.2,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        return data.choices?.[0]?.message?.content || null;
      }
    }
    if (anthropic) {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "x-api-key": anthropic,
          "anthropic-version": "2023-06-01",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-3-5-haiku-latest",
          max_tokens: 800,
          system,
          messages: [{ role: "user", content: message }],
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { content?: { text?: string }[] };
        return data.content?.[0]?.text || null;
      }
    }
  } catch (error) {
    console.error("[concierge] LLM error", error);
  }
  return null;
}

export async function POST(request: Request) {
  let body: ConciergeBody;
  try {
    body = (await request.json()) as ConciergeBody;
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const message = String(body.message || "").trim().slice(0, 2000);
  if (message.length < 2) {
    return Response.json({ ok: false, error: "Please enter a question." }, { status: 400 });
  }

  const unlocked = Boolean(body.unlocked);
  const gated = GATED.test(message) || Boolean(message.match(/\b\d{3}\+?\b/));

  if (gated && !unlocked) {
    return Response.json({
      ok: true,
      requiresLeadUnlock: true,
      reply:
        "I can share current unit pricing, reservation deposit math, and Davidson Hospitality Group's third-party projections right here once you share your name, email, and phone below.",
    });
  }

  if (!unlocked && !gated) {
    return Response.json({ ok: true, requiresLeadUnlock: false, reply: publicReply(message) });
  }

  const llm = await llmReply(message, unlocked);
  const reply = llm || (unlocked ? deterministicUnlocked(message) : publicReply(message));

  // Safety: never leak prices when locked
  if (!unlocked && /\$\s?\d|775,?000|deposit/i.test(reply) && gated) {
    return Response.json({
      ok: true,
      requiresLeadUnlock: true,
      reply:
        "I can share current unit pricing, reservation deposit math, and Davidson Hospitality Group's third-party projections right here once you share your name, email, and phone below.",
    });
  }

  return Response.json({ ok: true, requiresLeadUnlock: false, reply });
}
