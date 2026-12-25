/* ==========================================================================
   PARROT AI — Visual Multimodal Activity Studio Data (#workspace)
   Showcases real student activities (Topic Speaking, Interviews, Group
   Discussions, Reading) -> Core Skill Parameters -> Personalised Report & Plan.
   ========================================================================== */

export const ACTIVITY_MODES = {
  speaking: {
    key: "act-speaking",
    modeLabel: "Speaking on a Topic",
    studentBadge: "Grade 8 · Maya L. · 60s Topic Talk",
    taskLabel: "Activity · Speaking on a Topic",
    prompt: "“If you could redesign one space in your school, what would you change and why?”",
    quoteHtml:
      "“I would turn our empty courtyard into an outdoor reading garden. <mark>First, fresh air helps students focus,</mark> and <mark>for example, two classes could use it every period</mark>—though I rushed my ending.”",
    duration: "0:54",
    seconds: 54,
    compIndex: 0,
    overallTier: "Proficient",
    headlineSkill: "Topic Speaking Profile",
    strengthTag: "✓ Strong Confidence & Expression",
    gapTag: "⚡ Focus: Conclusion & Idea Pacing",
    skills: [
      { name: "Confidence", pct: 86 },
      { name: "Fluency", pct: 84 },
      { name: "Thinking", pct: 64, focus: true },
      { name: "Expression", pct: 88 },
      { name: "Articulation", pct: 79 },
      { name: "Listening", pct: 82 },
    ],
    planSteps: [
      "3-step topic frame (Opening → Reason → Wrap-up)",
      "60-second paced speaking drill without rushing",
      "Follow-up topic talk to verify structure",
    ],
  },
  interview: {
    key: "act-interview",
    modeLabel: "1-on-1 Interview",
    studentBadge: "Grade 9 · Rohan K. · 2-Min Interview",
    taskLabel: "Activity · Guided 1-on-1 Interview",
    prompt: "“Interviewer: Tell me about a team challenge you faced and how you helped solve it.”",
    quoteHtml:
      "“During our science model build, our motor stopped working… <mark>um, I listened to both teammates first</mark> and <mark>we split testing into two quick checks</mark> so we finished on time.”",
    duration: "1:18",
    seconds: 78,
    compIndex: 5,
    overallTier: "Developing",
    headlineSkill: "1-on-1 Interview Profile",
    strengthTag: "✓ Strong Listening & Relevant Answer",
    gapTag: "⚡ Focus: Hesitation Under Follow-Ups",
    skills: [
      { name: "Confidence", pct: 58, focus: true },
      { name: "Fluency", pct: 66 },
      { name: "Thinking", pct: 81 },
      { name: "Expression", pct: 74 },
      { name: "Articulation", pct: 72 },
      { name: "Listening", pct: 91 },
    ],
    planSteps: [
      "10-second calm pause routine before answering",
      "STAR interview story practice (Situation → Action → Result)",
      "2-minute mock follow-up interview check",
    ],
  },
  gd: {
    key: "act-gd",
    modeLabel: "Group Discussion",
    studentBadge: "Grade 10 · Ananya & Peers · 4-Student GD",
    taskLabel: "Activity · Collaborative Group Discussion",
    prompt: "“Group Topic: Should schools replace written homework with weekly team projects?”",
    quoteHtml:
      "“<mark>Building on Kabir’s point about teamwork,</mark> projects teach real planning—<mark>however, keeping 20 minutes of quiet practice</mark> ensures nobody falls behind in basics.”",
    duration: "1:12",
    seconds: 72,
    compIndex: 6,
    overallTier: "Advanced",
    headlineSkill: "Group Discussion Profile",
    strengthTag: "✓ Connects Peers’ Ideas & Leads Calmly",
    gapTag: "⚡ Focus: Keep Points Under 25 Seconds",
    skills: [
      { name: "Confidence", pct: 90 },
      { name: "Fluency", pct: 87 },
      { name: "Thinking", pct: 92 },
      { name: "Expression", pct: 86 },
      { name: "Articulation", pct: 74, focus: true },
      { name: "Listening", pct: 94 },
    ],
    planSteps: [
      "Crisp 20-second point summary drill",
      "Invite quieter teammates into the discussion",
      "Next group discussion leadership check",
    ],
  },
  reading: {
    key: "act-reading",
    modeLabel: "Reading & Writing",
    studentBadge: "Grade 7 · Aarav T. · Reading & Summary",
    taskLabel: "Activity · Expressive Reading & Written Summary",
    prompt: "“Read the short passage aloud clearly, then write a 3-sentence summary in your own words.”",
    quoteHtml:
      "“<mark>Read passage aloud smoothly at a natural pace.</mark> Written note: The inventor failed three times <mark>and then</mark> tried a lighter wing <mark>and then</mark> it finally flew.”",
    duration: "0:46",
    seconds: 46,
    compIndex: 1,
    overallTier: "Developing",
    headlineSkill: "Reading & Writing Profile",
    strengthTag: "✓ Smooth Reading Fluency & Clear Words",
    gapTag: "⚡ Focus: Written Sentence Links & Structure",
    skills: [
      { name: "Confidence", pct: 79 },
      { name: "Fluency", pct: 85 },
      { name: "Thinking", pct: 60, focus: true },
      { name: "Expression", pct: 76 },
      { name: "Articulation", pct: 82 },
      { name: "Listening", pct: 80 },
    ],
    planSteps: [
      "Replace repeated 'and then' with 'First', 'Because', 'Finally'",
      "3-sentence clear written summary frame",
      "Fresh passage reading & short writing check",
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
    grade: "Grade 8 · Middle School",
    term: "Term 2 Student Communication Report",
    overallTier: "Proficient",
    growthNote: "Term 1: Developing → Term 2: Proficient ↑",
    activities: [
      { name: "Topic Speaking", meta: "60s talk · Completed ✓" },
      { name: "1-on-1 Interview", meta: "Guided Q&A · Completed ✓" },
      { name: "Group Discussion", meta: "4-peer GD · Completed ✓" },
      { name: "Reading & Writing", meta: "Passage & summary ✓" },
    ],
    skills: [
      { name: "01 · Confidence & Poise", pct: 86 },
      { name: "02 · Fluency & Natural Flow", pct: 84 },
      { name: "03 · Thinking & Idea Structure", pct: 64, focus: true },
      { name: "04 · Expression & Tone", pct: 88 },
      { name: "05 · Articulation & Clarity", pct: 79 },
      { name: "06 · Listening & Interviews", pct: 82 },
      { name: "07 · Group Discussion Skills", pct: 81 },
      { name: "08 · Writing & Situation Fit", pct: 77 },
    ],
    strengths:
      "Speaks comfortably with expressive tone, listens carefully to interview questions, and supports points with clear school examples.",
    focusArea:
      "Rushes the closing sentence in 60-second topic talks when ideas aren’t ordered before starting.",
    teacherNote:
      "Reviewed & Approved by Ms. R. Sharma (Communication Lead) — Visible jump in speaking confidence since Term 1.",
    planSteps: [
      "Use the 3-step speaking frame (Opening Point → Clear Reason → Calm Wrap-up)",
      "Complete two 60-second paced topic talks without rushing the ending",
      "Term 3 follow-up check across topic speaking and group discussion",
    ],
  },
  primary: {
    student: "Aarav T.",
    grade: "Grade 5 · Primary School",
    term: "Term 2 Student Communication Report",
    overallTier: "Developing",
    growthNote: "Term 1: Emerging → Term 2: Developing ↑",
    activities: [
      { name: "Topic Speaking", meta: "45s book talk · Completed ✓" },
      { name: "1-on-1 Interview", meta: "Friendly Q&A · Completed ✓" },
      { name: "Group Discussion", meta: "Story circle · Completed ✓" },
      { name: "Reading & Writing", meta: "Story read & note ✓" },
    ],
    skills: [
      { name: "01 · Confidence & Poise", pct: 74 },
      { name: "02 · Fluency & Natural Flow", pct: 83 },
      { name: "03 · Thinking & Idea Structure", pct: 58, focus: true },
      { name: "04 · Expression & Tone", pct: 81 },
      { name: "05 · Articulation & Clarity", pct: 72 },
      { name: "06 · Listening & Interviews", pct: 79 },
      { name: "07 · Group Discussion Skills", pct: 70 },
      { name: "08 · Writing & Situation Fit", pct: 68 },
    ],
    strengths:
      "Reads aloud smoothly with lively expression and recalls key listening story details accurately.",
    focusArea:
      "Links ideas with repeated 'and then' loops when retelling stories or writing short summaries.",
    teacherNote:
      "Reviewed & Approved by Mr. D. Thomas (Primary Coordinator) — Participating much more happily in group circles.",
    planSteps: [
      "Practice retelling stories using 'First', 'Because', and 'Finally'",
      "Complete two 4-picture story ordering activities",
      "Next expressive reading and 3-sentence summary check",
    ],
  },
  senior: {
    student: "Ananya R.",
    grade: "Grade 11 · Senior School",
    term: "Term 2 Student Communication Report",
    overallTier: "Advanced",
    growthNote: "Term 1: Proficient → Term 2: Advanced ↑",
    activities: [
      { name: "Topic Speaking", meta: "90s issue pitch · Completed ✓" },
      { name: "1-on-1 Interview", meta: "Mock panel Q&A · Completed ✓" },
      { name: "Group Discussion", meta: "5-peer consensus · Completed ✓" },
      { name: "Reading & Writing", meta: "Formal proposal ✓" },
    ],
    skills: [
      { name: "01 · Confidence & Poise", pct: 91 },
      { name: "02 · Fluency & Natural Flow", pct: 88 },
      { name: "03 · Thinking & Idea Structure", pct: 92 },
      { name: "04 · Expression & Tone", pct: 87 },
      { name: "05 · Articulation & Clarity", pct: 75, focus: true },
      { name: "06 · Listening & Interviews", pct: 94 },
      { name: "07 · Group Discussion Skills", pct: 92 },
      { name: "08 · Writing & Situation Fit", pct: 89 },
    ],
    strengths:
      "Guides group discussions calmly, builds respectfully on classmates’ ideas, and answers unexpected interview follow-ups with poise.",
    focusArea:
      "Can keep individual turns under 25 seconds during fast multi-speaker discussions.",
    teacherNote:
      "Reviewed & Approved by Dr. K. Menon (Senior Academic Head) — Strong readiness for university and leadership interviews.",
    planSteps: [
      "Crisp 20-second core-point summary drill",
      "Draw quieter teammates into shared group consensus",
      "Term 3 mock admission interview & discussion check",
    ],
  },
};
