/* ==========================================================================
   PARROT AI — Method 2 Admin CLI Lead Inspector & CSV Exporter
   Usage:
     node scripts/check-leads.js              -> Fetches leads from local server (http://127.0.0.1:4173)
     node scripts/check-leads.js --live       -> Fetches leads from live Vercel deployment
     node scripts/check-leads.js --live --csv -> Also exports leads to leads-export.csv (gitignored)
   Reads ADMIN_TOKEN and PARROT_LIVE_URL automatically from `.env` or environment.
   ========================================================================== */

require("../api/_server/env");
const fs = require("node:fs");
const path = require("node:path");

const args = process.argv.slice(2);
const isLive = args.includes("--live");
const exportCsv = args.includes("--csv");
const urlFlagIdx = args.indexOf("--url");

const baseUrl =
  urlFlagIdx !== -1 && args[urlFlagIdx + 1]
    ? args[urlFlagIdx + 1].replace(/\/+$/, "")
    : isLive
    ? (process.env.PARROT_LIVE_URL || "https://parrot-ai-mu.vercel.app").replace(/\/+$/, "")
    : `http://127.0.0.1:${Number(process.env.PORT) || 4173}`;

const token = String(process.env.ADMIN_TOKEN || "").trim();

if (token.length < 16) {
  console.error(
    "ERROR: ADMIN_TOKEN is missing or shorter than 16 characters.\n" +
      "1. Copy `.env.example` to `.env`\n" +
      "2. Set a strong ADMIN_TOKEN (same value as in Vercel Environment Variables)\n" +
      "3. Re-run: node scripts/check-leads.js"
  );
  process.exit(1);
}

function csvCell(val) {
  let s = String(val === undefined || val === null ? "" : val).replace(/\r?\n/g, " ");
  if (/^[=+\-@]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

(async () => {
  try {
    const res = await fetch(`${baseUrl}/api/pilots`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (res.status === 401) {
      console.error(`401 Unauthorized from ${baseUrl}/api/pilots — check that your ADMIN_TOKEN matches.`);
      process.exit(1);
    }
    if (!res.ok) {
      console.error(`Request failed with HTTP ${res.status} from ${baseUrl}/api/pilots`);
      process.exit(1);
    }

    const data = await res.json();
    const pilots = Array.isArray(data.pilots) ? data.pilots : [];

    console.log(`\n=== Parrot AI Demo Session Leads (${pilots.length} found on ${baseUrl}) ===\n`);
    if (pilots.length === 0) {
      console.log("No school demo requests recorded in this instance yet.");
      return;
    }

    pilots.forEach((p, idx) => {
      console.log(
        `[${idx + 1}] ${p.ref_code}  |  ${p.created_at}\n` +
          `    School:     ${p.school_name} (${p.location})\n` +
          `    Contact:    ${p.contact_name} <${p.contact_email || "n/a"}>\n` +
          `    Divisions:  ${p.divisions}\n` +
          `    Curriculum: ${p.curriculum}  |  Cohort: ${p.cohort_size}\n` +
          (p.objectives ? `    Goals:      ${p.objectives}\n` : "")
      );
    });

    if (exportCsv) {
      const outPath = path.resolve(__dirname, "..", "leads-export.csv");
      const header = [
        "ref_code",
        "created_at",
        "school_name",
        "location",
        "contact_name",
        "contact_email",
        "divisions",
        "curriculum",
        "cohort_size",
        "objectives",
      ];
      const rows = [
        header.join(","),
        ...pilots.map((p) => header.map((k) => csvCell(p[k])).join(",")),
      ];
      fs.writeFileSync(outPath, rows.join("\n"), { encoding: "utf8", mode: 0o600 });
      console.log(`Saved CSV export to: ${outPath}`);
    }
  } catch (err) {
    console.error(`Could not connect to ${baseUrl}: ${err.message}`);
    process.exit(1);
  }
})();
