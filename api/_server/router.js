"use strict";
const fs = require("node:fs/promises");
const path = require("node:path");
const zlib = require("node:zlib");
const crypto = require("node:crypto");
const { loadConfig } = require("./config");
const { HttpError, validateLead, createLeadService, refFor } = require("./lead-service");
const ROOT = path.resolve(__dirname, "..", "..");
const MIME_TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "application/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".webmanifest": "application/manifest+json; charset=utf-8", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png" };
Object.assign(MIME_TYPES,{".jpg":"image/jpeg",".woff2":"font/woff2"});
const ALLOWED_PUBLIC_ASSETS = new Set([
  "index.html",
  "about.html",
  "parents.html",
  "teachers.html",
  "method.html",
  "pilot.html",
  "resources.html",
  "404.html",
  "privacy.html",
  "robots.txt",
  "sitemap.xml",
  "favicon.svg",
  "site.webmanifest",
  "apple-touch-icon.png",
  "css/style.css",
  "css/field.css",
  "js/classroom.js",
  "js/lab.js",
  "assets/grounds.svg",
  "assets/parrot.svg",
  "assets/macaw.svg",
  "assets/tree-dusk.svg",
  "assets/tree-morning.svg",
  "assets/tree-noon.svg",
  "assets/dm-sans.woff2",
  "assets/dm-sans-LICENSE.txt",
  "assets/newsreader-italic.woff2",
  "assets/newsreader.woff2",
  "assets/newsreader-LICENSE.txt",
  "assets/share.jpg",
  "assets/schools.jpg",
  "assets/you.jpg",
  "assets/approach.jpg"
]);

const CONTENT_SECURITY_POLICY = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self' ",
  "font-src 'self'",
  "img-src 'self' data:",
  "connect-src 'self'",
  "manifest-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
].join("; ");

const BASE_SECURITY_HEADERS = {
  "Content-Security-Policy": CONTENT_SECURITY_POLICY,
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy":
    "accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Resource-Policy": "same-origin",
  "X-Permitted-Cross-Domain-Policies": "none",
};


function sendJson(res, status, payload, extraHeaders = {}, omitBody = false) {
  res.writeHead(status, { ...BASE_SECURITY_HEADERS, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store, private", "X-Robots-Tag": "noindex, nofollow", ...extraHeaders });
  res.end(omitBody || res.req?.method === "HEAD" ? undefined : JSON.stringify(payload));
}
function parseBody(raw, maxBytes) {
  if (Buffer.byteLength(raw, "utf8") > maxBytes) throw new HttpError(413, "Submission is too large.");
  let data;
  try { data = JSON.parse(raw); } catch { throw new HttpError(400, "Invalid JSON payload."); }
  if (!data || typeof data !== "object" || Array.isArray(data) || Object.keys(data).some(k => ["__proto__", "constructor", "prototype"].includes(k))) throw new HttpError(400, "A plain JSON object is required.");
  return data;
}
async function readJsonBody(req, maxBytes = 8192) {
  if (req.body !== undefined && req.body !== null) {
    const raw = Buffer.isBuffer(req.body) ? req.body.toString("utf8") : typeof req.body === "string" ? req.body : JSON.stringify(req.body);
    return parseBody(raw, maxBytes);
  }
  if (Number(req.headers?.["content-length"]) > maxBytes) { req.resume?.(); throw new HttpError(413, "Submission is too large."); }
  return new Promise((resolve, reject) => {
    let bytes = 0, settled = false; const parts = [];
    const fail = error => { if (!settled) { settled = true; reject(error); } };
    req.on("data", chunk => {
      if (settled) return;
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk); bytes += buf.length;
      if (bytes > maxBytes) { parts.length = 0; fail(new HttpError(413, "Submission is too large.")); return; }
      parts.push(buf);
    });
    req.on("end", () => { if (!settled) { try { const value = parseBody(Buffer.concat(parts).toString("utf8"), maxBytes); settled = true; resolve(value); } catch (error) { fail(error); } } });
    req.on("error", () => fail(new HttpError(400, "Incomplete request body.")));
    req.on("aborted", () => fail(new HttpError(400, "Incomplete request body.")));
  });
}
function authorized(req, config) {
  if (!config.adminToken) return false;
  const provided = String(req.headers.authorization || "");
  if (!provided.startsWith("Bearer ")) return false;
  const hash = s => crypto.createHash("sha256").update(s).digest();
  return crypto.timingSafeEqual(hash(provided.slice(7)), hash(config.adminToken));
}
function verifyPost(req, config) {
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers["content-type"] || "")) throw new HttpError(415, "This endpoint accepts JSON. Please use the website form with JavaScript enabled.");
  if (req.headers["x-parrot-client"] !== "web-v1") throw new HttpError(403, "Missing browser request header.");
  if (req.headers["sec-fetch-site"] && !["same-origin", "none"].includes(req.headers["sec-fetch-site"])) throw new HttpError(403, "Cross-site requests are not permitted.");
  let allowed = config.origin;
  if (!allowed && !config.production) {
    try { const u = new URL(`http://${req.headers.host}`); if (["127.0.0.1", "localhost", "[::1]"].includes(u.hostname)) allowed = u.origin; } catch { /* deny below */ }
  }
  if (!allowed || req.headers.origin !== allowed) throw new HttpError(403, "Request origin is not permitted.");
}
// The existing Sheet routes early years to Primary. Keep the exact request in
// Objectives so staff never need to infer the age group from that routing key.
const gradeRoutes = new Map([
  ['Pre-primary', 'Primary (Grades 1–5)'], ['1–5', 'Primary (Grades 1–5)'],
  ['6–8', 'Middle (Grades 6–8)'], ['9–12', 'Senior (Grades 9–12)']
]);
function classroomLead(data) {
  const fields = ['school','name','email','grades','website','requestId'];
  if (Object.keys(data).some(key => !fields.includes(key))) throw new HttpError(400, 'Unexpected field.');
  const grades = data.grades;
  if (!Array.isArray(grades) || !grades.length || grades.length > gradeRoutes.size ||
      new Set(grades).size !== grades.length || grades.some(g => !gradeRoutes.has(g))) {
    throw new HttpError(422, 'Choose a valid grade level.');
  }
  if (![data.name,data.school].every(s => typeof s === 'string' && /[\p{L}\p{N}]/u.test(s) && !/[\p{Cc}\u2028\u2029\u202a-\u202e]/u.test(s))) {
    throw new HttpError(422,'Check school and name.');
  }
  return validateLead({schoolName:data.school, contactName:data.name, contactEmail:data.email,
    requestId:data.requestId, website:data.website, divisions:[...new Set(grades.map(g=>gradeRoutes.get(g)))],
    pilotGoals:'Parrot Lab demo. Requested grades: '+grades.join(', ')+'.'});
}
function createRequestHandler({ config = loadConfig(), service = createLeadService(config), log = console } = {}) {
  // Defense in depth only. The Sheets receiver enforces the shared submission quota.
  const buckets = new Map();
  function localLimit(req) {
    const now = Date.now(), key = req.socket?.remoteAddress || "unknown";
    for (const [k, b] of buckets) if (now >= b.reset) buckets.delete(k);
    if (!buckets.has(key)) { if (buckets.size >= 2048) throw new HttpError(429, "Please try again later.", undefined, 60); buckets.set(key, { count: 0, reset: now + 60000 }); }
    const b = buckets.get(key); if (++b.count > 60) throw new HttpError(429, "Please try again in a minute.", undefined, 60);
  }
  return async function requestHandler(req, res) {
    const method = String(req.method || "GET").toUpperCase(), isHead = method === "HEAD";
    try {
      if (String(req.url).length > 1024) throw new HttpError(414, "Request URI too long.");
      let parsed, pathname;
      try { parsed = new URL(req.url || "/", "http://internal"); pathname = decodeURIComponent(parsed.pathname); } catch { throw new HttpError(400, "Malformed request URL."); }
      if (pathname.includes("\0")) throw new HttpError(400, "Malformed request URL.");
      pathname = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
      if (parsed.searchParams.get("__blocked") === "1") return sendJson(res, 404, { ok: false, error: "Not found." }, {}, isHead);
      if (["/api/index", "/api/index.js"].includes(pathname) && parsed.searchParams.has("__route")) pathname = `/api/${parsed.searchParams.get("__route").replace(/^\/+|\/+$/g, "")}`;
      if (!["GET", "HEAD", "POST"].includes(method)) return sendJson(res, 405, { ok: false, error: "Method not allowed." }, { Allow: "GET, HEAD, POST" }, isHead);
      if (pathname === "/api/health") {
        if (!["GET", "HEAD"].includes(method)) return sendJson(res, 405, { ok: false }, { Allow: "GET, HEAD" });
        return sendJson(res, 200, { ok: true, status: "alive" }, {}, isHead);
      }
      if (pathname === "/api/config") {
        if (!["GET", "HEAD"].includes(method)) return sendJson(res, 405, { ok: false }, { Allow: "GET, HEAD" });
        return sendJson(res, 200, { enquiriesEnabled: config.enabled, ...(!config.production && config.preview ? { preview: true } : {}), contactEmail: config.contactEmail, controllerName: config.controllerName, retentionDays: config.retentionDays }, {}, isHead);
      }
      if (pathname === "/api/ready") {
        if (!["GET", "HEAD"].includes(method)) return sendJson(res, 405, { ok: false }, { Allow: "GET, HEAD" });
        localLimit(req);
        if (!config.enabled) throw new HttpError(503, "Enquiries are not enabled.");
        await service.ready(); return sendJson(res, 200, { ok: true, status: "ready" }, {}, isHead);
      }
      if (["/api/overrides", "/api/evaluate", "/api/evaluations/recent"].includes(pathname)) return sendJson(res, 410, { ok: false, error: "The public site provides fictional previews only. Student assessment and approval APIs are not available." }, {}, isHead);
      if (pathname === "/api/enquiries") {
        const preview = !config.production && config.preview === true;
        const mode = preview ? "preview" : config.enabled && (!process.env.VERCEL || process.env.VERCEL_ENV === "production") && config.origin === "https://" + req.headers.host ? "live" : "off";
        if (method === "GET" || isHead) return sendJson(res, 200, { mode }, {}, isHead);
        if (method !== "POST") return sendJson(res, 405, {ok:false}, {Allow:"GET, HEAD, POST"});
        if (mode === "off") throw new HttpError(503,"Enquiries are disabled.");
        verifyPost(req, config);
        if (req.headers["x-parrot-mode"] !== mode) throw new HttpError(409,"Reload the form.");
        localLimit(req);
        const lead = classroomLead(await readJsonBody(req));
        if (lead.website) throw new HttpError(422,"Unable to accept this submission.");
        const ref = preview ? refFor(lead.requestId) : (await service.submit(lead, req)).refCode;
        return sendJson(res, 201, {ok:true, ref, requestId:lead.requestId, preview});
      }
      if (pathname === "/api/pilots") {
        localLimit(req);
        if (method === "GET") {
          if (!authorized(req, config)) throw new HttpError(401, "Unauthorized.");
          const {pilots,hasMore} = await service.list();
          return sendJson(res, 200, { ok:true, count:pilots.length, limit:25, hasMore, pilots });
        }
        if (method !== "POST") return sendJson(res, 405, { ok: false }, { Allow: "GET, POST" }, isHead);
        if (!config.enabled) throw new HttpError(503, "Online enquiries are unavailable. Please email the team.");
        verifyPost(req, config);
        const lead = validateLead(await readJsonBody(req));
        if (lead.website) throw new HttpError(422, "Unable to accept this submission.");
        const pilot = await service.submit(lead, req);
        return sendJson(res, 201, { ok: true, pilot });
      }
      if (pathname === "/api" || pathname.startsWith("/api/")) return sendJson(res, 404, { ok: false, error: "API route not found." }, {}, isHead);
      if (!["GET", "HEAD"].includes(method)) return sendJson(res, 405, { ok: false, error: "Use the website enquiry form. No enquiry was submitted." }, { Allow: "GET, HEAD" });
      const rel = pathname === "/" ? "index.html" : ["/schools","/you","/approach"].includes(pathname) ? pathname.slice(1)+"/index.html" : pathname.replace(/^\/+/, "");
      if (["schools/index.html","you/index.html","approach/index.html"].includes(rel)) {
        const page = await fs.readFile(path.join(ROOT,"dist",rel));
        res.writeHead(200, {...BASE_SECURITY_HEADERS, "Content-Type": MIME_TYPES[".html"],"Cache-Control":"no-cache"});
        return res.end(isHead?undefined:page);
      }
      if (!ALLOWED_PUBLIC_ASSETS.has(rel)) {
        const html = await fs.readFile(path.join(ROOT, "404.html"));
        res.writeHead(404, { ...BASE_SECURITY_HEADERS, "Content-Type": MIME_TYPES[".html"], "Cache-Control": "no-store" }); res.end(isHead ? undefined : html); return;
      }
      const target = path.resolve(ROOT, rel), stats = await fs.lstat(target);
      if (!target.startsWith(ROOT + path.sep) || !stats.isFile() || stats.isSymbolicLink()) throw new HttpError(404, "Not found.");
      const data = await fs.readFile(target), ext = path.extname(target), gzip = /\bgzip\b/.test(req.headers["accept-encoding"] || "") && data.length > 512 && ![".png"].includes(ext);
      const etag = `W/"${stats.size}-${Math.trunc(stats.mtimeMs)}"`, cache = ext === ".html" ? "no-cache" : "public, max-age=0, must-revalidate";
      if (req.headers["if-none-match"] === etag) { res.writeHead(304, { ...BASE_SECURITY_HEADERS, ETag: etag, Vary: "Accept-Encoding", "Cache-Control": cache }); res.end(); return; }
      const output = gzip ? await new Promise((resolve, reject) => zlib.gzip(data, (err, out) => err ? reject(err) : resolve(out))) : data;
      res.writeHead(200, { ...BASE_SECURITY_HEADERS, "Content-Type": MIME_TYPES[ext] || "application/octet-stream", ETag: etag, Vary: "Accept-Encoding", "Cache-Control": cache, ...(gzip ? { "Content-Encoding": "gzip" } : {}) }); res.end(isHead ? undefined : output);
    } catch (error) {
      const status = error instanceof HttpError ? error.status : 500;
      if (status >= 500) log.error(JSON.stringify({ event: "request_failed", status, path: String(req.url || "").split("?")[0] }));
      if (!res.headersSent) sendJson(res, status, { ok: false, error: error instanceof HttpError ? error.message : "The service is temporarily unavailable.", ...(error.field ? { field: error.field } : {}) }, error.retryAfter ? { "Retry-After": String(error.retryAfter) } : {}, isHead);
      else if (!res.writableEnded) res.end();
    }
  };
}
const requestHandler = createRequestHandler();
module.exports = { createRequestHandler, requestHandler, sendJson, readJsonBody, verifyPost, ALLOWED_PUBLIC_ASSETS, BASE_SECURITY_HEADERS };
