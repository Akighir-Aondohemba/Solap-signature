/**
 * Solap Signature — save website leads into a Google Sheet (free, no server needed).
 *
 * Setup (5 minutes):
 *  1. Create a Google Sheet, e.g. "Solap Signature Leads".
 *  2. Extensions → Apps Script. Delete the sample code and paste this whole file. Save.
 *  3. Deploy → New deployment → type "Web app".
 *       Execute as: Me      Who has access: Anyone
 *     Deploy, authorise, and copy the Web app URL (ends in /exec).
 *  4. GitHub repo → Settings → Secrets and variables → Actions → Variables →
 *     New repository variable  SHEETS_WEBHOOK = <the /exec URL>. Push or re-run the deploy.
 *
 * Each lead becomes a new row. Optionally set NOTIFY_EMAIL to get an email per lead.
 */
const NOTIFY_EMAIL = ''; // e.g. 'sales@yourdomain.com'

const COLUMNS = [
  'submitted_at', 'lead_type', 'name', 'phone', 'email', 'country', 'property', 'preferred_date',
  'inspection_mode', 'budget', 'message', 'utm_source', 'utm_medium', 'utm_campaign', 'page_url',
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(COLUMNS.concat(['status']));

    const data = JSON.parse(e.postData.contents || '{}');
    // Guard against spreadsheet formula injection and oversized input.
    const clean = (v) => {
      const s = String(v == null ? '' : v).slice(0, 2000);
      return /^[=+\-@]/.test(s) && !/^[+\-][\d\s().-]+$/.test(s) ? "'" + s : s;
    };
    sheet.appendRow(COLUMNS.map((c) => clean(data[c])).concat(['new']));

    if (NOTIFY_EMAIL) {
      MailApp.sendEmail(NOTIFY_EMAIL, 'New website lead: ' + clean(data.lead_type) + ' — ' + clean(data.name || data.email),
        COLUMNS.map((c) => c + ': ' + clean(data[c])).join('\n'));
    }
    return ContentService.createTextOutput(JSON.stringify({ success: true })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, error: String(err) })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
