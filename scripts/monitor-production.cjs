"use strict";
const assert = require("node:assert/strict");
const { setTimeout: delay } = require("node:timers/promises");
const origin = "https://parrot-ai-mu.vercel.app";
async function probe(path, expectedStatus) {
  const response = await fetch(origin + path, { redirect: "error", signal: AbortSignal.timeout(15000), headers: { Accept: "application/json" } });
  assert.equal(response.status, 200, path + " returned HTTP " + response.status);
  const reader = response.body.getReader();
  const chunks = []; let size = 0;
  try {
    for (;;) { const { done, value } = await reader.read(); if (done) break; size += value.length; assert(size <= 8192, "Unexpectedly large health response"); chunks.push(Buffer.from(value)); }
  } finally { await reader.cancel().catch(() => {}); }
  const payload = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  assert.equal(payload.ok, true, path + " did not acknowledge health");
  assert.equal(payload.status, expectedStatus, path + " returned an unexpected state");
  console.log(path + ": " + expectedStatus);
}
async function run() {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try { await probe("/api/health", "alive"); await probe("/api/ready", "ready"); return; }
    catch (_error) { console.error("Production readiness attempt " + attempt + " failed."); if (attempt === 3) throw Error("Production readiness check failed after three attempts. Inspect the website, Vercel, and Google receiver."); await delay(5000); }
  }
}
run().catch(error => { console.error(error.message); process.exitCode = 1; });