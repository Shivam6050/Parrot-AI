/* ==========================================================================
   PARROT AI — Visual Multimodal Activity Studio & Sample Report Data
   Concise, instant-scan activity records & 3-grade sample student reports.
   ========================================================================== */

export const ACTIVITY_MODES = {
  speaking: {
    key: "act-speaking",
    modeLabel: "Speaking on a Topic",
    studentBadge: "Grade 8 · Maya L. · 60s Talk",
    taskLabel: "Activity · 60s Topic Talk",
    prompt: "“Redesign one space in your school—what would you change and why?”",
    quoteHtml:
      "“I’d turn our courtyard into a reading garden. <mark>First, fresh air helps focus,</mark> and <mark>two classes could use it daily</mark>—though I rushed my ending.”",
    duration: "0:54",
    seconds: 54,
    compIndex: 0,
    overallTier: "Proficient",
    headlineSkill: "Topic Speaking Profile",
    strengthTag: "✓ Confident & Expressive",
    gapTag: "⚡ Focus: Closing Pace",
    skills: [
      { name: "Confidence", pct: 86 },
      { name: "Fluency", pct: 84 },
      { name: "Thinking", pct: 64, focus: true },
      { name: "Expression", pct: 88 },
      { name: "Articulation", pct: 79 },
      { name: "Listening", pct: 82 },
    ],
    planSteps: [
      "3-step frame (Opening → Reason → Wrap-up)",
      "60-second paced speaking drill",
      "Follow-up topic talk check",
    ],
  },
  interview: {
    key: "act-interview",
    modeLabel: "1-on-1 Interview",
    studentBadge: "Grade 9 · Rohan K. · 2m Q&A",
    taskLabel: "Activity · Guided 1-on-1 Interview",
    prompt: "“Tell me about a team problem you faced and how you helped solve it.”",
    quoteHtml:
      "“Our science motor failed… <mark>um, I listened to both teammates</mark> and <mark>split testing into two quick checks</mark> so we finished on time.”",
    duration: "1:18",
    seconds: 78,
    compIndex: 5,
    overallTier: "Developing",
    headlineSkill: "1-on-1 Interview Profile",
    strengthTag: "✓ Attentive & On-Topic",
    gapTag: "⚡ Focus: Follow-Up Poise",
    skills: [
      { name: "Confidence", pct: 58, focus: true },
      { name: "Fluency", pct: 66 },
      { name: "Thinking", pct: 81 },
      { name: "Expression", pct: 74 },
      { name: "Articulation", pct: 72 },
      { name: "Listening", pct: 91 },
    ],
    planSteps: [
      "10-second calm pause before answering",
      "Situation → Action → Result story drill",
      "2-minute mock interview follow-up",
    ],
  },
  gd: {
    key: "act-gd",
    modeLabel: "Group Discussion",
    studentBadge: "Grade 10 · Ananya · 4-Peer GD",
    taskLabel: "Activity · 4-Student Group Discussion",
    prompt: "“Should schools replace written homework with weekly team projects?”",
    quoteHtml:
      "“<mark>Building on Kabir’s teamwork point,</mark> projects build planning—<mark>however, 20 minutes of quiet practice</mark> keeps core basics strong.”",
    duration: "1:12",
    seconds: 72,
    compIndex: 6,
    overallTier: "Advanced",
    headlineSkill: "Group Discussion Profile",
    strengthTag: "✓ Connects Peers & Leads",
    gapTag: "⚡ Focus: 20s Concise Turns",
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
      "Invite quieter teammates into turns",
      "Next group discussion leadership check",
    ],
  },
  reading: {
    key: "act-reading",
    modeLabel: "Reading & Writing",
    studentBadge: "Grade 7 · Aarav T. · Read & Write",
    taskLabel: "Activity · Reading & 3-Line Summary",
    prompt: "“Read the passage aloud smoothly, then write a 3-sentence summary.”",
    quoteHtml:
      "“<mark>Read aloud smoothly at natural pace.</mark> Summary: He failed thrice <mark>and then</mark> built a lighter wing <mark>and then</mark> flew.”",
    duration: "0:46",
    seconds: 46,
    compIndex: 1,
    overallTier: "Developing",
    headlineSkill: "Reading & Writing Profile",
    strengthTag: "✓ Smooth Reading Fluency",
    gapTag: "⚡ Focus: Sentence Connectors",
    skills: [
      { name: "Confidence", pct: 79 },
      { name: "Fluency", pct: 85 },
      { name: "Thinking", pct: 60, focus: true },
      { name: "Expression", pct: 76 },
      { name: "Articulation", pct: 82 },
      { name: "Listening", pct: 80 },
    ],
    planSteps: [
      "Use 'First', 'Because', 'Finally' instead of 'and then'",
      "3-sentence structured summary frame",
      "Fresh reading & short writing check",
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
    term: "Term 2 Communication Report",
    overallTier: "Proficient",
    growthNote: "Term 1: Developing → Term 2: Proficient ↑",
    activities: [
      { name: "Topic Speaking", meta: "60s talk · Done ✓" },
      { name: "1-on-1 Interview", meta: "Guided Q&A · Done ✓" },
      { name: "Group Discussion", meta: "4-peer GD · Done ✓" },
      { name: "Reading & Writing", meta: "Read & summary ✓" },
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
    strengths: "Confident voice, expressive tone, and clear interview examples.",
    focusArea: "Rushes closing points in 60s talks without a quick pre-outline.",
    teacherNote: "Approved by Ms. R. Sharma — Clear jump in speaking poise since Term 1.",
    planSteps: [
      "3-step frame (Opening Point → Reason → Calm Wrap-up)",
      "Two 60-second paced topic talks",
      "Term 3 speaking & group discussion check",
    ],
  },
  primary: {
    student: "Aarav T.",
    grade: "Grade 5 · Primary School",
    term: "Term 2 Communication Report",
    overallTier: "Developing",
    growthNote: "Term 1: Emerging → Term 2: Developing ↑",
    activities: [
      { name: "Topic Speaking", meta: "45s book talk · Done ✓" },
      { name: "1-on-1 Interview", meta: "Friendly Q&A · Done ✓" },
      { name: "Group Discussion", meta: "Story circle · Done ✓" },
      { name: "Reading & Writing", meta: "Story & note ✓" },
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
    strengths: "Smooth, expressive story reading and accurate listening recall.",
    focusArea: "Uses repeated 'and then' loops when retelling or writing notes.",
    teacherNote: "Approved by Mr. D. Thomas — Happier speaking up in small circles.",
    planSteps: [
      "Retell stories with 'First', 'Because', 'Finally'",
      "Two 4-picture story ordering tasks",
      "Next reading & 3-sentence summary check",
    ],
  },
  senior: {
    student: "Ananya R.",
    grade: "Grade 11 · Senior School",
    term: "Term 2 Communication Report",
    overallTier: "Advanced",
    growthNote: "Term 1: Proficient → Term 2: Advanced ↑",
    activities: [
      { name: "Topic Speaking", meta: "90s pitch · Done ✓" },
      { name: "1-on-1 Interview", meta: "Mock panel · Done ✓" },
      { name: "Group Discussion", meta: "5-peer GD · Done ✓" },
      { name: "Reading & Writing", meta: "Proposal ✓" },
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
    strengths: "Guides group consensus calmly and handles surprise interview follow-ups.",
    focusArea: "Keep individual points under 25 seconds in fast discussions.",
    teacherNote: "Approved by Dr. K. Menon — Strong university interview readiness.",
    planSteps: [
      "20-second crisp summary drill",
      "Bring quieter teammates into group consensus",
      "Term 3 mock panel interview check",
    ],
  },
};
