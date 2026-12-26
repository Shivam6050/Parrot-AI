/**
 * ============================================================================
 * PARROT AI — Secure Google Sheets + Instant Email Notification Webhook
 * ============================================================================
 * HOW TO DEPLOY (100% Free & Zero Hardcoded Secrets/Emails in Git):
 * 1. Create a private Google Sheet -> click Extensions -> Apps Script.
 * 2. Paste this entire file into Code.gs and click Save.
 * 3. Open Project Settings (gear icon) -> Script Properties -> Add properties:
 *      - WEBHOOK_SECRET : <same value as LEAD_WEBHOOK_SECRET in .env & Vercel>
 *      - SPREADSHEET_ID : <your Google Sheet ID from its URL> (optional if bound)
 *      - NOTIFY_EMAIL   : <your admin notification email> (optional; defaults to owner)
 * 4. Click Deploy -> New deployment -> Select type: "Web app":
 *      - Execute as: "Me"
 *      - Who has access: "Anyone"
 * 5. Copy the https://script.google.com/macros/s/.../exec URL and set it as
 *    LEAD_WEBHOOK_URL in `.env` and Vercel (Settings -> Environment Variables).
 * ============================================================================
 */

const SAFE_EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,24}$/;

function sanitizeSheetCell(val) {
  const s = String(val === undefined || val === null ? "" : val)
    .replace(/[\x00-\x1F\x7F]/g, " ")
    .trim()
    .slice(0, 1000);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function timingSafeStringEqual(a, b) {
  const strA = String(a || "");
  const strB = String(b || "");
  if (!strA || !strB) return false;
  // Compare fixed 32-byte SHA-256 digests so secret length is never leaked via timing
  const hashA = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, strA, Utilities.Charset.UTF_8);
  const hashB = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, strB, Utilities.Charset.UTF_8);
  if (hashA.length !== hashB.length) return false;
  let diff = 0;
  for (let i = 0; i < hashA.length; i++) {
    diff |= (hashA[i] & 0xff) ^ (hashB[i] & 0xff);
  }
  return diff === 0;
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: "Empty request" });
    }

    const props = PropertiesService.getScriptProperties();
    const configuredSecret = String(props.getProperty("WEBHOOK_SECRET") || "").trim();
    if (!configuredSecret) {
      return jsonResponse({ ok: false, error: "WEBHOOK_SECRET not configured" });
    }

    const data = JSON.parse(e.postData.contents);
    if (!timingSafeStringEqual(data.secret, configuredSecret)) {
      return jsonResponse({ ok: false, error: "Unauthorized" });
    }

    const p = data.pilot || {};
    const sheetId = String(props.getProperty("SPREADSHEET_ID") || "").trim();
    const ss = sheetId
      ? SpreadsheetApp.openById(sheetId)
      : SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheets()[0];

    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        "Timestamp (UTC)",
        "Reference Code",
        "School / Trust Name",
        "City & Country",
        "Contact Name & Role",
        "Official School Email",
        "Grades of Interest",
        "Curriculum",
        "Student Strength",
        "Priority Goals",
      ]);
      sheet.getRange(1, 1, 1, 10).setFontWeight("bold");
    }

    const divisionsText = Array.isArray(p.divisions)
      ? p.divisions.join("; ")
      : String(p.divisions || "");

    sheet.appendRow([
      sanitizeSheetCell(p.createdAt),
      sanitizeSheetCell(p.refCode),
      sanitizeSheetCell(p.schoolName),
      sanitizeSheetCell(p.location),
      sanitizeSheetCell(p.contactName),
      sanitizeSheetCell(p.contactEmail),
      sanitizeSheetCell(divisionsText),
      sanitizeSheetCell(p.curriculum),
      sanitizeSheetCell(p.cohortSize),
      sanitizeSheetCell(p.objectives),
    ]);

    const notifyEmail =
      String(props.getProperty("NOTIFY_EMAIL") || "").trim() ||
      Session.getEffectiveUser().getEmail();

    if (notifyEmail && SAFE_EMAIL_RE.test(notifyEmail)) {
      const safeReplyTo = SAFE_EMAIL_RE.test(String(p.contactEmail || "").trim())
        ? String(p.contactEmail).trim()
        : notifyEmail;

      const emailBody = [
        "New Parrot AI School Demo Request",
        "=================================",
        "Reference:   " + sanitizeSheetCell(p.refCode),
        "Submitted:   " + sanitizeSheetCell(p.createdAt),
        "School:      " + sanitizeSheetCell(p.schoolName),
        "Location:    " + sanitizeSheetCell(p.location),
        "Contact:     " + sanitizeSheetCell(p.contactName),
        "Email:       " + sanitizeSheetCell(p.contactEmail),
        "Grades:      " + sanitizeSheetCell(divisionsText),
        "Curriculum:  " + sanitizeSheetCell(p.curriculum),
        "Students:    " + sanitizeSheetCell(p.cohortSize),
        "Goals:       " + (sanitizeSheetCell(p.objectives) || "(None specified)"),
        "",
        "Google Sheet: " + ss.getUrl(),
      ].join("\n");

      MailApp.sendEmail({
        to: notifyEmail,
        replyTo: safeReplyTo,
        subject: "[Parrot AI Demo] " + sanitizeSheetCell(p.schoolName || "School") + " (" + sanitizeSheetCell(p.refCode || "") + ")",
        body: emailBody,
      });
    }

    return jsonResponse({ ok: true });
  } catch (_err) {
    return jsonResponse({ ok: false, error: "Webhook processing failed" });
  }
}
