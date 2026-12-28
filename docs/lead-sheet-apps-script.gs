/**
 * Beachmaker Lead Sheet Web App — paste into Apps Script bound to
 * spreadsheet 1ev5xJfwVaNkZOg1hazcuK1jaOZP6QWE2ABJPZFImCRQ, deploy as Web App
 * (Execute as: Me, Who has access: Anyone), then set GOOGLE_SHEETS_WEBHOOK_URL.
 * Columns: Name | Email | Phone | Note/comment question (newest at Row 2).
 */
function doPost(e) {
  const body = JSON.parse(e.postData.contents || "{}");
  const row = (body.row || []).slice(0, 4);
  const sheet = SpreadsheetApp.getActive().getSheetByName("Sheet1") || SpreadsheetApp.getActiveSheet();
  if (!sheet || row.length < 1) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false })).setMimeType(ContentService.MimeType.JSON);
  }
  sheet.insertRowBefore(2);
  sheet.getRange(2, 1, 1, 4).setValues([[row[0] || "", row[1] || "", row[2] || "", row[3] || ""]]);
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}
