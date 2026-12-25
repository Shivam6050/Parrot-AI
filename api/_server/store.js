/* ==========================================================================
   PARROT AI — Hardened Database Store (SQLite + Secure Delete + Memory Fallback)
   • Restricted 0600 file permissions & PRAGMA secure_delete = ON
   • PRAGMA trusted_schema = OFF
   • Parameterized prepared statements exclusively (zero SQL string interpolation)
   ========================================================================== */

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

// Suppress Node v22's noisy startup banner for built-in node:sqlite while keeping all real warnings intact
const originalEmitWarning = process.emitWarning;
process.emitWarning = function (warning, ...args) {
  const text = typeof warning === "string" ? warning : warning && warning.message;
  if (typeof text === "string" && text.includes("SQLite is an experimental feature")) {
    return;
  }
  return originalEmitWarning.call(this, warning, ...args);
};

const ROOT = path.resolve(__dirname, "..", "..");
const IS_VERCEL = Boolean(process.env.VERCEL);
const DB_PATH =
  process.env.DB_PATH ||
  (IS_VERCEL ? path.join(os.tmpdir(), "parrot.db") : path.join(ROOT, "parrot.db"));

function tightenDbPermissions(filePath) {
  try {
    if (fs.existsSync(filePath)) {
      fs.chmodSync(filePath, 0o600);
    }
  } catch (_err) {
    // Windows ACLs handle permissions natively when POSIX chmod is no-op
  }
}

function createStore() {
  try {
    const { DatabaseSync } = require("node:sqlite");
    const db = new DatabaseSync(DB_PATH);
    tightenDbPermissions(DB_PATH);

    db.exec(`
      PRAGMA trusted_schema = OFF;
      PRAGMA secure_delete = ON;
      PRAGMA foreign_keys = ON;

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
            "SELECT id, division, suggested_level, confidence, substr(response_text, 1, 80) AS preview, created_at FROM sandbox_evaluations ORDER BY id DESC LIMIT 6"
          )
          .all();
      },
      listOverrides() {
        return db.prepare("SELECT student_key, competency, level, verified, updated_at FROM teacher_overrides").all();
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
            "SELECT ref_code, school_name, location, contact_name, contact_email, divisions, curriculum, cohort_size, objectives, created_at FROM pilot_inquiries ORDER BY id DESC LIMIT 25"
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
        if (evals.length >= 200) evals.shift();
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
            preview: r.response_text.slice(0, 80),
            created_at: r.created_at,
          }));
      },
      listOverrides() {
        return Array.from(overrides.values()).map(({ teacher_note, ...safe }) => safe);
      },
      upsertOverride({ studentKey, competency, level, verified, teacherNote, updatedAt }) {
        if (overrides.size >= 100 && !overrides.has(studentKey)) return;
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
        return pilots.slice(-25).reverse();
      },
      insertPilot({ refCode, schoolName, location, contactName, contactEmail, divisionsText, curriculum, cohortSize, objectives, createdAt }) {
        if (pilots.length >= 500) pilots.shift();
        pilots.push({
          ref_code: refCode,
          school_name: schoolName,
          location,
          contact_name: contactName,
          contact_email: contactEmail,
          divisions: divisionsText,
          curriculum,
          cohort_size: cohortSize,
          objectives,
          created_at: createdAt,
        });
      },
    };
  }
}

const store = createStore();

module.exports = { store, createStore, ROOT, IS_VERCEL, DB_PATH };
