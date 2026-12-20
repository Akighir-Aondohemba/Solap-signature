/**
 * Solap Signature website — save leads to a Google Sheet, confirm to the buyer, remind sales.
 * Also stores CVs from the careers page in a private Google Drive folder.
 * Free, no server needed (used by the GitHub Pages edition).
 *
 * Setup (about 5 minutes):
 *  1. Create a Google Sheet, e.g. "Solap Leads".
 *  2. Extensions → Apps Script. Delete the sample code and paste this whole file. Fill in the settings below. Save.
 *  3. Deploy → New deployment → type "Web app". Execute as: Me · Who has access: Anyone.
 *     Deploy, authorise (allow Sheets, Gmail and Drive), and copy the Web app URL (ends in /exec).
 *  4. GitHub repo → Settings → Secrets and variables → Actions → Variables →
 *     New repository variable SHEETS_WEBHOOK = <the /exec URL>. Re-run the deploy workflow.
 *  5. Optional daily reminder: in Apps Script open Triggers (clock icon) → Add Trigger →
 *     function remindSales · Time-driven · Day timer · 8am to 9am.
 *
 * Already using an older version of this script? Paste this file over it, Save, then
 * Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy, and authorise Drive access.
 * The /exec URL stays the same. New columns (cv_name, cv_url) are added to your sheet automatically.
 *
 * Each lead becomes a row. Change the "status" column from "new" to "contacted" (or anything else)
 * once someone has replied, and the daily reminder stops listing it.
 */
const SALES_EMAIL = 'solapsignature@gmail.com'; // — gets a copy of every lead and the daily reminder
const CAREERS_EMAIL = '';        // — job applications go here (with the CV attached); empty = SALES_EMAIL
const CV_FOLDER = 'Solap Signature CVs'; // — private Drive folder for uploaded CVs (created on first use)
const SEND_CONFIRMATION = true;  // email the buyer "we received your request" when they give an email address
const COMPANY = 'Solap Signature';
const WHATSAPP = '2349122650173';  // — shown in the confirmation email

const COLUMNS = [
  'submitted_at', 'lead_type', 'name', 'phone', 'email', 'country', 'property', 'preferred_date',
  'inspection_mode', 'budget', 'message', 'company', 'city', 'referral_code',
  'utm_source', 'utm_medium', 'utm_campaign', 'page_url', 'cv_name', 'cv_url',
];
const CV_MAX_BYTES = 5 * 1024 * 1024;
const CV_TYPES = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

function clean(v) {
  const s = String(v == null ? '' : v).slice(0, 2000);
  // Guard against spreadsheet formula injection, but keep phone numbers like +234… readable.
  return /^[=+\-@]/.test(s) && !/^[+\-][\d\s().-]+$/.test(s) ? "'" + s : s;
}

/** Saves an uploaded CV to the private CV folder and returns the file's blob, or null if missing/invalid. */
function saveCv(data) {
  if (!data.cv_base64 || !data.cv_name) return null;
  const ext = String(data.cv_name).split('.').pop().toLowerCase();
  if (!CV_TYPES[ext]) return null;
  const bytes = Utilities.base64Decode(data.cv_base64);
  if (!bytes.length || bytes.length > CV_MAX_BYTES) return null;
  const isPdf = bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46; // %PDF
  const isZip = bytes[0] === 0x50 && bytes[1] === 0x4b; // .docx
  const isOle = bytes[0] === -48 && bytes[1] === -49; // .doc (D0 CF as signed bytes)
  if ((ext === 'pdf' && !isPdf) || (ext === 'docx' && !isZip) || (ext === 'doc' && !isOle)) return null;

  const safe = String(data.name || 'applicant').replace(/[^\w\- ]+/g, '').trim().slice(0, 60) || 'applicant';
  const stamp = Utilities.formatDate(new Date(), 'Africa/Lagos', 'yyyy-MM-dd HHmm');
  const blob = Utilities.newBlob(bytes, CV_TYPES[ext], 'CV - ' + safe + ' - ' + stamp + '.' + ext);
  const folders = DriveApp.getFoldersByName(CV_FOLDER);
  const folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(CV_FOLDER);
  const file = folder.createFile(blob); // private: only you (and people you share the folder with) can open it
  data.cv_url = file.getUrl();
  return blob;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    const data = JSON.parse(e.postData.contents || '{}');
    const cv = data.lead_type === 'career' ? saveCv(data) : null;
    delete data.cv_base64;
    if (data.cv_name && !cv) data.cv_name += ' (not saved: invalid or too large)';

    // Write by header name, adding any new columns, so sheets created by older versions keep lining up.
    if (sheet.getLastRow() === 0) sheet.appendRow(COLUMNS.concat(['status']));
    const head = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    COLUMNS.forEach((c) => {
      if (head.indexOf(c) < 0) {
        head.push(c);
        sheet.getRange(1, head.length).setValue(c);
      }
    });
    sheet.appendRow(head.map((h) => (h === 'status' ? 'new' : clean(data[h]))));

    const isCareer = data.lead_type === 'career';
    const notify = isCareer ? CAREERS_EMAIL || SALES_EMAIL : SALES_EMAIL;
    if (notify) {
      MailApp.sendEmail({
        to: notify,
        replyTo: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email || '') ? data.email : undefined,
        subject: (isCareer ? 'New job application: ' : 'New website lead: ' + clean(data.lead_type) + ' — ') + clean(data.name || data.email),
        body: COLUMNS.map((c) => c + ': ' + clean(data[c])).join('\n'),
        attachments: cv ? [cv] : [],
      });
    }
    if (SEND_CONFIRMATION && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email || '') && data.lead_type !== 'newsletter') {
      const first = String(data.name || '').split(' ')[0] || 'there';
      MailApp.sendEmail({
        to: data.email,
        replyTo: (isCareer ? CAREERS_EMAIL || SALES_EMAIL : SALES_EMAIL) || undefined,
        name: COMPANY,
        subject: COMPANY + (isCareer ? ': we received your application' : ': we received your request'),
        body: isCareer
          ? 'Hello ' + first + ',\n\nThank you for applying for a role at ' + COMPANY + '. We read every application and will contact you by phone or email if you are shortlisted.\n\n'
            + 'Please note: we never charge candidates any fee at any stage of recruitment. If anyone asks you to pay for a job with us, do not pay.\n\n' + COMPANY
          : 'Hello ' + first + ',\n\nThank you for your ' + String(data.lead_type || 'enquiry').replace('_', ' ') + ' request'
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
  const waiting = rows.filter((r) => r[col('status')] === 'new' && ['newsletter', 'career'].indexOf(r[col('lead_type')]) < 0
    && new Date(r[col('submitted_at')]).getTime() < cutoff);
  if (!waiting.length) return;
  MailApp.sendEmail(SALES_EMAIL, waiting.length + ' website leads waiting for a reply',
    waiting.map((r) => [r[col('submitted_at')], r[col('lead_type')], r[col('name')], r[col('phone')] || r[col('email')], r[col('property')], r[col('referral_code')] ? 'ref ' + r[col('referral_code')] : '']
      .filter(String).join('  ')).join('\n') + '\n\nChange their status in the sheet to stop these reminders.');
}
