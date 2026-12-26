/* ==========================================================================
   PARROT AI — Zero-Trust HTTP API & Static Asset Router
   Security Controls:
   • Strict explicit static-asset allowlist (blocks server.js, server/*, .env, .git, *.db)
   • Fail-closed SHA-256 constant-time ADMIN_TOKEN auth on ALL data-reading endpoints
   • Public /api/health exposes zero database telemetry or internal engine details
   • Content-Security-Policy (CSP), HSTS, X-Frame-Options: DENY, COOP, CORP & Permissions-Policy
   • Cross-Site Request Forgery (CSRF) defense via Origin/Sec-Fetch-Site + JSON Content-Type check
   • Prototype-pollution-proof JSON parser + control-character/HTML/CSV-injection sanitization
   • Salted HMAC IP rate-limiting + honeypot bot absorption + HTTPS-only SSRF-safe webhook
   ========================================================================== */

const fs = require("node:fs");
const net = require("node:net");
const path = require("node:path");
const zlib = require("node:zlib");
const crypto = require("node:crypto");
const { store, ROOT, IS_VERCEL } = require("./store");
const { evaluateStudentResponse } = require("./rubric-engine");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

/* Explicit Public Frontend Asset Allowlist — Everything else is strictly denied */
const ALLOWED_PUBLIC_ASSETS = new Set([
  "index.html",
  "404.html",
  "favicon.svg",
  "og-image.png",
  "apple-touch-icon.png",
  "robots.txt",
  "sitemap.xml",
  "site.webmanifest",
  "css/01-tokens-and-grid.css",
  "css/02-header-and-typography.css",
  "css/03-hero-faces.css",
  "css/04-hero-studio.css",
  "css/05-bento-showcase.css",
  "css/06-orbital-loop.css",
  "css/07-competency-deck.css",
  "css/08-sections-forms-modals.css",
  "css/09-responsive.css",
  "js/main.js",
  "js/data/bento-data.js",
  "js/data/competencies.js",
  "js/data/process-phases.js",
  "js/data/studio-samples.js",
  "js/diagrams/card-diagrams.js",
  "js/ui/bento-widgets.js",
  "js/ui/competency-deck.js",
  "js/ui/motion.js",
  "js/ui/navigation.js",
  "js/ui/orbital-loop.js",
  "js/ui/roles-and-pilot.js",
  "js/ui/studio-evaluator.js",
]);

const ALLOWED_STUDENT_KEY_RE =
  /^(?:act-(?:speaking|interview|gd|reading)(?:-[0-7])?|(?:pri|mid|sen)-[1-3]-[0-7]|custom-live-eval)$/;
const ALLOWED_COMPETENCIES = new Set([
  "Confidence & Poise",
  "Fluency & Natural Flow",
  "Thinking & Idea Structure",
  "Expression & Tone",
  "Articulation & Clarity",
  "Listening & Interviews",
  "Group Discussion Skills",
  "Writing & Situation Fit",
  "Verbal Expression",
  "Written Communication",
  "Listening & Comprehension",
  "Presentation Skills",
  "Conversational Ability",
  "Critical Thinking & Articulation",
  "Interpersonal Communication",
  "Communication Adaptability",
]);
const ALLOWED_LEVELS = new Set(["Emerging", "Developing", "Proficient", "Advanced"]);
const ALLOWED_DIVISIONS = new Set(["primary", "middle", "senior"]);

/* Enterprise Security Headers Applied to Every Response */
const CONTENT_SECURITY_POLICY = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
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
    "accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=(), interest-cohort=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Resource-Policy": "same-origin",
  "X-Permitted-Cross-Domain-Policies": "none",
};

/* Privacy-Preserving Salted HMAC IP Rate Limiter (Raw IPs Never Stored in Memory) */
const RATE_HMAC_SECRET = crypto.randomBytes(32);
const rateBuckets = new Map();

function getHashedClientKey(req, bucketName) {
  let rawIp = (req.socket && req.socket.remoteAddress) || "127.0.0.1";
  // Only trust proxy-injected IP headers on Vercel's edge or when TRUST_PROXY=1 is explicitly configured
  if (IS_VERCEL) {
    const vercelIp =
      (req.headers && req.headers["x-real-ip"]) ||
      (req.headers && req.headers["x-vercel-forwarded-for"]);
    if (typeof vercelIp === "string" && vercelIp.trim()) {
      rawIp = vercelIp.split(",")[0].trim();
    }
  } else if (process.env.TRUST_PROXY === "1") {
    const xff = req.headers && req.headers["x-forwarded-for"];
    if (typeof xff === "string" && xff.trim()) {
      rawIp = xff.split(",")[0].trim();
    }
  }
  const digest = crypto.createHmac("sha256", RATE_HMAC_SECRET).update(`${bucketName}:${rawIp}`).digest("hex");
  return digest.slice(0, 32);
}

function checkRateLimit(req, bucketName, maxHits, windowMs) {
  const now = Date.now();
  const key = getHashedClientKey(req, bucketName);
  const hits = (rateBuckets.get(key) || []).filter((ts) => now - ts < windowMs);
  if (hits.length >= maxHits) {
    rateBuckets.set(key, hits);
    return false;
  }
  hits.push(now);
  rateBuckets.set(key, hits);
  if (rateBuckets.size > 2000) {
    for (const [k, timestamps] of rateBuckets.entries()) {
      if (!timestamps.length || now - timestamps[timestamps.length - 1] >= windowMs) {
        rateBuckets.delete(k);
      }
    }
  }
  return true;
}

/* Fail-Closed Zero-Trust Admin Authorization (Constant-Time SHA-256 Digest Comparison) */
function isAdminAuthorized(req) {
  const configuredToken = String(process.env.ADMIN_TOKEN || "").trim();
  // Fail closed in EVERY environment if ADMIN_TOKEN is unset or weak (< 16 chars)
  if (configuredToken.length < 16) {
    return false;
  }
  const authHeader = String((req.headers && req.headers.authorization) || "");
  if (!authHeader.startsWith("Bearer ")) {
    return false;
  }
  const providedToken = authHeader.slice(7).trim();
  if (!providedToken) {
    return false;
  }
  const expectedHash = crypto.createHash("sha256").update(configuredToken, "utf8").digest();
  const providedHash = crypto.createHash("sha256").update(providedToken, "utf8").digest();
  return crypto.timingSafeEqual(expectedHash, providedHash);
}

/* Cross-Site Request Forgery (CSRF) & JSON Content-Type Enforcement on Mutating POSTs */
function verifySameOriginJsonPost(req) {
  const ct = String((req.headers && req.headers["content-type"]) || "").toLowerCase();
  if (!ct.includes("application/json")) {
    return { ok: false, status: 415, error: "Content-Type must be application/json." };
  }
  // Custom header requirement forces browsers into CORS preflight, blocking cross-origin POSTs before transmission
  const clientHeader = String((req.headers && req.headers["x-parrot-client"]) || "").trim();
  if (clientHeader !== "web-v1") {
    return { ok: false, status: 403, error: "Missing required client verification header." };
  }
  const secFetchSite = String((req.headers && req.headers["sec-fetch-site"]) || "").toLowerCase();
  if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "none") {
    return { ok: false, status: 403, error: "Cross-site requests are not permitted." };
  }
  const rawHost = String((req.headers && req.headers.host) || "").trim().toLowerCase();
  if (rawHost && !/^[a-z0-9.-]+(?::\d{1,5})?$/.test(rawHost)) {
    return { ok: false, status: 400, error: "Malformed Host header." };
  }
  const origin = req.headers && req.headers.origin;
  const referer = req.headers && req.headers.referer;
  if (origin && rawHost) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      if (originHost !== rawHost) {
        return { ok: false, status: 403, error: "Origin mismatch." };
      }
    } catch (_e) {
      return { ok: false, status: 403, error: "Invalid Origin header." };
    }
  } else if (referer && rawHost) {
    try {
      const refererHost = new URL(referer).host.toLowerCase();
      if (refererHost !== rawHost) {
        return { ok: false, status: 403, error: "Referer origin mismatch." };
      }
    } catch (_e) {
      return { ok: false, status: 403, error: "Invalid Referer header." };
    }
  }
  return { ok: true };
}

/* Sanitize Plain-Text Fields (Strip Control Chars, HTML Angle Brackets & CSV Formula Prefixes) */
function sanitizePlainField(val, maxLen = 160) {
  let cleaned = String(val || "")
    .replace(/[\x00-\x1F\x7F]/g, " ")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
  if (/^[=+\-@]/.test(cleaned)) {
    cleaned = `'${cleaned}`;
  }
  return cleaned;
}

function safeJsonParse(rawStr) {
  return JSON.parse(rawStr, (key, value) => {
    if (key === "__proto__" || key === "constructor" || key === "prototype") {
      return undefined;
    }
    return value;
  });
}

function sendJson(res, status, payload, extraHeaders = {}, omitBody = false) {
  const body = JSON.stringify(payload);
  const shouldOmit = omitBody || Boolean(res.req && String(res.req.method || "").toUpperCase() === "HEAD");
  res.writeHead(status, {
    ...BASE_SECURITY_HEADERS,
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store, no-cache, must-revalidate, private",
    "Pragma": "no-cache",
    "X-Robots-Tag": "noindex, nofollow",
    ...extraHeaders,
  });
  res.end(shouldOmit ? undefined : body);
}

function readJsonBody(req, maxBytes = 16384) {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === "object" && !Buffer.isBuffer(req.body)) {
      const cleanCopy = safeJsonParse(JSON.stringify(req.body));
      return Promise.resolve(cleanCopy && typeof cleanCopy === "object" ? cleanCopy : {});
    }
    const rawStr = Buffer.isBuffer(req.body) ? req.body.toString("utf8") : String(req.body);
    if (rawStr.length > maxBytes) return Promise.reject(new Error("Payload too large"));
    try {
      const parsed = rawStr ? safeJsonParse(rawStr) : {};
      return Promise.resolve(parsed && typeof parsed === "object" ? parsed : {});
    } catch (_e) {
      return Promise.reject(new Error("Invalid JSON payload"));
    }
  }

  return new Promise((resolve, reject) => {
    let raw = "";
    let byteCount = 0;
    req.on("data", (chunk) => {
      byteCount += Buffer.byteLength(chunk);
      if (byteCount > maxBytes) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      raw += chunk;
    });
    req.on("end", () => {
      try {
        const parsed = raw ? safeJsonParse(raw) : {};
        resolve(parsed && typeof parsed === "object" ? parsed : {});
      } catch (_e) {
        reject(new Error("Invalid JSON payload"));
      }
    });
    req.on("error", reject);
  });
}

/* SSRF-Safe HTTPS-Only Outbound Lead Webhook (Public DNS Domains on Port 443 Exclusively) */
function isSafeHttpsWebhook(rawUrl) {
  try {
    const u = new URL(rawUrl);
    if (u.protocol !== "https:") return false;
    if (u.username || u.password) return false;
    if (u.port && u.port !== "443") return false;
    const h = u.hostname.toLowerCase();
    if (
      !h ||
      !h.includes(".") ||
      h.startsWith("[") ||
      net.isIP(h) !== 0 ||
      /^[0-9.]+$/.test(h) ||
      /^0x[0-9a-f]+$/i.test(h) ||
      h === "localhost" ||
      h.endsWith(".localhost") ||
      h.endsWith(".local") ||
      h.endsWith(".internal") ||
      h.endsWith(".lan") ||
      h.endsWith(".home") ||
      h.endsWith(".corp")
    ) {
      return false;
    }
    return true;
  } catch (_e) {
    return false;
  }
}

async function forwardLeadWebhook(pilot) {
  const webhookUrl = String(process.env.LEAD_WEBHOOK_URL || "").trim();
  if (!webhookUrl || !isSafeHttpsWebhook(webhookUrl)) return;
  const webhookSecret = String(process.env.LEAD_WEBHOOK_SECRET || "").trim();
  const payload = JSON.stringify({
    source: "parrot-ai-landing-page",
    secret: webhookSecret,
    submittedAt: pilot.createdAt,
    pilot,
  });

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      // redirect: "manual" prevents SSRF open-redirect abuse while cleanly handling Google Apps Script 302 responses
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        redirect: "manual",
        body: payload,
        signal: AbortSignal.timeout(4500),
      });
      if ((res.status >= 200 && res.status < 300) || res.status === 302 || res.status === 303) {
        return;
      }
      if (res.status < 500 || attempt === 1) {
        console.warn(`[webhook] Upstream returned HTTP ${res.status} for ref ${pilot.refCode}`);
        return;
      }
    } catch (_err) {
      if (attempt === 1) {
        console.warn(`[webhook] Delivery failed after retry for ref ${pilot.refCode}`);
        return;
      }
    }
    await new Promise((r) => setTimeout(r, 320));
  }
}

function serve404(res, asHtml = false, omitBody = false) {
  if (asHtml) {
    fs.readFile(path.join(ROOT, "404.html"), (err, html404) => {
      if (!err && html404) {
        res.writeHead(404, {
          ...BASE_SECURITY_HEADERS,
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
        });
        res.end(omitBody ? undefined : html404);
        return;
      }
      res.writeHead(404, { ...BASE_SECURITY_HEADERS, "Content-Type": "text/plain; charset=utf-8" });
      res.end(omitBody ? undefined : "Not found");
    });
    return;
  }
  res.writeHead(404, { ...BASE_SECURITY_HEADERS, "Content-Type": "text/plain; charset=utf-8" });
  res.end(omitBody ? undefined : "Not found");
}

async function requestHandlerInner(req, res) {
  const method = String(req.method || "GET").toUpperCase();
  const isHead = method === "HEAD";
  const rawUrl = String(req.url || "/");
  if (rawUrl.length > 1024) {
    return sendJson(res, 414, { ok: false, error: "Request URI too long." }, {}, isHead);
  }

  let parsedUrl;
  try {
    // Fixed constant authority prevents Host header injection from influencing URL parsing
    parsedUrl = new URL(rawUrl, "http://parrot.internal");
  } catch (_e) {
    return sendJson(res, 400, { ok: false, error: "Malformed request URL." }, {}, isHead);
  }

  if (parsedUrl.searchParams.get("__blocked") === "1") {
    return serve404(res, false, isHead);
  }

  let pathname;
  try {
    pathname = decodeURIComponent(parsedUrl.pathname);
  } catch (_e) {
    return sendJson(res, 400, { ok: false, error: "Invalid URL encoding." }, {}, isHead);
  }

  if (pathname.includes("\0")) {
    return serve404(res, false, isHead);
  }
  if (pathname.length > 1) pathname = pathname.replace(/\/+$/, "");

  const routedSubpath = parsedUrl.searchParams.get("__route");
  if (routedSubpath && (pathname === "/api/index.js" || pathname === "/api/index")) {
    pathname = `/api/${routedSubpath.replace(/^\/+/, "").replace(/\/+$/, "")}`;
  }

  if (!["GET", "HEAD", "POST"].includes(method)) {
    return sendJson(res, 405, { ok: false, error: "Method not allowed." }, { Allow: "GET, HEAD, POST" }, isHead);
  }

  /* ------------------------------ API ROUTES ------------------------------ */
  if (pathname === "/api/health") {
    if (method !== "GET" && method !== "HEAD") {
      return sendJson(res, 405, { ok: false, error: "Method not allowed." }, { Allow: "GET, HEAD" }, isHead);
    }
    // Zero telemetry or record-count disclosure to unauthenticated callers
    if (isAdminAuthorized(req)) {
      return sendJson(
        res,
        200,
        {
          ok: true,
          status: "healthy",
          engine: store.engineName,
          stats: store.getStats(),
        },
        {},
        isHead
      );
    }
    return sendJson(res, 200, { ok: true, status: "healthy" }, {}, isHead);
  }

  if (pathname === "/api/evaluate") {
    if (method !== "POST") return sendJson(res, 405, { ok: false, error: "Method not allowed." }, { Allow: "POST" }, isHead);
    const csrf = verifySameOriginJsonPost(req);
    if (!csrf.ok) return sendJson(res, csrf.status, { ok: false, error: csrf.error });
    if (!checkRateLimit(req, "evaluate", 40, 60_000)) {
      return sendJson(res, 429, { ok: false, error: "Too many evaluation requests. Please wait a moment." });
    }
    try {
      const body = await readJsonBody(req, 12288);
      const division = ALLOWED_DIVISIONS.has(body.division) ? body.division : "middle";
      const promptTitle = sanitizePlainField(body.promptTitle || "K-12 Explanation Task", 80);
      const text = String(body.text || "").replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, " ").slice(0, 2500);
      const result = evaluateStudentResponse({ division, promptTitle, text });
      return sendJson(res, 200, { ok: true, evaluation: result });
    } catch (err) {
      const isClientErr = err.message === "Payload too large" || err.message === "Invalid JSON payload";
      return sendJson(res, 400, { ok: false, error: isClientErr ? err.message : "Unable to evaluate input." });
    }
  }

  if (pathname === "/api/evaluations/recent") {
    if (method !== "GET") return sendJson(res, 405, { ok: false, error: "Method not allowed." }, { Allow: "GET" });
    if (!checkRateLimit(req, "admin_read", 20, 60_000)) {
      return sendJson(res, 429, { ok: false, error: "Too many requests." });
    }
    if (!isAdminAuthorized(req)) {
      return sendJson(res, 401, { ok: false, error: "Unauthorized." });
    }
    return sendJson(res, 200, { ok: true, evaluations: store.recentEvaluations() });
  }

  if (pathname === "/api/overrides") {
    if (method === "GET") {
      if (!checkRateLimit(req, "admin_read", 20, 60_000)) {
        return sendJson(res, 429, { ok: false, error: "Too many requests." });
      }
      // Fail-closed: never expose stored overrides across visitors without ADMIN_TOKEN
      if (!isAdminAuthorized(req)) {
        return sendJson(res, 401, { ok: false, error: "Unauthorized." });
      }
      return sendJson(res, 200, { ok: true, overrides: store.listOverrides() });
    }

    if (method !== "POST") return sendJson(res, 405, { ok: false, error: "Method not allowed." }, { Allow: "GET, POST" });
    const csrf = verifySameOriginJsonPost(req);
    if (!csrf.ok) return sendJson(res, csrf.status, { ok: false, error: csrf.error });
    if (!checkRateLimit(req, "overrides", 40, 60_000)) {
      return sendJson(res, 429, { ok: false, error: "Too many approval updates. Please wait a moment." });
    }
    try {
      const body = await readJsonBody(req, 4096);
      const studentKey = String(body.studentKey || "").trim();
      const competency = String(body.competency || "").trim();
      const level = String(body.level || "").trim();
      const verified = body.verified ? 1 : 0;

      if (
        !ALLOWED_STUDENT_KEY_RE.test(studentKey) ||
        !ALLOWED_COMPETENCIES.has(competency) ||
        !ALLOWED_LEVELS.has(level)
      ) {
        return sendJson(res, 400, { ok: false, error: "Valid sample key, competency, and rubric level required." });
      }

      const now = new Date().toISOString();
      store.upsertOverride({ studentKey, competency, level, verified, teacherNote: "", updatedAt: now });
      return sendJson(res, 200, {
        ok: true,
        saved: { studentKey, competency, level, verified: Boolean(verified), updatedAt: now },
      });
    } catch (err) {
      const isClientErr = err.message === "Payload too large" || err.message === "Invalid JSON payload";
      return sendJson(res, 400, { ok: false, error: isClientErr ? err.message : "Invalid approval request." });
    }
  }

  if (pathname === "/api/pilots") {
    if (method === "GET") {
      if (!checkRateLimit(req, "admin_read", 20, 60_000)) {
        return sendJson(res, 429, { ok: false, error: "Too many requests." });
      }
      if (!isAdminAuthorized(req)) {
        return sendJson(res, 401, { ok: false, error: "Unauthorized." });
      }
      const rows = store.listPilots();
      return sendJson(res, 200, { ok: true, count: rows.length, pilots: rows });
    }

    if (method !== "POST") return sendJson(res, 405, { ok: false, error: "Method not allowed." }, { Allow: "GET, POST" });
    const csrf = verifySameOriginJsonPost(req);
    if (!csrf.ok) return sendJson(res, csrf.status, { ok: false, error: csrf.error });
    if (!checkRateLimit(req, "pilots", 10, 600_000)) {
      return sendJson(res, 429, { ok: false, error: "Too many demo requests from this network. Please try again shortly." });
    }

    try {
      const body = await readJsonBody(req, 8192);

      // Absorb automated bot submissions that populate the hidden honeypot field
      if (String(body.website || "").trim().length > 0) {
        return sendJson(res, 201, {
          ok: true,
          pilot: {
            refCode: `PAI-${new Date().getFullYear()}-0000`,
            schoolName: "Institutional Inquiry",
            location: "Verified",
            contactName: "Coordinator",
            contactEmail: "noreply@example.org",
            divisions: ["Middle (Years 7–9 / 6–8)"],
            curriculum: "British National / GCSE / A-Level",
            cohortSize: "60–150 students",
            objectives: "",
            createdAt: new Date().toISOString(),
          },
        });
      }

      const schoolName = sanitizePlainField(body.schoolName, 140);
      const location = sanitizePlainField(body.schoolLocation, 120);
      const contactName = sanitizePlainField(body.contactName, 120);
      const contactEmail = String(body.contactEmail || "").replace(/[\x00-\x20\x7F<>]/g, "").trim().slice(0, 160);
      const divisions = Array.isArray(body.divisions)
        ? body.divisions.slice(0, 5).map((d) => sanitizePlainField(d, 60)).filter(Boolean)
        : [];
      const curriculum = sanitizePlainField(body.curriculum || "CBSE / ICSE", 100);
      const cohortSize = sanitizePlainField(body.cohortSize || "60–150 students (Single grade)", 100);
      const objectives = sanitizePlainField(body.pilotGoals || "", 1000);

      if (schoolName.length < 2) return sendJson(res, 422, { ok: false, field: "schoolName", error: "School or trust name is required." });
      if (location.length < 2) return sendJson(res, 422, { ok: false, field: "schoolLocation", error: "City and country are required." });
      if (contactName.length < 2) return sendJson(res, 422, { ok: false, field: "contactName", error: "Your name and role are required." });
      if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,24}$/.test(contactEmail)) {
        return sendJson(res, 422, { ok: false, field: "contactEmail", error: "Enter a valid institutional email address." });
      }
      if (divisions.length === 0) {
        return sendJson(res, 422, { ok: false, field: "divisions", error: "Select at least one K–12 division." });
      }

      const refCode = `PAI-${new Date().getFullYear()}-${crypto.randomInt(1000, 9999)}`;
      const createdAt = new Date().toISOString();

      store.insertPilot({
        refCode,
        schoolName,
        location,
        contactName,
        contactEmail,
        divisionsText: divisions.join("; "),
        curriculum,
        cohortSize,
        objectives,
        createdAt,
      });

      const pilotRecord = {
        refCode,
        schoolName,
        location,
        contactName,
        contactEmail,
        divisions,
        curriculum,
        cohortSize,
        objectives,
        createdAt,
      };

      await forwardLeadWebhook(pilotRecord);

      return sendJson(res, 201, {
        ok: true,
        pilot: pilotRecord,
      });
    } catch (err) {
      const isClientErr = err.message === "Payload too large" || err.message === "Invalid JSON payload";
      return sendJson(res, 400, { ok: false, error: isClientErr ? err.message : "Unable to process submission." });
    }
  }

  if (pathname === "/api" || pathname.startsWith("/api/")) {
    return sendJson(res, 404, { ok: false, error: "API route not found." }, {}, isHead);
  }

  /* ------------------- STRICT ALLOWLISTED STATIC SERVER ------------------- */
  if (method !== "GET" && method !== "HEAD") {
    return sendJson(res, 405, { ok: false, error: "Method not allowed." }, { Allow: "GET, HEAD" }, isHead);
  }

  const normalizedRel = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  if (!ALLOWED_PUBLIC_ASSETS.has(normalizedRel)) {
    const ext = path.extname(normalizedRel).toLowerCase();
    return serve404(res, !ext || ext === ".html", isHead);
  }

  const target = path.resolve(ROOT, normalizedRel);
  if (!target.startsWith(ROOT + path.sep)) {
    return serve404(res, false, isHead);
  }

  fs.lstat(target, (statErr, stats) => {
    if (statErr || !stats.isFile() || stats.isSymbolicLink()) {
      return serve404(res, false, isHead);
    }
    const ext = path.extname(target).toLowerCase();
    const etag = `"${stats.size.toString(16)}-${Math.trunc(stats.mtimeMs).toString(16)}"`;
    const cacheHeader =
      ext === ".html"
        ? "no-cache"
        : "public, max-age=3600, stale-while-revalidate=86400";

    if (req.headers && req.headers["if-none-match"] === etag) {
      res.writeHead(304, {
        ...BASE_SECURITY_HEADERS,
        ETag: etag,
        "Cache-Control": cacheHeader,
      });
      res.end();
      return;
    }

    fs.readFile(target, (err, data) => {
      if (err) {
        return serve404(res, false, isHead);
      }
      const compressible =
        data.length > 512 &&
        (ext === ".html" ||
          ext === ".css" ||
          ext === ".js" ||
          ext === ".mjs" ||
          ext === ".svg" ||
          ext === ".json" ||
          ext === ".webmanifest" ||
          ext === ".xml" ||
          ext === ".txt");
      const acceptEnc = String((req.headers && req.headers["accept-encoding"]) || "");
      const useGzip = compressible && /\bgzip\b/i.test(acceptEnc);
      const outBuf = useGzip ? zlib.gzipSync(data, { level: 6 }) : data;

      const headers = {
        ...BASE_SECURITY_HEADERS,
        "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
        "Cache-Control": cacheHeader,
        ETag: etag,
        Vary: "Accept-Encoding",
      };
      if (useGzip) {
        headers["Content-Encoding"] = "gzip";
      }
      res.writeHead(200, headers);
      res.end(method === "HEAD" ? undefined : outBuf);
    });
  });
}

async function requestHandler(req, res) {
  try {
    await requestHandlerInner(req, res);
  } catch (_unexpected) {
    if (!res.headersSent) {
      sendJson(res, 500, { ok: false, error: "Internal server error." });
    } else if (!res.writableEnded) {
      res.end();
    }
  }
}

module.exports = {
  requestHandler,
  sendJson,
  readJsonBody,
  ALLOWED_PUBLIC_ASSETS,
  BASE_SECURITY_HEADERS,
};
