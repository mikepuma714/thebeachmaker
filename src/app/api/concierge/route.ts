import type { ConciergeAttachment } from "@/lib/concierge-types";
import {
  resolveFloorplanAttachments,
  resolveProjectionAttachments,
  wantsFloorPlan,
} from "@/lib/server/concierge-attachments";
import {
  computeDepositSchedule,
  DAVIDSON_DISCLAIMER,
  DAVIDSON_KING_DOUBLE_QUEEN,
  DAVIDSON_SUITES,
  findUnitByNumber,
  findUnitsByCategory,
  formatUsd,
  PRIVATE_UNITS,
  type PrivateUnit,
} from "@/lib/server/private-concierge-data";

type ConciergeBody = {
  message?: string;
  unlocked?: boolean;
  history?: { role: string; content: string }[];
};

const PRICING_GATED =
  /\b(price|pricing|cost|how much|\$|deposit|reservation|closing|signing|availability|pending|active\s+unit|how\s+expensive)\b/i;

const DAVIDSON_GATED =
  /\b(davidson|projection|adr|occupancy\s*%|roi|dscr|cash[-\s]?on[-\s]?cash|condo fee|expenses|owner income|pull up the projection)\b/i;

function nextStep(kind: "unit" | "plan" | "davidson" | "general" = "general") {
  if (kind === "unit") {
    return "Next step: ask for another unit number, a floor plan card, or text Mike via **Text With Us** to reserve a tour.";
  }
  if (kind === "plan") {
    return "Next step: name a unit (e.g. **507**) for live availability, or unlock pricing for deposit math.";
  }
  if (kind === "davidson") {
    return "Next step: open a projection card below, or ask about a specific unit’s deposit schedule.";
  }
  return "Next step: ask for a floor plan, a unit number, or Davidson projections — or connect with Mike via **Text With Us**.";
}

function unitReplyMarkdown(unit: PrivateUnit, includePricing: boolean): string {
  const total = unit.acSqft + unit.balconySqft;
  const lines = [
    `**Unit ${unit.unit}** is a ${unit.type} on floor ${unit.floor}.`,
    "",
    "### Residence snapshot",
    `- **Category:** ${unit.category}`,
    `- **Status:** ${unit.status}`,
    `- **AC SF:** ${unit.acSqft.toLocaleString("en-US")}`,
    `- **Balcony SF:** ${unit.balconySqft.toLocaleString("en-US")}`,
    `- **Total SF:** ${total.toLocaleString("en-US")}`,
  ];

  if (includePricing) {
    const schedule = computeDepositSchedule(unit.price);
    lines.push(
      "",
      "### Current pricing",
      `- **Price:** ${formatUsd(unit.price)}`,
      "",
      "### Reservation deposit schedule",
      `- **At signing:** ${formatUsd(schedule.dueAtSigning)}`,
      `- **After 15-day doc review:** ${formatUsd(schedule.additionalAfter15DayReview)} additional (to reach 20%)`,
      `- **Total 20% deposit:** ${formatUsd(schedule.totalDeposit20Pct)}`,
      `- **At closing (80%):** ${formatUsd(schedule.dueAtClosing80Pct)}`,
      "",
      nextStep("unit"),
    );
  } else {
    lines.push(
      "",
      "_Pricing and deposit math unlock once you share your name, email, and phone._",
      "",
      nextStep("plan"),
    );
  }

  return lines.join("\n");
}

function davidsonReplyMarkdown(focus: "suites" | "king" | "both"): string {
  const suitesBlock = [
    "### Suites overview (stabilized)",
    `- **Occupancy:** ${DAVIDSON_SUITES.occupancyPct}%`,
    `- **ADR:** ${formatUsd(DAVIDSON_SUITES.adr)}`,
    `- **Owner share (60%):** ${formatUsd(DAVIDSON_SUITES.annualOwnerIncome)}`,
    `- **DSCR:** ${DAVIDSON_SUITES.dscr.toFixed(2)} · **Cash on cash:** ${DAVIDSON_SUITES.cashOnCashPct}%`,
  ].join("\n");

  const kingBlock = [
    "### King & Double Queen overview (stabilized)",
    `- **Occupancy:** ${DAVIDSON_KING_DOUBLE_QUEEN.occupancyPct}%`,
    `- **ADR:** ${formatUsd(DAVIDSON_KING_DOUBLE_QUEEN.adr)}`,
    `- **Owner share (60%):** ${formatUsd(DAVIDSON_KING_DOUBLE_QUEEN.annualOwnerIncome)}`,
    `- **DSCR:** ${DAVIDSON_KING_DOUBLE_QUEEN.dscr.toFixed(2)} · **Cash on cash:** ${DAVIDSON_KING_DOUBLE_QUEEN.cashOnCashPct}%`,
  ].join("\n");

  const parts = [
    "Here are Davidson Hospitality Group’s third-party stabilized projections.",
    "",
  ];
  if (focus === "suites") parts.push(suitesBlock);
  else if (focus === "king") parts.push(kingBlock);
  else parts.push(suitesBlock, "", kingBlock);

  parts.push("", `*${DAVIDSON_DISCLAIMER}*`, "", nextStep("davidson"));
  return parts.join("\n");
}

function publicReply(message: string): string {
  if (/timeshare/i.test(message)) {
    return [
      "The Beachmaker is **not a timeshare** — buyers receive recorded fee-simple condominium title.",
      "",
      "### Ownership tiers",
      "- **161 Resort Residences (floors 4–7):** up to **90 personal-use days**/year",
      "- **10 Private Penthouse Residences (801–810):** unlimited personal use / full-time living where permitted",
      "",
      nextStep("general"),
    ].join("\n");
  }
  if (/90|personal use|fee[-\s]?simple|ownership/i.test(message)) {
    return [
      "Resort Residences are **100% owned fee-simple** real estate with up to **90 personal-use days** per year.",
      "",
      "### How it works",
      "- Outside personal stays, **Marriott Autograph Collection** hotel operates them hands-off",
      "- **Private Penthouse Residences** allow unlimited personal use and full-time living",
      "- Full resort amenity access across both tiers",
      "",
      nextStep("general"),
    ].join("\n");
  }
  if (/john|madeira|pass|heritage|area/i.test(message)) {
    return [
      "The Beachmaker sits in **Madeira Beach**, about one mile from **John’s Pass Village & Boardwalk** (~4M annual visitors).",
      "",
      "### Heritage notes",
      "- John’s Pass was carved by a hurricane on **September 27, 1848**",
      "- Madeira Beach was pioneered in the 1920s by Noel Mitchell and Alfred Archibald",
      "- New Town Center: **3-acre public park** + 3rd-floor pedestrian bridge to the Gulf",
      "",
      nextStep("general"),
    ].join("\n");
  }
  if (/amenit|pool|cozina|bom bom|dining/i.test(message)) {
    return [
      "Destination amenities are designed for everyday coastal glamour.",
      "",
      "### Highlights",
      "- **Cozina** three-meal dining with exhibition pizza kitchen",
      "- **Bom Bom Pool Bar**, Archie’s Coffeehouse & Bodega, Lobby Bar",
      "- Family Beach-Style Pool + Club-Style Pool with infinity-edge sunset jacuzzi",
      "- Sunset Terrace fire pits · ~200- and ~100-guest event venues",
      "",
      nextStep("general"),
    ].join("\n");
  }
  if (/founders|purchase|process|buy/i.test(message)) {
    return [
      "The purchase path is deliberate and document-first.",
      "",
      "### Path to ownership",
      "- Residence or Penthouse selection",
      "- Refundable reservation while reviewing **§718.503** documents",
      "- Purchase deposit (Founders Club confirmation if applicable)",
      "- Closing with recorded fee-simple title",
      "",
      nextStep("general"),
    ].join("\n");
  }
  if (/autograph|marriott|manag/i.test(message) && !DAVIDSON_GATED.test(message)) {
    return [
      "Resort Residences participate in **Marriott Autograph Collection** hotel management outside owner personal stays.",
      "",
      "- **Davidson Hospitality Group** is the hotel operator for third-party stabilized projections",
      "- Projection documents unlock after a brief lead capture in this Concierge",
      "",
      nextStep("general"),
    ].join("\n");
  }
  if (/penthouse/i.test(message) && wantsFloorPlan(message)) {
    return [
      "Private Penthouse Residences (**801–810**) are bespoke Level 8 homes — floor plans are reviewed privately with the sales team.",
      "",
      "- Typical footprints span roughly **2,178–3,099 SF AC** with generous terraces",
      "- Unlimited personal use / full-time living where permitted",
      "",
      nextStep("general"),
    ].join("\n");
  }
  return [
    "I can help with ownership, amenities, Madeira Beach & John’s Pass, floor plans, and the purchase path.",
    "",
    "### Popular asks",
    "- Floor plans for Villa, King, Double Queen, Cabana, Family, or Hospitality residences",
    "- Unit numbers (layout + SF anytime; pricing after unlock)",
    "- Davidson Hospitality Group projections (after unlock)",
    "",
    nextStep("general"),
  ].join("\n");
}

function floorPlanReply(message: string, attachments: ConciergeAttachment[]): string {
  const titles = attachments
    .filter((a) => a.kind === "floorplan")
    .map((a) => a.title);
  if (!titles.length) {
    if (/penthouse/i.test(message)) return publicReply(message);
    return [
      "I can share architectural floor plans for King, Double Queen, Cabana, Villa, Family/Bunk, and Hospitality residences.",
      "",
      nextStep("plan"),
    ].join("\n");
  }
  return [
    titles.length === 1
      ? `Here is the **${titles[0]}** floor plan card.`
      : `Here are **${titles.length}** Beachmaker floor plan cards matching your ask.`,
    "",
    "### What you’ll see",
    "- Architectural drawing preview",
    "- Approximate AC / balcony / total SF",
    "- Expand full screen or open/download the image",
    "",
    "_Sketches are artist’s renderings; dimensions are approximate._",
    "",
    nextStep("plan"),
  ].join("\n");
}

function deterministicUnlocked(message: string): {
  reply: string;
  attachments: ConciergeAttachment[];
} {
  const attachments: ConciergeAttachment[] = [];
  const floorplans = resolveFloorplanAttachments(message);
  if (floorplans.length) attachments.push(...floorplans);

  const unitMatch = message.match(/\b(?:unit\s*#?\s*)?(\d{3}\+?)\b/i);
  if (unitMatch) {
    const unit = findUnitByNumber(unitMatch[1]);
    if (unit) {
      if (!floorplans.length) {
        const inferred = resolveFloorplanAttachments(`floor plan unit ${unit.unit} ${unit.category}`);
        attachments.push(...inferred);
      }
      return { reply: unitReplyMarkdown(unit, true), attachments };
    }
  }

  if (DAVIDSON_GATED.test(message)) {
    const focus = /king|double queen/i.test(message)
      ? "king"
      : /suite overview|suites overview|\bsuites\b/i.test(message) && !/king|queen/i.test(message)
        ? "suites"
        : "both";
    attachments.push(...resolveProjectionAttachments(message));
    return { reply: davidsonReplyMarkdown(focus), attachments };
  }

  if (/deposit|20%|closing|signing|reservation/i.test(message)) {
    const sample = findUnitByNumber("507") || PRIVATE_UNITS[0];
    const schedule = computeDepositSchedule(sample.price);
    return {
      reply: [
        "Exact reservation deposit calculator for any Residence price:",
        "",
        "### Deposit schedule",
        `- **At signing:** $5,000`,
        `- **After 15-day condo document review:** 20% of price − $5,000`,
        `- **At closing:** remaining 80% when the building is complete`,
        "",
        `### Example · Unit ${sample.unit} at ${formatUsd(sample.price)}`,
        `- **Additional after review:** ${formatUsd(schedule.additionalAfter15DayReview)}`,
        `- **Total 20% deposit:** ${formatUsd(schedule.totalDeposit20Pct)}`,
        `- **Due at closing:** ${formatUsd(schedule.dueAtClosing80Pct)}`,
        "",
        nextStep("unit"),
      ].join("\n"),
      attachments,
    };
  }

  if (wantsFloorPlan(message) || floorplans.length) {
    return { reply: floorPlanReply(message, attachments), attachments };
  }

  const categoryHits = findUnitsByCategory(message);
  if (categoryHits.length) {
    const available = categoryHits.filter((u) => u.status === "Active").slice(0, 5);
    const pending = categoryHits.filter((u) => u.status === "Pending").length;
    const lines = available.map(
      (u) =>
        `- **Unit ${u.unit}:** ${formatUsd(u.price)} · ${u.acSqft} SF AC`,
    );
    return {
      reply: [
        `I found **${categoryHits.length}** residences in that category (**${categoryHits.filter((u) => u.status === "Active").length} Active**, **${pending} Pending**).`,
        "",
        "### Sample Active pricing",
        ...(lines.length ? lines : ["- Ask for a specific unit number for full deposit math."]),
        "",
        `*${DAVIDSON_DISCLAIMER}*`,
        "",
        nextStep("unit"),
      ].join("\n"),
      attachments,
    };
  }

  return {
    reply: `${publicReply(message)}\n\nYou are unlocked — ask about a unit number (e.g. **507**), deposit math, or Davidson projections.`,
    attachments,
  };
}

function deterministicLocked(message: string): {
  reply: string;
  attachments: ConciergeAttachment[];
  requiresLeadUnlock?: boolean;
} {
  const attachments: ConciergeAttachment[] = [];
  const wantsPlans = wantsFloorPlan(message) || /\b(villa|king|double queen|cabana|family|hospitality)\b/i.test(message);
  const unitMatch = message.match(/\b(?:unit\s*#?\s*)?(\d{3}\+?)\b/i);
  const unit = unitMatch ? findUnitByNumber(unitMatch[1]) : undefined;

  const pricingAsk = PRICING_GATED.test(message);
  const davidsonAsk = DAVIDSON_GATED.test(message);

  if (davidsonAsk || (pricingAsk && !wantsPlans && !unit)) {
    return {
      requiresLeadUnlock: true,
      reply:
        "I can share current unit pricing, reservation deposit math, and Davidson Hospitality Group's third-party projections right here once you share your name, email, and phone below.",
      attachments: [],
    };
  }

  if (unit) {
    const plans = resolveFloorplanAttachments(`floor plan unit ${unit.unit} ${unit.category}`);
    attachments.push(...plans);
    if (pricingAsk) {
      return {
        requiresLeadUnlock: true,
        reply:
          "I can share current unit pricing, reservation deposit math, and Davidson Hospitality Group's third-party projections right here once you share your name, email, and phone below.",
        attachments: plans,
      };
    }
    return {
      reply: unitReplyMarkdown(unit, false),
      attachments,
    };
  }

  if (wantsPlans || wantsFloorPlan(message)) {
    const plans = resolveFloorplanAttachments(message);
    attachments.push(...plans);
    return { reply: floorPlanReply(message, attachments), attachments };
  }

  if (pricingAsk || davidsonAsk) {
    return {
      requiresLeadUnlock: true,
      reply:
        "I can share current unit pricing, reservation deposit math, and Davidson Hospitality Group's third-party projections right here once you share your name, email, and phone below.",
      attachments: [],
    };
  }

  return { reply: publicReply(message), attachments: [] };
}

async function llmReply(
  message: string,
  unlocked: boolean,
  structuredContext: string,
): Promise<string | null> {
  const xai = process.env.XAI_API_KEY;
  const openai = process.env.OPENAI_API_KEY;
  const anthropic = process.env.ANTHROPIC_API_KEY;
  if (!xai && !openai && !anthropic) return null;

  const system = [
    "You are the Beachmaker Site Concierge for Autograph Collection Residences in Madeira Beach.",
    "Write crisp, scannable Markdown only:",
    "- Start with one direct lead sentence",
    "- Use ### section headers, short - bullet lists, and **bold** labels",
    "- Keep paragraphs to 1–2 sentences max",
    "- End with a clear next step",
    "- Italicize legal/Davidson disclaimers with *...*",
    "Never invent prices. Never mention Google Sheets or dump the full price list.",
    "Never include projection download URLs — the UI attaches those cards.",
    `Unlocked=${unlocked}.`,
    "Context:",
    structuredContext,
  ].join("\n");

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
          max_tokens: 900,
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

  if (!unlocked) {
    const locked = deterministicLocked(message);
    if (locked.requiresLeadUnlock) {
      return Response.json({
        ok: true,
        requiresLeadUnlock: true,
        reply: locked.reply,
        attachments: locked.attachments.length ? locked.attachments : undefined,
      });
    }

    const llm = await llmReply(message, false, locked.reply);
    return Response.json({
      ok: true,
      requiresLeadUnlock: false,
      reply: llm || locked.reply,
      attachments: locked.attachments.length ? locked.attachments : undefined,
    });
  }

  const unlockedResult = deterministicUnlocked(message);
  const llm = await llmReply(message, true, unlockedResult.reply);
  const reply = llm || unlockedResult.reply;

  // Safety: never return projection attachments unless unlocked (already true here)
  const attachments = unlockedResult.attachments.filter((a) => {
    if (a.kind === "projection" && !unlocked) return false;
    return true;
  });

  return Response.json({
    ok: true,
    requiresLeadUnlock: false,
    reply,
    attachments: attachments.length ? attachments : undefined,
  });
}
