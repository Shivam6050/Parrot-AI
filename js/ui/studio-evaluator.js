/* ==========================================================================
   PARROT AI — Visual Multimodal Activity Studio (#workspace)
   Activity (Speaking / Interview / GD / Reading) -> 6 Core Skill Bars ->
   Personalised Student Report & 3-Step Improvement Plan
   ========================================================================== */

import { TIER_TO_COUNT, COMPETENCIES } from "../data/competencies.js";
import { ACTIVITY_MODES, COMP_TO_MODE, pctToTierLabel } from "../data/studio-samples.js";
import { animatePanel, syncSlidingSegment, showToast } from "./motion.js";

const SAFE_OVERRIDE_KEY_RE = /^(?:act-(?:speaking|interview|gd|reading)(?:-[0-7])?)$/;
const SAFE_LEVELS = new Set(["Emerging", "Developing", "Proficient", "Advanced"]);

export function initStudioEvaluator() {
  const state = {
    tab: "speaking", // "speaking" | "interview" | "gd" | "reading"
    overrideCompIndex: null,
    persistedOverrides: {},
    audioPlaying: false,
    audioTimer: null,
    audioTick: 0,
  };

  const studioTabs = Array.from(document.querySelectorAll("[data-studio-tab]"));
  const studioFlowGrid = document.getElementById("studioFlowGrid");
  const studioInputHeading = document.getElementById("studioInputHeading");
  const studioStudentBadge = document.getElementById("studioStudentBadge");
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
  const studioFocusSkillBadge = document.getElementById("studioFocusSkillBadge");
  const studioTierDots = document.getElementById("studioTierDots");
  const studioTierCaption = document.getElementById("studioTierCaption");
  const studioSkillsBars = document.getElementById("studioSkillsBars");
  const studioStrengthPill = document.getElementById("studioStrengthPill");
  const studioGapPill = document.getElementById("studioGapPill");
  const studioPlanSteps = document.getElementById("studioPlanSteps");
  const studioApproveStatus = document.getElementById("studioApproveStatus");
  const studioApproveBtn = document.getElementById("studioApproveBtn");
  const studioBridgeCircle = document.querySelector(".studio-bridge__circle");

  function pulseBridge() {
    if (!studioBridgeCircle) return;
    studioBridgeCircle.classList.remove("is-pulsing");
    void studioBridgeCircle.offsetWidth;
    studioBridgeCircle.classList.add("is-pulsing");
    setTimeout(() => {
      studioBridgeCircle.classList.remove("is-pulsing");
    }, 520);
  }

  let cachedPreferredVoice = null;
  function refreshPreferredVoice() {
    try {
      if (!("speechSynthesis" in window) || !window.speechSynthesis.getVoices) return;
      const voices = window.speechSynthesis.getVoices();
      if (!voices || !voices.length) return;
      cachedPreferredVoice =
        voices.find((v) => /en-(GB|IN)/i.test(v.lang) && /natural|female|google|microsoft/i.test(v.name)) ||
        voices.find((v) => /en-(GB|IN)/i.test(v.lang)) ||
        voices.find((v) => /^en/i.test(v.lang)) ||
        null;
    } catch (_e) {
      // Ignore restricted speech APIs
    }
  }

  refreshPreferredVoice();
  if ("speechSynthesis" in window && typeof window.speechSynthesis.addEventListener === "function") {
    window.speechSynthesis.addEventListener("voiceschanged", refreshPreferredVoice);
  }

  function stopBrowserVoice() {
    try {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    } catch (_e) {
      // Ignore if speechSynthesis is restricted
    }
  }

  function speakSampleAloud(text) {
    try {
      if (!("speechSynthesis" in window) || !text) return false;
      window.speechSynthesis.cancel();
      if (!cachedPreferredVoice) refreshPreferredVoice();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "en-GB";
      utter.rate = 0.98;
      utter.pitch = 1.02;
      if (cachedPreferredVoice) utter.voice = cachedPreferredVoice;
      utter.onend = () => {
        if (state.audioPlaying) stopAudioScrubber();
      };
      utter.onerror = () => {
        // Keep visual waveform trace running cleanly if audio device is muted/unavailable
      };
      window.speechSynthesis.speak(utter);
      return true;
    } catch (_e) {
      return false;
    }
  }

  function startAudioFromTick(initialTick = 0) {
    if (state.audioTimer) clearInterval(state.audioTimer);
    const sample = getActiveModeData();
    state.audioPlaying = true;
    state.audioTick = initialTick;
    if (studioTraceIcon) studioTraceIcon.textContent = "■";
    if (studioTraceLabel) studioTraceLabel.textContent = "Stop Sample";

    if (initialTick === 0) {
      speakSampleAloud(sample.spokenPlain);
    } else {
      const words = String(sample.spokenPlain || "").split(/\s+/).filter(Boolean);
      const startWord = Math.floor((initialTick / Math.max(1, waveSticks.length)) * words.length);
      speakSampleAloud(words.slice(startWord).join(" "));
    }

    const updateWaveFrame = () => {
      const progress = state.audioTick / Math.max(1, waveSticks.length);
      waveSticks.forEach((s, idx) => {
        s.classList.toggle("is-played", idx < state.audioTick);
      });
      const curSec = Math.min(sample.seconds, Math.round(progress * sample.seconds));
      const mins = Math.floor(curSec / 60);
      const secs = String(curSec % 60).padStart(2, "0");
      if (studioDuration) {
        studioDuration.textContent = `${mins}:${secs} / ${sample.duration}`;
      }
    };

    updateWaveFrame();
    pulseBridge();

    state.audioTimer = setInterval(() => {
      state.audioTick += 1;
      updateWaveFrame();
      if (state.audioTick >= waveSticks.length) {
        stopAudioScrubber();
      }
    }, 310);
  }

  // Populate compact interactive waveform bars (click any bar to scrub & listen)
  const waveSticks = [];
  if (studioMiniWave) {
    for (let i = 0; i < 28; i++) {
      const stick = document.createElement("span");
      stick.className = "wave-stick";
      const h = 5 + ((i * 9 + (i % 4) * 4) % 13);
      stick.style.height = `${h}px`;
      stick.addEventListener("click", () => {
        startAudioFromTick(i + 1);
      });
      studioMiniWave.appendChild(stick);
      waveSticks.push(stick);
    }
  }

  function getActiveModeData() {
    const base = ACTIVITY_MODES[state.tab] || ACTIVITY_MODES.speaking;
    if (state.overrideCompIndex === null) {
      return { ...base, focusedComp: null };
    }
    const comp = COMPETENCIES[state.overrideCompIndex] || COMPETENCIES[0];
    return {
      ...base,
      key: `${base.key}-${state.overrideCompIndex}`,
      focusedComp: comp,
    };
  }

  function stopAudioScrubber() {
    state.audioPlaying = false;
    if (state.audioTimer) clearInterval(state.audioTimer);
    state.audioTimer = null;
    state.audioTick = 0;
    stopBrowserVoice();
    if (studioTraceIcon) studioTraceIcon.textContent = "▶";
    if (studioTraceLabel) studioTraceLabel.textContent = "Play Sample";
    waveSticks.forEach((s) => s.classList.remove("is-played"));
    if (studioDuration) {
      studioDuration.textContent = getActiveModeData().duration;
    }
  }

  if (studioTraceBtn) {
    studioTraceBtn.addEventListener("click", () => {
      if (state.audioPlaying) {
        stopAudioScrubber();
        return;
      }
      startAudioFromTick(0);
    });
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && state.audioPlaying) {
      stopAudioScrubber();
    }
  });
  window.addEventListener("pagehide", () => {
    if (state.audioPlaying) {
      stopAudioScrubber();
    } else {
      stopBrowserVoice();
    }
  });

  function setTierDots(level) {
    if (!studioTierDots) return;
    const count = TIER_TO_COUNT[level] || 0;
    const dots = studioTierDots.querySelectorAll(".studio-meter__dot");
    dots.forEach((dot, idx) => {
      dot.classList.toggle("is-on", idx < count);
    });
    if (studioTierCaption) {
      studioTierCaption.textContent = `Level ${count} of 4`;
    }
  }

  // Persist the 6 skill-bar DOM rows across tab switches so CSS width transitions glide smoothly
  const skillRowEls = [];

  function renderSkillBars(skills) {
    if (!studioSkillsBars || !Array.isArray(skills)) return;

    if (skillRowEls.length === 0) {
      const ssrRows = Array.from(studioSkillsBars.querySelectorAll(".studio-submeter"));
      if (ssrRows.length === skills.length) {
        ssrRows.forEach((row) => {
          const spans = row.querySelectorAll(".studio-submeter__meta span");
          const fill = row.querySelector(".studio-submeter__fill");
          if (spans.length >= 2 && fill) {
            skillRowEls.push({ row, nameSpan: spans[0], pctSpan: spans[1], fill });
          }
        });
      }
    }

    if (skillRowEls.length !== skills.length) {
      studioSkillsBars.textContent = "";
      skillRowEls.length = 0;
      skills.forEach((sk) => {
        const pct = Math.max(0, Math.min(100, Math.round(Number(sk.pct) || 0)));
        const tierText = sk.tier || pctToTierLabel(pct);
        const row = document.createElement("div");
        row.className = `studio-submeter${sk.focus ? " is-focus-skill" : ""}`;
        row.setAttribute("data-skill-tier", tierText);

        const meta = document.createElement("div");
        meta.className = "studio-submeter__meta";
        const nameSpan = document.createElement("span");
        nameSpan.textContent = sk.name;
        const pctSpan = document.createElement("span");
        pctSpan.textContent = tierText;
        meta.appendChild(nameSpan);
        meta.appendChild(pctSpan);

        const track = document.createElement("div");
        track.className = "studio-submeter__track";
        const fill = document.createElement("span");
        fill.className = "studio-submeter__fill";
        fill.style.width = `${pct}%`;
        track.appendChild(fill);

        row.appendChild(meta);
        row.appendChild(track);
        studioSkillsBars.appendChild(row);
        skillRowEls.push({ row, nameSpan, pctSpan, fill });
      });
      return;
    }

    skills.forEach((sk, idx) => {
      const pct = Math.max(0, Math.min(100, Math.round(Number(sk.pct) || 0)));
      const tierText = sk.tier || pctToTierLabel(pct);
      const el = skillRowEls[idx];
      el.row.classList.toggle("is-focus-skill", Boolean(sk.focus));
      el.row.setAttribute("data-skill-tier", tierText);
      el.nameSpan.textContent = sk.name;
      el.pctSpan.textContent = tierText;
      el.fill.style.width = `${pct}%`;
    });
  }

  function renderPlanSteps(steps) {
    if (!studioPlanSteps || !Array.isArray(steps)) return;
    studioPlanSteps.textContent = "";
    steps.forEach((stepText, idx) => {
      const li = document.createElement("li");
      li.className = "studio-plan-step";
      const num = document.createElement("span");
      num.className = "studio-plan-step__num";
      num.textContent = `0${idx + 1}`;
      const txt = document.createElement("span");
      txt.textContent = stepText;
      li.appendChild(num);
      li.appendChild(txt);
      studioPlanSteps.appendChild(li);
    });
  }

  function syncApproveBar(overrideKey) {
    const saved = state.persistedOverrides[overrideKey];
    const isApproved = Boolean(saved && saved.verified);
    if (studioApproveStatus) {
      studioApproveStatus.textContent = isApproved
        ? `✓ Report & Plan Approved by Teacher`
        : "Teacher-reviewed · Fair to all accents";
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

    const sample = getActiveModeData();
    const saved = state.persistedOverrides[sample.key];
    const effectiveLevel = saved && saved.level ? saved.level : sample.overallTier;

    if (studioInputHeading) studioInputHeading.textContent = sample.modeLabel;
    if (studioStudentBadge) studioStudentBadge.textContent = sample.studentBadge;
    if (studioTaskLabel) studioTaskLabel.textContent = sample.taskLabel;
    if (studioPromptText) studioPromptText.textContent = sample.prompt;
    if (studioQuoteHtml) studioQuoteHtml.innerHTML = sample.quoteHtml;
    if (studioDuration && !state.audioPlaying) studioDuration.textContent = sample.duration;

    if (studioTierBadge) {
      studioTierBadge.textContent = effectiveLevel;
      studioTierBadge.setAttribute("data-tier", effectiveLevel);
    }
    if (studioCompTitle) studioCompTitle.textContent = sample.headlineSkill;
    if (studioFocusSkillBadge) {
      if (sample.focusedComp) {
        studioFocusSkillBadge.textContent = `Viewing Skill ${sample.focusedComp.num} · ${sample.focusedComp.name}`;
        studioFocusSkillBadge.hidden = false;
      } else {
        studioFocusSkillBadge.textContent = "";
        studioFocusSkillBadge.hidden = true;
      }
    }
    setTierDots(effectiveLevel);

    renderSkillBars(sample.skills);
    if (studioStrengthPill) studioStrengthPill.textContent = sample.strengthTag;
    if (studioGapPill) studioGapPill.textContent = sample.gapTag;
    renderPlanSteps(sample.planSteps);
    syncApproveBar(sample.key);

    if (withTransition && studioFlowGrid) {
      animatePanel(studioFlowGrid);
      pulseBridge();
    }
  }

  function selectStudioTab(tabKey, withTransition = true, overrideCompIdx = null) {
    stopAudioScrubber();
    const resolvedKey = ACTIVITY_MODES[tabKey]
      ? tabKey
      : overrideCompIdx !== null && COMP_TO_MODE[overrideCompIdx]
      ? COMP_TO_MODE[overrideCompIdx]
      : "speaking";
    state.tab = resolvedKey;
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
      const sample = getActiveModeData();
      const overrideKey = sample.key;
      const currentLevel = studioTierBadge ? studioTierBadge.textContent.trim() : "Proficient";
      const existing = state.persistedOverrides[overrideKey];
      const nextVerified = !(existing && existing.verified);
      const compMeta = COMPETENCIES[sample.compIndex] || COMPETENCIES[0];

      state.persistedOverrides[overrideKey] = {
        level: currentLevel,
        verified: nextVerified,
        teacherNote: "",
      };
      try {
        window.localStorage.setItem("parrot_ai_overrides_v1", JSON.stringify(state.persistedOverrides));
      } catch (_e) {
        // Ignore private browsing restriction
      }

      syncApproveBar(overrideKey);

      const activeComp = sample.focusedComp || compMeta;

      try {
        await fetch("/api/overrides", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Parrot-Client": "web-v1",
          },
          body: JSON.stringify({
            studentKey: overrideKey,
            competency: activeComp.name,
            level: currentLevel,
            verified: nextVerified,
          }),
        });
      } catch (_err) {
        // Local session state already updated cleanly
      }

      showToast(
        nextVerified ? `Report Approved · ${currentLevel}` : "Returned to Draft",
        nextVerified
          ? `${activeComp.short} improvement plan unlocked for student practice.`
          : "Teacher approval cleared."
      );
    });
  }

  const openHeroBtn = document.getElementById("openLiveSandboxHeroBtn");
  if (openHeroBtn) {
    openHeroBtn.addEventListener("click", () => {
      document.getElementById("workspace").scrollIntoView({ behavior: "smooth" });
    });
  }

  const footerSandbox = document.getElementById("footerOpenSandboxLink");
  if (footerSandbox) {
    footerSandbox.addEventListener("click", () => {
      selectStudioTab("interview", true, null);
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
            if (SAFE_OVERRIDE_KEY_RE.test(k) && row && typeof row === "object" && SAFE_LEVELS.has(row.level)) {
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
      // Ignore malformed storage
    }
  }

  function focusSandboxInput() {
    const firstTab = studioTabs[0];
    if (firstTab) firstTab.focus();
  }

  return {
    state,
    renderStudio,
    selectStudioTab,
    focusSandboxInput,
    hydrateFromBackend,
  };
}
