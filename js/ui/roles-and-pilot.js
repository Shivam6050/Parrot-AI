/* ==========================================================================
   PARROT AI — School Role Views, CSV Export (#roles) & Demo Booking (#pilot)
   ========================================================================== */

import { initEnquiry } from "./enquiry.js?v=20261227.2";
import { TIER_TO_COUNT } from "../data/competencies.js?v=20261227.2";
import { SAMPLE_REPORTS, pctToTierLabel } from "../data/studio-samples.js?v=20261227.2";
import { animatePanel, syncSlidingSegment, showToast, downloadFile, syncModalScrollLock } from "./motion.js?v=20261227.2";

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
      "Primary,Grades 1-5,Speaking / Interview / GD / Reading,8 Core Parameters,20%,42%,30%,8%,Fictional review example",
      "Middle,Grades 6-8,Speaking / Interview / GD / Reading,8 Core Parameters,14%,38%,36%,12%,Fictional review example",
      "Senior,Grades 9-12,Speaking / Interview / GD / Reading,8 Core Parameters,9%,31%,42%,18%,Fictional review example",
    ].join("\n");
    downloadFile("parrot-ai-sample-school-report.csv", csv, "text/csv");
    showToast("Sample Report Exported", "Downloaded parrot-ai-sample-school-report.csv");
  });
}

initEnquiry();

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
    btn.id = `report-grade-${btn.dataset.reportGrade}`;
    btn.setAttribute("aria-controls", "sampleReportCardBody");
    if (active && reportCardBody) reportCardBody.setAttribute("aria-labelledby", btn.id);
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
    reportLevelCaption.textContent = `Level ${lvl} of 4 · Fictional example`;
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
  if (reportTeacherSignoff) reportTeacherSignoff.textContent = `Example reviewer note · ${r.teacherNote}`;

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
  reportCardBody?.setAttribute("role", "tabpanel");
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
    if (pilotSec) pilotSec.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("motion-paused") ? "instant" : "smooth" });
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
