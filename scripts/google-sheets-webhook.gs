/**
 * ============================================================================
 * PARROT AI — Secure Google Sheets + Instant Gmail Notification Webhook
 * ============================================================================
 * HOW TO DEPLOY (100% Free):
 * 1. Create a private Google Sheet in your Google Drive.
 * 2. Open Extensions -> Apps Script, paste this entire file, and update:
 *      - NOTIFY_EMAIL (your email address)
 *      - WEBHOOK_SECRET (must match LEAD_WEBHOOK_SECRET in Vercel / .env)
 * 3. Click Deploy -> New deployment -> Select type: "Web app":
 *      - Execute as: "Me"
 *      - Who has access: "Anyone"
 * 4. Copy the https://script.google.com/macros/s/.../exec URL and add it as
 *    LEAD_WEBHOOK_URL in Vercel (Settings -> Environment Variables) and `.env`.
 * ============================================================================
 */

const NOTIFY_EMAIL = "YOUR_EMAIL@gmail.com";
const WEBHOOK_SECRET = "Replace_With_A_Strong_Webhook_Secret_2026!";

function sanitizeSheetCell(val) {
  const s = String(val === undefined || val === null ? "" : val).trim();
  // Neutralize spreadsheet formula execution if any value begins with =, +, -, @
  return /^[=+\-@]/.test(s) ? "'" + s : s;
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

    const data = JSON.parse(e.postData.contents);

    // Verify shared secret so unauthorized callers cannot write fake rows or trigger emails
    if (WEBHOOK_SECRET && data.secret !== WEBHOOK_SECRET) {
      return jsonResponse({ ok: false, error: "Unauthorized" });
    }

    const p = data.pilot || {};
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    // Auto-create header row on first submission if sheet is blank
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        "Timestamp (UTC)",
        "Reference Code",
        "School / Trust Name",
        "City & Country",
        "Contact Name & Role",
        "Institutional Email",
        "K-12 Divisions",
        "Curriculum",
        "Estimated Cohort",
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

    if (NOTIFY_EMAIL && NOTIFY_EMAIL !== "YOUR_EMAIL@gmail.com") {
      const emailBody = [
        "New Parrot AI Institutional Demo Session Request",
        "================================================",
        "Reference:   " + (p.refCode || ""),
        "Submitted:   " + (p.createdAt || ""),
        "School:      " + (p.schoolName || ""),
        "Location:    " + (p.location || ""),
        "Contact:     " + (p.contactName || ""),
        "Email:       " + (p.contactEmail || ""),
        "Divisions:   " + divisionsText,
        "Curriculum:  " + (p.curriculum || ""),
        "Cohort Size: " + (p.cohortSize || ""),
        "Objectives:  " + (p.objectives || "(None specified)"),
      ].join("\n");

      MailApp.sendEmail({
        to: NOTIFY_EMAIL,
        replyTo: p.contactEmail || NOTIFY_EMAIL,
        subject: "[Parrot AI Demo] " + (p.schoolName || "School") + " (" + (p.refCode || "") + ")",
        body: emailBody,
      });
    }

    return jsonResponse({ ok: true });
  } catch (err) {
    return jsonResponse({ ok: false, error: "Webhook processing failed" });
  }
}
