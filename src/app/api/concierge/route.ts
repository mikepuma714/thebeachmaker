import { getRoomTypeSleeps, sleepsBadgeLabel } from "@/data/roomTypes";
import type { ConciergeAttachment } from "@/lib/concierge-types";
import {
  resolveFloorplanAttachments,
  resolveInventoryAttachments,
  resolveProjectionAttachments,
  wantsFloorPlan,
  wantsInventoryList,
} from "@/lib/server/concierge-attachments";
import {
  computeDepositSchedule,
  DAVIDSON_DISCLAIMER,
  DAVIDSON_KING_DOUBLE_QUEEN,
  DAVIDSON_SUITES,
  detectRoomCategoryId,
  findUnitByNumber,
  findUnitsByCategory,
  formatUsd,
  PRIVATE_UNITS,
  type PrivateUnit,
} from "@/lib/server/private-concierge-data";

type ConciergeBody = {
  message?: string;
  history?: { role: string; content: string }[];
};

const PRICING_INTENT =
  /\b(price|pricing|cost|how much|\$|deposit|reservation|closing|signing|availability|pending|active\s+unit|how\s+expensive)\b/i;

const DAVIDSON_INTENT =
  /\b(davidson|projection|adr|occupancy\s*%|roi|dscr|cash[-\s]?on[-\s]?cash|condo fee|expenses|owner income|pull up the projection)\b/i;

type ConciergeResult = {
  reply: string;
  attachments: ConciergeAttachment[];
  showInquiryCta: boolean;
  inquiryContext?: string;
};

function nextStep(kind: "unit" | "plan" | "davidson" | "general" = "general") {
  if (kind === "unit") {
    return "Next step: use **Inquire / Reserve** below if you’d like to move forward, or **Text Mike** with a question.";
  }
  if (kind === "plan") {
    return "Next step: ask for a unit number (e.g. **507**) for live pricing and deposit math.";
  }
  if (kind === "davidson") {
    return "Next step: open a projection card below, or use **Inquire / Reserve** when you’re ready.";
  }
  return "Next step: ask for a floor plan, a unit number, or Davidson projections — or **Text Mike** anytime.";
}

function sleepsForUnit(unit: PrivateUnit): string | null {
  const hay = `${unit.category} ${unit.type}`.toLowerCase();
  let id = "king";
  if (/family|bunk/.test(hay)) id = "family";
  else if (/hospitality/.test(hay)) id = "hospitality";
  else if (/cabana/.test(hay)) id = "cabana";
  else if (/double\s*queen/.test(hay)) id = "double-queen";
  else if (/penthouse/.test(hay) || unit.floor === 8) id = "penthouse";
  else if (/villa|1\s*bedroom/.test(hay)) id = "villa";
  else if (/\bking\b/.test(hay)) id = "king";
  return sleepsBadgeLabel(getRoomTypeSleeps(id));
}

function unitReplyMarkdown(unit: PrivateUnit): string {
  const total = unit.totalSqft || unit.acSqft + unit.balconySqft;
  const sleeps = sleepsForUnit(unit);
  const snapshot = [
    `**Unit ${unit.unit}** is a ${unit.type} on floor ${unit.floor}.`,
    "",
    "### Residence snapshot",
    `- **Category:** ${unit.category}`,
    `- **Status:** ${unit.status}`,
    ...(sleeps ? [`- **Capacity:** ${sleeps}`] : []),
    `- **AC SF:** ${unit.acSqft.toLocaleString("en-US")}`,
    `- **Balcony SF:** ${unit.balconySqft.toLocaleString("en-US")}`,
    `- **Total SF:** ${total.toLocaleString("en-US")}`,
  ];

  if (unit.price == null || !unit.available || unit.status !== "Active") {
    return [
      ...snapshot,
      "",
      "### Current pricing",
      "- This unit is not currently listed as Active available inventory. Ask sales for the latest status.",
      "",
      nextStep("unit"),
    ].join("\n");
  }

  const schedule = computeDepositSchedule(unit.price);
  return [
    ...snapshot,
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
  ].join("\n");
}

function inventoryReplyMarkdown(
  message: string,
  attachments: ConciergeAttachment[],
): string {
  const cards = attachments.filter((a) => a.kind === "inventory-unit");
  const category = detectRoomCategoryId(message) || "that";
  const label =
    category === "double-queen"
      ? "Double Queen"
      : category === "family"
        ? "Family Suite"
        : category === "villa"
          ? "One Bedroom Villa"
          : category.charAt(0).toUpperCase() + category.slice(1);

  if (!cards.length) {
    return [
      `No **Active** ${label} Residences are available in the current inventory.`,
      "",
      "Pending units may still be discussed with sales — ask for a specific unit number, or **Inquire / Reserve** for an update.",
      "",
      nextStep("unit"),
    ].join("\n");
  }

  const preview = cards.slice(0, 3).map((c) => {
    if (c.kind !== "inventory-unit") return "";
    const sleeps = c.sleepsLabel ? ` · ${c.sleepsLabel}` : "";
    return `- **Unit ${c.unit}** · Floor ${c.floor}${sleeps} · **${c.priceLabel}**`;
  });

  return [
    `Here are **${cards.length} Active ${label}** Residences, sorted by floor then unit.`,
    "",
    "### Snapshot",
    ...preview,
    cards.length > 3 ? `- *…and ${cards.length - 3} more in the cards below*` : "",
    "",
    "Use **View details** on a card (or ask **tell me more about** a unit number) for deposit math and the floor plan.",
    "",
    nextStep("unit"),
  ]
    .filter(Boolean)
    .join("\n");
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
      "- Outside personal stays — **expertly managed, effortless ownership**",
      "- **Private Penthouse Residences** allow unlimited personal use and full-time living",
      "- Full resort amenity access across both tiers",
      "",
      nextStep("general"),
    ].join("\n");
  }
  if (/john|madeira|pass|heritage|area/i.test(message)) {
    return [
      "The Beachmaker sits in **Madeira Beach**, about one mile from **John’s Pass Village & Boardwalk** (millions of annual area visitors).",
      "",
      "### Heritage notes",
      "- John’s Pass was carved by a hurricane on **September 27, 1848**",
      "- Madeira Beach was pioneered in the 1920s by Noel Mitchell and Alfred Archibald",
      "- New Town Center: **public park** + 3rd-floor pedestrian bridge to the Gulf",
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
  if (/autograph|marriott|manag/i.test(message) && !DAVIDSON_INTENT.test(message)) {
    return [
      "**Expertly managed, effortless ownership.** Resort Residences are professionally operated outside owner personal stays.",
      "",
      "- **Davidson Hospitality Group** is the hotel operator for third-party stabilized projections",
      "- Ask for Davidson projections anytime for the executive summary cards",
      "",
      nextStep("general"),
    ].join("\n");
  }
  if (/penthouse/i.test(message) && wantsFloorPlan(message)) {
    return [
      "Private Penthouse Residences (**801–810**) are bespoke homes — floor plans are reviewed privately with the sales team.",
      "",
      "- Typical footprints span roughly **2,178–3,099 SF AC** with generous terraces",
      "- Unlimited personal use / full-time living where permitted",
      "- Eligible for **30-day rentals** alongside personal use",
      "",
      nextStep("general"),
    ].join("\n");
  }
  return [
    "I can help with ownership, amenities, Madeira Beach & John’s Pass, floor plans, unit pricing, and Davidson projections.",
    "",
    "### Popular asks",
    "- Floor plans for Villa, King, Double Queen, Cabana, Family, or Hospitality residences",
    "- Unit numbers for live pricing and deposit math",
    "- Davidson Hospitality Group projections",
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

function answer(message: string): ConciergeResult {
  const attachments: ConciergeAttachment[] = [];
  const floorplans = resolveFloorplanAttachments(message);
  if (floorplans.length) attachments.push(...floorplans);

  const unitMatch = message.match(/\b(?:unit\s*#?\s*)?(\d{3}\+?)\b/i);
  if (unitMatch) {
    const unit = findUnitByNumber(unitMatch[1]);
    if (unit) {
      if (!floorplans.length) {
        const inferred = resolveFloorplanAttachments(
          `floor plan unit ${unit.unit} ${unit.category}`,
        );
        attachments.push(...inferred);
      }
      return {
        reply: unitReplyMarkdown(unit),
        attachments,
        showInquiryCta: true,
        inquiryContext:
          unit.price != null
            ? `Unit ${unit.unit} — ${unit.type} at ${formatUsd(unit.price)}`
            : `Unit ${unit.unit} — ${unit.type}`,
      };
    }
  }

  if (DAVIDSON_INTENT.test(message)) {
    const focus = /king|double queen/i.test(message)
      ? "king"
      : /suite overview|suites overview|\bsuites\b/i.test(message) && !/king|queen/i.test(message)
        ? "suites"
        : "both";
    attachments.push(...resolveProjectionAttachments(message));
    return {
      reply: davidsonReplyMarkdown(focus),
      attachments,
      showInquiryCta: true,
      inquiryContext: "Davidson Hospitality Group projections",
    };
  }

  if (wantsInventoryList(message) || (detectRoomCategoryId(message) && PRICING_INTENT.test(message))) {
    const inventory = resolveInventoryAttachments(message);
    const categoryHits = findUnitsByCategory(message);
    const pending = categoryHits.filter((u) => u.status === "Pending").length;
    // Inventory cards only — floor plans come with "View details" / unit asks.
    const reply = inventoryReplyMarkdown(message, inventory);
    const withPending =
      pending > 0 && inventory.length
        ? `${reply}\n\n_${pending} Pending unit(s) in this family are not listed as Active._`
        : reply;
    return {
      reply: withPending,
      attachments: inventory,
      showInquiryCta: true,
      inquiryContext: message.slice(0, 120),
    };
  }

  if (
    (/deposit|20%|closing|signing|reservation/i.test(message) || PRICING_INTENT.test(message)) &&
    !detectRoomCategoryId(message)
  ) {
    const sample =
      findUnitByNumber("507") ||
      PRIVATE_UNITS.find((u) => u.status === "Active" && u.price != null) ||
      PRIVATE_UNITS[0];
    if (!sample.price) {
      return {
        reply: [
          "Exact reservation deposit calculator for any Residence price:",
          "",
          "### Deposit schedule",
          `- **At signing:** $5,000`,
          `- **After 15-day condo document review:** 20% of price − $5,000`,
          `- **At closing:** remaining 80% when the building is complete`,
          "",
          nextStep("unit"),
        ].join("\n"),
        attachments,
        showInquiryCta: true,
        inquiryContext: "Deposit schedule",
      };
    }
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
      showInquiryCta: true,
      inquiryContext: `Deposit schedule example — Unit ${sample.unit}`,
    };
  }

  if (wantsFloorPlan(message) || floorplans.length) {
    return {
      reply: floorPlanReply(message, attachments),
      attachments,
      showInquiryCta: false,
    };
  }

  const categoryHits = findUnitsByCategory(message);
  if (categoryHits.length) {
    return {
      reply: floorPlanReply(message, attachments.length ? attachments : resolveFloorplanAttachments(message)),
      attachments: attachments.length ? attachments : resolveFloorplanAttachments(message),
      showInquiryCta: false,
    };
  }

  return {
    reply: publicReply(message),
    attachments,
    showInquiryCta: false,
  };
}

async function llmReply(message: string, structuredContext: string): Promise<string | null> {
  const xai = process.env.XAI_API_KEY;
  const openai = process.env.OPENAI_API_KEY;
  const anthropic = process.env.ANTHROPIC_API_KEY;
  if (!xai && !openai && !anthropic) return null;

  const system = [
    "You are the Beachmaker Site Concierge for The Beachmaker, Autograph Collection Residences in Madeira Beach. Use Autograph Collection only as brand identity (e.g. Autograph Collection Hotel / Residences), never as the manager.",
    "Write crisp, scannable Markdown only:",
    "- Start with one direct lead sentence",
    "- Use ### section headers, short - bullet lists, and **bold** labels",
    "- Keep paragraphs to 1–2 sentences max",
    "- End with a clear next step",
    "- Italicize legal/Davidson disclaimers with *...*",
    "Pricing and Davidson figures may be shared when the visitor asks — use only the Context numbers.",
    "Never invent prices. Never mention Google Sheets or dump the full price list.",
    "Never include projection download URLs — the UI attaches those cards.",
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

  const result = answer(message);
  // Keep retail prices exact — do not let the LLM rewrite inventory or unit pricing replies.
  const hasPricedInventory = result.attachments.some(
    (a) => a.kind === "inventory-unit" || a.kind === "floorplan",
  );
  const llm =
    hasPricedInventory || /\*\*Price:\*\*/.test(result.reply)
      ? null
      : await llmReply(message, result.reply);

  return Response.json({
    ok: true,
    reply: llm || result.reply,
    showInquiryCta: result.showInquiryCta,
    inquiryContext: result.inquiryContext,
    attachments: result.attachments.length ? result.attachments : undefined,
  });
}
