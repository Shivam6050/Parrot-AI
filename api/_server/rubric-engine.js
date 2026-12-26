/* ==========================================================================
   PARROT AI — Criterion-Referenced Communication Evaluation Engine
   ========================================================================== */

const { store } = require("./store");

const CAUSAL_MARKERS = [
  "because",
  "therefore",
  "consequently",
  "as a result",
  "since",
  "so that",
  "leads to",
  "causes",
  "due to",
  "which means",
];

const STRUCTURE_MARKERS = [
  "first",
  "second",
  "firstly",
  "secondly",
  "additionally",
  "furthermore",
  "moreover",
  "finally",
  "in conclusion",
  "for example",
  "for instance",
  "specifically",
];

const COUNTERPOINT_MARKERS = [
  "however",
  "although",
  "while",
  "on the other hand",
  "nevertheless",
  "despite",
  "whereas",
  "even though",
  "some argue",
  "critics",
];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function hasWholePhrase(textLower, phrase) {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\b${escaped}\\b`, "i").test(textLower);
}

function evaluateStudentResponse({ division = "middle", promptTitle = "Structured Explanation", text = "" }) {
  const clean = String(text || "").trim().replace(/\s+/g, " ");
  const words = clean ? clean.split(" ") : [];
  const wordCount = words.length;
  const sentences = clean
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const sentenceCount = sentences.length;
  const lower = clean.toLowerCase();

  const minWordsByDivision = { primary: 16, middle: 24, senior: 32 };
  const minWords = minWordsByDivision[division] || 22;

  const foundCausal = CAUSAL_MARKERS.filter((m) => hasWholePhrase(lower, m));
  const foundStructure = STRUCTURE_MARKERS.filter((m) => hasWholePhrase(lower, m));
  const foundCounter = COUNTERPOINT_MARKERS.filter((m) => hasWholePhrase(lower, m));
  const andThenCount = (lower.match(/\band then\b/g) || []).length;
  const casualFillers = (lower.match(/\b(super great|tons of|stuff|kinda|sorta|whatever)\b/g) || []).length;

  // Epistemic Honesty Guardrail: Insufficient Evidence Check
  if (wordCount < minWords) {
    const suffPct = clamp(Math.round((wordCount / minWords) * 55), 8, 55);
    return {
      sufficient: false,
      level: "Insufficient Evidence",
      confidence: 42,
      wordCount,
      sentenceCount,
      highlightedHtml: escapeHtml(clean || "No response provided."),
      subMeters: [
        { label: "Sample Sufficiency", pct: suffPct },
        { label: "Structural Signposting", pct: foundStructure.length ? 45 : 18 },
        { label: "Causal Reasoning", pct: foundCausal.length ? 52 : 20 },
        { label: "Perspective & Register", pct: 25 },
      ],
      strengths: [
        wordCount > 0
          ? `Captured an initial ${wordCount}-word attempt.`
          : "Ready to capture initial student response.",
      ],
      gaps: [
        `Sample length (${wordCount} words) is below the ${minWords}-word minimum required for reliable ${division} rubric placement.`,
      ],
      observation: `Parrot AI withholds rubric labelling when evidence is too brief. Prompt the learner for 2–3 connected sentences explaining 'why' and 'for example'.`,
      weeklyPlan: [
        "Roadmap Step 1: Guided 3-part sentence starter (Claim → Because → Example).",
        "Loop Step 2: Low-stakes 45-second re-sample with planning checklist before rubric placement.",
      ],
      signals: { causal: foundCausal, structure: foundStructure, counterpoint: foundCounter },
    };
  }

  let rubricPoints = 1; // Emerging
  if (foundCausal.length >= 1 && sentenceCount >= 2) rubricPoints += 1; // Developing
  if (
    (foundStructure.length >= 1 && foundCausal.length >= 1 && sentenceCount >= 3) ||
    (foundCausal.length >= 2 && wordCount >= minWords * 1.4)
  ) {
    rubricPoints += 1; // Proficient
  }
  if (
    foundCounter.length >= 1 &&
    foundStructure.length >= 1 &&
    foundCausal.length >= 1 &&
    casualFillers === 0 &&
    andThenCount <= 1 &&
    sentenceCount >= 3
  ) {
    rubricPoints += 1; // Advanced
  }

  if (andThenCount >= 2 && rubricPoints > 2) rubricPoints = 2;

  const clampedIdx = clamp(rubricPoints, 1, 4) - 1;
  const levels = ["Emerging", "Developing", "Proficient", "Advanced"];
  const level = levels[clampedIdx];

  // Sub-meter percentages for smooth UI bars (transparently derived from rubric signals)
  const sufficiencyMeter = clamp(65 + Math.round((wordCount / (minWords * 1.8)) * 33), 68, 98);
  const structureMeter = clamp(
    32 + foundStructure.length * 24 + Math.min(2, sentenceCount) * 10 - andThenCount * 14,
    24,
    97
  );
  const causalMeter = clamp(30 + foundCausal.length * 28 + (sentenceCount >= 3 ? 12 : 0), 26, 98);
  const nuanceMeter = clamp(
    34 + foundCounter.length * 34 + (casualFillers === 0 ? 14 : -12),
    24,
    96
  );

  let highlightedHtml = escapeHtml(clean);
  const allMatchedMarkers = [...foundCounter, ...foundStructure, ...foundCausal].sort(
    (a, b) => b.length - a.length
  );
  allMatchedMarkers.slice(0, 7).forEach((marker) => {
    const escapedMarker = marker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`\\b(${escapedMarker})\\b`, "gi");
    highlightedHtml = highlightedHtml.replace(re, "<mark>$1</mark>");
  });

  const strengths = [];
  const gaps = [];

  if (sentenceCount >= 3) {
    strengths.push(`Sustained multi-sentence structure (${sentenceCount} sentences, ${wordCount} words).`);
  } else {
    gaps.push("Expand single-block thoughts into distinct opening, supporting, and closing sentences.");
  }

  if (foundCausal.length > 0) {
    strengths.push(`Demonstrates explicit causal reasoning (${foundCausal.slice(0, 3).map((s) => `"${s}"`).join(", ")}).`);
  } else {
    gaps.push("Assertions are stated without explicit causal connectors ('because', 'therefore', 'as a result').");
  }

  if (foundStructure.length > 0) {
    strengths.push(`Uses clear organizational signposting (${foundStructure.slice(0, 3).map((s) => `"${s}"`).join(", ")}).`);
  } else {
    gaps.push("Add structural signposts ('First', 'For example', 'Finally') so listeners can track the sequence.");
  }

  if (foundCounter.length > 0) {
    strengths.push(`Integrates nuance or counter-perspective (${foundCounter.slice(0, 2).map((s) => `"${s}"`).join(", ")}).`);
  } else if (division !== "primary") {
    gaps.push("Acknowledge and address one reasonable counterpoint ('Although...', 'However...').");
  }

  if (andThenCount >= 2) {
    gaps.push(`Relies on repetitive "and then" chaining (${andThenCount}x) rather than precise transitions.`);
  }
  if (casualFillers > 0) {
    gaps.push("Contains informal intensifiers; calibrate register for academic precision.");
  }

  const confidence = clamp(76 + Math.min(14, Math.floor(wordCount / 5)) + (sentenceCount >= 3 ? 6 : 0), 74, 96);

  const observation =
    strengths.length > 0 && gaps.length > 0
      ? `${strengths[0]} Priority next step: ${gaps[0]}`
      : strengths.length > 0
      ? `${strengths[0]} Ready for higher-complexity audience adaptation prompts.`
      : gaps[0];

  const weeklyPlan = [];
  if (foundStructure.length === 0 || andThenCount >= 2) {
    weeklyPlan.push("Roadmap Focus: 60-second Signpost & Sequence scaffold (Opening Claim → Mechanism → Concrete Example).");
  } else {
    weeklyPlan.push("Roadmap Focus: Precision compression practice—deliver core thesis clearly in the first 15 words.");
  }
  if (foundCounter.length === 0) {
    weeklyPlan.push("Next Loop Milestone: Counter-perspective framing ('While some argue X, evidence shows Y') followed by comparable reassessment.");
  } else {
    weeklyPlan.push("Next Loop Milestone: Dual-register adaptation followed by comparable reassessment to verify transfer.");
  }

  // Data Minimization: Redact accidental email addresses or phone sequences & store only a short redacted snippet
  const redactedSnippet = clean
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[redacted-email]")
    .replace(/\+?\d[\d\s().-]{7,}\d/g, "[redacted-number]")
    .slice(0, 120);

  try {
    store.insertEvaluation({
      division: ["primary", "middle", "senior"].includes(division) ? division : "middle",
      promptTitle: String(promptTitle || "K-12 Explanation Task").slice(0, 80),
      responseText: redactedSnippet,
      level,
      confidence,
      createdAt: new Date().toISOString(),
    });
  } catch (_err) {
    // Non-blocking audit insert
  }

  return {
    sufficient: true,
    level,
    confidence,
    wordCount,
    sentenceCount,
    highlightedHtml,
    subMeters: [
      { label: "Sample Sufficiency", pct: sufficiencyMeter },
      { label: "Structural Signposting", pct: structureMeter },
      { label: "Causal Reasoning", pct: causalMeter },
      { label: "Perspective & Register", pct: nuanceMeter },
    ],
    strengths,
    gaps,
    observation,
    weeklyPlan,
    signals: {
      causal: foundCausal,
      structure: foundStructure,
      counterpoint: foundCounter,
    },
  };
}

module.exports = {
  evaluateStudentResponse,
  CAUSAL_MARKERS,
  STRUCTURE_MARKERS,
  COUNTERPOINT_MARKERS,
};
