/* ==========================================================================
   PARROT AI — Interactive Bento Capabilities Widgets (#capabilities)
   ========================================================================== */

import { SPARK_MILESTONES, DRAFT_QUEUE, BRANCH_PLANS } from "../data/bento-data.js?v=20261227.2";
import { animatePanel, showToast } from "./motion.js?v=20261227.2";

export function initBentoWidgets({ selectStudioTab } = {}) {
const activityJumpTiles = Array.from(document.querySelectorAll("[data-jump-activity]"));
activityJumpTiles.forEach((tile) => {
  tile.addEventListener("click", () => {
    const mode = tile.getAttribute("data-jump-activity") || "speaking";
    if (selectStudioTab) selectStudioTab(mode, true, null);
    const ws = document.getElementById("workspace");
    if (ws) ws.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("motion-paused") ? "instant" : "smooth" });
    const outcomeCard = document.getElementById("studioOutcomeCard");
    if (outcomeCard) {
      outcomeCard.classList.remove("is-arrival-pulse");
      setTimeout(() => {
        outcomeCard.classList.add("is-arrival-pulse");
        setTimeout(() => outcomeCard.classList.remove("is-arrival-pulse"), 1150);
      }, 360);
    }
  });
});

const sparkNodes = Array.from(document.querySelectorAll(".spark-node"));
const sparkTermBtns = Array.from(document.querySelectorAll("[data-spark-btn]"));
const sparkBox = document.getElementById("sparklineDetailBox");

function selectSparkMilestone(idx) {
  const item = SPARK_MILESTONES[idx];
  if (!item || !sparkBox) return;
  sparkNodes.forEach((n, i) => {
    const active = i === idx;
    n.classList.toggle("is-active", active);
    n.setAttribute("r", active ? "7.2" : "6");
    n.setAttribute("fill", active ? "#7D1D32" : "#FAF5EE");
    n.setAttribute("stroke", active ? "#FAF5EE" : "#7D1D32");
  });
  sparkTermBtns.forEach((btn, i) => {
    btn.setAttribute("aria-pressed", String(i === idx));
  });
  sparkBox.innerHTML = `<span>${item.label}</span><span class="tier-badge" data-tier="${item.tier}">${item.tier}</span>`;
  animatePanel(sparkBox);
}

sparkNodes.forEach((node) => {
  const idx = Number(node.getAttribute("data-spark"));
  node.addEventListener("click", () => selectSparkMilestone(idx));
  node.addEventListener("pointerenter", () => selectSparkMilestone(idx));
  node.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      selectSparkMilestone(idx);
    }
  });
});

sparkTermBtns.forEach((btn) => {
  const idx = Number(btn.getAttribute("data-spark-btn"));
  btn.addEventListener("click", () => selectSparkMilestone(idx));
});

let draftIdx = 0;
let isCyclingDraft = false;
const cycleDraftBtn = document.getElementById("cycleDraftStackBtn");
const bentoDraftCard = document.getElementById("bentoDraftCard");

if (cycleDraftBtn && bentoDraftCard) {
  cycleDraftBtn.addEventListener("click", () => {
    if (isCyclingDraft) return;
    isCyclingDraft = true;
    bentoDraftCard.classList.add("is-cycling");
    setTimeout(() => {
      draftIdx = (draftIdx + 1) % DRAFT_QUEUE.length;
      const d = DRAFT_QUEUE[draftIdx];
      document.getElementById("bentoDraftStudent").textContent = d.student;
      const tb = document.getElementById("bentoDraftTier");
      tb.textContent = d.tier;
      tb.setAttribute("data-tier", d.tier);
      document.getElementById("bentoDraftNote").textContent = d.note;
      document.getElementById("bentoDraftCounter").textContent = `Queue ${draftIdx + 1} of ${DRAFT_QUEUE.length}`;
      bentoDraftCard.classList.remove("is-cycling");
      isCyclingDraft = false;
    }, 170);
    showToast("Next fictional example", "This preview does not save or approve reports.");
  });
}

const branchBtns = Array.from(document.querySelectorAll("[data-branch]"));
const branchOutputBox = document.getElementById("branchOutputBox");
branchBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.getAttribute("data-branch");
    const plan = BRANCH_PLANS[key];
    branchBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    if (plan && branchOutputBox) {
      branchOutputBox.innerHTML = `
        <strong style="color: var(--brand); font-size: 0.76rem;">${plan.heading}</strong>
        <span>${plan.w1}</span>
        <span>${plan.w2}</span>
      `;
      animatePanel(branchOutputBox);
    }
  });
});
}
