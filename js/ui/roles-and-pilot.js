/* ==========================================================================
   PARROT AI — School Role Views, CSV Export (#roles) & Demo Booking (#pilot)
   ========================================================================== */

import { animatePanel, syncSlidingSegment, showToast, downloadFile } from "./motion.js";

export function initRolesAndPilot() {
const roleBtns = Array.from(document.querySelectorAll("[data-role]"));
roleBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    roleBtns.forEach((b) => {
      const active = b === btn;
      b.setAttribute("aria-selected", String(active));
      const panel = document.getElementById(b.getAttribute("aria-controls"));
      if (panel) {
        panel.hidden = !active;
        if (active) animatePanel(panel);
      }
    });
    syncSlidingSegment(btn.closest("[data-sliding-seg]"));
  });
});

const csvBtn = document.getElementById("downloadCohortCsvBtn");
if (csvBtn) {
  csvBtn.addEventListener("click", () => {
    const csv = [
      "Notice,ILLUSTRATIVE SAMPLE SCHOOL REPORT - PARROT AI (GRADES 1-12)",
      "Division,Grades,Activity_Completion_Pct,Emerging_Pct,Developing_Pct,Proficient_Pct,Advanced_Pct,Teacher_Approved_Pct",
      "Primary,Grades 1-5,95%,20%,42%,30%,8%,100%",
      "Middle,Grades 6-8,94%,14%,38%,36%,12%,100%",
      "Senior,Grades 9-12,93%,9%,31%,42%,18%,100%",
    ].join("\n");
    downloadFile("parrot-ai-sample-school-report.csv", csv, "text/csv");
    showToast("Sample Report Exported", "Downloaded parrot-ai-sample-school-report.csv");
  });
}

const pilotForm = document.getElementById("pilotForm");
const receiptBox = document.getElementById("pilotReceiptBox");
const receiptPre = document.getElementById("receiptBriefText");
const emailReceiptLink = document.getElementById("emailReceiptLink");

function syncEmailReceiptHref(briefText, schoolName, refCode) {
  if (!emailReceiptLink) return;
  const subject = encodeURIComponent(`Parrot AI Demo Session Request — ${schoolName} (${refCode})`);
  const body = encodeURIComponent(briefText);
  emailReceiptLink.href = `mailto:?subject=${subject}&body=${body}`;
}

function setErr(fieldId, msg) {
  const input = document.getElementById(fieldId);
  const err = document.getElementById(`err-${fieldId}`);
  if (err) err.textContent = msg || "";
  if (input) {
    if (msg) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  }
}

function formatPilotBrief(p) {
  const divs = Array.isArray(p.divisions) ? p.divisions.join("; ") : p.divisions;
  return [
    `PARROT AI — SCHOOL DEMO REQUEST (${p.refCode})`,
    "==========================================================",
    `Timestamp:   ${p.createdAt}`,
    `School:      ${p.schoolName} (${p.location})`,
    `Contact:     ${p.contactName} <${p.contactEmail}>`,
    `Grades:      ${divs}`,
    `Curriculum:  ${p.curriculum}`,
    `Students:    ${p.cohortSize}`,
    `Goals:       ${p.objectives || "Assess student communication (speaking, interviews, group discussions, reading) & generate personalised reports and improvement plans."}`,
  ].join("\n");
}

if (pilotForm) {
  ["schoolName", "schoolLocation", "contactName"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", () => {
        if (el.value.trim().length >= 2) setErr(id, "");
      });
    }
  });

  const emailEl = document.getElementById("contactEmail");
  if (emailEl) {
    emailEl.addEventListener("input", () => {
      if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailEl.value.trim())) {
        setErr("contactEmail", "");
      }
    });
  }

  document.querySelectorAll('input[name="divisions"]').forEach((cb) => {
    cb.addEventListener("change", () => {
      const checkedCount = document.querySelectorAll('input[name="divisions"]:checked').length;
      const divErr = document.getElementById("err-divisions");
      if (checkedCount > 0 && divErr) divErr.textContent = "";
    });
  });

  pilotForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const schoolName = document.getElementById("schoolName").value.trim();
    const schoolLocation = document.getElementById("schoolLocation").value.trim();
    const contactName = document.getElementById("contactName").value.trim();
    const contactEmail = document.getElementById("contactEmail").value.trim();
    const curriculum = document.getElementById("curriculum").value;
    const cohortSize = document.getElementById("cohortSize").value;
    const pilotGoals = document.getElementById("pilotGoals").value.trim();
    const divisions = Array.from(
      document.querySelectorAll('input[name="divisions"]:checked')
    ).map((c) => c.value);

    let bad = null;
    if (schoolName.length < 2) { setErr("schoolName", "Enter school or trust name."); bad = bad || "schoolName"; } else setErr("schoolName", "");
    if (schoolLocation.length < 2) { setErr("schoolLocation", "Enter city and country."); bad = bad || "schoolLocation"; } else setErr("schoolLocation", "");
    if (contactName.length < 2) { setErr("contactName", "Enter your name and title."); bad = bad || "contactName"; } else setErr("contactName", "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contactEmail)) {
      setErr("contactEmail", "Enter a valid official school email.");
      bad = bad || "contactEmail";
    } else setErr("contactEmail", "");

    const divErr = document.getElementById("err-divisions");
    if (divisions.length === 0) {
      divErr.textContent = "Select at least one grade group.";
      bad = bad || "divisions";
    } else divErr.textContent = "";

    if (bad) {
      if (bad !== "divisions") document.getElementById(bad).focus();
      return;
    }

    const submitBtn = document.getElementById("submitPilotBtn");
    const statusSpan = document.getElementById("pilotSubmitStatus");
    const trapEl = document.getElementById("schoolWebsiteTrap");
    const websiteTrap = trapEl ? trapEl.value : "";
    submitBtn.disabled = true;

    try {
      const res = await fetch("/api/pilots", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Parrot-Client": "web-v1",
        },
        body: JSON.stringify({
          schoolName,
          schoolLocation,
          contactName,
          contactEmail,
          divisions,
          curriculum,
          cohortSize,
          pilotGoals,
          website: websiteTrap,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Submission error");

      const briefText = formatPilotBrief(data.pilot);
      document.getElementById("receiptRefBadge").textContent = `Confirmed · ${data.pilot.refCode}`;
      document.getElementById("receiptTime").textContent = new Date(data.pilot.createdAt).toUTCString();
      receiptPre.textContent = briefText;
      syncEmailReceiptHref(briefText, schoolName, data.pilot.refCode);
      receiptBox.hidden = false;
      receiptBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
      statusSpan.textContent = "Demo request confirmed ✓";

      showToast(`Demo Request Confirmed · ${data.pilot.refCode}`, `Walkthrough brief prepared for ${schoolName}.`);
    } catch (_err) {
      const fallbackPilot = {
        refCode: "PAI-SESSION-BRIEF",
        createdAt: new Date().toISOString(),
        schoolName,
        location: schoolLocation,
        contactName,
        contactEmail,
        divisions,
        curriculum,
        cohortSize,
        objectives: pilotGoals,
      };
      const briefText = formatPilotBrief(fallbackPilot);
      document.getElementById("receiptRefBadge").textContent = "Walkthrough Brief Ready";
      document.getElementById("receiptTime").textContent = new Date(fallbackPilot.createdAt).toUTCString();
      receiptPre.textContent = briefText;
      syncEmailReceiptHref(briefText, schoolName, fallbackPilot.refCode);
      receiptBox.hidden = false;
      receiptBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
      statusSpan.textContent = "Agenda brief prepared ✓";
      showToast("Demo Request Prepared", "Copy or download your session brief below.");
    } finally {
      submitBtn.disabled = false;
    }
  });
}

document.getElementById("copyReceiptBtn").addEventListener("click", () => {
  if (navigator.clipboard && receiptPre.textContent) {
    navigator.clipboard.writeText(receiptPre.textContent);
    showToast("Copied to Clipboard ✓", "Demo session brief ready to share.");
  }
});

document.getElementById("downloadReceiptBtn").addEventListener("click", () => {
  if (receiptPre.textContent) {
    downloadFile("parrot-ai-demo-session-brief.txt", receiptPre.textContent, "text/plain");
    showToast("Demo Brief Downloaded", "Saved parrot-ai-demo-session-brief.txt");
  }
});
}
