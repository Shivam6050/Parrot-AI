/* ==========================================================================
   PARROT AI — 5-Step Continuous Loop (#how-it-works)
   Short, visual, zero-jargon steps any school leader scans in 3 seconds.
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
    label: "Activities",
    icon: "assess",
    time: "Multi-format input",
    diagramTag: "Reading · Speaking · Interviews · GD",
    title: "01 · Capture Real Activities",
    desc: "Students take short reading, topic speaking, 1-on-1 interview, and group discussion tasks.",
    example: "“60-second topic talk + 2-minute guided interview + short group discussion.”",
  },
  {
    label: "Analyse",
    icon: "understand",
    time: "Core skill check",
    diagramTag: "8 Core Skill Parameters",
    title: "02 · Analyse Core Skills",
    desc: "Parrot AI evaluates confidence, fluency, thinking, expression, articulation, and listening.",
    example: "“Strong fluency & expression spotted — idea ordering flagged as focus area.”",
  },
  {
    label: "Report",
    icon: "personalize",
    time: "Teacher-reviewed",
    diagramTag: "Personalised Skill Profile",
    title: "03 · Personalised Student Report",
    desc: "Each student gets a clear visual skill profile showing strengths and gaps, reviewed by teachers.",
    example: "“Visual report ready for teacher sign-off in under 45 seconds.”",
  },
  {
    label: "Improve",
    icon: "practice",
    time: "Custom action plan",
    diagramTag: "Targeted Practice Plan",
    title: "04 · Personal Improvement Plan",
    desc: "Students receive short, guided practice activities matched specifically to where they struggle.",
    example: "“Custom plan: 3-point idea organizer + calm mock interview practice.”",
  },
  {
    label: "Track",
    icon: "reassess",
    time: "Visible growth",
    diagramTag: "Term-Over-Term Growth",
    title: "05 · Track Visible Progress",
    desc: "Follow-up activities measure real improvement over time for teachers, principals, and parents.",
    example: "“Confidence & structure improved from Developing → Proficient this term.”",
  },
];

export function svgIcon(name, size = 22) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;
}
