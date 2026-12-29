import { showToast, downloadFile } from "./motion.js?v=20261229.2";
const EMAIL_RE = /^(?!\.)(?!.*\.\.)(?!.*\.@)[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/;
export function initEnquiry() {
  const form = document.getElementById("pilotForm");
  if (!form) return;
  const fields = document.getElementById("pilotFields"), submit = document.getElementById("submitPilotBtn"), status = document.getElementById("pilotSubmitStatus");
  const receipt = document.getElementById("pilotReceiptBox"), brief = document.getElementById("receiptBriefText");
  let preview = false, retryUntil = 0, enabled = false, sending = false, contactEmail = "60shivam50@gmail.com", attempt = null;
  const input = id => document.getElementById(id);
  function error(id, text) {
    const el = input(id), note = input(`err-${id}`);
    if (note) note.textContent = text;
    if (el) { if (text) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid"); }
  }
  async function boundedFetch(url, options, timeout = 15000) {
    const controller = new AbortController(), timer = setTimeout(() => controller.abort(), timeout);
    try { const response = await fetch(url, { ...options, signal: controller.signal, credentials: "same-origin" }); return { response, data: await response.json() }; }
    finally { clearTimeout(timer); }
  }
  function formatBrief(p, received) {
    return [`PARROT AI — SCHOOL DEMO ENQUIRY (${p.refCode})`, `${preview ? "Previewed" : received ? "Received" : "Attempted"}: ${p.createdAt}`, `School: ${p.schoolName} (${p.location})`, `Contact: ${p.contactName} <${p.contactEmail}>`, `Grades: ${p.divisions.join("; ")}`, `Curriculum: ${p.curriculum}`, `Students: ${p.cohortSize}`, `Goals: ${p.objectives || "Not specified"}`, preview ? "LOCAL SIMULATION. Nothing was submitted or saved." : received ? "This receipt does not confirm an appointment." : "UNCONFIRMED DRAFT. Check the request ID with the team before resubmitting."].join("\n");
  }
  function showBrief(p, received) {
    brief.textContent = formatBrief(p,received);
    input("receiptRefBadge").textContent = preview ? "Preview only · Nothing sent" : received ? `Received · ${p.refCode}` : "Unconfirmed draft";
    input("receiptRefBadge").setAttribute("data-tier", received ? "Proficient" : "Developing");
    input("receiptTime").textContent = new Date(p.createdAt).toUTCString();
    const share = input("emailReceiptLink");
    share.hidden = preview;
    share.href = `mailto:${contactEmail}?subject=${encodeURIComponent(`School demo enquiry — ${p.schoolName}`)}&body=${encodeURIComponent(brief.textContent)}`;
    share.textContent = "Email the Parrot AI team ↗";
    receipt.hidden = false;
  }
  const retry = input("retryConfig");
  function cooldown(seconds) {
    retryUntil = Date.now() + seconds*1000;
    const time = new Date(retryUntil).toLocaleString([], {dateStyle:"short",timeStyle:"medium"});
    status.textContent += ` Retry after ${time} or email the team below.`;
    setTimeout(() => {
      if (Date.now() < retryUntil) return;
      submit.disabled = false;
      status.textContent = "You may retry now.";
    },seconds*1000+50);
  }
  form.addEventListener("input", () => {
    receipt.hidden = true;
    brief.textContent = "";
    input("emailReceiptLink").removeAttribute("href");
    if (enabled && Date.now() >= retryUntil) status.textContent = "";
  });
  function focusError(el) {
    if (!el) return;
    const details = el.closest("details");
    if (details) details.open = true;
    el.focus();
  }
  const validators = { schoolName:[2,140],schoolLocation:[2,120],contactName:[2,120],contactEmail:[3,254],pilotGoals:[0,1000] };
  Object.keys(validators).forEach(id => input(id)?.addEventListener("input", () => error(id,"")));
  form.querySelectorAll('[name="divisions"]').forEach(el => el.addEventListener("change", () => error("divisions", "")));
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!enabled || sending || Date.now() < retryUntil) return;
    let first = null;
    const data = {};
    for (const [id,[min,max]] of Object.entries(validators)) {
      const value = input(id).value.trim(); data[id] = value;
      let message = id === "schoolLocation" && !value ? "" : value.length < min || value.length > max ? `Use ${min}–${max} characters.` : "";
      if (/[<>\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(value)) message = "Use plain text without HTML or control characters.";
      if (id === "contactEmail" && (!EMAIL_RE.test(value) || value.includes("..") || value.split("@")[0].length > 64)) message = "Enter a valid email address.";
      error(id, message); if (message && !first) first = input(id);
    }
    data.divisions = Array.from(form.querySelectorAll('[name="divisions"]:checked'), el => el.value).sort();
    error("divisions", data.divisions.length ? "" : "Select at least one grade group.");
    if (!data.divisions.length && !first) first = form.querySelector('[name="divisions"]');
    if (first) { focusError(first); return; }
    data.curriculum = input("curriculum").value; data.cohortSize = input("cohortSize").value; data.website = input("schoolWebsiteTrap").value;
    const snapshot = JSON.stringify(data);
    if (!attempt || attempt.snapshot !== snapshot) attempt = { snapshot, requestId: crypto.randomUUID() };
    const requestId = attempt.requestId;
    sending = true; fields.disabled = true; submit.disabled = true; form.setAttribute("aria-busy", "true"); receipt.hidden = true;
    status.classList.remove("is-error"); status.textContent = "Sending your enquiry…";
    try {
      const {response,data:reply} = await boundedFetch("/api/pilots", { method:"POST",headers:{"Content-Type":"application/json","X-Parrot-Client":"web-v1"},body:JSON.stringify({...data,requestId}) });
      if (!response.ok || reply.ok !== true) {
        const rejected = new Error(reply.error || "The enquiry could not be accepted. Please retry."); rejected.field=reply.field; rejected.rejected=true;
        if (response.status === 429) rejected.wait = Math.max(1,Math.min(86400,Number(response.headers.get("retry-after")) || 60));
        throw rejected;
      }
      const expectedRef = `PAI-${requestId.replace(/-/g,"").toUpperCase()}`;
      if (reply.pilot?.requestId !== requestId || reply.pilot?.refCode !== expectedRef || !Number.isFinite(Date.parse(reply.pilot?.createdAt))) throw new Error("Invalid acknowledgement");
      showBrief(reply.pilot,true);
      if (preview) {
        status.textContent = "Preview complete. Nothing was sent or saved.";
        return;
      }
      status.textContent = "Enquiry received. The team will contact you to arrange a time.";
      showToast("Enquiry received", "Your request is saved. An appointment has not been booked yet.");
      // Keep this identifier for accidental repeat clicks with unchanged details.
    } catch (failure) {
      status.classList.add("is-error");
      status.textContent = failure.rejected ? failure.message : "Receipt could not be confirmed. Your entries are still here. Retry with the same details or email the team.";
      fields.disabled = false;
      if (failure.wait) cooldown(failure.wait);
      if (failure.field && input(`err-${failure.field}`)) { error(failure.field,failure.message); focusError(input(failure.field)); }
      if (!failure.rejected) showBrief({refCode:`Request ID ${requestId}`,createdAt:new Date().toISOString(),schoolName:data.schoolName,location:data.schoolLocation || "Not specified",contactName:data.contactName,contactEmail:data.contactEmail,divisions:data.divisions,curriculum:data.curriculum,cohortSize:data.cohortSize,objectives:data.pilotGoals},false);
    } finally { sending=false;fields.disabled=!enabled;submit.disabled=Date.now()<retryUntil;form.removeAttribute("aria-busy"); }
  });
  input("copyReceiptBtn")?.addEventListener("click", async () => {
    if (!brief.textContent) return;
    try { await navigator.clipboard.writeText(brief.textContent); showToast("Copied to clipboard", "Enquiry summary copied."); }
    catch { const selection=window.getSelection(),range=document.createRange();range.selectNodeContents(brief);selection.removeAllRanges();selection.addRange(range);showToast("Copy manually", "The summary is selected. Use Copy on your device."); }
  });
  input("downloadReceiptBtn")?.addEventListener("click", () => { if(brief.textContent)downloadFile("parrot-ai-enquiry.txt",brief.textContent,"text/plain"); });
  async function loadSettings() {
    const fromRetry = document.activeElement === retry;
    retry.disabled = true;
    status.textContent = "Checking availability…";
    try {
      const {response,data} = await boundedFetch("/api/config",{},6000);
      if (!response.ok) throw Error("Configuration unavailable");
      if (EMAIL_RE.test(data.contactEmail)) contactEmail=data.contactEmail;
      document.querySelectorAll("[data-contact-email]").forEach(el => {
        el.textContent = contactEmail;
        el.href = `mailto:${contactEmail}`;
      });
      preview = data.preview === true;
      input("previewCaption").hidden = !preview;
      if (preview) {
        submit.querySelector("span").textContent = "Test enquiry";
        form.closest(".form-shell").querySelector(".form-shell__top p").textContent = "Local simulation. Use fictional details only. Nothing is sent to Parrot AI.";
      }
      enabled = data.enquiriesEnabled === true && typeof window.crypto?.randomUUID === "function";
    } catch { enabled = false; }
    fields.disabled = !enabled;
    status.textContent = enabled ? "" : "Online enquiries are currently unavailable. Retry or email the team below.";
    if (enabled && (fromRetry && document.activeElement === document.body || document.activeElement === form.closest(".form-shell").querySelector("h3"))) input("schoolName").focus({preventScroll:true});
    retry.hidden = enabled;
    retry.disabled = false;
  }
  retry.addEventListener("click",loadSettings);
  loadSettings();
}
