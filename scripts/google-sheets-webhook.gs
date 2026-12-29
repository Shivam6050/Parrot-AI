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
function deadline(row, days) {
  const expiry = Date.parse(row[3]), created = Date.parse(row[2]);
  const maximum = created + days * 86400000;
  if (!Number.isFinite(maximum)) return expiry;
  return Number.isFinite(expiry) ? Math.min(expiry, maximum) : maximum;
}
function removeExpired(sheet, now) {
  const rows = readRows(sheet), days = retentionDays();
  const stale = rows.map(row => deadline(row, days) <= now);
  // Remove adjacent ranges from the bottom so row indices are stable.
  for (let i = rows.length - 1; i >= 0; i--) {
    if (!stale[i]) continue;
    const last = i;
    while (i > 0 && stale[i-1]) i--;
    sheet.deleteRows(i+2,last-i+1);
  }
  if (stale.includes(true)) SpreadsheetApp.flush();
  return rows.filter((row,i) => !stale[i]);
}
function recipientAddress() {
  const address = String(PropertiesService.getScriptProperties().getProperty("NOTIFY_EMAIL") || "").trim();
  return /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(address) ? address : "";
}
function maintenanceHealthy(sheet, now) {
  const last = Number(PropertiesService.getScriptProperties().getProperty("LAST_MAINTENANCE_MS"));
  if (!recipientAddress() || !(last > now-3*3600000 && last <= now)) return false;
  const days = retentionDays();
  const count = sheet.getLastRow()-1;
  if (!count) return true;
  // Health reads only timestamps and queue state, never school or contact details.
  const dates = sheet.getRange(2,3,count,2).getValues();
  const states = sheet.getRange(2,15,count,1).getValues();
  return dates.every(([created,expiry],i) => {
    const start = Date.parse(created), end = Date.parse(expiry);
    if (!Number.isFinite(start) || !Number.isFinite(end) || start > now || end > start+days*86400000 || end <= now-3600000) return false;
    const state = states[i][0];
    return state === "sent" || (["pending","sending"].includes(state) && start > now-3*3600000);
  });
}
function quota(rows, key, now) {
  const network = [], daily = [];
  for (const row of rows) {
    const created = Date.parse(row[2]);
    if (created > now-86400000) daily.push(created+86400000);
    if (row[5] === key && created > now-600000) network.push(created+600000);
  }
  const resume = (times,limit) => times.length < limit ? 0 : times.sort((a,b)=>a-b)[times.length-limit];
  const a = resume(network,10), b = resume(daily,200);
  if (!a && !b) return null;
  return { ok:false, code:"RATE_LIMITED", scope:b>=a ? "daily" : "network", retryAfter:Math.max(1,Math.ceil((Math.max(a,b)-now)/1000)) };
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
      const sheet = leadSheet(false);
      return jsonResponse({ ok:true, durable:true, retentionDays:retentionDays(),
        maintenanceReady:maintenanceReady(), maintenanceHealthy:maintenanceHealthy(sheet,Date.now()) });
    }
    if (!maintenanceReady()) return jsonResponse({ ok: false, code: "MAINTENANCE_NOT_INSTALLED" });
    if (data.action === "submit") {
      if (!validPilot(data.pilot) || !/^[a-f0-9]{64}$/.test(data.fingerprint) || !/^[a-f0-9]{64}$/.test(data.clientKey)) return jsonResponse({ ok: false, code: "INVALID_REQUEST" });
      const result = withLeadLock(() => {
        const sheet = leadSheet(false), now = Date.now();
        const count = sheet.getLastRow()-1;
        const rows = count ? sheet.getRange(2,1,count,6).getValues() : [], p = data.pilot;
        const existing = rows.find(r => String(r[0]) === p.requestId);
        if (existing) {
          if (existing[4] !== data.fingerprint) return { ok: false, code: "IDEMPOTENCY_CONFLICT" };
          return { ok: true, durable: true, refCode: String(existing[1]), createdAt: String(existing[2]) };
        }
        // Shared, durable quotas across all Vercel instances. Duplicates do not consume quota.
        const limited = quota(rows, data.clientKey, now);
        if (limited) return limited;
        const createdAt = new Date(now).toISOString(), expiresAt = new Date(now + retentionDays() * 86400000).toISOString();
        sheet.appendRow([p.requestId,p.refCode,createdAt,expiresAt,data.fingerprint,data.clientKey,p.schoolName,p.location,p.contactName,p.contactEmail,p.divisions.join("; "),p.curriculum,p.cohortSize,p.objectives,"pending",0,createdAt].map(safeCell));
        SpreadsheetApp.flush();
        // Acknowledgement follows the durable write. Email is handled by maintenance.
        return { ok: true, durable: true, refCode: p.refCode, createdAt };
      });
      return jsonResponse(result);
    }
    if (data.action === "list") {
      const page = withLeadLock(() => {
        const rows = removeExpired(leadSheet(false), Date.now()).filter(r=>Number.isFinite(Date.parse(r[2])) && Number.isFinite(Date.parse(r[3])));
        const pilots = rows.sort((a,b)=>Date.parse(b[2])-Date.parse(a[2])).slice(0,25).map(r => ({ ref_code:r[1],created_at:r[2],school_name:r[6],location:r[7],contact_name:r[8],contact_email:r[9],divisions:r[10],curriculum:r[11],cohort_size:r[12],objectives:r[13] }));
        return { pilots,hasMore:rows.length>25 };
      });
      return jsonResponse(Object.assign({ok:true},page));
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
  const recipient = recipientAddress(), url = spreadsheet().getUrl();
  const jobs = withLeadLock(() => {
    const sheet = leadSheet(false), now = Date.now(), days = retentionDays();
    const rows = removeExpired(sheet, now);
    const batch = [], lease = new Date(now+15*60000).toISOString();
    let firstKey = -1, lastKey = -1;
    for (let i=0;i<rows.length;i++) {
      const r = rows[i], created = Date.parse(r[2]), expires = deadline(r,days);
      if (r[5] && !(created > now-600000 && created <= now)) {
        if (firstKey < 0) firstKey = i;
        lastKey = i;
        r[5] = "";
      }
      // Never guess a missing creation time. Alert via readiness for manual correction.
      if (!Number.isFinite(created) || created > now) continue;
      if (Date.parse(r[3]) !== expires) sheet.getRange(i+2,4,1,1).setValues([[new Date(expires).toISOString()]]);
      if (!recipient || batch.length >= 20 || !["pending","sending"].includes(r[14]) || Date.parse(r[16]) > now) continue;
      const attempts = Number(r[15]) || 0;
      if (attempts >= 8) {
        sheet.getRange(i+2,15,1,3).setValues([["needs_attention",attempts,""]]);
        continue;
      }
      sheet.getRange(i+2,15,1,3).setValues([["sending",attempts,lease]]);
      batch.push({id:r[0],ref:r[1],attempts,lease});
    }
    if (firstKey >= 0) sheet.getRange(firstKey+2,6,lastKey-firstKey+1,1).setValues(rows.slice(firstKey,lastKey+1).map(r=>[r[5]]));
    SpreadsheetApp.flush();
    return batch;
  });
  if (!recipient) { console.warn("Configure a valid NOTIFY_EMAIL."); return; }
  // No mail call runs under the submission lock. Expired leases can be retried after a crash.
  for (const job of jobs) {
    try {
      MailApp.sendEmail({to:recipient, subject:"[Parrot AI] Enquiry " + job.ref,
        body:"A school enquiry has been saved.\nReference: " + job.ref + "\nReview in the private Sheet: " + url + "\nNo contact details are included in this notification."});
      job.sent = true;
    } catch (_error) { console.error("Enquiry notification failed. Check the retry queue."); }
  }
  if (jobs.length) withLeadLock(() => {
    const sheet = leadSheet(false), count = sheet.getLastRow()-1;
    if (!count) return;
    const ids = sheet.getRange(2,1,count,1).getValues().map(r=>r[0]);
    for (const job of jobs) {
      const i = ids.indexOf(job.id);
      if (i < 0) continue;
      const cell = sheet.getRange(i+2,15,1,3), [state,,until] = cell.getValues()[0];
      if (state !== "sending" || Date.parse(until) !== Date.parse(job.lease)) continue;
      const n = job.attempts+1;
      const next = job.sent ? "sent" : n >= 8 ? "needs_attention" : "pending";
      const retry = next === "pending" ? new Date(Date.now()+Math.min(24,2**job.attempts)*3600000).toISOString() : "";
      cell.setValues([[next,n,retry]]);
    }
    SpreadsheetApp.flush();
  });
  PropertiesService.getScriptProperties().setProperty("LAST_MAINTENANCE_MS",String(Date.now()));
}
function deleteEnquiryByReference(refCode) {
  // Operator-only Apps Script function: run for a verified privacy request, never expose as a public action.
  if (!/^PAI-[A-F0-9]{32}$/.test(refCode)) throw Error("A valid reference is required");
  return withLeadLock(() => { const sheet=leadSheet(false),rows=readRows(sheet);let removed=0;for(let i=rows.length-1;i>=0;i--)if(rows[i][1]===refCode){sheet.deleteRow(i+2);removed++;}SpreadsheetApp.flush();return removed; });
}
