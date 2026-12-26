/* ==========================================================================
   PARROT AI — School Role Views, CSV Export (#roles) & Demo Booking (#pilot)
   ========================================================================== */

import { TIER_TO_COUNT } from "../data/competencies.js";
import { SAMPLE_REPORTS, pctToTierLabel } from "../data/studio-samples.js";
import { animatePanel, syncSlidingSegment, showToast, downloadFile, syncModalScrollLock } from "./motion.js";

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
      "Notice,ILLUSTRATIVE SAMPLE SCHOOL PROGRESSION - PARROT AI (GRADES 1-12)",
      "Division,Grades,Activity_Formats,Core_Skills_Checked,Emerging_Share,Developing_Share,Proficient_Share,Advanced_Share,Review_Workflow",
      "Primary,Grades 1-5,Speaking / Interview / GD / Reading,8 Core Parameters,20%,42%,30%,8%,Teacher-Reviewed (~45s)",
      "Middle,Grades 6-8,Speaking / Interview / GD / Reading,8 Core Parameters,14%,38%,36%,12%,Teacher-Reviewed (~45s)",
      "Senior,Grades 9-12,Speaking / Interview / GD / Reading,8 Core Parameters,9%,31%,42%,18%,Teacher-Reviewed (~45s)",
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
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        const apiError = new Error(data.error || `Request failed (${res.status})`);
        apiError.isServerReject = true;
        apiError.field = data.field || null;
        throw apiError;
      }

      const briefText = formatPilotBrief(data.pilot);
      const refBadge = document.getElementById("receiptRefBadge");
      refBadge.textContent = `Confirmed · ${data.pilot.refCode}`;
      refBadge.setAttribute("data-tier", "Proficient");
      document.getElementById("receiptTime").textContent = new Date(data.pilot.createdAt).toUTCString();
      receiptPre.textContent = briefText;
      syncEmailReceiptHref(briefText, schoolName, data.pilot.refCode);
      receiptBox.hidden = false;
      receiptBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
      statusSpan.classList.remove("is-error");
      statusSpan.textContent = "Demo request confirmed ✓";

      showToast(`Demo Request Confirmed · ${data.pilot.refCode}`, `Walkthrough brief prepared for ${schoolName}.`);
    } catch (err) {
      if (err && err.isServerReject) {
        if (err.field) {
          setErr(err.field, err.message);
        }
        statusSpan.classList.add("is-error");
        statusSpan.textContent = err.message;
        showToast("Unable to Submit Request", err.message);
      } else {
        const fallbackPilot = {
          refCode: "LOCAL-DRAFT",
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
        const refBadge = document.getElementById("receiptRefBadge");
        refBadge.textContent = "Offline Draft · Not Yet Sent";
        refBadge.setAttribute("data-tier", "Developing");
        document.getElementById("receiptTime").textContent = new Date(fallbackPilot.createdAt).toUTCString();
        receiptPre.textContent = briefText;
        syncEmailReceiptHref(briefText, schoolName, fallbackPilot.refCode);
        receiptBox.hidden = false;
        receiptBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
        statusSpan.classList.add("is-error");
        statusSpan.textContent = "Network offline — share brief via email below or retry.";
        showToast("Saved Local Draft Only", "Connection unavailable. Use Share via Email or retry.");
      }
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

/* ==========================================================================
   INTERACTIVE SAMPLE STUDENT COMMUNICATION REPORT MODAL (#sampleReportModal)
   ========================================================================== */
const reportModal = document.getElementById("sampleReportModal");
const closeReportBtn = document.getElementById("closeSampleReportBtn");
const printReportBtn = document.getElementById("printSampleReportBtn");
const bookFromReportBtn = document.getElementById("bookFromReportBtn");
const reportGradeTabs = Array.from(document.querySelectorAll("[data-report-grade]"));
const reportCardBody = document.getElementById("sampleReportCardBody");
const reportStudentName = document.getElementById("reportStudentName");
const reportGradeMeta = document.getElementById("reportGradeMeta");
const reportGrowthBadge = document.getElementById("reportGrowthBadge");
const reportOverallTier = document.getElementById("reportOverallTier");
const reportLevelCaption = document.getElementById("reportLevelCaption");
const reportActivitiesGrid = document.getElementById("reportActivitiesGrid");
const reportSkillsGrid = document.getElementById("reportSkillsGrid");
const reportStrengthText = document.getElementById("reportStrengthText");
const reportFocusText = document.getElementById("reportFocusText");
const reportPlanList = document.getElementById("reportPlanList");
const reportTeacherSignoff = document.getElementById("reportTeacherSignoff");

let lastReportTrigger = null;
const reportSkillEls = [];

function renderSampleReport(gradeKey = "middle", withAnim = false) {
  const r = SAMPLE_REPORTS[gradeKey] || SAMPLE_REPORTS.middle;
  reportGradeTabs.forEach((btn) => {
    const active = btn.getAttribute("data-report-grade") === gradeKey;
    btn.setAttribute("aria-selected", String(active));
  });
  if (reportGradeTabs[0]) {
    syncSlidingSegment(reportGradeTabs[0].closest("[data-sliding-seg]"));
  }

  if (reportStudentName) reportStudentName.textContent = r.student;
  if (reportGradeMeta) reportGradeMeta.textContent = `${r.grade} · ${r.term}`;
  if (reportGrowthBadge) reportGrowthBadge.textContent = r.growthNote;
  if (reportOverallTier) {
    reportOverallTier.textContent = r.overallTier;
    reportOverallTier.setAttribute("data-tier", r.overallTier);
  }
  if (reportLevelCaption) {
    const lvl = TIER_TO_COUNT[r.overallTier] || 3;
    reportLevelCaption.textContent = `Level ${lvl} of 4 · Teacher Verified`;
  }

  if (reportActivitiesGrid) {
    reportActivitiesGrid.textContent = "";
    r.activities.forEach((act) => {
      const chip = document.createElement("div");
      chip.className = "report-act-chip";
      const strong = document.createElement("strong");
      strong.textContent = act.name;
      const meta = document.createElement("span");
      meta.textContent = act.meta;
      chip.appendChild(strong);
      chip.appendChild(meta);
      reportActivitiesGrid.appendChild(chip);
    });
  }

  if (reportSkillsGrid) {
    if (reportSkillEls.length !== r.skills.length) {
      reportSkillsGrid.textContent = "";
      reportSkillEls.length = 0;
      r.skills.forEach((sk) => {
        const tierText = sk.tier || pctToTierLabel(sk.pct);
        const row = document.createElement("div");
        row.className = `studio-submeter${sk.focus ? " is-focus-skill" : ""}`;
        row.setAttribute("data-skill-tier", tierText);
        const meta = document.createElement("div");
        meta.className = "studio-submeter__meta";
        const nSpan = document.createElement("span");
        nSpan.textContent = sk.name;
        const pSpan = document.createElement("span");
        pSpan.textContent = tierText;
        meta.appendChild(nSpan);
        meta.appendChild(pSpan);

        const track = document.createElement("div");
        track.className = "studio-submeter__track";
        const fill = document.createElement("span");
        fill.className = "studio-submeter__fill";
        fill.style.width = `${sk.pct}%`;
        track.appendChild(fill);

        row.appendChild(meta);
        row.appendChild(track);
        reportSkillsGrid.appendChild(row);
        reportSkillEls.push({ row, nSpan, pSpan, fill });
      });
    } else {
      r.skills.forEach((sk, i) => {
        const tierText = sk.tier || pctToTierLabel(sk.pct);
        const el = reportSkillEls[i];
        el.row.classList.toggle("is-focus-skill", Boolean(sk.focus));
        el.row.setAttribute("data-skill-tier", tierText);
        el.nSpan.textContent = sk.name;
        el.pSpan.textContent = tierText;
        el.fill.style.width = `${sk.pct}%`;
      });
    }
  }

  if (reportStrengthText) reportStrengthText.textContent = r.strengths;
  if (reportFocusText) reportFocusText.textContent = r.focusArea;
  if (reportTeacherSignoff) reportTeacherSignoff.textContent = `✓ ${r.teacherNote}`;

  if (reportPlanList) {
    reportPlanList.textContent = "";
    r.planSteps.forEach((step, idx) => {
      const li = document.createElement("li");
      li.className = "studio-plan-step";
      const num = document.createElement("span");
      num.className = "studio-plan-step__num";
      num.textContent = `0${idx + 1}`;
      const txt = document.createElement("span");
      txt.textContent = step;
      li.appendChild(num);
      li.appendChild(txt);
      reportPlanList.appendChild(li);
    });
  }

  if (withAnim && reportCardBody) {
    animatePanel(reportCardBody);
  }
}

function openSampleReportModal(gradeKey = "middle", triggerEl = null) {
  if (!reportModal) return;
  const cmdModal = document.getElementById("cmdModal");
  if (cmdModal && !cmdModal.hidden) {
    cmdModal.hidden = true;
  }
  lastReportTrigger = triggerEl || document.activeElement;
  reportModal.hidden = false;
  syncModalScrollLock();
  renderSampleReport(gradeKey, false);
  window.requestAnimationFrame(() => {
    if (reportGradeTabs[0]) {
      syncSlidingSegment(reportGradeTabs[0].closest("[data-sliding-seg]"));
    }
    if (closeReportBtn) closeReportBtn.focus();
  });
}

function closeSampleReportModal({ restoreFocus = true } = {}) {
  if (!reportModal || reportModal.hidden) return;
  reportModal.hidden = true;
  syncModalScrollLock();
  if (restoreFocus && lastReportTrigger && typeof lastReportTrigger.focus === "function") {
    lastReportTrigger.focus();
  }
}

reportGradeTabs.forEach((btn) => {
  btn.addEventListener("click", () => {
    renderSampleReport(btn.getAttribute("data-report-grade"), true);
  });
});

["openSampleReportStudioBtn", "openSampleReportLeaderBtn", "footerOpenSampleReportLink", "footerBandSampleReportBtn"].forEach((id) => {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      openSampleReportModal("middle", el);
    });
  }
});

if (closeReportBtn) {
  closeReportBtn.addEventListener("click", () => closeSampleReportModal({ restoreFocus: true }));
}

if (reportModal) {
  reportModal.addEventListener("click", (e) => {
    if (e.target === reportModal) closeSampleReportModal({ restoreFocus: true });
  });
}

if (printReportBtn) {
  printReportBtn.addEventListener("click", () => {
    window.print();
  });
}

if (bookFromReportBtn) {
  bookFromReportBtn.addEventListener("click", () => {
    closeSampleReportModal({ restoreFocus: false });
    const pilotSec = document.getElementById("pilot");
    const schoolInput = document.getElementById("schoolName");
    if (pilotSec) pilotSec.scrollIntoView({ behavior: "smooth" });
    if (schoolInput) setTimeout(() => schoolInput.focus(), 320);
  });
}

document.addEventListener("keydown", (e) => {
  if (!reportModal || reportModal.hidden) return;
  if (e.key === "Escape") {
    e.preventDefault();
    closeSampleReportModal({ restoreFocus: true });
  } else if (e.key === "Tab") {
    const focusables = Array.from(
      reportModal.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')
    );
    if (focusables.length > 0) {
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }
});

  renderSampleReport("middle", false);
  return { openSampleReportModal, closeSampleReportModal };
}
