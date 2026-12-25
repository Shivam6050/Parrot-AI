/**
 * ============================================================================
 * PARROT AI — Secure Google Sheets + Instant Gmail Notification Webhook
 * Spreadsheet: Parrot AI — Demo Session Leads
 * Spreadsheet URL: https://docs.google.com/spreadsheets/d/18hP3-QDjguuoU8WhgE8LqS_Fcq2InFU7nJ0CnP-PJq8/edit
 * ============================================================================
 * HOW TO DEPLOY (100% Free):
 * 1. Open the Google Sheet above -> Extensions -> Apps Script.
 * 2. Paste this entire file into Code.gs and click Save.
 * 3. (Recommended) Set your shared webhook secret in Apps Script:
 *      Project Settings (gear icon) -> Script Properties -> Add script property:
 *      Property: WEBHOOK_SECRET   |   Value: <same as LEAD_WEBHOOK_SECRET in .env & Vercel>
 * 4. Click Deploy -> New deployment -> Select type: "Web app":
 *      - Execute as: "Me"
 *      - Who has access: "Anyone"
 * 5. Copy the https://script.google.com/macros/s/.../exec URL and paste it as
 *    LEAD_WEBHOOK_URL in `.env` and Vercel (Settings -> Environment Variables).
 * ============================================================================
 */

const SPREADSHEET_ID = "18hP3-QDjguuoU8WhgE8LqS_Fcq2InFU7nJ0CnP-PJq8";
const NOTIFY_EMAIL = "60shivam50@gmail.com";
const FALLBACK_WEBHOOK_SECRET = "";

function sanitizeSheetCell(val) {
  const s = String(val === undefined || val === null ? "" : val).trim();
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
    const configuredSecret =
      PropertiesService.getScriptProperties().getProperty("WEBHOOK_SECRET") ||
      FALLBACK_WEBHOOK_SECRET;

    if (configuredSecret && data.secret !== configuredSecret) {
      return jsonResponse({ ok: false, error: "Unauthorized" });
    }

    const p = data.pilot || {};
    const ss = SPREADSHEET_ID
      ? SpreadsheetApp.openById(SPREADSHEET_ID)
      : SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheets()[0];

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

    if (NOTIFY_EMAIL) {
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
        "",
        "Google Sheet: https://docs.google.com/spreadsheets/d/" + SPREADSHEET_ID + "/edit",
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
