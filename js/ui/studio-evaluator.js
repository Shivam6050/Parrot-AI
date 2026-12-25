/* ==========================================================================
   PARROT AI — Two-Step Hero Process Studio & Live Rubric Evaluator (#workspace)
   ========================================================================== */

import { TIER_TO_COUNT, COMPETENCIES } from "../data/competencies.js";
import { COHORTS, SANDBOX_PRESETS, STUDIO_SAMPLES } from "../data/studio-samples.js";
import { animatePanel, syncSlidingSegment, showToast } from "./motion.js";

export function initStudioEvaluator() {
const state = {
  tab: "middle", // "primary" | "middle" | "senior" | "custom"
  division: "middle",
  overrideCompIndex: null,
  persistedOverrides: {},
  customEval: null,
  audioPlaying: false,
  audioTimer: null,
  audioTick: 0,
};

const studioTabs = Array.from(document.querySelectorAll("[data-studio-tab]"));
const studioFlowGrid = document.getElementById("studioFlowGrid");
const studioInputHeading = document.getElementById("studioInputHeading");
const studioStudentBadge = document.getElementById("studioStudentBadge");
const studioSampleBody = document.getElementById("studioSampleBody");
const studioCustomBody = document.getElementById("studioCustomBody");
const studioTaskLabel = document.getElementById("studioTaskLabel");
const studioPromptText = document.getElementById("studioPromptText");
const studioQuoteHtml = document.getElementById("studioQuoteHtml");
const studioTraceBtn = document.getElementById("studioTraceBtn");
const studioTraceIcon = document.getElementById("studioTraceIcon");
const studioTraceLabel = document.getElementById("studioTraceLabel");
const studioMiniWave = document.getElementById("studioMiniWave");
const studioDuration = document.getElementById("studioDuration");
const studioTierBadge = document.getElementById("studioTierBadge");
const studioCompTitle = document.getElementById("studioCompTitle");
const studioTierDots = document.getElementById("studioTierDots");
const studioEvidenceText = document.getElementById("studioEvidenceText");
const studioCustomDiagnostics = document.getElementById("studioCustomDiagnostics");
const studioHighlightedPreview = document.getElementById("studioHighlightedPreview");
const studioSubMetersGrid = document.getElementById("studioSubMetersGrid");
const studioPlanText = document.getElementById("studioPlanText");
const studioApproveStatus = document.getElementById("studioApproveStatus");
const studioApproveBtn = document.getElementById("studioApproveBtn");
const sandboxInput = document.getElementById("sandboxInput");
const sandboxWordCounter = document.getElementById("sandboxWordCounter");
const runEvalApiBtn = document.getElementById("runEvalApiBtn");

// Populate compact waveform bars
const waveSticks = [];
if (studioMiniWave) {
  for (let i = 0; i < 28; i++) {
    const stick = document.createElement("span");
    stick.className = "wave-stick";
    const h = 5 + ((i * 9 + (i % 4) * 4) % 13);
    stick.style.height = `${h}px`;
    studioMiniWave.appendChild(stick);
    waveSticks.push(stick);
  }
}

function getActiveSampleData() {
  const divKey = state.tab === "custom" ? state.division : state.tab;
  const base = STUDIO_SAMPLES[divKey] || STUDIO_SAMPLES.middle;
  if (state.overrideCompIndex === null || state.overrideCompIndex === base.compIndex) {
    return base;
  }
  const compIdx = state.overrideCompIndex;
  const compMeta = COMPETENCIES[compIdx];
  const cohort = COHORTS[divKey] || COHORTS.middle;
  const matchedStudent =
    cohort.students.find((s) => s.focusComp === compIdx) || cohort.students[0];
  const tier = matchedStudent.levels[compIdx] || "Proficient";
  const isDirectFocus = matchedStudent.focusComp === compIdx;

  return {
    key: `${matchedStudent.id}-${compIdx}`,
    badge: `${matchedStudent.name} · ${matchedStudent.yearLabel.split(" ")[0]} ${matchedStudent.yearLabel.split(" ")[1]}`,
    taskLabel: isDirectFocus ? matchedStudent.taskType : `${compMeta.short} Benchmark`,
    prompt: isDirectFocus ? matchedStudent.prompt : `“${compMeta.tasks[divKey]}”`,
    quoteHtml: isDirectFocus
      ? `“${matchedStudent.segments.map((s) => s[1]).join(" ")}”`
      : `“Response evaluated against ${compMeta.name.toLowerCase()} rubric criteria (<mark>${tier}</mark> placement).”`,
    duration: matchedStudent.duration.replace(/^0/, ""),
    seconds: Number(matchedStudent.duration.split(":")[1]) || 44,
    compIndex: compIdx,
    level: tier,
    evidence: isDirectFocus ? matchedStudent.observation : compMeta.lookFor,
    plan: matchedStudent.practice,
  };
}

function stopAudioScrubber() {
  state.audioPlaying = false;
  if (state.audioTimer) clearInterval(state.audioTimer);
  state.audioTimer = null;
  state.audioTick = 0;
  if (studioTraceIcon) studioTraceIcon.textContent = "▶";
  if (studioTraceLabel) studioTraceLabel.textContent = "Trace Speech";
  waveSticks.forEach((s) => s.classList.remove("is-played"));
  if (studioDuration && state.tab !== "custom") {
    studioDuration.textContent = getActiveSampleData().duration;
  }
}

if (studioTraceBtn) {
  studioTraceBtn.addEventListener("click", () => {
    if (state.audioPlaying) {
      stopAudioScrubber();
      return;
    }
    const sample = getActiveSampleData();
    state.audioPlaying = true;
    state.audioTick = 0;
    if (studioTraceIcon) studioTraceIcon.textContent = "■";
    if (studioTraceLabel) studioTraceLabel.textContent = "Stop";

    state.audioTimer = setInterval(() => {
      state.audioTick += 1;
      const progress = state.audioTick / Math.max(1, waveSticks.length);
      waveSticks.forEach((s, idx) => {
        s.classList.toggle("is-played", idx < state.audioTick);
      });
      const curSec = Math.min(sample.seconds, Math.round(progress * sample.seconds));
      if (studioDuration) {
        studioDuration.textContent = `0:${String(curSec).padStart(2, "0")} / ${sample.duration}`;
      }
      if (state.audioTick >= waveSticks.length) {
        stopAudioScrubber();
      }
    }, 110);
  });
}

function setTierDots(level) {
  if (!studioTierDots) return;
  const count = TIER_TO_COUNT[level] || 0;
  const dots = studioTierDots.querySelectorAll(".studio-meter__dot");
  dots.forEach((dot, idx) => {
    dot.classList.toggle("is-on", idx < count);
  });
}

function syncApproveBar(overrideKey, defaultStatusText) {
  const saved = state.persistedOverrides[overrideKey];
  const isApproved = Boolean(saved && saved.verified);
  if (studioApproveStatus) {
    studioApproveStatus.textContent = isApproved
      ? `✓ Approved by Teacher (${saved.level}) · Saved`
      : defaultStatusText;
  }
  if (studioApproveBtn) {
    studioApproveBtn.textContent = isApproved ? "✓ Approved" : "✓ Teacher Approve";
    studioApproveBtn.classList.toggle("btn--brand", isApproved);
    studioApproveBtn.classList.toggle("btn--dark", !isApproved);
  }
}

function renderStudio(withTransition = true) {
  studioTabs.forEach((btn) => {
    const active = btn.getAttribute("data-studio-tab") === state.tab;
    btn.setAttribute("aria-selected", String(active));
  });
  if (studioTabs[0]) {
    syncSlidingSegment(studioTabs[0].closest("[data-sliding-seg]"));
  }

  const isCustom = state.tab === "custom";
  if (studioSampleBody) studioSampleBody.hidden = isCustom;
  if (studioCustomBody) studioCustomBody.hidden = !isCustom;

  if (!isCustom) {
    if (studioCustomDiagnostics) studioCustomDiagnostics.hidden = true;
    const sample = getActiveSampleData();
    const compMeta = COMPETENCIES[sample.compIndex];
    const saved = state.persistedOverrides[sample.key];
    const effectiveLevel = saved && saved.level ? saved.level : sample.level;

    if (studioInputHeading) studioInputHeading.textContent = "Student Response";
    if (studioStudentBadge) studioStudentBadge.textContent = sample.badge;
    if (studioTaskLabel) studioTaskLabel.textContent = sample.taskLabel;
    if (studioPromptText) studioPromptText.textContent = sample.prompt;
    if (studioQuoteHtml) studioQuoteHtml.innerHTML = sample.quoteHtml;
    if (studioDuration && !state.audioPlaying) studioDuration.textContent = sample.duration;

    if (studioTierBadge) {
      studioTierBadge.textContent = effectiveLevel;
      studioTierBadge.setAttribute("data-tier", effectiveLevel);
    }
    if (studioCompTitle) studioCompTitle.textContent = compMeta.name;
    setTierDots(effectiveLevel);

    if (studioEvidenceText) studioEvidenceText.textContent = sample.evidence;
    if (studioPlanText) studioPlanText.textContent = sample.plan;
    syncApproveBar(sample.key, "AI draft · Accent & volume ignored");
  } else {
    stopAudioScrubber();
    if (studioInputHeading) studioInputHeading.textContent = "Try Your Own Response";
    if (studioStudentBadge) studioStudentBadge.textContent = "Live Rubric Engine · K–12";

    if (sandboxInput && !sandboxInput.value.trim()) {
      sandboxInput.value = SANDBOX_PRESETS.proficient;
      updateWordCounter();
    }

    if (state.customEval) {
      applyCustomEvalToOutcome(state.customEval);
    } else {
      runLiveEvaluation(false);
    }
  }

  if (withTransition && studioFlowGrid) {
    animatePanel(studioFlowGrid);
  }
}

function selectStudioTab(tabKey, withTransition = true, overrideCompIdx = null) {
  stopAudioScrubber();
  state.tab = tabKey;
  if (tabKey !== "custom") {
    state.division = tabKey;
  }
  state.overrideCompIndex = overrideCompIdx;
  renderStudio(withTransition);
}

studioTabs.forEach((btn) => {
  btn.addEventListener("click", () => {
    selectStudioTab(btn.getAttribute("data-studio-tab"), true, null);
  });
});

if (studioApproveBtn) {
  studioApproveBtn.addEventListener("click", async () => {
    const isCustom = state.tab === "custom";
    const sample = isCustom ? null : getActiveSampleData();
    const overrideKey = isCustom ? "custom-live-eval" : sample.key;
    const currentLevel = studioTierBadge ? studioTierBadge.textContent.trim() : "Proficient";
    if (currentLevel === "Insufficient Evidence") {
      showToast("More Evidence Needed", "Provide at least 12 words before approving a rubric tier.");
      return;
    }

    const existing = state.persistedOverrides[overrideKey];
    const nextVerified = !(existing && existing.verified);
    const compName = studioCompTitle ? studioCompTitle.textContent.trim() : "Verbal Expression";

    state.persistedOverrides[overrideKey] = {
      level: currentLevel,
      verified: nextVerified,
      teacherNote: "",
    };
    try {
      window.localStorage.setItem("parrot_ai_overrides_v1", JSON.stringify(state.persistedOverrides));
    } catch (_e) {
      // Ignore private browsing storage restriction
    }

    syncApproveBar(
      overrideKey,
      isCustom ? "Live API draft · Accent & volume ignored" : "AI draft · Accent & volume ignored"
    );

    try {
      await fetch("/api/overrides", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Parrot-Client": "web-v1",
        },
        body: JSON.stringify({
          studentKey: overrideKey,
          competency: compName,
          level: currentLevel,
          verified: nextVerified,
          teacherNote: "",
        }),
      });
    } catch (_err) {
      // Local session state already updated gracefully
    }

    showToast(
      nextVerified ? `Approved · ${currentLevel}` : "Reverted to AI Draft",
      nextVerified
        ? `${compName} roadmap approved for personalized student practice.`
        : "Educator approval cleared."
    );
  });
}

function updateWordCounter() {
  if (!sandboxInput || !sandboxWordCounter) return;
  const text = (sandboxInput.value || "").trim();
  const count = text ? text.split(/\s+/).length : 0;
  sandboxWordCounter.textContent = `${count} word${count === 1 ? "" : "s"}`;
}

if (sandboxInput) {
  sandboxInput.addEventListener("input", updateWordCounter);
}

function evaluateLocallyFallback(text) {
  const clean = (text || "").trim();
  const esc = (s) =>
    String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  const words = clean ? clean.split(/\s+/) : [];
  if (words.length < 12) {
    return {
      sufficient: false,
      wordCount: words.length,
      confidence: 0,
      level: "Insufficient Evidence",
      highlightedHtml: esc(clean || "No student sample entered yet."),
      subMeters: [
        { label: "Sample Sufficiency", pct: Math.min(95, Math.round((words.length / 12) * 100)) },
        { label: "Structural Signposting", pct: 0 },
        { label: "Causal Reasoning", pct: 0 },
        { label: "Perspective & Register", pct: 0 },
      ],
      observation: `Only ${words.length} words captured. Parrot AI withholds rubric scoring below 12 words rather than guessing.`,
      weeklyPlan: [
        "Prompt the student for one concrete reason ('because...') and one example before scoring.",
      ],
    };
  }
  const hasContrast = /\b(while|although|however|therefore|consequently|on the other hand|despite)\b/i.test(clean);
  const hasReason = /\b(first|second|because|since|for example|for instance|furthermore|additionally)\b/i.test(clean);
  const level = hasContrast && words.length >= 35 ? "Advanced" : hasReason ? "Proficient" : "Emerging";
  const highlightedHtml = esc(clean).replace(
    /\b(while|although|however|therefore|consequently|because|since|first|second|for example|for instance|furthermore|additionally|and then)\b/gi,
    "<mark>$1</mark>"
  );
  return {
    sufficient: true,
    wordCount: words.length,
    confidence: 90,
    level,
    highlightedHtml,
    subMeters: [
      { label: "Sample Sufficiency", pct: Math.min(100, Math.round((words.length / 45) * 100)) },
      { label: "Structural Signposting", pct: hasReason ? 84 : 34 },
      { label: "Causal Reasoning", pct: hasReason ? 86 : 30 },
      { label: "Perspective & Register", pct: hasContrast ? 92 : 46 },
    ],
    observation:
      level === "Advanced"
        ? "Frames a clear position, supports it with causal reasoning, and qualifies a counterpoint."
        : level === "Proficient"
        ? "Organizes claim and supporting evidence clearly; ready to add counterpoint framing."
        : "Expresses an initial viewpoint cleanly, but relies on additive chaining rather than causal structure.",
    weeklyPlan: [
      level === "Advanced"
        ? "Roadmap Focus: Condense multi-clause synthesis into a 45-second plain-language opener → Reassess audience adaptability."
        : "Roadmap Focus: Claim → Because → Counterpoint scaffolded exercises → Comparable reassessment in the loop.",
    ],
  };
}

const SAFE_OVERRIDE_KEY_RE = /^(?:(?:pri|mid|sen)-[1-3]-[0-7]|custom-live-eval)$/;
const SAFE_LEVELS = new Set(["Emerging", "Developing", "Proficient", "Advanced"]);

function decodeBasicEntities(s) {
  return String(s || "")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

/* XSS-Proof Highlight Renderer: Builds pure DOM text nodes & <mark> elements without innerHTML */
function renderSafeHighlightedQuote(container, markedHtml) {
  if (!container) return;
  container.textContent = "";
  const raw = String(markedHtml || "");
  if (!raw) {
    container.textContent = "No discourse markers captured yet.";
    return;
  }
  container.appendChild(document.createTextNode("“"));
  const parts = raw.split(/(<mark>[\s\S]*?<\/mark>)/gi);
  parts.forEach((part) => {
    const m = part.match(/^<mark>([\s\S]*?)<\/mark>$/i);
    if (m) {
      const markEl = document.createElement("mark");
      markEl.textContent = decodeBasicEntities(m[1]);
      container.appendChild(markEl);
    } else if (part) {
      container.appendChild(document.createTextNode(decodeBasicEntities(part)));
    }
  });
  container.appendChild(document.createTextNode("”"));
}

/* XSS-Proof Sub-Meter Renderer: Pure DOM construction without innerHTML */
function renderSafeSubMeters(container, subMeters) {
  if (!container || !Array.isArray(subMeters)) return;
  container.textContent = "";
  subMeters.slice(0, 4).forEach((m) => {
    const pct = Math.max(0, Math.min(100, Math.round(Number(m && m.pct) || 0)));
    const wrap = document.createElement("div");
    wrap.className = "studio-submeter";

    const meta = document.createElement("div");
    meta.className = "studio-submeter__meta";
    const lbl = document.createElement("span");
    lbl.textContent = String((m && m.label) || "");
    const val = document.createElement("span");
    val.textContent = `${pct}%`;
    meta.appendChild(lbl);
    meta.appendChild(val);

    const track = document.createElement("div");
    track.className = "studio-submeter__track";
    const fill = document.createElement("span");
    fill.className = "studio-submeter__fill";
    fill.style.width = `${pct}%`;
    track.appendChild(fill);

    wrap.appendChild(meta);
    wrap.appendChild(track);
    container.appendChild(wrap);
  });
}

function applyCustomEvalToOutcome(ev) {
  if (studioCompTitle) studioCompTitle.textContent = "Critical Thinking & Articulation";
  if (studioTierBadge) {
    studioTierBadge.textContent = ev.level;
    studioTierBadge.setAttribute("data-tier", ev.level);
  }
  setTierDots(ev.level);
  if (studioEvidenceText) studioEvidenceText.textContent = ev.observation;

  if (studioCustomDiagnostics) {
    studioCustomDiagnostics.hidden = false;
    renderSafeHighlightedQuote(studioHighlightedPreview, ev.highlightedHtml);
    renderSafeSubMeters(studioSubMetersGrid, ev.subMeters);
  }

  if (studioPlanText) {
    studioPlanText.textContent = Array.isArray(ev.weeklyPlan)
      ? ev.weeklyPlan.join(" ")
      : String(ev.weeklyPlan || "");
  }
  const statusText = ev.sufficient
    ? `Evaluated ${ev.wordCount} words (${ev.confidence}% conf.) · Accent ignored`
    : "Score withheld · Minimum 12-word guardrail";
  syncApproveBar("custom-live-eval", statusText);
}

async function runLiveEvaluation(notify = true) {
  if (!sandboxInput) return;
  const text = (sandboxInput.value || "").trim();
  if (runEvalApiBtn) runEvalApiBtn.disabled = true;
  delete state.persistedOverrides["custom-live-eval"];

  try {
    const res = await fetch("/api/evaluate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Parrot-Client": "web-v1",
      },
      body: JSON.stringify({
        division: state.division,
        promptTitle: "Student Explanation Sample",
        text,
      }),
    });
    if (!res.ok) throw new Error("Evaluation endpoint unavailable");
    const data = await res.json();
    if (!data.ok || !data.evaluation) throw new Error("Invalid evaluation payload");
    state.customEval = data.evaluation;
    applyCustomEvalToOutcome(data.evaluation);
    if (notify) {
      if (studioFlowGrid) animatePanel(studioFlowGrid);
      showToast(
        `Rubric Engine · ${data.evaluation.level}`,
        data.evaluation.sufficient
          ? `Analyzed ${data.evaluation.wordCount} words (${data.evaluation.confidence}% confidence).`
          : "Below 12-word guardrail—score safely withheld."
      );
    }
  } catch (_err) {
    const fallback = evaluateLocallyFallback(text);
    state.customEval = fallback;
    applyCustomEvalToOutcome(fallback);
    if (notify) {
      showToast(`Rubric Check · ${fallback.level}`, `Evaluated ${fallback.wordCount} words.`);
    }
  } finally {
    if (runEvalApiBtn) runEvalApiBtn.disabled = false;
  }
}

document.querySelectorAll("[data-preset]").forEach((chip) => {
  chip.addEventListener("click", () => {
    const key = chip.getAttribute("data-preset");
    if (sandboxInput) {
      sandboxInput.value = SANDBOX_PRESETS[key] || "";
      updateWordCounter();
      runLiveEvaluation(true);
    }
  });
});

if (runEvalApiBtn) {
  runEvalApiBtn.addEventListener("click", () => runLiveEvaluation(true));
}

const openHeroCustomBtn = document.getElementById("openLiveSandboxHeroBtn");
if (openHeroCustomBtn) {
  openHeroCustomBtn.addEventListener("click", () => {
    selectStudioTab("custom", true);
    document.getElementById("workspace").scrollIntoView({ behavior: "smooth" });
    setTimeout(() => {
      if (sandboxInput) sandboxInput.focus();
    }, 340);
  });
}

const footerSandbox = document.getElementById("footerOpenSandboxLink");
if (footerSandbox) {
  footerSandbox.addEventListener("click", () => {
    selectStudioTab("custom", true);
    setTimeout(() => {
      if (sandboxInput) sandboxInput.focus();
    }, 340);
  });
}

function hydrateFromBackend() {
  try {
    const cachedRaw = window.localStorage.getItem("parrot_ai_overrides_v1");
    if (cachedRaw && cachedRaw.length < 8192) {
      const parsed = JSON.parse(cachedRaw, (k, v) =>
        k === "__proto__" || k === "constructor" || k === "prototype" ? undefined : v
      );
      if (parsed && typeof parsed === "object") {
        let updated = false;
        for (const [k, row] of Object.entries(parsed)) {
          if (
            SAFE_OVERRIDE_KEY_RE.test(k) &&
            row &&
            typeof row === "object" &&
            SAFE_LEVELS.has(row.level)
          ) {
            state.persistedOverrides[k] = {
              level: row.level,
              verified: Boolean(row.verified),
              teacherNote: "",
            };
            updated = true;
          }
        }
        if (updated) renderStudio(false);
      }
    }
  } catch (_e) {
    // Ignore malformed or restricted localStorage data
  }
}

  function focusSandboxInput() {
    if (sandboxInput) sandboxInput.focus();
  }

  return {
    state,
    renderStudio,
    selectStudioTab,
    focusSandboxInput,
    hydrateFromBackend,
  };
}
