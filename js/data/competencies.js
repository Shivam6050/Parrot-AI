/* ==========================================================================
   PARROT AI — Eight Core Communication Skills (#competencies)
   Plain-English, zero-jargon definitions & real classroom activity examples.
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
    name: "Confidence & Poise",
    short: "Confidence",
    def: "Speaking up comfortably without freezing during topics, interviews, or class discussions.",
    lookFor: "Steady start, completes thoughts calmly, and recovers smoothly after pauses.",
    tasks: {
      all: "“Introduce an idea to your group and answer one follow-up question calmly.”",
      primary: "“Tell classmates about your favourite book in 45 seconds.”",
      middle: "“Share your opinion on a school topic and explain why it matters.”",
      senior: "“Defend your viewpoint in a 2-minute mock admission interview.”",
    },
  },
  {
    num: "02",
    name: "Fluency & Natural Flow",
    short: "Fluency",
    def: "Reading and speaking at a smooth, natural pace without constant stops or restarts.",
    lookFor: "Smooth sentence flow, natural pauses, and steady speaking rhythm.",
    tasks: {
      all: "“Read a short passage aloud and explain its main message smoothly.”",
      primary: "“Read a short story paragraph aloud with natural pauses.”",
      middle: "“Speak for 60 seconds on how teamwork helps in sports or projects.”",
      senior: "“Deliver a smooth 90-second opening statement on a current issue.”",
    },
  },
  {
    num: "03",
    name: "Thinking & Idea Structure",
    short: "Thinking",
    def: "Organizing thoughts into a clear beginning, main reason, and conclusion.",
    lookFor: "Clear opening point, logical sequence of reasons, and a neat wrap-up.",
    tasks: {
      all: "“Speak on a topic using three clear steps: Main Point → Reason → Example.”",
      primary: "“Explain a 4-picture story in the right order from start to finish.”",
      middle: "“Explain why schools need outdoor learning using two clear reasons.”",
      senior: "“Structure a balanced response weighing pros, cons, and your conclusion.”",
    },
  },
  {
    num: "04",
    name: "Expression & Tone",
    short: "Expression",
    def: "Using clear words and expressive voice tone so listeners stay engaged and understand.",
    lookFor: "Expressive reading, clear word choice, and emphasis on key ideas.",
    tasks: {
      all: "“Read and retell a passage so listeners clearly feel the main point.”",
      primary: "“Read a dialogue passage with expressive voice and clear emotion.”",
      middle: "“Describe an invention vividly so classmates can picture how it works.”",
      senior: "“Deliver a persuasive pitch that engages a panel of school leaders.”",
    },
  },
  {
    num: "05",
    name: "Articulation & Clarity",
    short: "Articulation",
    def: "Putting complex thoughts into crisp, easy-to-follow sentences without rambling.",
    lookFor: "Direct, understandable sentences that make the student’s point unmistakable.",
    tasks: {
      all: "“Explain how something works in 60 seconds so a younger student gets it.”",
      primary: "“Explain the rules of your favourite playground game step by step.”",
      middle: "“Explain how rainwater turns into clouds and rain in simple words.”",
      senior: "“Summarize a complex topic clearly in under 60 seconds.”",
    },
  },
  {
    num: "06",
    name: "Listening & Interviews",
    short: "Interviews",
    def: "Understanding spoken questions carefully and giving relevant, thoughtful answers.",
    lookFor: "Answers the actual question asked, recalls key details, and stays on topic.",
    tasks: {
      all: "“Answer three guided 1-on-1 interview questions with clear examples.”",
      primary: "“Listen to a short audio story and answer two questions about why it happened.”",
      middle: "“Take a 2-minute 1-on-1 interview about a project you enjoyed.”",
      senior: "“Handle unexpected follow-up questions in a mock leadership interview.”",
    },
  },
  {
    num: "07",
    name: "Group Discussion Skills",
    short: "Group Discussion",
    def: "Participating constructively in group discussions—listening to peers and adding value.",
    lookFor: "Respectful turn-taking, building on classmates’ points, and polite disagreement.",
    tasks: {
      all: "“Join a group discussion, build on a classmate’s point, and suggest a solution.”",
      primary: "“Decide together as a group which class activity to pick and share one reason.”",
      middle: "“Build on a teammate’s idea during a 4-student topic discussion.”",
      senior: "“Guide a group discussion toward a shared decision when opinions differ.”",
    },
  },
  {
    num: "08",
    name: "Writing & Situation Fit",
    short: "Writing & Fit",
    def: "Writing clear paragraphs and adjusting how you communicate for peers, teachers, or panels.",
    lookFor: "Organized written ideas and appropriate tone for casual vs. formal settings.",
    tasks: {
      all: "“Write a clear summary and adapt how you explain it to peers vs. your Principal.”",
      primary: "“Write a short, polite note inviting parents to class project day.”",
      middle: "“Write a clear 120-word proposal for a new school club.”",
      senior: "“Explain the same idea first to Year 7 students, then to an interview panel.”",
    },
  },
];

export const COMP_ICONS = [
  '<path d="M12 19v3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><rect x="9" y="2" width="6" height="13" rx="3"/>',
  '<path d="M2 12h4l3-8 4 16 3-8h6"/>',
  '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  '<path d="M2 3h20"/><path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"/><path d="m7 21 5-5 5 5"/>',
  '<circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/>',
  '<path d="M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 10a3.5 3.5 0 1 1-7 0"/><path d="M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 1 1 0 4"/>',
  '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  '<path d="M13 21h8"/><path d="M21.2 6.8a1 1 0 0 0-4-4L3.8 16.2a2 2 0 0 0-.5.8L2 21.4a.5.5 0 0 0 .6.6l4.4-1.3a2 2 0 0 0 .8-.5z"/>',
];

export const MATRIX_LABELS = {
  all: "Sample Activity · K–12",
  primary: "Primary (Grades 1–5)",
  middle: "Middle (Grades 6–8)",
  senior: "Senior (Grades 9–12)",
};

export const COMP_DIAGRAM_TAGS = [
  "Confident Voice Delivery",
  "Smooth Reading & Speech Flow",
  "Point · Reason · Conclusion",
  "Expressive Tone & Clarity",
  "Crisp Idea Articulation",
  "1-on-1 Interview Response",
  "Group Discussion Turn-Taking",
  "Written & Situational Fit",
];

export function compIcon(i, size = 22) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${COMP_ICONS[i]}</svg>`;
}
