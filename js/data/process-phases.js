/* ==========================================================================
   PARROT AI — 5-Process Continuous Loop Definitions (#how-it-works)
   ========================================================================== */

export const ICONS = {
  assess: '<path d="M8 2h8v4H8z"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M8 12h.01M8 16h.01M12 12h4M12 16h4"/>',
  understand: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  personalize: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
  practice: '<path d="M16 10a2 2 0 0 1-2 2H6.8a2 2 0 0 0-1.4.6L3.2 14.8A.7.7 0 0 1 2 14.3V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/><path d="M20 9a2 2 0 0 1 2 2v10.3a.7.7 0 0 1-1.2.5l-2.2-2.2a2 2 0 0 0-1.4-.6H10a2 2 0 0 1-2-2v-1"/>',
  reassess: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
};

export const PHASES = [
  {
    label: "Assess",
    icon: "assess",
    time: "20 min baseline",
    diagramTag: "Live Task Capture",
    title: "Assess — Multimodal Baseline Tasks",
    desc: "Students complete short, low-anxiety speaking, writing, listening, and reasoning prompts matched to their year group.",
    example: "“Explain in 60 seconds why our school could start a community garden—state your view and how it would work.”",
  },
  {
    label: "Understand",
    icon: "understand",
    time: "Quoted rubric spans",
    diagramTag: "Rubric Evidence Mapping",
    title: "Understand — Evidence-Linked Profile",
    desc: "Responses map to a four-tier rubric quoting the exact student phrases behind every placement—withholding scores when samples are too brief.",
    example: "“Clear opening opinion captured, but causal justification is missing—quoted sentence flagged for teacher review.”",
  },
  {
    label: "Personalize",
    icon: "personalize",
    time: "Adaptive student roadmap",
    diagramTag: "Individualized Pathway",
    title: "Personalize — Tailored Student Roadmap",
    desc: "Parrot AI generates a personalized roadmap around each learner’s specific improvement needs, reviewed and approved by their teacher.",
    example: "“Active roadmap milestone: support an opening claim with a causal reason and one concrete example.”",
  },
  {
    label: "Practice",
    icon: "practice",
    time: "Targeted skill practice",
    diagramTag: "Guided Turn-Taking Practice",
    title: "Practice — Structured Skill Activities",
    desc: "Focused, calm dialogue and explanation scaffolds build the exact skill in the student’s roadmap without noisy gamification or public rankings.",
    example: "“Apply your 3-step roadmap scaffold (Claim → Causal Reason → Concrete Example) to an unseen topic.”",
  },
  {
    label: "Reassess",
    icon: "reassess",
    time: "Continuous loop",
    diagramTag: "Longitudinal Loop Transfer",
    title: "Reassess — Measure Growth & Evolve",
    desc: "Comparable assessments verify skill transfer on fresh topics, updating the student’s longitudinal record and setting the next loop goal.",
    example: "“Explain why the school could launch a library club—verifying whether causal reasons now anchor the claim.”",
  },
];

export function svgIcon(name, size = 22) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;
}
