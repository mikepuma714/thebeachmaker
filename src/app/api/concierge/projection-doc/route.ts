import { DISCLOSURE } from "@/lib/site";
import {
  getProjectionDocData,
  verifyProjectionToken,
} from "@/lib/server/concierge-attachments";
import { DAVIDSON_DISCLAIMER, formatUsd } from "@/lib/server/private-concierge-data";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const typeParam = url.searchParams.get("type");
  const token = url.searchParams.get("token") || "";

  if (typeParam !== "suites" && typeParam !== "king-queen") {
    return new Response("Forbidden", { status: 403 });
  }

  const verified = verifyProjectionToken(token);
  if (!verified || verified !== typeParam) {
    return new Response("Forbidden — valid unlock token required.", { status: 403 });
  }

  const data = getProjectionDocData(typeParam);
  const title =
    typeParam === "suites"
      ? "Suites Overview — Davidson Hospitality Group"
      : "King & Double Queen Overview — Davidson Hospitality Group";

  const rows = [
    ["Occupancy", `${data.occupancyPct}%`],
    ["ADR", formatUsd(data.adr)],
    ["Nights / year", String(data.nightsPerYear)],
    ["Annual revenue", formatUsd(data.annualRevenue)],
    ["Owner share", `${data.ownerSharePct}%`],
    ["Annual owner income", formatUsd(data.annualOwnerIncome)],
    ["Sales price (example)", formatUsd(data.salesPrice)],
    ["25% down payment", formatUsd(data.downPayment25Pct)],
    ["Loan", formatUsd(data.loan)],
    ["Est. property tax", formatUsd(data.propertyTax)],
    ["Est. insurance H06", formatUsd(data.insuranceH06)],
    ["Condo fees & shared expenses", formatUsd(data.condoFees)],
    ["Total annual expenses before P&I", formatUsd(data.totalAnnualExpensesBeforePI)],
    ["Annual profit before P&I", formatUsd(data.annualProfitBeforePI)],
    ["P&I (5%)", formatUsd(data.principalAndInterest5Pct)],
    ["Annual net profit", formatUsd(data.annualNetProfit)],
    ["DSCR", data.dscr.toFixed(2)],
    ["Cash on cash", `${data.cashOnCashPct}%`],
  ];

  const tableRows = rows
    .map(
      ([label, value]) =>
        `<tr><th>${escapeHtml(label)}</th><td>${escapeHtml(value)}</td></tr>`,
    )
    .join("");

  const disclosure = DISCLOSURE.map((p) => `<p class="legal">${escapeHtml(p)}</p>`).join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <style>
    :root { color-scheme: light; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif;
      background: #E7E0D0;
      color: #1D252D;
    }
    .sheet {
      max-width: 820px;
      margin: 0 auto;
      padding: 32px 28px 48px;
    }
    .toolbar {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
      margin-bottom: 20px;
    }
    .toolbar button, .toolbar a {
      appearance: none;
      border: 1px solid #94795D;
      background: #1D252D;
      color: #E7E0D0;
      text-decoration: none;
      font-family: system-ui, sans-serif;
      font-size: 11px;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      padding: 10px 14px;
      cursor: pointer;
    }
    header {
      background: #1D252D;
      color: #E7E0D0;
      padding: 22px 24px;
    }
    header .eyebrow {
      font-family: system-ui, sans-serif;
      font-size: 10px;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: #94795D;
      margin: 0 0 8px;
    }
    header h1 {
      margin: 0;
      font-size: 28px;
      font-weight: 500;
    }
    .rule {
      height: 2px;
      background: #94795D;
      margin: 0;
      border: 0;
    }
    .kpis {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 10px;
      padding: 18px 0;
    }
    .kpi {
      border: 1px solid rgba(148,121,93,0.45);
      background: rgba(255,255,255,0.45);
      padding: 12px;
    }
    .kpi span {
      display: block;
      font-family: system-ui, sans-serif;
      font-size: 10px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #94795D;
      margin-bottom: 6px;
    }
    .kpi strong { font-size: 20px; font-weight: 600; }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 8px;
      background: rgba(255,255,255,0.4);
    }
    th, td {
      text-align: left;
      padding: 10px 12px;
      border-bottom: 1px solid rgba(29,37,45,0.12);
      font-size: 14px;
    }
    th {
      width: 58%;
      font-family: system-ui, sans-serif;
      font-weight: 500;
      color: #1D252D;
    }
    td { font-variant-numeric: tabular-nums; }
    .disclaimer {
      margin-top: 22px;
      font-size: 12px;
      line-height: 1.55;
      font-style: italic;
      color: rgba(29,37,45,0.82);
    }
    .legal {
      font-family: system-ui, sans-serif;
      font-size: 10px;
      line-height: 1.45;
      letter-spacing: 0.02em;
      text-transform: uppercase;
      color: rgba(29,37,45,0.75);
      margin: 10px 0 0;
    }
    footer { margin-top: 28px; padding-top: 16px; border-top: 1px solid rgba(148,121,93,0.4); }
    @media print {
      .toolbar { display: none; }
      body { background: white; }
      .sheet { padding: 0; max-width: none; }
    }
    @media (max-width: 720px) {
      .kpis { grid-template-columns: repeat(2, 1fr); }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="toolbar">
      <button type="button" onclick="window.print()">Print / Save as PDF</button>
    </div>
    <header>
      <p class="eyebrow">Davidson Hospitality Group — 3rd-Party Projection</p>
      <h1>${escapeHtml(data.label)}</h1>
    </header>
    <hr class="rule" />
    <div class="kpis">
      <div class="kpi"><span>Occupancy</span><strong>${data.occupancyPct}%</strong></div>
      <div class="kpi"><span>ADR</span><strong>${escapeHtml(formatUsd(data.adr))}</strong></div>
      <div class="kpi"><span>Owner Share</span><strong>${data.ownerSharePct}%</strong></div>
      <div class="kpi"><span>DSCR</span><strong>${data.dscr.toFixed(2)}</strong></div>
      <div class="kpi"><span>Cash on Cash</span><strong>${data.cashOnCashPct}%</strong></div>
    </div>
    <table>
      <tbody>${tableRows}</tbody>
    </table>
    <p class="disclaimer">${escapeHtml(DAVIDSON_DISCLAIMER)}</p>
    <footer>${disclosure}</footer>
  </div>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
