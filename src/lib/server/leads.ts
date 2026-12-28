import "server-only";
import { createSign } from "node:crypto";

export type LeadSource = "website_form" | "website_text" | "website_concierge";

export type LeadInput = {
  source: LeadSource;
  fullName: string;
  email?: string;
  phone?: string;
  /** Free-form question / message / unit context. */
  note?: string;
  /** Optional interest or unit tag shown in the Note column prefix. */
  interest?: string;
};

const SOURCE_LABELS: Record<LeadSource, string> = {
  website_form: "Website Inquiry",
  website_text: "Website Text With Us",
  website_concierge: "Concierge",
};

/** Mike's Beachmaker Lead Sheet — columns: Name, Email, Phone, Note/comment question */
export const LEAD_SHEET_ID = "1ev5xJfwVaNkZOg1hazcuK1jaOZP6QWE2ABJPZFImCRQ";
const SHEET_TAB = "Sheet1";

function formatEasternTimestamp(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value || "";

  const month = get("month");
  const day = get("day");
  const year = get("year");
  const hour = get("hour");
  const minute = get("minute");
  const dayPeriod = get("dayPeriod");
  return `${year}-${month}-${day} ${hour}:${minute} ${dayPeriod} ET`;
}

export function buildLeadNote(input: LeadInput): string {
  const label = SOURCE_LABELS[input.source];
  const tag = input.interest?.trim()
    ? `${label} — ${input.interest.trim()}`
    : label;
  const message = input.note?.trim() || "No additional note";
  return `[${tag}] ${message} (${formatEasternTimestamp()})`;
}

/** Returns a 4-column row: [Name, Email, Phone, Note/comment question] */
export function buildLeadRow(input: LeadInput): string[] {
  return [
    input.fullName.trim(),
    (input.email || "").trim().toLowerCase(),
    (input.phone || "").trim(),
    buildLeadNote(input),
  ];
}

function base64url(input: Buffer | string) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(input);
  return buf.toString("base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

async function getGoogleAccessToken() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const keyRaw = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;
  if (!email || !keyRaw) return null;

  const privateKey = keyRaw.replace(/\\n/g, "\n");
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = base64url(
    JSON.stringify({
      iss: email,
      scope: "https://www.googleapis.com/auth/spreadsheets",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    }),
  );
  const unsigned = `${header}.${claim}`;
  const signer = createSign("RSA-SHA256");
  signer.update(unsigned);
  signer.end();
  const signature = base64url(signer.sign(privateKey));
  const assertion = `${unsigned}.${signature}`;

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });
  if (!response.ok) {
    const text = await response.text();
    console.error("[leads] Google token error", response.status, text.slice(0, 300));
    return null;
  }
  const data = (await response.json()) as { access_token?: string };
  return data.access_token || null;
}

async function insertViaSheetsApi(row: string[]) {
  const token = await getGoogleAccessToken();
  if (!token) return false;

  const metaRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${LEAD_SHEET_ID}?fields=sheets.properties`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  if (!metaRes.ok) {
    console.error("[leads] metadata error", await metaRes.text());
    return false;
  }
  const meta = (await metaRes.json()) as {
    sheets?: { properties?: { sheetId?: number; title?: string } }[];
  };
  const sheet =
    meta.sheets?.find((entry) => entry.properties?.title === SHEET_TAB) || meta.sheets?.[0];
  const sheetId = sheet?.properties?.sheetId;
  if (sheetId === undefined) {
    console.error("[leads] sheet id not found");
    return false;
  }

  // Insert a blank row at index 1 → becomes Row 2 (keeps Row 1 headers intact).
  const batch = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${LEAD_SHEET_ID}:batchUpdate`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        requests: [
          {
            insertDimension: {
              range: { sheetId, dimension: "ROWS", startIndex: 1, endIndex: 2 },
              inheritFromBefore: false,
            },
          },
        ],
      }),
    },
  );
  if (!batch.ok) {
    console.error("[leads] insertDimension failed", await batch.text());
    return false;
  }

  const write = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${LEAD_SHEET_ID}/values/${encodeURIComponent(`${SHEET_TAB}!A2:D2`)}?valueInputOption=RAW`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ values: [row] }),
    },
  );
  if (!write.ok) {
    console.error("[leads] values write failed", await write.text());
    return false;
  }
  return true;
}

async function insertViaWebhook(row: string[]) {
  const url = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  if (!url) return false;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ row, insertAtRow2: true }),
  });
  if (!response.ok) {
    console.error("[leads] webhook failed", response.status, (await response.text()).slice(0, 300));
    return false;
  }
  return true;
}

export async function syncLeadToSheet(row: string[]): Promise<boolean> {
  try {
    if (process.env.GOOGLE_SHEETS_WEBHOOK_URL) {
      return await insertViaWebhook(row);
    }
    if (process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL && process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY) {
      return await insertViaSheetsApi(row);
    }
    console.info(
      "[leads] Sheet sync skipped — no GOOGLE_SHEETS_WEBHOOK_URL or service account env configured",
    );
    return false;
  } catch (error) {
    console.error("[leads] Sheet sync error", error);
    return false;
  }
}
