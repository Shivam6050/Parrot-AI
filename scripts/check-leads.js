"use strict";
const fs = require("node:fs");
const path = require("node:path");
const LIVE = "https://parrot-ai-mu.vercel.app";
const columns = ["ref_code","created_at","school_name","location","contact_name","contact_email","divisions","curriculum","cohort_size","objectives"];

function destination(args,env) {
  const live = args.includes("--live");
  const index = args.indexOf("--url");
  const value = index < 0 ? (live ? env.PARROT_LIVE_URL || LIVE : `http://127.0.0.1:${Number(env.PORT)||4173}`) : args[index+1];
  const url = new URL(value);
  const allowed = live ? url.origin === LIVE : url.protocol === "http:" && ["127.0.0.1","localhost","[::1]"].includes(url.hostname);
  if (!allowed || url.username || url.password || value.replace(/\/$/, "") !== url.origin) throw Error("Unapproved admin destination");
  return url.origin;
}
function csvCell(value) {
  let s = String(value ?? "").replace(/[\x00-\x1f\x7f]/g," ");
  if (/^\s*[=+\-@＝＋－＠]/u.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g,'""') + '"';
}
function outputPath(args) {
  const index = args.indexOf("--output");
  const value = index < 0 ? "" : args[index+1] || "";
  if (!path.isAbsolute(value) || !/\.csv$/i.test(value) || !args.includes("--include-personal-data")) {
    throw Error("Provide --include-personal-data --output with an absolute private .csv path");
  }
  const folder = fs.realpathSync(path.dirname(value));
  const relative = path.relative(fs.realpathSync(path.resolve(__dirname,"..")),folder);
  if ((!path.isAbsolute(relative) && relative !== ".." && !relative.startsWith(".."+path.sep)) ||
      /(?:^|[\\/])(?:OneDrive[^\\/]*|Dropbox|Google Drive|iCloud Drive)(?:[\\/]|$)/i.test(folder) ||
      folder.startsWith("\\\\") || (process.platform === "win32" && /:/.test(path.basename(value)))) {
    throw Error("Choose a private folder outside the checkout and shared or synced drives");
  }
  return path.join(folder,path.basename(value));
}
async function main(args,env) {
  const base = destination(args,env);
  const file = args.includes("--csv") ? outputPath(args) : null;
  const token = String(env.ADMIN_TOKEN || "").trim();
  if (token.length < 32) throw Error("Configure ADMIN_TOKEN");
  const res = await fetch(base+"/api/pilots",{
    headers:{Authorization:"Bearer "+token},redirect:"error",signal:AbortSignal.timeout(15000)
  });
  if (!res.ok) throw Error("Failed to list enquiries");
  const data = await res.json();
  if (!data.ok || !Array.isArray(data.pilots) || data.pilots.length > 25) throw Error("Invalid response");
  console.log(`Newest 25 unexpired enquiries only. Returned ${data.pilots.length}.${data.hasMore || (data.hasMore == null && data.pilots.length===25) ? " Check the private Sheet for older records." : ""}`);
  if (file) {
    const lines = [columns.join(","), ...data.pilots.map(row=>columns.map(key=>csvCell(row[key])).join(","))];
    fs.writeFileSync(file,lines.join("\r\n"),{encoding:"utf8",flag:"wx",mode:0o600});
    console.log("Private CSV created. Apply the original deletion deadlines to this copy.");
  }
}
if (require.main === module) {
  require("../api/_server/env");
  main(process.argv.slice(2),process.env).catch(()=>{
    console.error("Admin request failed. Check the approved origin, token and connection. CSV requires --include-personal-data --output with a new absolute private .csv path outside the repository and synced drives.");
    process.exitCode=1;
  });
}
module.exports={destination,outputPath,csvCell};
