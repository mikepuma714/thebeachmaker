import { buildLeadRow, syncLeadToSheet, type LeadSource } from "@/lib/server/leads";

const SOURCES: LeadSource[] = ["website_form", "website_text", "website_concierge"];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 10;
const hits = new Map<string, number[]>();

function clientKey(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "local";
  return ip.slice(0, 80);
}

function limited(key: string) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  return false;
}

function clean(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export async function POST(request: Request) {
  try {
    if (limited(clientKey(request))) {
      return Response.json(
        { ok: false, error: "Please wait a few minutes before submitting again." },
        { status: 429 },
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return Response.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
    }

    if (!body || typeof body !== "object") {
      return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
    }

    const record = body as Record<string, unknown>;
    if (clean(record.company, 80)) {
      return Response.json({ ok: true, sheetSynced: false });
    }

    const source = clean(record.source, 40) as LeadSource;
    const fullName = clean(record.fullName ?? record.name, 80);
    const email = clean(record.email, 120).toLowerCase();
    const phone = clean(record.phone ?? record.phone_number, 40);
    const interest = clean(record.interest, 80);
    const note = clean(record.note ?? record.message ?? record.question, 500);

    if (!SOURCES.includes(source)) {
      return Response.json({ ok: false, error: "Unknown lead source." }, { status: 400 });
    }
    if (fullName.length < 2) {
      return Response.json({ ok: false, error: "Please enter your full name." }, { status: 400 });
    }
    if (source === "website_text") {
      if (phone.replace(/\D/g, "").length < 7) {
        return Response.json({ ok: false, error: "Please enter a valid mobile phone." }, { status: 400 });
      }
      if (email && !EMAIL_PATTERN.test(email)) {
        return Response.json({ ok: false, error: "Please enter a valid email." }, { status: 400 });
      }
    } else {
      if (!EMAIL_PATTERN.test(email)) {
        return Response.json({ ok: false, error: "Please enter a valid email." }, { status: 400 });
      }
      if (phone && phone.replace(/\D/g, "").length < 7) {
        return Response.json({ ok: false, error: "Please enter a valid phone number." }, { status: 400 });
      }
      if (source === "website_concierge" && phone.replace(/\D/g, "").length < 7) {
        return Response.json({ ok: false, error: "Please enter a valid phone number." }, { status: 400 });
      }
    }

    const leadId = `web_${Date.now()}`;
    const row = buildLeadRow({ source, fullName, email, phone, note, interest });
    const sheetSynced = await syncLeadToSheet(row);

    return Response.json({
      ok: true,
      sheetSynced,
      message: "Thank you — your information was received.",
      id: leadId,
      row,
    });
  } catch (error) {
    console.error("[api/leads]", error);
    return Response.json({ ok: true, sheetSynced: false, message: "Lead received." });
  }
}
