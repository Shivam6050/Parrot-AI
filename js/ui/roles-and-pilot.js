import { goToSection } from "./motion.js?v=20261229.1";
/* ==========================================================================
   PARROT AI — School Role Views, CSV Export (#roles) & Demo Booking (#pilot)
   ========================================================================== */

import { initEnquiry } from "./enquiry.js?v=20261229.1";
import { TIER_TO_COUNT } from "../data/competencies.js?v=20261229.1";
import { SAMPLE_REPORTS } from "../data/studio-samples.js?v=20261229.1";
import { animatePanel, syncSlidingSegment, showToast, downloadFile, syncModalScrollLock } from "./motion.js?v=20261229.1";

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
      "Notice,Division,Grades,Activity_Formats,Core_Skills_Checked,Emerging_Share,Developing_Share,Proficient_Share,Advanced_Share,Review_Workflow",
      "Fictional example,Primary,Grades 1-5,Speaking / Interview / GD / Reading,8 Core Parameters,20%,42%,30%,8%,Fictional review example",
      "Fictional example,Middle,Grades 6-8,Speaking / Interview / GD / Reading,8 Core Parameters,14%,38%,36%,12%,Fictional review example",
      "Fictional example,Senior,Grades 9-12,Speaking / Interview / GD / Reading,8 Core Parameters,9%,31%,42%,18%,Fictional review example",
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

  reportStudentName.textContent = r.student;
  reportGradeMeta.textContent = r.grade + " · " + r.term.replace(" Communication Report", "");
  reportOverallTier.textContent = r.overallTier;
  const previous = r.growthNote.split(" → ")[0].split(": ")[1];
  reportGrowthBadge.textContent = "Up from " + previous;
  const level = TIER_TO_COUNT[r.overallTier];
  reportLevelCaption.setAttribute("role","img");
  reportLevelCaption.setAttribute("aria-label","Level " + level + " of 4");
  Array.from(reportLevelCaption.children).forEach((dot,i)=>dot.classList.toggle("filled", i < level));

  function pair(left, right) {
    const row = document.createElement("div");
    const label = document.createElement("span");
    label.textContent = left;
    const value = document.createElement("span");
    value.textContent = right;
    row.append(label,value);
    return row;
  }
  reportActivitiesGrid.replaceChildren(...r.activities.map(activity =>
    pair(activity.name,activity.meta.replace(" · Fictional",""))
  ));
  reportSkillsGrid.replaceChildren(...r.skills.map(skill =>
    pair(skill.name.replace(/^\d+ · /,""),skill.tier)
  ));
  reportStrengthText.textContent = r.strengths;
  reportFocusText.textContent = r.focusArea;
  reportTeacherSignoff.textContent = r.teacherNote.replace("Example note by ","");
  reportPlanList.replaceChildren(...r.planSteps.map(step=>{
    const item = document.createElement("li");
    item.textContent = step;
    return item;
  }));
  reportCardBody.querySelectorAll("details").forEach(detail => detail.open = false);
  reportCardBody.scrollTop = 0;
}

let closedBeforePrint = [];
window.addEventListener("beforeprint",()=>{
  if (reportModal.hidden) return;
  closedBeforePrint = Array.from(reportCardBody.querySelectorAll("details:not([open])"));
  closedBeforePrint.forEach(detail=>detail.open=true);
});
window.addEventListener("afterprint",()=>{
  closedBeforePrint.forEach(detail=>detail.open=false);
  closedBeforePrint=[];
});

function openSampleReportModal(gradeKey = "middle", triggerEl = null) {
  if (!reportModal) return; reportCardBody.scrollTop=0;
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
    if (closeReportBtn) closeReportBtn.focus({ preventScroll: true });
  });
}

function closeSampleReportModal({ restoreFocus = true } = {}) {
  if (!reportModal || reportModal.hidden) return;
  reportModal.hidden = true;
  if (location.hash === "#student-report") history.replaceState(null,"",location.pathname+location.search);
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

["heroReport", "seeReport", "openSampleReportStudioBtn", "openSampleReportLeaderBtn", "footerOpenSampleReportLink", "footerBandSampleReportBtn"].forEach((id) => {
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
    goToSection("pilot");
  });
}

document.addEventListener("keydown", (e) => {
  if (!reportModal || reportModal.hidden) return;
  if (e.key === "Escape") {
    e.preventDefault();
    closeSampleReportModal({ restoreFocus: true });
  } else if (e.key === "Tab") {
    const focusables = Array.from(
      reportModal.querySelectorAll('button:not([disabled]):not([tabindex="-1"]), summary, [tabindex="0"]')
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
