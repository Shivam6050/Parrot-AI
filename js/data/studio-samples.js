/* ==========================================================================
   PARROT AI — Authentic Multimodal Activity Studio & Sample Report Data
   Uses criterion-referenced 4-tier levels (Emerging -> Developing ->
   Proficient -> Advanced), real spoken transcript excerpts, and zero emojis.
   ========================================================================== */

export function pctToTierLabel(pct) {
  const n = Number(pct) || 0;
  if (n >= 88) return "Advanced";
  if (n >= 74) return "Proficient";
  if (n >= 52) return "Developing";
  return "Emerging";
}

export const ACTIVITY_MODES = {
  speaking: {
    key: "act-speaking",
    modeLabel: "Speaking on a Topic",
    studentBadge: "Grade 8 · Maya L. · Fictional response",
    taskLabel: "Prompt · 60-Second Topic Talk",
    prompt: "“If you could redesign one space in your school, what would you change and why?”",
    spokenPlain:
      "I would turn our empty courtyard into a quiet reading garden. First, fresh air helps students focus between lessons, and two classes could share it every period—though I rushed my closing point.",
    quoteHtml:
      "<span class=\"quote-ts\">[00:04]</span> “I’d turn our empty courtyard into a reading garden. <mark>First, fresh air helps students focus,</mark> and <span class=\"quote-ts\">[00:29]</span> <mark>two classes could share it daily</mark>—though I rushed my ending.”",
    duration: "0:54",
    seconds: 54,
    compIndex: 0,
    overallTier: "Proficient",
    headlineSkill: "Topic Speaking Example",
    strengthTag: "Strength · Confident, expressive opening",
    gapTag: "Focus Area · Pacing the closing point",
    skills: [
      { name: "Confidence", pct: 84, tier: "Proficient" },
      { name: "Fluency", pct: 82, tier: "Proficient" },
      { name: "Thinking", pct: 58, tier: "Developing", focus: true },
      { name: "Expression", pct: 90, tier: "Advanced" },
      { name: "Articulation", pct: 78, tier: "Proficient" },
      { name: "Listening", pct: 80, tier: "Proficient" },
    ],
    planSteps: [
      "Jot a 3-word outline (Opening → Reason → Wrap-up) before speaking",
      "Practice two 60-second topic talks with a calm 10-second ending",
      "Reassess on an unseen school topic in the next cycle",
    ],
  },
  interview: {
    key: "act-interview",
    modeLabel: "1-on-1 Interview",
    studentBadge: "Grade 9 · Rohan K. · Fictional response",
    taskLabel: "Prompt · Guided 1-on-1 Interview",
    prompt: "“Tell me about a team problem you faced and how you helped solve it.”",
    spokenPlain:
      "During our science model build, our motor failed. Um, I listened to both teammates first, and we split testing into two quick checks so we finished on time.",
    quoteHtml:
      "<span class=\"quote-ts\">[00:07]</span> “Our science motor failed… <mark>um, I listened to both teammates first</mark> and <span class=\"quote-ts\">[00:41]</span> <mark>split testing into two quick checks</mark> so we finished on time.”",
    duration: "1:18",
    seconds: 78,
    compIndex: 5,
    overallTier: "Developing",
    headlineSkill: "1-on-1 Interview Example",
    strengthTag: "Strength · Attentive listening & relevant example",
    gapTag: "Focus Area · Steady poise on follow-up questions",
    skills: [
      { name: "Confidence", pct: 56, tier: "Developing", focus: true },
      { name: "Fluency", pct: 62, tier: "Developing" },
      { name: "Thinking", pct: 80, tier: "Proficient" },
      { name: "Expression", pct: 76, tier: "Proficient" },
      { name: "Articulation", pct: 74, tier: "Proficient" },
      { name: "Listening", pct: 91, tier: "Advanced" },
    ],
    planSteps: [
      "Use a calm 5-second pause before answering unexpected questions",
      "Frame examples with Situation → Action → Outcome",
      "Complete a 3-question mock follow-up interview",
    ],
  },
  gd: {
    key: "act-gd",
    modeLabel: "Group Discussion",
    studentBadge: "Grade 10 · Ananya R. · 4-Peer GD",
    taskLabel: "Prompt · 4-Student Group Discussion",
    prompt: "“Should schools replace written homework with weekly team projects?”",
    spokenPlain:
      "Building on Kabir's point about teamwork, projects teach real planning. However, keeping twenty minutes of quiet individual practice ensures core basics stay strong.",
    quoteHtml:
      "<span class=\"quote-ts\">[00:19]</span> “<mark>Building on Kabir’s teamwork point,</mark> projects build planning — <span class=\"quote-ts\">[00:44]</span> <mark>however, 20 minutes of quiet practice</mark> keeps core basics strong.”",
    duration: "1:12",
    seconds: 72,
    compIndex: 6,
    overallTier: "Advanced",
    headlineSkill: "Group Discussion Example",
    strengthTag: "Strength · Connects peers’ points & guides consensus",
    gapTag: "Focus Area · Keeping turns under 25 seconds",
    skills: [
      { name: "Confidence", pct: 91, tier: "Advanced" },
      { name: "Fluency", pct: 88, tier: "Advanced" },
      { name: "Thinking", pct: 92, tier: "Advanced" },
      { name: "Expression", pct: 84, tier: "Proficient" },
      { name: "Articulation", pct: 64, tier: "Developing", focus: true },
      { name: "Listening", pct: 94, tier: "Advanced" },
    ],
    planSteps: [
      "Summarize main contributions in under 20 seconds",
      "Invite one quieter peer into the discussion turn",
      "Reassess collaborative leadership in next group task",
    ],
  },
  reading: {
    key: "act-reading",
    modeLabel: "Reading & Writing",
    studentBadge: "Grade 7 · Aarav T. · Read & Summary",
    taskLabel: "Prompt · Passage Reading & 3-Sentence Summary",
    prompt: "“Read the short passage aloud clearly, then write a 3-sentence summary in your own words.”",
    spokenPlain:
      "Passage read aloud at a steady, expressive pace. Written summary: The inventor failed three times and then built a lighter wing and then finally flew across the ridge.",
    quoteHtml:
      "<span class=\"quote-ts\">[ Oral ]</span> <mark>Read aloud smoothly with clear phrasing.</mark><br /><span class=\"quote-ts\">[ Text ]</span> “He failed thrice <mark>and then</mark> built a lighter wing <mark>and then</mark> flew.”",
    duration: "0:46",
    seconds: 46,
    compIndex: 1,
    overallTier: "Developing",
    headlineSkill: "Reading & Writing Example",
    strengthTag: "Strength · Smooth oral reading & pacing",
    gapTag: "Focus Area · Written sentence connectors",
    skills: [
      { name: "Confidence", pct: 78, tier: "Proficient" },
      { name: "Fluency", pct: 84, tier: "Proficient" },
      { name: "Thinking", pct: 56, tier: "Developing", focus: true },
      { name: "Expression", pct: 64, tier: "Developing" },
      { name: "Articulation", pct: 62, tier: "Developing" },
      { name: "Listening", pct: 78, tier: "Proficient" },
    ],
    planSteps: [
      "Replace repeated 'and then' with 'First', 'Because', and 'Finally'",
      "Draft a 3-sentence cause-and-outcome written summary",
      "Complete next passage reading & written retell check",
    ],
  },
};

export const COMP_TO_MODE = [
  "speaking",  // 01 Confidence & Poise
  "reading",   // 02 Fluency & Natural Flow
  "speaking",  // 03 Thinking & Idea Structure
  "reading",   // 04 Expression & Tone
  "speaking",  // 05 Articulation & Clarity
  "interview", // 06 Listening & Interviews
  "gd",        // 07 Group Discussion Skills
  "reading",   // 08 Writing & Situation Fit
];

export const SAMPLE_REPORTS = {
  middle: {
    student: "Maya L.",
    grade: "Grade 8 · Section B",
    term: "Term 2 Communication Report",
    overallTier: "Proficient",
    growthNote: "Term 1: Developing → Term 2: Proficient",
    activities: [
      { name: "Topic Speaking", meta: "60s Talk · Fictional" },
      { name: "1-on-1 Interview", meta: "Guided Q&A · Fictional" },
      { name: "Group Discussion", meta: "4-Peer GD · Fictional" },
      { name: "Reading & Writing", meta: "Passage & Summary" },
    ],
    skills: [
      { name: "01 · Confidence & Poise", pct: 84, tier: "Proficient" },
      { name: "02 · Fluency & Natural Flow", pct: 82, tier: "Proficient" },
      { name: "03 · Thinking & Idea Structure", pct: 58, tier: "Developing", focus: true },
      { name: "04 · Expression & Tone", pct: 90, tier: "Advanced" },
      { name: "05 · Articulation & Clarity", pct: 78, tier: "Proficient" },
      { name: "06 · Listening & Interviews", pct: 82, tier: "Proficient" },
      { name: "07 · Group Discussion Skills", pct: 80, tier: "Proficient" },
      { name: "08 · Writing & Situation Fit", pct: 76, tier: "Proficient" },
    ],
    strengths: "Maya speaks with confidence and brings her answers to life with clear examples.",
    focusArea: "Pause before the final sentence so the main idea has time to land.",
    teacherNote: "Example note by Ms. R. Sharma (English Department) — Marked progress in speaking confidence since Term 1.",
    planSteps: ["Take 15 seconds to plan an opening, a reason and a closing line.", "Give two one-minute talks. Pause before the last sentence.", "Try the same pause in a group discussion next term."],
  },
  primary: {
    student: "Aarav T.",
    grade: "Grade 5 · Section A",
    term: "Term 2 Communication Report",
    overallTier: "Developing",
    growthNote: "Term 1: Emerging → Term 2: Developing",
    activities: [
      { name: "Topic Speaking", meta: "45s Book Talk · Fictional" },
      { name: "1-on-1 Interview", meta: "Guided Q&A · Fictional" },
      { name: "Group Discussion", meta: "Story Circle · Fictional" },
      { name: "Reading & Writing", meta: "Story & Short Note" },
    ],
    skills: [
      { name: "01 · Confidence & Poise", pct: 75, tier: "Proficient" },
      { name: "02 · Fluency & Natural Flow", pct: 82, tier: "Proficient" },
      { name: "03 · Thinking & Idea Structure", pct: 55, tier: "Developing", focus: true },
      { name: "04 · Expression & Tone", pct: 80, tier: "Proficient" },
      { name: "05 · Articulation & Clarity", pct: 64, tier: "Developing" },
      { name: "06 · Listening & Interviews", pct: 78, tier: "Proficient" },
      { name: "07 · Group Discussion Skills", pct: 62, tier: "Developing" },
      { name: "08 · Writing & Situation Fit", pct: 60, tier: "Developing" },
    ],
    strengths: "Aarav reads with expression and remembers the details of a story.",
    focusArea: "Vary the words that connect events instead of repeating “and then”.",
    teacherNote: "Example note by Mr. D. Thomas (Primary Coordinator) — Participating comfortably in small-group circles.",
    planSteps: ["Retell a story using “first”, “because” and “finally”.", "Tell two stories using four pictures for each one.", "Read a passage aloud and sum it up in three sentences."],
  },
  senior: {
    student: "Ananya R.",
    grade: "Grade 11 · Humanities",
    term: "Term 2 Communication Report",
    overallTier: "Advanced",
    growthNote: "Term 1: Proficient → Term 2: Advanced",
    activities: [
      { name: "Topic Speaking", meta: "90s Position Pitch · Fictional" },
      { name: "1-on-1 Interview", meta: "Panel Q&A · Fictional" },
      { name: "Group Discussion", meta: "5-Peer Seminar · Fictional" },
      { name: "Reading & Writing", meta: "Formal Proposal" },
    ],
    skills: [
      { name: "01 · Confidence & Poise", pct: 92, tier: "Advanced" },
      { name: "02 · Fluency & Natural Flow", pct: 89, tier: "Advanced" },
      { name: "03 · Thinking & Idea Structure", pct: 93, tier: "Advanced" },
      { name: "04 · Expression & Tone", pct: 88, tier: "Advanced" },
      { name: "05 · Articulation & Clarity", pct: 66, tier: "Developing", focus: true },
      { name: "06 · Listening & Interviews", pct: 94, tier: "Advanced" },
      { name: "07 · Group Discussion Skills", pct: 92, tier: "Advanced" },
      { name: "08 · Writing & Situation Fit", pct: 90, tier: "Advanced" },
    ],
    strengths: "Ananya connects ideas from different speakers and handles unexpected questions calmly.",
    focusArea: "Keep each point under 25 seconds to give others time to respond.",
    teacherNote: "Example note by Dr. K. Menon (Senior Academic Head) — Strong readiness for university admission interviews.",
    planSteps: ["Summarise one argument in 20 seconds.", "Invite a quieter classmate to share a different view.", "Practise both skills in a mock panel and a seminar next term."],
  },
};
