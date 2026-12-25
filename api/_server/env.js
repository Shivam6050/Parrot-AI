/* ==========================================================================
   PARROT AI — Zero-Dependency Local .env Loader
   Loads local .env variables (if present) without overriding existing env vars.
   ========================================================================== */

const fs = require("node:fs");
const path = require("node:path");

function loadDotEnv() {
  if (process.env.VERCEL) return;
  const envPath = path.resolve(__dirname, "..", "..", ".env");
  if (!fs.existsSync(envPath)) return;
  try {
    const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) continue;
      const eqIdx = line.indexOf("=");
      if (eqIdx <= 0) continue;
      const key = line.slice(0, eqIdx).trim();
      let val = line.slice(eqIdx + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (/^[A-Z0-9_]+$/i.test(key) && process.env[key] === undefined) {
        process.env[key] = val;
      }
    }
  } catch (_err) {
    // Ignore unreadable .env
  }
}

loadDotEnv();

module.exports = { loadDotEnv };
