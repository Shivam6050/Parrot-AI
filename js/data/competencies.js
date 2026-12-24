/* ==========================================================================
   PARROT AI — Eight Core K-12 Communication Competencies & Rubric Tiers
   Edit competency titles, definitions, division tasks, or icons here.
   ========================================================================== */

export const TIER_TO_COUNT = {
  Emerging: 1,
  Developing: 2,
  Proficient: 3,
  Advanced: 4,
};

export const COMPETENCIES = [
  {
    num: "01",
    name: "Verbal Expression",
    short: "Verbal Expression",
    def: "Communicate thoughts, processes, and explanations clearly through organized speech.",
    lookFor: "Can a listener follow the sequence without needing external clarification?",
    tasks: {
      all: "Primary: 4-panel story retelling → Middle: 60s causal explanation → Senior: 90s policy trade-off synthesis.",
      primary: "Year 4 / Grade 3: Retell a 4-stage story sequence using explicit time-order transitions.",
      middle: "Year 8 / Grade 7: Explain how ocean evaporation produces rainfall in 60 seconds.",
      senior: "Year 12 / Grade 11: Deliver a 90-second oral synthesis comparing two urban transit policies.",
    },
  },
  {
    num: "02",
    name: "Written Communication",
    short: "Written Comm.",
    def: "Express ideas through coherent, reader-aware, and logically structured writing.",
    lookFor: "Does every supporting sentence directly advance or evidence the opening claim?",
    tasks: {
      all: "Primary: Rule paragraph → Middle: Evidence-backed proposal → Senior: Multi-source analytical brief.",
      primary: "Year 5 / Grade 4: Write a 5-sentence paragraph teaching rules of a playground game to a new pupil.",
      middle: "Year 8 / Grade 7: Write a structured memo proposing a new after-school club with resource evidence.",
      senior: "Year 11 / Grade 10: Draft a 250-word brief reconciling two conflicting historical primary sources.",
    },
  },
  {
    num: "03",
    name: "Listening & Comprehension",
    short: "Listening",
    def: "Understand spoken information, distinguish core claims from examples, and infer intent.",
    lookFor: "Does the student separate the speaker’s main premise from supporting anecdotes?",
    tasks: {
      all: "Primary: Fable recall & motive → Middle: Two-speaker debate summary → Senior: Unstated premise detection.",
      primary: "Year 3 / Grade 2: Listen to a 45-second audio fable and identify the problem and physical solution.",
      middle: "Year 7 / Grade 6: Listen to two peers debating homework schedules and summarize each core reason.",
      senior: "Year 13 / Grade 12: Listen to a lecture excerpt and pinpoint two unstated economic assumptions.",
    },
  },
  {
    num: "04",
    name: "Presentation Skills",
    short: "Presentation",
    def: "Structure, signpost, and deliver complex material clearly to a defined audience.",
    lookFor: "Can listeners recall the central takeaway and two supporting pillars afterward?",
    tasks: {
      all: "Primary: Poster show-and-explain → Middle: Survey data walkthrough → Senior: Lay-panel research defense.",
      primary: "Year 5 / Grade 4: Present a magnet experiment using Question, Test, and Discovery.",
      middle: "Year 9 / Grade 8: Walk classmates through a transport survey chart with clear context and takeaway.",
      senior: "Year 12 / Grade 11: Present a 2-minute capstone research summary to non-specialist judges.",
    },
  },
  {
    num: "05",
    name: "Conversational Ability",
    short: "Conversation",
    def: "Participate in purposeful dialogue, maintain context, and ask connected follow-up questions.",
    lookFor: "Does the follow-up question build directly upon what the partner just said?",
    tasks: {
      all: "Primary: Partner curiosity prompt → Middle: Group schedule negotiation → Senior: Socratic probe.",
      primary: "Year 4 / Grade 3: Ask two relevant clarifying questions after hearing a partner’s build plan.",
      middle: "Year 8 / Grade 7: Complete a 4-turn collaborative planning exchange resolving a timetable clash.",
      senior: "Year 11 / Grade 10: Probe an assumption respectfully during a structured Socratic seminar.",
    },
  },
  {
    num: "06",
    name: "Critical Thinking & Articulation",
    short: "Critical Reasoning",
    def: "Organize reasoning, support claims with relevant evidence, and address counterpoints.",
    lookFor: "Does the learner explain why their evidence supports the claim and address an objection?",
    tasks: {
      all: "Primary: Opinion + two distinct reasons → Middle: Claim-Evidence-Counterpoint → Senior: Steelman rebuttal.",
      primary: "Year 6 / Grade 5: Support an opinion on breaktime length with two non-overlapping reasons.",
      middle: "Year 9 / Grade 8: Defend a position on library tablets using Claim, Evidence, and Counterpoint.",
      senior: "Year 13 / Grade 12: Formulate the strongest objection to your thesis and explain why your view holds.",
    },
  },
  {
    num: "07",
    name: "Interpersonal Communication",
    short: "Interpersonal",
    def: "Communicate constructively and respectfully during collaborative problem-solving.",
    lookFor: "Does the student acknowledge a differing perspective before proposing an alternative?",
    tasks: {
      all: "Primary: Kind peer draft feedback → Middle: Lab discrepancy check → Senior: Team deadlock mediation.",
      primary: "Year 5 / Grade 4: Give one specific compliment and one clarity suggestion on a peer’s story.",
      middle: "Year 7 / Grade 6: Resolve conflicting thermometer readings with a lab partner constructively.",
      senior: "Year 12 / Grade 11: Mediate a design deadlock by proposing an agreed empirical test.",
    },
  },
  {
    num: "08",
    name: "Communication Adaptability",
    short: "Adaptability",
    def: "Adjust register, detail, and framing to match audience, purpose, and setting.",
    lookFor: "Which vocabulary, examples, and tone choices shifted for the new listener?",
    tasks: {
      all: "Primary: Younger buddy vs. parent → Middle: Chat note vs. formal memo → Senior: Year 6 vs. specialist panel.",
      primary: "Year 6 / Grade 5: Explain a library borrowing rule to a Year 1 buddy, then to a visiting parent.",
      middle: "Year 9 / Grade 8: Rewrite an informal group-chat project update as a formal summary for the Head.",
      senior: "Year 12 / Grade 11: Explain CRISPR gene editing first for a Year 7 class, then for a biology panel.",
    },
  },
];

export const COMP_ICONS = [
  '<path d="M12 19v3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><rect x="9" y="2" width="6" height="13" rx="3"/>',
  '<path d="M13 21h8"/><path d="M21.2 6.8a1 1 0 0 0-4-4L3.8 16.2a2 2 0 0 0-.5.8L2 21.4a.5.5 0 0 0 .6.6l4.4-1.3a2 2 0 0 0 .8-.5z"/>',
  '<path d="M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 10a3.5 3.5 0 1 1-7 0"/><path d="M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 1 1 0 4"/>',
  '<path d="M2 3h20"/><path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"/><path d="m7 21 5-5 5 5"/>',
  '<path d="M16 10a2 2 0 0 1-2 2H6.8a2 2 0 0 0-1.4.6L3.2 14.8A.7.7 0 0 1 2 14.3V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/><path d="M20 9a2 2 0 0 1 2 2v10.3a.7.7 0 0 1-1.2.5l-2.2-2.2a2 2 0 0 0-1.4-.6H10a2 2 0 0 1-2-2v-1"/>',
  '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  '<path d="m18 14 4 4-4 4"/><path d="m18 2 4 4-4 4"/><path d="M2 18h1.97a4 4 0 0 0 3.3-1.7l5.45-8.6a4 4 0 0 1 3.3-1.7H22"/><path d="M2 6h1.97a4 4 0 0 1 3.6 2.2"/><path d="M22 18h-6.04a4 4 0 0 1-3.3-1.8l-.36-.45"/>',
];

export const MATRIX_LABELS = {
  all: "K–12 Progression",
  primary: "Primary Task (Y1–Y6)",
  middle: "Middle Task (Y7–Y9)",
  senior: "Senior Task (Y10–Y13)",
};

export const COMP_DIAGRAM_TAGS = [
  "Sequenced Speech Flow",
  "Structured Composition",
  "Active Comprehension",
  "Audience Signposting",
  "Contextual Turn-Taking",
  "Claim · Evidence · Rebuttal",
  "Collaborative Mediation",
  "Audience Register Shift",
];

export function compIcon(i, size = 22) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${COMP_ICONS[i]}</svg>`;
}
