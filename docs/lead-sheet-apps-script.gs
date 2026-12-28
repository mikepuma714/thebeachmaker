/**
 * Beachmaker Lead Sheet Web App — paste into Google Apps Script bound to
 * spreadsheet 194UvVnwz8DXpMFU4eWsQFSjsUomZ1APL459rtplGeMo, deploy as Web App
 * (Execute as: Me, Who has access: Anyone), then set GOOGLE_SHEETS_WEBHOOK_URL.
 */
function doPost(e) {
  const body = JSON.parse(e.postData.contents || "{}");
  const row = body.row || [];
  const sheet = SpreadsheetApp.getActive().getSheetByName("Sheet1");
  if (!sheet || !row.length) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false })).setMimeType(
      ContentService.MimeType.JSON,
    );
  }
  sheet.insertRowBefore(2);
  sheet.getRange(2, 1, 1, row.length).setValues([row]);
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(
    ContentService.MimeType.JSON,
  );
}
