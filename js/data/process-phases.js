/* ==========================================================================
   PARROT AI — 5-Step Continuous Loop (#how-it-works)
   Instant-scan visual loop cards: 1 crisp line + 1 short example.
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
    diagramTag: "Speaking · Interview · GD · Reading",
    title: "Classroom activities",
    desc: "Start with a short talk, an interview, a group discussion or a reading task.",
    example: "“60s topic talk + 2-min interview + group discussion.”",
  },
  {
    label: "Analyse",
    icon: "understand",
    time: "8 core skills",
    diagramTag: "8 Core Skill Parameters",
    title: "Analyse core skills",
    desc: "Explore skills like fluency, listening and organising ideas.",
    example: "“Strong fluency — idea ordering flagged for focus.”",
  },
  {
    label: "Report",
    icon: "personalize",
    time: "Example review",
    diagramTag: "Personalised Skill Profile",
    title: "A personal report",
    desc: "See the strengths and next steps a teacher could review.",
    example: "“Maya has a clear opening. Try slowing down the last line.”",
  },
  {
    label: "Improve",
    icon: "practice",
    time: "Tailored practice",
    diagramTag: "Personal Improvement Plan",
    title: "A practice plan",
    desc: "Choose a short exercise based on the student’s priority.",
    example: "“3-step speaking frame + calm mock interview.”",
  },
  {
    label: "Track",
    icon: "reassess",
    time: "Term by term",
    diagramTag: "Visible Growth Record",
    title: "Track progress",
    desc: "Repeat the activity next term and compare both examples.",
    example: "“Grew from Developing → Proficient this term.”",
  },
];

export function svgIcon(name, size = 22) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;
}
