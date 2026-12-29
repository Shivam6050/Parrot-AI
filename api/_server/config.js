"use strict";
const DEFAULT_CONTACT = "60shivam50@gmail.com";
const EMAIL_RE = /^(?!\.)(?!.*\.\.)(?!.*\.@)[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/;
function strongSecret(value) {
  return typeof value === "string" && value.length >= 32 && !/replace|example|changeme|your[-_ ]|placeholder/i.test(value);
}
function googleWebhookUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === "https:" && u.hostname === "script.google.com" && !u.port && !u.username && !u.password && !u.search && !u.hash && /^\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(u.pathname);
  } catch { return false; }
}
function loadConfig(env = process.env) {
  const production = env.NODE_ENV === "production" || Boolean(env.VERCEL);
  const originText = env.PUBLIC_ORIGIN || (env.VERCEL_ENV === "preview" && env.VERCEL_URL ? `https://${env.VERCEL_URL}` : "");
  let origin = "";
  try {
    const u = new URL(originText);
    if (u.origin === originText.replace(/\/$/, "") && !u.username && !u.password && (u.protocol === "https:" || (!production && u.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(u.hostname)))) origin = u.origin;
  } catch { /* An unset origin keeps collection disabled. */ }
  const retentionDays = Number(env.LEAD_RETENTION_DAYS || 90);
  const contactEmail = env.PUBLIC_CONTACT_EMAIL || DEFAULT_CONTACT;
  const controllerName = (env.PUBLIC_CONTROLLER_NAME || "Parrot AI").trim();
  const webhookUrl = env.LEAD_WEBHOOK_URL || "";
  const webhookSecret = env.LEAD_WEBHOOK_SECRET || "";
  const issues = [];
  if (env.ENQUIRIES_ENABLED !== "1") issues.push("ENQUIRIES_ENABLED");
  if (!origin) issues.push("PUBLIC_ORIGIN");
  if (!googleWebhookUrl(webhookUrl)) issues.push("LEAD_WEBHOOK_URL");
  if (!strongSecret(webhookSecret)) issues.push("LEAD_WEBHOOK_SECRET");
  if (!EMAIL_RE.test(contactEmail)) issues.push("PUBLIC_CONTACT_EMAIL");
  if (!controllerName || controllerName.length > 160 || /[<>\x00-\x1f]/.test(controllerName)) issues.push("PUBLIC_CONTROLLER_NAME");
  if (!Number.isInteger(retentionDays) || retentionDays < 1 || retentionDays > 365) issues.push("LEAD_RETENTION_DAYS");
  return Object.freeze({ production, origin, webhookUrl, webhookSecret, contactEmail, controllerName,
    retentionDays, enabled: issues.length === 0, issues, adminToken: strongSecret(env.ADMIN_TOKEN) ? env.ADMIN_TOKEN : "" });
}
module.exports = { loadConfig, strongSecret, googleWebhookUrl, EMAIL_RE };
