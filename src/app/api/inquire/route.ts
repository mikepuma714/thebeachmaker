import { INTERESTS, type Interest } from "@/lib/site";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 6;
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
  const length = Number(request.headers.get("content-length") || "0");
  if (length > 8000) {
    return Response.json({ ok: false, error: "Inquiry is too large." }, { status: 413 });
  }

  if (limited(clientKey(request))) {
    return Response.json(
      { ok: false, error: "Please wait a few minutes before sending another inquiry." },
      { status: 429 },
    );
  }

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
  const honeypot = clean(record.company, 80);
  if (honeypot) {
    return Response.json({ ok: true });
  }

  const name = clean(record.name, 80);
  const email = clean(record.email, 120).toLowerCase();
  const phone = clean(record.phone, 30);
  const interest = clean(record.interest, 40);
  if (typeof record.message === "string" && record.message.length > 2000) {
    return Response.json({ ok: false, error: "Please shorten your message." }, { status: 400 });
  }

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

  return Response.json({
    ok: true,
    message:
      "Thank you. Your inquiry was submitted. This preview does not yet forward messages to a sales inbox.",
  });
}
