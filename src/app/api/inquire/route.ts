import { INTERESTS, type Interest } from "@/lib/site";
import { buildLeadRow, syncLeadToSheet } from "@/lib/server/leads";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clean(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

/** Legacy inquiry endpoint — forwards into the unified lead sheet logger. */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Please send a valid inquiry." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return Response.json({ ok: false, error: "Please send a valid inquiry." }, { status: 400 });
  }

  const record = body as Record<string, unknown>;
  if (clean(record.company, 80)) {
    return Response.json({ ok: true });
  }

  const name = clean(record.name, 80);
  const email = clean(record.email, 120).toLowerCase();
  const phone = clean(record.phone, 30);
  const interest = clean(record.interest, 40);
  const message = clean(record.message, 2000);

  if (name.length < 2) {
    return Response.json({ ok: false, error: "Please enter your name." }, { status: 400 });
  }
  if (!EMAIL_PATTERN.test(email)) {
    return Response.json({ ok: false, error: "Please enter a valid email." }, { status: 400 });
  }
  if (phone && phone.replace(/\D/g, "").length < 7) {
    return Response.json({ ok: false, error: "Please enter a valid phone number." }, { status: 400 });
  }
  if (!INTERESTS.includes(interest as Interest)) {
    return Response.json({ ok: false, error: "Please choose a residence interest." }, { status: 400 });
  }

  const row = buildLeadRow({
    source: "website_form",
    fullName: name,
    email,
    phone,
    note: [interest, message].filter(Boolean).join(" — "),
  });
  const sheetSynced = await syncLeadToSheet(row);

  return Response.json({
    ok: true,
    sheetSynced,
    message: "Thank you. Your inquiry was submitted.",
  });
}
