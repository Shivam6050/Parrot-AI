"use strict";
const crypto = require("node:crypto");
const net = require("node:net");
const { EMAIL_RE } = require("./config");
const DIVISIONS = ["Primary (Grades 1–5)", "Middle (Grades 6–8)", "Senior (Grades 9–12)"];
const CURRICULA = ["Not specified", "State board", "Other", "CBSE / ICSE", "British National / GCSE / A-Level", "International Baccalaureate (IB)", "Cambridge International (CAIE)", "US K–12 / AP"];
const COHORTS = ["Not specified", "Under 30", "30–59", "60–149", "150–399", "400 or more", "30–60 students (1–2 classes)", "60–150 students (Single grade)", "150–400 students (Division)", "400+ students (Whole school / Group)"];
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
class HttpError extends Error {
  constructor(status, message, field, retryAfter) { super(message); this.status = status; this.field = field; this.retryAfter = retryAfter; }
}
function validateLead(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new HttpError(400, "A JSON object is required.");
  const allowed = new Set(["requestId", "schoolName", "schoolLocation", "contactName", "contactEmail", "divisions", "curriculum", "cohortSize", "pilotGoals", "website"]);
  if (Object.keys(body).some(k => !allowed.has(k))) throw new HttpError(400, "Unknown submission field.");
  function field(name, max, min = 0) {
    if (body[name] === undefined && min === 0) return "";
    if (typeof body[name] !== "string") throw new HttpError(422, "Enter a valid text value.", name);
    const s = body[name].trim();
    if (s.length < min || s.length > max || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f<>]/.test(s)) throw new HttpError(422, `Use ${min}–${max} characters without HTML or control characters.`, name);
    return s;
  }
  const requestId = field("requestId", 36, 36);
  if (!UUID_RE.test(requestId)) throw new HttpError(422, "Refresh the page and try again.", "requestId");
  const schoolName = field("schoolName", 140, 2), location = field("schoolLocation", 120) || "Not specified", contactName = field("contactName", 120, 2);
  const contactEmail = field("contactEmail", 254, 3);
  if (!EMAIL_RE.test(contactEmail) || contactEmail.includes("..") || contactEmail.split("@")[0].length > 64) throw new HttpError(422, "Enter a valid email address.", "contactEmail");
  if (!Array.isArray(body.divisions) || body.divisions.length < 1 || body.divisions.length > 3 || new Set(body.divisions).size !== body.divisions.length || body.divisions.some(d => !DIVISIONS.includes(d))) throw new HttpError(422, "Select at least one valid grade group.", "divisions");
  if (location.length < 2) throw new HttpError(422, "Enter a city and country or leave this blank.", "schoolLocation");
  const curriculum = body.curriculum === undefined ? "Not specified" : body.curriculum;
  const cohortSize = body.cohortSize === undefined ? "Not specified" : body.cohortSize;
  if (!CURRICULA.includes(curriculum)) throw new HttpError(422, "Choose a listed curriculum.", "curriculum");
  if (!COHORTS.includes(cohortSize)) throw new HttpError(422, "Choose a listed student count.", "cohortSize");
  const objectives = field("pilotGoals", 1000), website = field("website", 200);
  return { requestId, schoolName, location, contactName, contactEmail, divisions: [...body.divisions].sort(), curriculum, cohortSize, objectives, website };
}
function clientKey(req, secret, env = process.env) {
  let ip = req.socket?.remoteAddress || "unknown";
  if (env.VERCEL) {
    const header = req.headers["x-vercel-forwarded-for"] || req.headers["x-real-ip"];
    if (typeof header === "string" && net.isIP(header.split(",")[0].trim())) ip = header.split(",")[0].trim();
  }
  return crypto.createHmac("sha256", secret).update(`lead:${ip}`).digest("hex");
}
function refFor(requestId) { return `PAI-${requestId.replace(/-/g, "").toUpperCase()}`; }
function fingerprint(lead) {
  const { requestId, website, ...content } = lead;
  return crypto.createHash("sha256").update(JSON.stringify(content)).digest("hex");
}
function safeResultUrl(value) {
  try { const u = new URL(value); return u.protocol === "https:" && u.hostname === "script.googleusercontent.com" && !u.port && !u.username && !u.password && u.pathname === "/macros/echo"; } catch { return false; }
}
async function readReply(response) {
  if (!response.ok) throw new HttpError(503, "Enquiry storage is temporarily unavailable. Please retry.");
  const reader = response.body?.getReader();
  let text = "";
  if (reader) {
    let bytes = 0; const parts = [];
    try { for (;;) { const { value, done } = await reader.read(); if (done) break; bytes += value.byteLength; if (bytes > 65536) { await reader.cancel(); throw new Error("Oversized reply"); } parts.push(Buffer.from(value)); } text = Buffer.concat(parts).toString("utf8"); }
    finally { reader.releaseLock(); }
  } else { text = await response.text(); if (Buffer.byteLength(text) > 65536) throw new Error("Oversized reply"); }
  try { return JSON.parse(text); } catch { throw new HttpError(503, "Enquiry storage returned an invalid acknowledgement. Please retry."); }
}
function createLeadService(config, { fetchImpl = globalThis.fetch, now = () => new Date(), env = process.env, log = console } = {}) {
  async function call(action, extra = {}) {
    if (!config.enabled) throw new HttpError(503, "Online enquiries are currently unavailable. Please use the contact email.");
    // A single deadline covers POST, the Google result redirect, and reading its body.
    const signal = AbortSignal.timeout(10000);
    try {
      let response = await fetchImpl(config.webhookUrl, { method: "POST", headers: { "Content-Type": "application/json" }, redirect: "manual", body: JSON.stringify({ protocol: 2, action, secret: config.webhookSecret, retentionDays: config.retentionDays, ...extra }), signal });
      if ([302, 303].includes(response.status)) {
        const location = response.headers.get("location");
        if (!safeResultUrl(location)) throw new Error("Unexpected result host");
        // GET the one-time result without forwarding the POST body or secret.
        response = await fetchImpl(location, { method: "GET", redirect: "manual", headers: { Accept: "application/json" }, signal });
      }
      const data = await readReply(response);
      if (data?.protocol !== 2) throw new Error("Unsupported webhook version");
      if (data.ok !== true) {
        if (data.code === "RATE_LIMITED") {
          const retry = Number.isInteger(data.retryAfter) && data.retryAfter > 0 && data.retryAfter <= 86400 ? data.retryAfter : 600;
          throw new HttpError(429, data.scope === "daily" ? "The daily enquiry limit has been reached." : "Too many enquiries from this network.", undefined, retry);
        }
        if (data.code === "IDEMPOTENCY_CONFLICT") throw new HttpError(409, "This request identifier was already used. Refresh and submit a new request.");
        throw new Error("Webhook did not acknowledge operation");
      }
      return data;
    } catch (error) {
      if (error instanceof HttpError) throw error;
      log.error(JSON.stringify({ event: "lead_destination_unavailable", action }));
      throw new HttpError(503, "We could not confirm receipt. Your details are still here; please retry or email us.");
    }
  }
  return {
    async ready() {
      const data = await call("health");
      if (data.durable !== true || data.retentionDays !== config.retentionDays || data.maintenanceReady !== true || data.maintenanceHealthy !== true) throw new HttpError(503, "Enquiry storage needs operator attention.");
      return true;
    },
    async submit(lead, req) {
      const refCode = refFor(lead.requestId);
      const pilot = { ...lead, refCode, createdAt: now().toISOString() };
      delete pilot.website;
      const data = await call("submit", { pilot, fingerprint: fingerprint(lead), clientKey: clientKey(req, config.webhookSecret, env) });
      if (data.durable !== true || data.refCode !== refCode || !Number.isFinite(Date.parse(data.createdAt))) throw new HttpError(503, "We could not verify the saved request. Please retry with the same details.");
      return { ...pilot, createdAt: data.createdAt };
    },
    async list() { const data = await call("list"); if (!Array.isArray(data.pilots)) throw new HttpError(503, "Enquiry records are unavailable."); return { pilots:data.pilots, hasMore:data.hasMore === true || (data.hasMore === undefined && data.pilots.length >= 25) }; },
  };
}
module.exports = { HttpError, validateLead, createLeadService, clientKey, refFor, fingerprint, safeResultUrl, DIVISIONS, CURRICULA, COHORTS };
