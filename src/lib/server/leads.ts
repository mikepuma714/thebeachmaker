import "server-only";
import { createSign } from "node:crypto";

export type LeadSource = "website_form" | "website_text" | "website_concierge";

export type LeadInput = {
  source: LeadSource;
  fullName: string;
  email?: string;
  phone?: string;
  note?: string;
};

const FORM_NAMES: Record<LeadSource, string> = {
  website_form: "Website Inquiry Form",
  website_text: "Website Text With Us",
  website_concierge: "Website Site Concierge",
};

const SHEET_ID = "194UvVnwz8DXpMFU4eWsQFSjsUomZ1APL459rtplGeMo";
const SHEET_TAB = "Sheet1";

export function buildLeadRow(input: LeadInput): string[] {
  const created = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(new Date());

  const isoNy = (() => {
    try {
      return new Date(
        new Date().toLocaleString("en-US", { timeZone: "America/New_York" }),
      ).toISOString();
    } catch {
      return new Date().toISOString();
    }
  })();

  return [
    `web_${Date.now()}`,
    isoNy || created,
    "",
    input.note?.trim() || "",
    "",
    "",
    "",
    "The Beachmaker Website",
    input.source,
    FORM_NAMES[input.source],
    "TRUE",
    "website",
    input.fullName.trim(),
    (input.email || "").trim().toLowerCase(),
    (input.phone || "").trim(),
    "CREATED",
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

  const insertUrl = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}:batchUpdate`;
  const insertRes = await fetch(insertUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      requests: [
        {
          insertDimension: {
            range: {
              sheetId: undefined,
              dimension: "ROWS",
              startIndex: 1,
              endIndex: 2,
            },
            inheritFromBefore: false,
          },
        },
      ],
    }),
  });

  // Prefer values API: insert a blank row at top of data by writing to A2 and shifting — use append then move is hard.
  // Clean approach: use values.batchUpdate with majorDimension and insert via spreadsheets.values with InsertDataOption.
  // Simplest reliable path: read header assumption row 1 headers, write new lead into row 2 by inserting cells.
  if (!insertRes.ok) {
    // Fall through to range write at A2:A2 with INSERT_ROWS via values.append + reverse is messy.
    console.warn("[leads] batchUpdate insertDimension may need sheetId; trying values update at row 2");
  }

  // Use values API: insert by reading sheet metadata for first sheet id, then insertDimension with sheetId
  const metaRes = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}?fields=sheets.properties`, {
    headers: { Authorization: `Bearer ${token}` },
  });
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
    console.error("[leads] Sheet1 id not found");
    return false;
  }

  const batch = await fetch(insertUrl, {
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
  });
  if (!batch.ok) {
    console.error("[leads] insertDimension failed", await batch.text());
    return false;
  }

  const write = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${encodeURIComponent(`${SHEET_TAB}!A2`)}?valueInputOption=RAW`,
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
    body: JSON.stringify({ row, insertAtTop: true }),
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
    console.info("[leads] Sheet sync skipped — no GOOGLE_SHEETS_WEBHOOK_URL or service account env configured");
    return false;
  } catch (error) {
    console.error("[leads] Sheet sync error", error);
    return false;
  }
}
