/* ==========================================================================
   PARROT AI — 5-Process Orbital Loop & Synced Process Card Deck (#how-it-works)
   Always starts deterministically at Process 01 (Assess).
   ========================================================================== */

import { PHASES, svgIcon } from "../data/process-phases.js?v=20261227.2";
import { renderProcessDiagramSvg } from "../diagrams/card-diagrams.js?v=20261227.2";
import { reducedMotion, motionIsPaused, bindDeckSwipeAndKeys } from "./motion.js?v=20261227.2";

export function initOrbitalLoop() {
const orbit = {
  current: 0,
  dialPos: 0,
  auto: false, // Always start deterministically at Process 01 (Assess)
  inView: false,
  timer: null,
  hover: false,
};

const orbitNodesBox = document.getElementById("orbitalNodesContainer");
const orbitalDeckStack = document.getElementById("orbitalDeckStack");
const orbitNodes = [];
let orbitalCards = [];


// Build all 5 stacked physical designer cards for How It Works (matching What We Develop card craft)
if (orbitalDeckStack) {
  orbitalDeckStack.innerHTML = PHASES.map(
    (p, i) => `
    <article id="process-panel-${i}" role="tabpanel" aria-labelledby="process-tab-${i}" class="designer-comp-card process-deck-card" data-tone="${i % 4}" data-stack-pos="rest" data-pcard="${i}" aria-hidden="true">
      <span class="dcard-watermark" aria-hidden="true">0${i + 1}</span>
      <div class="dcard-top">
        <div>
          <span class="dcard-kicker">Process 0${i + 1} / 05 · ${p.time}</span>
          <h3 class="dcard-title">${p.title}</h3>
          <p class="dcard-def">${p.desc}</p>
        </div>
        <span class="dcard-crest">${svgIcon(p.icon, 25)}</span>
      </div>

      <div class="pcard-diagram-stage">
        <div class="pcard-diagram-bar">
          <span class="pcard-diagram-tag">${p.diagramTag}</span>
          <span class="pcard-diagram-meta">0${i + 1} · ${p.label}</span>
        </div>
        ${renderProcessDiagramSvg(i)}
      </div>

      <div class="pcard-example-footer">
        <span class="pcard-example-label">Classroom Example</span>
        <p class="pcard-example-quote">${p.example}</p>
      </div>
    </article>`
  ).join("");
  orbitalCards = Array.from(orbitalDeckStack.querySelectorAll(".process-deck-card"));
}

if (orbitNodesBox) {
  PHASES.forEach((p, i) => {
    const a = (i * Math.PI * 2) / PHASES.length;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "orbital-node";
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", "false");
    btn.id = `process-tab-${i}`;
    btn.setAttribute("aria-controls", `process-panel-${i}`);
    btn.setAttribute("aria-label", `Process ${i + 1}: ${p.label}`);
    btn.style.left = `${(50 + 38.25 * Math.sin(a)).toFixed(2)}%`;
    btn.style.top = `${(50 - 38.25 * Math.cos(a) + (i === 0 ? 0 : 1)).toFixed(2)}%`;
    btn.innerHTML = `
      <span class="orbital-node__disc">${svgIcon(p.icon)}<span class="orbital-node__dot"></span></span>
      <span class="orbital-node__title">${p.label}</span>`;
    btn.addEventListener("click", () => {
      showPhase(i);
      restartAuto();
    });
    orbitNodesBox.appendChild(btn);
    orbitNodes.push(btn);
  });
}

function layoutOrbitalDeck(target, dir) {
  const n = PHASES.length;
  orbitalCards.forEach((card, i) => {
    const pos = (i - target + n) % n;
    const key = pos <= 3 ? String(pos) : "rest";
    card.setAttribute("data-stack-pos", key);
    card.setAttribute("aria-hidden", String(pos !== 0));
    if (pos === 0 && dir && !motionIsPaused()) {
      card.style.setProperty("--deal-dir", String(dir));
      card.classList.remove("is-dealing");
      void card.offsetWidth;
      card.classList.add("is-dealing");
    }
  });
}

function showPhase(next) {
  const n = PHASES.length;
  const target = ((next % n) + n) % n;
  // Shortest-path rotation so the dial never spins the long way round
  let jump = target - orbit.current;
  if (jump > n / 2) jump -= n;
  if (jump < -n / 2) jump += n;
  const dir = jump === 0 ? 0 : jump > 0 ? 1 : -1;
  orbit.dialPos += jump;
  orbit.current = target;
  const p = PHASES[target];

  const dial = document.getElementById("orbitalDial");
  if (dial) dial.style.setProperty("--dial-turn", `${orbit.dialPos * 72}deg`);

  const arcOffsets = [94, 73, 50, 26, 0];
  const arc = document.getElementById("orbitalProgressArc");
  if (arc) arc.setAttribute("stroke-dashoffset", String(arcOffsets[target] ?? 94));

  const pulse = document.getElementById("orbitalPulseTrace");
  if (pulse && !motionIsPaused() && dir !== 0) {
    pulse.setAttribute("transform", `rotate(${target * 72 - 90 - 50} 200 200)`);
    pulse.classList.remove("is-tracing");
    void pulse.getBoundingClientRect();
    pulse.classList.add("is-tracing");
  }

  orbitNodes.forEach((b, i) => {
    const active = i === target;
    b.setAttribute("aria-selected", String(active));
    b.tabIndex = active ? 0 : -1;
  });
  layoutOrbitalDeck(target, dir);

  const set = (id, v) => {
    const el = document.getElementById(id);
    if (el) el.textContent = v;
  };
  set("orbitalStepCount", `Step 0${target + 1} of 0${n}`);
  set("orbitalHubActiveTag", `0${target + 1} · ${p.label.toUpperCase()}`);
}

function stopAuto() {
  if (orbit.timer) clearInterval(orbit.timer);
  orbit.timer = null;
}

function restartAuto() {
  stopAuto();
  if (!motionIsPaused() && orbit.auto && orbit.inView && !orbit.hover && !document.hidden) {
    orbit.timer = setInterval(() => showPhase(orbit.current + 1), 5200);
  }
}

function syncAutoUi() {
  const btn = document.getElementById("orbitalAutoBtn");
  if (!btn) return;
  btn.setAttribute("aria-pressed", String(orbit.auto));
  document.getElementById("orbitalAutoIcon").textContent = orbit.auto ? "❚❚" : "▶";
  document.getElementById("orbitalAutoLabel").textContent = orbit.auto ? "Auto-Flow On" : "Auto-Flow";
}

const orbPrev = document.getElementById("orbitalPrevBtn");
const orbNext = document.getElementById("orbitalNextBtn");
const orbAuto = document.getElementById("orbitalAutoBtn");
const orbStage = document.getElementById("how-it-works");
if (orbPrev) orbPrev.addEventListener("click", () => { showPhase(orbit.current - 1); restartAuto(); });
if (orbNext) orbNext.addEventListener("click", () => { showPhase(orbit.current + 1); restartAuto(); });
if (orbAuto) {
  orbAuto.addEventListener("click", () => {
    orbit.auto = !orbit.auto;
    syncAutoUi();
    restartAuto();
  });
}
if (orbStage) {
  orbStage.addEventListener("pointerenter", () => { orbit.hover = true; stopAuto(); });
  orbStage.addEventListener("pointerleave", () => { orbit.hover = false; restartAuto(); });
  if ("IntersectionObserver" in window) {
    let initializedOnEntry = false;
    const orbIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          orbit.inView = entry.isIntersecting;
          if (entry.isIntersecting && !initializedOnEntry) {
            initializedOnEntry = true;
            showPhase(0);
          }
          restartAuto();
        });
      },
      { threshold: 0.2 }
    );
    orbIo.observe(orbStage);
  }
}
document.addEventListener("visibilitychange", restartAuto);
document.addEventListener("parrot:motionchange", restartAuto);

// Also reset to Process 01 whenever user explicitly clicks a "How It Works" navigation link
document.querySelectorAll('a[href="#how-it-works"]').forEach((link) => {
  link.addEventListener("click", () => {
    orbit.auto = false;
    syncAutoUi();
    stopAuto();
    showPhase(0);
  });
});

  bindDeckSwipeAndKeys(orbitalDeckStack, (delta) => {
    showPhase(orbit.current + delta);
    restartAuto();
  });

  if (orbStage) {
    orbStage.addEventListener("keydown", (e) => {
      const inNodes = Boolean(orbitNodesBox && e.target && orbitNodesBox.contains(e.target));
      if (inNodes && (e.key === "Home" || e.key === "End")) { e.preventDefault();showPhase(e.key === "Home" ? 0 : PHASES.length-1);orbitNodes[orbit.current].focus();restartAuto(); } else if (e.key === "ArrowRight" || (inNodes && e.key === "ArrowDown")) {
        if (inNodes) e.preventDefault();
        showPhase(orbit.current + 1);
        if (inNodes && orbitNodes[orbit.current]) orbitNodes[orbit.current].focus();
        restartAuto();
      } else if (e.key === "ArrowLeft" || (inNodes && e.key === "ArrowUp")) {
        if (inNodes) e.preventDefault();
        showPhase(orbit.current - 1);
        if (inNodes && orbitNodes[orbit.current]) orbitNodes[orbit.current].focus();
        restartAuto();
      }
    });
  }

  showPhase(0);
  syncAutoUi();
  restartAuto();
}
