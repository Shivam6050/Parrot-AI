/* ==========================================================================
   PARROT AI — 8 Core Communication Skills Stacked Designer Card Deck (#competencies)
   ========================================================================== */

import { COMPETENCIES, MATRIX_LABELS, COMP_DIAGRAM_TAGS, compIcon } from "../data/competencies.js?v=20261227.2";
import { COMP_TO_MODE } from "../data/studio-samples.js?v=20261227.2";
import { renderCompetencyDiagramSvg } from "../diagrams/card-diagrams.js?v=20261227.2";
import { reducedMotion, motionIsPaused, animatePanel, syncSlidingSegment, bindDeckSwipeAndKeys, showToast } from "./motion.js?v=20261227.2";

export function initCompetencyDeck({ selectStudioTab }) {
  const deck = { filter: "all", active: 0 };
  const deckStack = document.getElementById("designerDeckStack");
  const deckHeadList = document.getElementById("deckHeadingList");
  const deckSelect = document.getElementById("deckMobileSelect");
  const matrixPills = Array.from(document.querySelectorAll("[data-matrix]"));
  let deckCards = [];
  let deckHeads = [];

  function buildDeck() {
    if (!deckStack || !deckHeadList) return;
    deckStack.innerHTML = COMPETENCIES.map(
      (c, i) => `
      <article id="skill-panel-${i}" role="tabpanel" aria-labelledby="skill-tab-${i}" class="designer-comp-card" data-tone="${i % 4}" data-stack-pos="rest" data-card="${i}" aria-hidden="true">
        <span class="dcard-watermark" aria-hidden="true">${c.num}</span>
        <div class="dcard-top">
          <div>
            <span class="dcard-kicker">Core Skill ${c.num} / 08</span>
            <h3 class="dcard-title">${c.name}</h3>
            <p class="dcard-def">${c.def}</p>
          </div>
          <span class="dcard-crest">${compIcon(i, 25)}</span>
        </div>

        <div class="pcard-diagram-stage">
          <div class="pcard-diagram-bar">
            <span class="pcard-diagram-tag">${COMP_DIAGRAM_TAGS[i]}</span>
            <span class="pcard-diagram-meta">${c.num} · ${c.short}</span>
          </div>
          ${renderCompetencyDiagramSvg(i)}
        </div>

        <div class="dcard-activity">
          <div class="dcard-subhead"><span class="dcard-label">${MATRIX_LABELS[deck.filter]}</span></div>
          <p class="dcard-quote">${c.tasks[deck.filter]}</p>
        </div>

        <div class="dcard-footer">
          <div class="dcard-lookfor"><strong>What we check</strong>${c.lookFor}</div>
          <button type="button" class="matrix-inspect-btn" data-inspect-comp="${i}">Preview ↑</button>
        </div>
      </article>`
    ).join("");

    deckHeadList.innerHTML = COMPETENCIES.map(
      (c, i) => `
      <button type="button" id="skill-tab-${i}" aria-controls="skill-panel-${i}" class="deck-heading-btn" role="tab" aria-selected="false" data-head="${i}">
        <span class="deck-heading-icon">${compIcon(i, 20)}</span>
        <span class="deck-heading-meta">
          <span class="deck-heading-num">${c.num}</span>
          <span class="deck-heading-title">${c.name}</span>
        </span>
        <svg class="deck-heading-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
      </button>`
    ).join("");

    if (deckSelect) {
      deckSelect.innerHTML = COMPETENCIES.map((c, i) => `<option value="${i}">${c.num} · ${c.name}</option>`).join("");
    }

    deckCards = Array.from(deckStack.querySelectorAll(".designer-comp-card"));
    deckHeads = Array.from(deckHeadList.querySelectorAll("[data-head]"));

    deckHeads.forEach((b) => b.addEventListener("click", () => selectDeckCard(Number(b.getAttribute("data-head")))));
    deckStack.querySelectorAll("[data-inspect-comp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const compIdx = Number(btn.getAttribute("data-inspect-comp"));
        const comp = COMPETENCIES[compIdx];
        const targetMode = COMP_TO_MODE[compIdx] || "speaking";
        selectStudioTab(targetMode, true, compIdx);
        document.getElementById("workspace").scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("motion-paused") ? "instant" : "smooth" });
        showToast(`Previewing · ${comp.name}`, "Loaded activity & skill profile above.");
        const outcomeCard = document.getElementById("studioOutcomeCard");
        if (outcomeCard) {
          outcomeCard.classList.remove("is-arrival-pulse");
          setTimeout(() => {
            outcomeCard.classList.add("is-arrival-pulse");
            setTimeout(() => outcomeCard.classList.remove("is-arrival-pulse"), 1150);
          }, 380);
        }
      });
    });
  }

  function layoutDeck(dir) {
    const n = COMPETENCIES.length;
    deckCards.forEach((card, i) => {
      const pos = (i - deck.active + n) % n;
      const key = pos <= 3 ? String(pos) : "rest";
      card.setAttribute("data-stack-pos", key);
      card.setAttribute("aria-hidden", String(pos !== 0));
      card.querySelectorAll("button").forEach((b) => (b.tabIndex = pos === 0 ? 0 : -1));
      if (pos === 0 && dir && !motionIsPaused()) {
        card.style.setProperty("--deal-dir", String(dir));
        card.classList.remove("is-dealing");
        void card.offsetWidth;
        card.classList.add("is-dealing");
      }
    });
    deckHeads.forEach((b, i) => {
      const active = i === deck.active;
      b.setAttribute("aria-selected", String(active));
      b.tabIndex = active ? 0 : -1;
    });
    const counter = document.getElementById("deckIndexCounter");
    if (counter) counter.textContent = `0${deck.active + 1} of 0${n}`;
    if (deckSelect) deckSelect.value = String(deck.active);
  }

  function selectDeckCard(idx) {
    const n = COMPETENCIES.length;
    const target = ((idx % n) + n) % n;
    if (target === deck.active) return;
    const dir = target > deck.active ? 1 : -1;
    deck.active = target;
    layoutDeck(dir);
  }

  const deckPrev = document.getElementById("deckPrevBtn");
  const deckNext = document.getElementById("deckNextBtn");
  if (deckPrev) deckPrev.addEventListener("click", () => selectDeckCard(deck.active - 1));
  if (deckNext) deckNext.addEventListener("click", () => selectDeckCard(deck.active + 1));
  if (deckSelect) deckSelect.addEventListener("change", () => selectDeckCard(Number(deckSelect.value)));

  bindDeckSwipeAndKeys(deckStack, (delta) => {
    selectDeckCard(deck.active + delta);
  });

  const compSection = document.getElementById("competencies");
  if (compSection) {
    compSection.addEventListener("keydown", (e) => {
      if (!e.target) return;
      if (e.target.tagName === "SELECT" || (e.target.closest && e.target.closest("[data-sliding-seg]"))) {
        return;
      }
      const inHeadList = Boolean(deckHeadList && deckHeadList.contains(e.target));
      if (inHeadList && (e.key === "Home" || e.key === "End")) { e.preventDefault();selectDeckCard(e.key === "Home" ? 0 : COMPETENCIES.length-1);deckHeads[deck.active].focus(); } else if (e.key === "ArrowRight" || (inHeadList && e.key === "ArrowDown")) {
        e.preventDefault();
        selectDeckCard(deck.active + 1);
        if (inHeadList && deckHeads[deck.active]) deckHeads[deck.active].focus();
      } else if (e.key === "ArrowLeft" || (inHeadList && e.key === "ArrowUp")) {
        e.preventDefault();
        selectDeckCard(deck.active - 1);
        if (inHeadList && deckHeads[deck.active]) deckHeads[deck.active].focus();
      }
    });
  }

  function activateMatrixFilter(key) {
    deck.filter = key;
    matrixPills.forEach((p) => {
      p.setAttribute("aria-selected", String(p.getAttribute("data-matrix") === key));
      syncSlidingSegment(p.closest("[data-sliding-seg]"));
    });
    deckCards.forEach((card, i) => {
      const c = COMPETENCIES[i];
      card.querySelector(".dcard-label").textContent = MATRIX_LABELS[key];
      card.querySelector(".dcard-quote").textContent = c.tasks[key];
    });
    animatePanel(deckStack);
  }

  matrixPills.forEach((pill) => {
    pill.addEventListener("click", () => activateMatrixFilter(pill.getAttribute("data-matrix")));
  });

  document.querySelectorAll("[data-jump-div]").forEach((link) => {
    link.addEventListener("click", () => activateMatrixFilter(link.getAttribute("data-jump-div")));
  });

  buildDeck();
  layoutDeck(0);
}
