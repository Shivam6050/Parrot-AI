/* ==========================================================================
   PARROT AI — HTTP API & Static Asset Router
   Shared between local server (server.js) and Vercel serverless (api/index.js)
   ========================================================================== */

const fs = require("node:fs");
const path = require("node:path");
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

/* Lightweight Per-IP Sliding-Window Rate Limiter */
const rateBuckets = new Map();

function getClientIp(req) {
  const xff = req.headers && req.headers["x-forwarded-for"];
  if (typeof xff === "string" && xff.trim()) {
    return xff.split(",")[0].trim();
  }
  return (req.socket && req.socket.remoteAddress) || "127.0.0.1";
}

function checkRateLimit(req, bucketName, maxHits, windowMs) {
  const now = Date.now();
  const key = `${bucketName}:${getClientIp(req)}`;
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

/* Protect institutional demo leads & evaluation logs from public scraping in production */
function isAdminAuthorized(req) {
  const token = process.env.ADMIN_TOKEN;
  if (!token) {
    return !IS_VERCEL;
  }
  const auth = String((req.headers && req.headers.authorization) || "");
  const provided = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  const a = Buffer.from(provided);
  const b = Buffer.from(token);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex, nofollow",
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 32768) {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === "object" && !Buffer.isBuffer(req.body)) {
      return Promise.resolve(req.body);
    }
    const rawStr = Buffer.isBuffer(req.body) ? req.body.toString("utf8") : String(req.body);
    if (rawStr.length > maxBytes) return Promise.reject(new Error("Payload too large"));
    try {
      return Promise.resolve(rawStr ? JSON.parse(rawStr) : {});
    } catch (_e) {
      return Promise.reject(new Error("Invalid JSON payload"));
    }
  }

  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > maxBytes) {
        reject(new Error("Payload too large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (_e) {
        reject(new Error("Invalid JSON payload"));
      }
    });
    req.on("error", reject);
  });
}

async function forwardLeadWebhook(pilot) {
  const webhookUrl = process.env.LEAD_WEBHOOK_URL;
  if (!webhookUrl) return;
  try {
    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        source: "parrot-ai-landing-page",
        submittedAt: pilot.createdAt,
        pilot,
      }),
      signal: AbortSignal.timeout(3500),
    });
  } catch (_err) {
    // Non-blocking: local/serverless response still succeeds cleanly
  }
}

async function requestHandler(req, res) {
  const parsedUrl = new URL(req.url || "/", `http://${(req.headers && req.headers.host) || "127.0.0.1"}`);
  let pathname = decodeURIComponent(parsedUrl.pathname);
  if (pathname.length > 1) pathname = pathname.replace(/\/+$/, "");
  const routedSubpath = parsedUrl.searchParams.get("__route");
  if (routedSubpath && (pathname === "/api/index.js" || pathname === "/api/index")) {
    pathname = `/api/${routedSubpath.replace(/^\/+/, "").replace(/\/+$/, "")}`;
  }

  if (pathname === "/api/health" && req.method === "GET") {
    return sendJson(res, 200, {
      ok: true,
      engine: store.engineName,
      stats: store.getStats(),
    });
  }

  if (pathname === "/api/evaluate" && req.method === "POST") {
    if (!checkRateLimit(req, "evaluate", 45, 60_000)) {
      return sendJson(res, 429, { ok: false, error: "Too many evaluation requests. Please wait a moment." });
    }
    try {
      const body = await readJsonBody(req);
      const result = evaluateStudentResponse({
        division: body.division || "middle",
        promptTitle: body.promptTitle || "K-12 Explanation Task",
        text: body.text || "",
      });
      return sendJson(res, 200, { ok: true, evaluation: result });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  if (pathname === "/api/evaluations/recent" && req.method === "GET") {
    if (!isAdminAuthorized(req)) {
      return sendJson(res, 401, { ok: false, error: "Admin authorization required." });
    }
    return sendJson(res, 200, { ok: true, evaluations: store.recentEvaluations() });
  }

  if (pathname === "/api/overrides" && req.method === "GET") {
    return sendJson(res, 200, { ok: true, overrides: store.listOverrides() });
  }

  if (pathname === "/api/overrides" && req.method === "POST") {
    if (!checkRateLimit(req, "overrides", 45, 60_000)) {
      return sendJson(res, 429, { ok: false, error: "Too many approval updates. Please wait a moment." });
    }
    try {
      const body = await readJsonBody(req);
      const studentKey = String(body.studentKey || "").trim();
      const competency = String(body.competency || "").trim();
      const level = String(body.level || "").trim();
      const verified = body.verified ? 1 : 0;
      const teacherNote = String(body.teacherNote || "").trim().slice(0, 500);

      if (!studentKey || !competency || !["Emerging", "Developing", "Proficient", "Advanced"].includes(level)) {
        return sendJson(res, 400, { ok: false, error: "Valid studentKey, competency, and rubric level required." });
      }

      const now = new Date().toISOString();
      store.upsertOverride({ studentKey, competency, level, verified, teacherNote, updatedAt: now });
      return sendJson(res, 200, {
        ok: true,
        saved: { studentKey, competency, level, verified: Boolean(verified), teacherNote, updatedAt: now },
      });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  if (pathname === "/api/pilots" && req.method === "GET") {
    if (!isAdminAuthorized(req)) {
      return sendJson(res, 401, { ok: false, error: "Admin authorization required." });
    }
    const rows = store.listPilots();
    return sendJson(res, 200, { ok: true, count: rows.length, pilots: rows });
  }

  if (pathname === "/api/pilots" && req.method === "POST") {
    if (!checkRateLimit(req, "pilots", 12, 600_000)) {
      return sendJson(res, 429, { ok: false, error: "Too many demo requests from this network. Please try again shortly." });
    }
    try {
      const body = await readJsonBody(req);

      // Silently absorb automated bot submissions that populate the hidden honeypot field
      if (String(body.website || "").trim().length > 0) {
        return sendJson(res, 201, {
          ok: true,
          pilot: {
            refCode: `PAI-${new Date().getFullYear()}-0000`,
            schoolName: String(body.schoolName || "School"),
            location: String(body.schoolLocation || ""),
            contactName: String(body.contactName || ""),
            contactEmail: String(body.contactEmail || ""),
            divisions: ["Middle (Years 7–9 / 6–8)"],
            curriculum: "British National / GCSE / A-Level",
            cohortSize: "60–150 students",
            objectives: "",
            createdAt: new Date().toISOString(),
          },
        });
      }

      const schoolName = String(body.schoolName || "").trim();
      const location = String(body.schoolLocation || "").trim();
      const contactName = String(body.contactName || "").trim();
      const contactEmail = String(body.contactEmail || "").trim();
      const divisions = Array.isArray(body.divisions) ? body.divisions.map((d) => String(d).trim()).filter(Boolean) : [];
      const curriculum = String(body.curriculum || "British National / GCSE / A-Level").trim();
      const cohortSize = String(body.cohortSize || "60–150 students").trim();
      const objectives = String(body.pilotGoals || "").trim().slice(0, 1200);

      if (schoolName.length < 2) return sendJson(res, 422, { ok: false, field: "schoolName", error: "School or trust name is required." });
      if (location.length < 2) return sendJson(res, 422, { ok: false, field: "schoolLocation", error: "City and country are required." });
      if (contactName.length < 2) return sendJson(res, 422, { ok: false, field: "contactName", error: "Your name and role are required." });
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contactEmail)) {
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
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  if (pathname.startsWith("/api/")) {
    return sendJson(res, 404, { ok: false, error: "API route not found" });
  }

  const safeRel = path.normalize(pathname).replace(/^(\.\.[/\\])+/, "");
  const target = path.join(ROOT, safeRel === "/" || safeRel === "\\" ? "index.html" : safeRel);

  if (!target.startsWith(ROOT) || path.basename(target) === "parrot.db") {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Forbidden");
    return;
  }

  fs.readFile(target, (err, data) => {
    if (err) {
      const reqExt = path.extname(target).toLowerCase();
      if (!reqExt || reqExt === ".html") {
        fs.readFile(path.join(ROOT, "404.html"), (e404, html404) => {
          if (!e404 && html404) {
            res.writeHead(404, {
              "Content-Type": "text/html; charset=utf-8",
              "Cache-Control": "no-cache",
            });
            res.end(html404);
            return;
          }
          res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
          res.end("Not found");
        });
        return;
      }
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }
    const ext = path.extname(target).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
      "Cache-Control": "no-cache",
    });
    res.end(data);
  });
}

module.exports = { requestHandler, sendJson, readJsonBody };
