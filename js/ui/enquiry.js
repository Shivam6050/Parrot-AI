import { showToast, downloadFile } from "./motion.js?v=20261227.2";
const EMAIL_RE = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?\.[A-Za-z]{2,63}$/;
export function initEnquiry() {
  const form = document.getElementById("pilotForm");
  if (!form) return;
  const fields = document.getElementById("pilotFields"), submit = document.getElementById("submitPilotBtn"), status = document.getElementById("pilotSubmitStatus");
  const receipt = document.getElementById("pilotReceiptBox"), brief = document.getElementById("receiptBriefText");
  let enabled = false, sending = false, contactEmail = "60shivam50@gmail.com", attempt = null;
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
  function formatBrief(p) {
    return [`PARROT AI — SCHOOL DEMO ENQUIRY (${p.refCode})`, `Received: ${p.createdAt}`, `School: ${p.schoolName} (${p.location})`, `Contact: ${p.contactName} <${p.contactEmail}>`, `Grades: ${p.divisions.join("; ")}`, `Curriculum: ${p.curriculum}`, `Students: ${p.cohortSize}`, `Goals: ${p.objectives || "Not specified"}`, "This is an enquiry receipt, not a confirmed appointment."].join("\n");
  }
  function showBrief(p, received) {
    brief.textContent = formatBrief(p);
    input("receiptRefBadge").textContent = received ? `Received · ${p.refCode}` : "Unsent draft · Receipt not confirmed";
    input("receiptRefBadge").setAttribute("data-tier", received ? "Proficient" : "Developing");
    input("receiptTime").textContent = new Date(p.createdAt).toUTCString();
    const share = input("emailReceiptLink");
    share.href = `mailto:${contactEmail}?subject=${encodeURIComponent(`School demo enquiry — ${p.schoolName}`)}&body=${encodeURIComponent(brief.textContent)}`;
    share.textContent = "Email the Parrot AI team ↗";
    receipt.hidden = false;
  }
  const validators = { schoolName:[2,140],schoolLocation:[2,120],contactName:[2,120],contactEmail:[3,254],pilotGoals:[0,1000] };
  Object.keys(validators).forEach(id => input(id)?.addEventListener("input", () => error(id,"")));
  form.querySelectorAll('[name="divisions"]').forEach(el => el.addEventListener("change", () => error("divisions", "")));
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!enabled || sending) return;
    let first = null;
    const data = {};
    for (const [id,[min,max]] of Object.entries(validators)) {
      const value = input(id).value.trim(); data[id] = value;
      let message = value.length < min || value.length > max ? `Use ${min}–${max} characters.` : "";
      if (/[<>\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(value)) message = "Use plain text without HTML or control characters.";
      if (id === "contactEmail" && (!EMAIL_RE.test(value) || value.includes("..") || value.split("@")[0].length > 64)) message = "Enter a valid email address.";
      error(id, message); if (message && !first) first = input(id);
    }
    data.divisions = Array.from(form.querySelectorAll('[name="divisions"]:checked'), el => el.value).sort();
    error("divisions", data.divisions.length ? "" : "Select at least one grade group.");
    if (!data.divisions.length && !first) first = form.querySelector('[name="divisions"]');
    if (first) { first.focus(); return; }
    data.curriculum = input("curriculum").value; data.cohortSize = input("cohortSize").value; data.website = input("schoolWebsiteTrap").value;
    const snapshot = JSON.stringify(data);
    if (!attempt || attempt.snapshot !== snapshot) attempt = { snapshot, requestId: crypto.randomUUID() };
    const requestId = attempt.requestId;
    sending = true; submit.disabled = true; form.setAttribute("aria-busy", "true"); receipt.hidden = true;
    status.classList.remove("is-error"); status.textContent = "Sending your enquiry…";
    try {
      const {response,data:reply} = await boundedFetch("/api/pilots", { method:"POST",headers:{"Content-Type":"application/json","X-Parrot-Client":"web-v1"},body:JSON.stringify({...data,requestId}) });
      if (!response.ok || reply.ok !== true) {
        const rejected = new Error(reply.error || "The enquiry could not be accepted. Please retry."); rejected.field=reply.field; rejected.rejected=true; throw rejected;
      }
      const expectedRef = `PAI-${requestId.replace(/-/g,"").toUpperCase()}`;
      if (reply.pilot?.requestId !== requestId || reply.pilot?.refCode !== expectedRef || !Number.isFinite(Date.parse(reply.pilot?.createdAt))) throw new Error("Invalid acknowledgement");
      showBrief(reply.pilot,true);
      status.textContent = "Enquiry received. The team will contact you to arrange a time.";
      showToast("Enquiry received", "Your request is saved. An appointment has not been booked yet.");
      // Keep this identifier for accidental repeat clicks with unchanged details.
    } catch (failure) {
      status.classList.add("is-error");
      status.textContent = failure.rejected ? failure.message : "Receipt could not be confirmed. Your entries are still here. Retry with the same details or email the team.";
      if (failure.field && input(`err-${failure.field}`)) { error(failure.field,failure.message); input(failure.field)?.focus(); }
      if (!failure.rejected) showBrief({refCode:"UNSENT-DRAFT",createdAt:new Date().toISOString(),schoolName:data.schoolName,location:data.schoolLocation,contactName:data.contactName,contactEmail:data.contactEmail,divisions:data.divisions,curriculum:data.curriculum,cohortSize:data.cohortSize,objectives:data.pilotGoals},false);
    } finally { sending=false;submit.disabled=false;form.removeAttribute("aria-busy"); }
  });
  input("copyReceiptBtn")?.addEventListener("click", async () => {
    if (!brief.textContent) return;
    try { await navigator.clipboard.writeText(brief.textContent); showToast("Copied to clipboard", "Enquiry summary copied."); }
    catch { const selection=window.getSelection(),range=document.createRange();range.selectNodeContents(brief);selection.removeAllRanges();selection.addRange(range);showToast("Copy manually", "The summary is selected. Use Copy on your device."); }
  });
  input("downloadReceiptBtn")?.addEventListener("click", () => { if(brief.textContent)downloadFile("parrot-ai-enquiry.txt",brief.textContent,"text/plain"); });
  boundedFetch("/api/config",{},6000).then(({response,data}) => {
    if (!response.ok) throw Error("Configuration unavailable");
    if (EMAIL_RE.test(data.contactEmail)) contactEmail=data.contactEmail;
    document.querySelectorAll('[data-contact-email]').forEach(el=>{el.textContent=contactEmail;el.href=`mailto:${contactEmail}`});
    enabled = data.enquiriesEnabled === true && typeof crypto.randomUUID === "function";
    fields.disabled = !enabled;
    status.textContent = enabled ? "" : "Online enquiries are currently unavailable. Please email the team using the link above.";
  }).catch(() => { status.textContent="Online enquiries are currently unavailable. Please email the team using the link above."; });
}
