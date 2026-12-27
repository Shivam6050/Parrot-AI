/** Parrot AI lead receiver, protocol 2.
 * Deploy this as a NEW Apps Script version before enabling the website.
 * Script Properties: WEBHOOK_SECRET (32+ random characters), SPREADSHEET_ID
 * (optional for a sheet-bound script), RETENTION_DAYS (default 90), NOTIFY_EMAIL.
 * Run installMaintenance() once and authorize the spreadsheet and mail scopes.
 * Notifications contain a reference and sheet link, not enquiry contact details.
 */
const LEAD_SHEET = "LeadRequests_v2";
const LEAD_HEADERS = ["request_id", "ref_code", "created_at", "expires_at", "fingerprint", "client_key", "school_name", "location", "contact_name", "contact_email", "divisions", "curriculum", "cohort_size", "objectives", "notification_state", "notification_attempts", "next_notification_at"];
function jsonResponse(data) { return ContentService.createTextOutput(JSON.stringify(Object.assign({ protocol: 2 }, data))).setMimeType(ContentService.MimeType.JSON); }
function secretEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length < 32 || b.length < 32) return false;
  const digest = s => Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8);
  const aa = digest(a), bb = digest(b); let difference = 0;
  for (let i = 0; i < aa.length; i++) difference |= (aa[i] & 255) ^ (bb[i] & 255);
  return difference === 0;
}
function safeCell(value) {
  const s = String(value == null ? "" : value).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, " ");
  return /^[\s]*[=+\-@]/.test(s) ? "'" + s : s;
}
function retentionDays() {
  const days = Number(PropertiesService.getScriptProperties().getProperty("RETENTION_DAYS") || 90);
  if (!Number.isInteger(days) || days < 1 || days > 365) throw Error("Invalid retention configuration");
  return days;
}
function spreadsheet() {
  const id = PropertiesService.getScriptProperties().getProperty("SPREADSHEET_ID");
  const ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw Error("Missing spreadsheet");
  return ss;
}
function leadSheet(create) {
  const ss = spreadsheet(); let sheet = ss.getSheetByName(LEAD_SHEET);
  if (!sheet && create) { sheet = ss.insertSheet(LEAD_SHEET); sheet.appendRow(LEAD_HEADERS); sheet.setFrozenRows(1); }
  if (!sheet) throw Error("Run installMaintenance first");
  const header = sheet.getRange(1, 1, 1, LEAD_HEADERS.length).getValues()[0];
  if (JSON.stringify(header) !== JSON.stringify(LEAD_HEADERS)) throw Error("Unexpected lead schema");
  return sheet;
}
function maintenanceReady() { return ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === "maintainLeads"); }
function readRows(sheet) { return sheet.getLastRow() > 1 ? sheet.getRange(2, 1, sheet.getLastRow() - 1, LEAD_HEADERS.length).getValues() : []; }
function withLeadLock(work) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) throw Error("Lead storage busy");
  try { return work(); } finally { lock.releaseLock(); }
}
function removeExpired(sheet, now) {
  const rows = readRows(sheet);
  for (let i = rows.length - 1; i >= 0; i--) {
    const expiry = Date.parse(rows[i][3]);
    if (Number.isFinite(expiry) && expiry <= now) sheet.deleteRow(i + 2);
  }
  SpreadsheetApp.flush();
}
function validPilot(p) {
  if (!p || typeof p !== "object") return false;
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
  if (!uuid.test(p.requestId) || p.refCode !== "PAI-" + p.requestId.replace(/-/g, "").toUpperCase()) return false;
  const lengths = { schoolName: [2,140], location: [2,120], contactName: [2,120], contactEmail: [3,254], curriculum: [1,100], cohortSize: [1,100], objectives: [0,1000] };
  for (const k of Object.keys(lengths)) if (typeof p[k] !== "string" || p[k].length < lengths[k][0] || p[k].length > lengths[k][1] || /[<>\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(p[k])) return false;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.contactEmail)) return false;
  const divisions = ["Primary (Grades 1–5)", "Middle (Grades 6–8)", "Senior (Grades 9–12)"];
  return Array.isArray(p.divisions) && p.divisions.length > 0 && p.divisions.length <= 3 && p.divisions.every(d => divisions.indexOf(d) !== -1);
}
function doPost(e) {
  try {
    if (!e || !e.postData || typeof e.postData.contents !== "string" || Utilities.newBlob(e.postData.contents).getBytes().length > 16384) return jsonResponse({ ok: false, code: "INVALID_REQUEST" });
    const data = JSON.parse(e.postData.contents), props = PropertiesService.getScriptProperties();
    if (!secretEqual(data.secret, props.getProperty("WEBHOOK_SECRET"))) return jsonResponse({ ok: false, code: "UNAUTHORIZED" });
    if (data.protocol !== 2 || data.retentionDays !== retentionDays()) return jsonResponse({ ok: false, code: "CONFIGURATION_MISMATCH" });
    if (data.action === "health") {
      leadSheet(false);
      return jsonResponse({ ok: true, durable: true, retentionDays: retentionDays(), maintenanceReady: maintenanceReady() });
    }
    if (!maintenanceReady()) return jsonResponse({ ok: false, code: "MAINTENANCE_NOT_INSTALLED" });
    if (data.action === "submit") {
      if (!validPilot(data.pilot) || !/^[a-f0-9]{64}$/.test(data.fingerprint) || !/^[a-f0-9]{64}$/.test(data.clientKey)) return jsonResponse({ ok: false, code: "INVALID_REQUEST" });
      const result = withLeadLock(() => {
        const sheet = leadSheet(false), now = Date.now();
        removeExpired(sheet, now);
        const rows = readRows(sheet), p = data.pilot;
        const existing = rows.find(r => String(r[0]) === p.requestId);
        if (existing) {
          if (existing[4] !== data.fingerprint) return { ok: false, code: "IDEMPOTENCY_CONFLICT" };
          return { ok: true, durable: true, refCode: String(existing[1]), createdAt: String(existing[2]) };
        }
        // Shared, durable quotas across all Vercel instances. Duplicates do not consume quota.
        const recent = rows.filter(r => r[5] === data.clientKey && Date.parse(r[2]) > now - 600000).length;
        const daily = rows.filter(r => Date.parse(r[2]) > now - 86400000).length;
        if (recent >= 10 || daily >= 200) return { ok: false, code: "RATE_LIMITED" };
        const createdAt = new Date(now).toISOString(), expiresAt = new Date(now + retentionDays() * 86400000).toISOString();
        sheet.appendRow([p.requestId,p.refCode,createdAt,expiresAt,data.fingerprint,data.clientKey,p.schoolName,p.location,p.contactName,p.contactEmail,p.divisions.join("; "),p.curriculum,p.cohortSize,p.objectives,"pending",0,createdAt].map(safeCell));
        SpreadsheetApp.flush();
        // Acknowledgement follows the durable write. Email is handled by maintenance.
        return { ok: true, durable: true, refCode: p.refCode, createdAt };
      });
      return jsonResponse(result);
    }
    if (data.action === "list") {
      const pilots = withLeadLock(() => {
        const sheet = leadSheet(false); removeExpired(sheet, Date.now());
        return readRows(sheet).slice(-25).reverse().map(r => ({ ref_code:r[1],created_at:r[2],school_name:r[6],location:r[7],contact_name:r[8],contact_email:r[9],divisions:r[10],curriculum:r[11],cohort_size:r[12],objectives:r[13] }));
      });
      return jsonResponse({ ok: true, pilots });
    }
    return jsonResponse({ ok: false, code: "UNKNOWN_ACTION" });
  } catch (_error) {
    console.error("Parrot AI lead operation failed; inspect configuration, quotas, and sheet access.");
    return jsonResponse({ ok: false, code: "STORAGE_UNAVAILABLE" });
  }
}
function installMaintenance() {
  if (String(PropertiesService.getScriptProperties().getProperty("WEBHOOK_SECRET") || "").length < 32) throw Error("Configure WEBHOOK_SECRET first");
  withLeadLock(() => { leadSheet(true); });
  if (!maintenanceReady()) ScriptApp.newTrigger("maintainLeads").timeBased().everyHours(1).create();
}
function maintainLeads() {
  // Hourly trigger: expire PII and retry notifications. The private Sheet is the source of truth.
  withLeadLock(() => {
    const sheet = leadSheet(false), now = Date.now(); removeExpired(sheet, now);
    const recipient = String(PropertiesService.getScriptProperties().getProperty("NOTIFY_EMAIL") || "").trim();
    if (!recipient || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) { console.warn("No valid NOTIFY_EMAIL; enquiries remain accessible in the private Sheet."); return; }
    let sent = 0;
    const rows = readRows(sheet);
    for (let i=0;i<rows.length && sent<20;i++) {
      const row=rows[i], attempts=Number(row[15]) || 0;
      if (row[14] === "sent" || attempts >= 8 || Date.parse(row[16]) > now) continue;
      try {
        MailApp.sendEmail({ to:recipient,subject:"[Parrot AI] Enquiry " + row[1],body:"A school enquiry has been saved.\nReference: " + row[1] + "\nReview in the private Sheet: " + spreadsheet().getUrl() + "\nNo contact details are included in this notification." });
        sheet.getRange(i+2,15,1,3).setValues([["sent",attempts+1,""]]); sent++;
      } catch (_error) {
        sheet.getRange(i+2,15,1,3).setValues([[attempts+1 >= 8 ? "needs_attention" : "pending",attempts+1,new Date(now+Math.min(24,Math.pow(2,attempts))*3600000).toISOString()]]);
        console.error("Enquiry notification failed; retry scheduled or needs_attention.");
      }
    }
    SpreadsheetApp.flush();
  });
}
function deleteEnquiryByReference(refCode) {
  // Operator-only Apps Script function: run for a verified privacy request, never expose as a public action.
  if (!/^PAI-[A-F0-9]{32}$/.test(refCode)) throw Error("A valid reference is required");
  return withLeadLock(() => { const sheet=leadSheet(false),rows=readRows(sheet);let removed=0;for(let i=rows.length-1;i>=0;i--)if(rows[i][1]===refCode){sheet.deleteRow(i+2);removed++;}SpreadsheetApp.flush();return removed; });
}
