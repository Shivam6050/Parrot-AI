/* ==========================================================================
   PARROT AI — Full-Stack Node.js + Built-in SQLite Server (v3 Elevated)
   Endpoints:
   • GET  /api/health              -> Server & SQLite telemetry counters
   • POST /api/evaluate            -> Criterion rubric + 4-dimension sub-meters
   • GET  /api/evaluations/recent  -> Recent live sandbox evaluations from SQLite
   • GET  /api/overrides           -> Persisted educator rubric approvals & overrides
   • POST /api/overrides           -> Persist educator override / coaching note
   • GET  /api/pilots              -> Persisted school pilot inquiries
   • POST /api/pilots              -> Validate & store school pilot inquiry
   ========================================================================== */

const http = require("node:http");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const crypto = require("node:crypto");
const { execFile } = require("node:child_process");

const PORT = Number(process.env.PORT) || 4173;
const HOST = process.env.HOST || "127.0.0.1";
const ROOT = __dirname;
const IS_VERCEL = Boolean(process.env.VERCEL);
const DB_PATH = process.env.DB_PATH || (IS_VERCEL ? path.join(os.tmpdir(), "parrot.db") : path.join(ROOT, "parrot.db"));

/* --------------------------------------------------------------------------
   1. INITIALIZE SQLITE DATABASE (WITH SERVERLESS FALLBACK)
   -------------------------------------------------------------------------- */
function createStore() {
  try {
    const { DatabaseSync } = require("node:sqlite");
    const db = new DatabaseSync(DB_PATH);

    db.exec(`
      CREATE TABLE IF NOT EXISTS pilot_inquiries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ref_code TEXT NOT NULL UNIQUE,
        school_name TEXT NOT NULL,
        location TEXT NOT NULL,
        contact_name TEXT NOT NULL,
        contact_email TEXT NOT NULL,
        divisions TEXT NOT NULL,
        curriculum TEXT NOT NULL,
        cohort_size TEXT NOT NULL,
        objectives TEXT,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS teacher_overrides (
        student_key TEXT PRIMARY KEY,
        competency TEXT NOT NULL,
        level TEXT NOT NULL,
        verified INTEGER NOT NULL DEFAULT 0,
        teacher_note TEXT,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS sandbox_evaluations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        division TEXT NOT NULL,
        prompt_title TEXT NOT NULL,
        response_text TEXT NOT NULL,
        suggested_level TEXT NOT NULL,
        confidence INTEGER NOT NULL,
        created_at TEXT NOT NULL
      );
    `);

    return {
      engineName: IS_VERCEL ? "Parrot AI Serverless Node.js + SQLite" : "Parrot AI Full-Stack Node.js + SQLite",
      getStats() {
        return {
          pilotCount: db.prepare("SELECT COUNT(*) AS count FROM pilot_inquiries").get().count,
          evalCount: db.prepare("SELECT COUNT(*) AS count FROM sandbox_evaluations").get().count,
          overrideCount: db.prepare("SELECT COUNT(*) AS count FROM teacher_overrides").get().count,
        };
      },
      insertEvaluation({ division, promptTitle, responseText, level, confidence, createdAt }) {
        db.prepare(`
          INSERT INTO sandbox_evaluations (division, prompt_title, response_text, suggested_level, confidence, created_at)
          VALUES (?, ?, ?, ?, ?, ?)
        `).run(division, promptTitle, responseText, level, confidence, createdAt);
      },
      recentEvaluations() {
        return db
          .prepare(
            "SELECT id, division, suggested_level, confidence, substr(response_text, 1, 90) AS preview, created_at FROM sandbox_evaluations ORDER BY id DESC LIMIT 6"
          )
          .all();
      },
      listOverrides() {
        return db.prepare("SELECT * FROM teacher_overrides").all();
      },
      upsertOverride({ studentKey, competency, level, verified, teacherNote, updatedAt }) {
        db.prepare(`
          INSERT INTO teacher_overrides (student_key, competency, level, verified, teacher_note, updated_at)
          VALUES (?, ?, ?, ?, ?, ?)
          ON CONFLICT(student_key) DO UPDATE SET
            competency = excluded.competency,
            level = excluded.level,
            verified = excluded.verified,
            teacher_note = excluded.teacher_note,
            updated_at = excluded.updated_at
        `).run(studentKey, competency, level, verified, teacherNote, updatedAt);
      },
      listPilots() {
        return db
          .prepare(
            "SELECT ref_code, school_name, location, contact_name, divisions, curriculum, cohort_size, created_at FROM pilot_inquiries ORDER BY id DESC LIMIT 15"
          )
          .all();
      },
      insertPilot({ refCode, schoolName, location, contactName, contactEmail, divisionsText, curriculum, cohortSize, objectives, createdAt }) {
        db.prepare(`
          INSERT INTO pilot_inquiries (ref_code, school_name, location, contact_name, contact_email, divisions, curriculum, cohort_size, objectives, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(refCode, schoolName, location, contactName, contactEmail, divisionsText, curriculum, cohortSize, objectives, createdAt);
      },
    };
  } catch (_err) {
    const pilots = [];
    const evals = [];
    const overrides = new Map();
    let evalId = 1;
    return {
      engineName: "Parrot AI Serverless Node.js Engine",
      getStats() {
        return { pilotCount: pilots.length, evalCount: evals.length, overrideCount: overrides.size };
      },
      insertEvaluation({ division, promptTitle, responseText, level, confidence, createdAt }) {
        evals.push({
          id: evalId++,
          division,
          prompt_title: promptTitle,
          response_text: responseText,
          suggested_level: level,
          confidence,
          created_at: createdAt,
        });
      },
      recentEvaluations() {
        return evals
          .slice(-6)
          .reverse()
          .map((r) => ({
            id: r.id,
            division: r.division,
            suggested_level: r.suggested_level,
            confidence: r.confidence,
            preview: r.response_text.slice(0, 90),
            created_at: r.created_at,
          }));
      },
      listOverrides() {
        return Array.from(overrides.values());
      },
      upsertOverride({ studentKey, competency, level, verified, teacherNote, updatedAt }) {
        overrides.set(studentKey, {
          student_key: studentKey,
          competency,
          level,
          verified,
          teacher_note: teacherNote,
          updated_at: updatedAt,
        });
      },
      listPilots() {
        return pilots.slice(-15).reverse();
      },
      insertPilot({ refCode, schoolName, location, contactName, divisionsText, curriculum, cohortSize, createdAt }) {
        pilots.push({
          ref_code: refCode,
          school_name: schoolName,
          location,
          contact_name: contactName,
          divisions: divisionsText,
          curriculum,
          cohort_size: cohortSize,
          created_at: createdAt,
        });
      },
    };
  }
}

const store = createStore();

/* --------------------------------------------------------------------------
   2. CRITERION-REFERENCED COMMUNICATION EVALUATION ENGINE
   Returns transparent 4-tier placement + 4 observable discourse sub-meters
   -------------------------------------------------------------------------- */
const CAUSAL_MARKERS = [
  "because",
  "therefore",
  "consequently",
  "as a result",
  "since",
  "so that",
  "leads to",
  "causes",
  "due to",
  "which means",
];

const STRUCTURE_MARKERS = [
  "first",
  "second",
  "firstly",
  "secondly",
  "additionally",
  "furthermore",
  "moreover",
  "finally",
  "in conclusion",
  "for example",
  "for instance",
  "specifically",
];

const COUNTERPOINT_MARKERS = [
  "however",
  "although",
  "while",
  "on the other hand",
  "nevertheless",
  "despite",
  "whereas",
  "even though",
  "some argue",
  "critics",
];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function evaluateStudentResponse({ division = "middle", promptTitle = "Structured Explanation", text = "" }) {
  const clean = String(text || "").trim().replace(/\s+/g, " ");
  const words = clean ? clean.split(" ") : [];
  const wordCount = words.length;
  const sentences = clean
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const sentenceCount = sentences.length;
  const lower = clean.toLowerCase();

  const minWordsByDivision = { primary: 16, middle: 24, senior: 32 };
  const minWords = minWordsByDivision[division] || 22;

  const foundCausal = CAUSAL_MARKERS.filter((m) => lower.includes(m));
  const foundStructure = STRUCTURE_MARKERS.filter((m) => lower.includes(m));
  const foundCounter = COUNTERPOINT_MARKERS.filter((m) => lower.includes(m));
  const andThenCount = (lower.match(/\band then\b/g) || []).length;
  const casualFillers = (lower.match(/\b(super great|tons of|stuff|kinda|sorta|whatever)\b/g) || []).length;

  // Epistemic Honesty Guardrail: Insufficient Evidence Check
  if (wordCount < minWords) {
    const suffPct = clamp(Math.round((wordCount / minWords) * 55), 8, 55);
    return {
      sufficient: false,
      level: "Insufficient Evidence",
      confidence: 42,
      wordCount,
      sentenceCount,
      highlightedHtml: escapeHtml(clean || "No response provided."),
      subMeters: [
        { label: "Sample Sufficiency", pct: suffPct },
        { label: "Structural Signposting", pct: foundStructure.length ? 45 : 18 },
        { label: "Causal Reasoning", pct: foundCausal.length ? 52 : 20 },
        { label: "Perspective & Register", pct: 25 },
      ],
      strengths: [
        wordCount > 0
          ? `Captured an initial ${wordCount}-word attempt.`
          : "Ready to capture initial student response.",
      ],
      gaps: [
        `Sample length (${wordCount} words) is below the ${minWords}-word minimum required for reliable ${division} rubric placement.`,
      ],
      observation: `Parrot AI withholds rubric labelling when evidence is too brief. Prompt the learner for 2–3 connected sentences explaining 'why' and 'for example'.`,
      weeklyPlan: [
        "Roadmap Step 1: Guided 3-part sentence starter (Claim → Because → Example).",
        "Loop Step 2: Low-stakes 45-second re-sample with planning checklist before rubric placement.",
      ],
      signals: { causal: foundCausal, structure: foundStructure, counterpoint: foundCounter },
    };
  }

  let rubricPoints = 1; // Emerging
  if (foundCausal.length >= 1 && sentenceCount >= 2) rubricPoints += 1; // Developing
  if (
    (foundStructure.length >= 1 && foundCausal.length >= 1 && sentenceCount >= 3) ||
    (foundCausal.length >= 2 && wordCount >= minWords * 1.4)
  ) {
    rubricPoints += 1; // Proficient
  }
  if (
    foundCounter.length >= 1 &&
    foundStructure.length >= 1 &&
    foundCausal.length >= 1 &&
    casualFillers === 0 &&
    andThenCount <= 1 &&
    sentenceCount >= 3
  ) {
    rubricPoints += 1; // Advanced
  }

  if (andThenCount >= 2 && rubricPoints > 2) rubricPoints = 2;

  const clampedIdx = clamp(rubricPoints, 1, 4) - 1;
  const levels = ["Emerging", "Developing", "Proficient", "Advanced"];
  const level = levels[clampedIdx];

  // Sub-meter percentages for smooth UI bars (transparently derived from rubric signals)
  const sufficiencyMeter = clamp(65 + Math.round((wordCount / (minWords * 1.8)) * 33), 68, 98);
  const structureMeter = clamp(
    32 + foundStructure.length * 24 + Math.min(2, sentenceCount) * 10 - andThenCount * 14,
    24,
    97
  );
  const causalMeter = clamp(30 + foundCausal.length * 28 + (sentenceCount >= 3 ? 12 : 0), 26, 98);
  const nuanceMeter = clamp(
    34 + foundCounter.length * 34 + (casualFillers === 0 ? 14 : -12),
    24,
    96
  );

  let highlightedHtml = escapeHtml(clean);
  const allMatchedMarkers = [...foundCounter, ...foundStructure, ...foundCausal].sort(
    (a, b) => b.length - a.length
  );
  allMatchedMarkers.slice(0, 7).forEach((marker) => {
    const escapedMarker = marker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`\\b(${escapedMarker})\\b`, "gi");
    highlightedHtml = highlightedHtml.replace(re, "<mark>$1</mark>");
  });

  const strengths = [];
  const gaps = [];

  if (sentenceCount >= 3) {
    strengths.push(`Sustained multi-sentence structure (${sentenceCount} sentences, ${wordCount} words).`);
  } else {
    gaps.push("Expand single-block thoughts into distinct opening, supporting, and closing sentences.");
  }

  if (foundCausal.length > 0) {
    strengths.push(`Demonstrates explicit causal reasoning (${foundCausal.slice(0, 3).map((s) => `"${s}"`).join(", ")}).`);
  } else {
    gaps.push("Assertions are stated without explicit causal connectors ('because', 'therefore', 'as a result').");
  }

  if (foundStructure.length > 0) {
    strengths.push(`Uses clear organizational signposting (${foundStructure.slice(0, 3).map((s) => `"${s}"`).join(", ")}).`);
  } else {
    gaps.push("Add structural signposts ('First', 'For example', 'Finally') so listeners can track the sequence.");
  }

  if (foundCounter.length > 0) {
    strengths.push(`Integrates nuance or counter-perspective (${foundCounter.slice(0, 2).map((s) => `"${s}"`).join(", ")}).`);
  } else if (division !== "primary") {
    gaps.push("Acknowledge and address one reasonable counterpoint ('Although...', 'However...').");
  }

  if (andThenCount >= 2) {
    gaps.push(`Relies on repetitive "and then" chaining (${andThenCount}x) rather than precise transitions.`);
  }
  if (casualFillers > 0) {
    gaps.push("Contains informal intensifiers; calibrate register for academic precision.");
  }

  const confidence = clamp(76 + Math.min(14, Math.floor(wordCount / 5)) + (sentenceCount >= 3 ? 6 : 0), 74, 96);

  const observation =
    strengths.length > 0 && gaps.length > 0
      ? `${strengths[0]} Priority next step: ${gaps[0]}`
      : strengths.length > 0
      ? `${strengths[0]} Ready for higher-complexity audience adaptation prompts.`
      : gaps[0];

  const weeklyPlan = [];
  if (foundStructure.length === 0 || andThenCount >= 2) {
    weeklyPlan.push("Roadmap Focus: 60-second Signpost & Sequence scaffold (Opening Claim → Mechanism → Concrete Example).");
  } else {
    weeklyPlan.push("Roadmap Focus: Precision compression practice—deliver core thesis clearly in the first 15 words.");
  }
  if (foundCounter.length === 0) {
    weeklyPlan.push("Next Loop Milestone: Counter-perspective framing ('While some argue X, evidence shows Y') followed by comparable reassessment.");
  } else {
    weeklyPlan.push("Next Loop Milestone: Dual-register adaptation followed by comparable reassessment to verify transfer.");
  }

  try {
    store.insertEvaluation({
      division,
      promptTitle,
      responseText: clean.slice(0, 2000),
      level,
      confidence,
      createdAt: new Date().toISOString(),
    });
  } catch (_err) {
    // Non-blocking audit insert
  }

  return {
    sufficient: true,
    level,
    confidence,
    wordCount,
    sentenceCount,
    highlightedHtml,
    subMeters: [
      { label: "Sample Sufficiency", pct: sufficiencyMeter },
      { label: "Structural Signposting", pct: structureMeter },
      { label: "Causal Reasoning", pct: causalMeter },
      { label: "Perspective & Register", pct: nuanceMeter },
    ],
    strengths,
    gaps,
    observation,
    weeklyPlan,
    signals: {
      causal: foundCausal,
      structure: foundStructure,
      counterpoint: foundCounter,
    },
  };
}

/* --------------------------------------------------------------------------
   3. HTTP HELPERS & ROUTER
   -------------------------------------------------------------------------- */
const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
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

async function requestHandler(req, res) {
  const parsedUrl = new URL(req.url || "/", `http://${req.headers.host || "127.0.0.1"}`);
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
    return sendJson(res, 200, { ok: true, evaluations: store.recentEvaluations() });
  }

  if (pathname === "/api/overrides" && req.method === "GET") {
    return sendJson(res, 200, { ok: true, overrides: store.listOverrides() });
  }

  if (pathname === "/api/overrides" && req.method === "POST") {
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
    const rows = store.listPilots();
    return sendJson(res, 200, { ok: true, count: rows.length, pilots: rows });
  }

  if (pathname === "/api/pilots" && req.method === "POST") {
    try {
      const body = await readJsonBody(req);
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

      return sendJson(res, 201, {
        ok: true,
        pilot: {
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
        },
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

const server = http.createServer(requestHandler);

if (require.main === module) {
  server.listen(PORT, HOST, () => {
    const url = `http://${HOST === "0.0.0.0" ? "127.0.0.1" : HOST}:${PORT}`;
    console.log(`Parrot AI Full-Stack Server running at ${url}`);
    if (process.argv.includes("--open") && process.platform === "win32") {
      execFile("cmd.exe", ["/c", "start", "", url], { windowsHide: true });
    }
  });
}

module.exports = { server, requestHandler, evaluateStudentResponse };
