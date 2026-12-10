/**
 * Solap Signature website — save leads to a Google Sheet, confirm to the buyer, remind sales.
 * Free, no server needed (used by the GitHub Pages edition).
 *
 * Setup (about 5 minutes):
 *  1. Create a Google Sheet, e.g. "Solap Leads".
 *  2. Extensions → Apps Script. Delete the sample code and paste this whole file. Fill in the settings below. Save.
 *  3. Deploy → New deployment → type "Web app". Execute as: Me · Who has access: Anyone.
 *     Deploy, authorise, and copy the Web app URL (ends in /exec).
 *  4. GitHub repo → Settings → Secrets and variables → Actions → Variables →
 *     New repository variable SHEETS_WEBHOOK = <the /exec URL>. Re-run the deploy workflow.
 *  5. Optional daily reminder: in Apps Script open Triggers (clock icon) → Add Trigger →
 *     function remindSales · Time-driven · Day timer · 8am to 9am.
 *
 * Each lead becomes a row. Change the "status" column from "new" to "contacted" (or anything else)
 * once someone has replied, and the daily reminder stops listing it.
 */
const SALES_EMAIL = '';          // e.g. 'sales@yourdomain.com' — gets a copy of every lead and the daily reminder
const SEND_CONFIRMATION = true;  // email the buyer "we received your request" when they give an email address
const COMPANY = 'Solap Signature';
const WHATSAPP = '';             // e.g. '2348031234567' — shown in the confirmation email

const COLUMNS = [
  'submitted_at', 'lead_type', 'name', 'phone', 'email', 'country', 'property', 'preferred_date',
  'inspection_mode', 'budget', 'message', 'company', 'city', 'referral_code',
  'utm_source', 'utm_medium', 'utm_campaign', 'page_url',
];

function clean(v) {
  const s = String(v == null ? '' : v).slice(0, 2000);
  // Guard against spreadsheet formula injection, but keep phone numbers like +234… readable.
  return /^[=+\-@]/.test(s) && !/^[+\-][\d\s().-]+$/.test(s) ? "'" + s : s;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(COLUMNS.concat(['status']));
    const data = JSON.parse(e.postData.contents || '{}');
    sheet.appendRow(COLUMNS.map((c) => clean(data[c])).concat(['new']));

    if (SALES_EMAIL) {
      MailApp.sendEmail(SALES_EMAIL, 'New website lead: ' + clean(data.lead_type) + ' — ' + clean(data.name || data.email),
        COLUMNS.map((c) => c + ': ' + clean(data[c])).join('\n'));
    }
    if (SEND_CONFIRMATION && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email || '') && data.lead_type !== 'newsletter') {
      const first = String(data.name || '').split(' ')[0] || 'there';
      MailApp.sendEmail({
        to: data.email,
        replyTo: SALES_EMAIL || undefined,
        name: COMPANY,
        subject: COMPANY + ': we received your request',
        body: 'Hello ' + first + ',\n\nThank you for your ' + String(data.lead_type || 'enquiry').replace('_', ' ') + ' request'
          + (data.property ? ' for ' + data.property : '') + '. A property advisor will contact you shortly.\n\n'
          + (WHATSAPP ? 'Need us sooner? Chat with us on WhatsApp: https://wa.me/' + WHATSAPP + '\n\n' : '')
          + "For your safety: we only ever ask you to pay into the company's corporate bank account, and your lawyer is welcome to inspect every title document first.\n\n"
          + COMPANY,
      });
    }
    return ContentService.createTextOutput(JSON.stringify({ success: true })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, error: String(err) })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

/** Daily: email sales the leads still marked "new" after 24 hours. Set up with a time-driven trigger (step 5). */
function remindSales() {
  if (!SALES_EMAIL) return;
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0].getDataRange().getValues();
  const head = rows.shift() || [];
  const col = (n) => head.indexOf(n);
  const cutoff = Date.now() - 24 * 3600 * 1000;
  const waiting = rows.filter((r) => r[col('status')] === 'new' && r[col('lead_type')] !== 'newsletter'
    && new Date(r[col('submitted_at')]).getTime() < cutoff);
  if (!waiting.length) return;
  MailApp.sendEmail(SALES_EMAIL, waiting.length + ' website leads waiting for a reply',
    waiting.map((r) => [r[col('submitted_at')], r[col('lead_type')], r[col('name')], r[col('phone')] || r[col('email')], r[col('property')], r[col('referral_code')] ? 'ref ' + r[col('referral_code')] : '']
      .filter(String).join('  ')).join('\n') + '\n\nChange their status in the sheet to stop these reminders.');
}
