/* ==========================================================================
   PARROT AI — Eight Core Communication Skills (#competencies)
   Crisp, telegraphic definitions & age-matched classroom activities.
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
    def: "Speaking up comfortably without freezing in talks, interviews, or groups.",
    lookFor: "Steady start · Calm pauses · Strong finish",
    tasks: {
      all: "“Share an idea with your group and answer one follow-up calmly.”",
      primary: "“Tell classmates about your favourite book in 45 seconds.”",
      middle: "“Share your view on a school topic and explain why.”",
      senior: "“Defend your viewpoint in a 2-minute mock interview.”",
    },
  },
  {
    num: "02",
    name: "Fluency & Natural Flow",
    short: "Fluency",
    def: "Reading and speaking at a smooth pace without constant stops.",
    lookFor: "Smooth flow · Natural pauses · Steady rhythm",
    tasks: {
      all: "“Read a short passage aloud and explain its main idea smoothly.”",
      primary: "“Read a story paragraph aloud with natural pauses.”",
      middle: "“Speak for 60 seconds on how teamwork helps in projects.”",
      senior: "“Deliver a smooth 90-second opening statement.”",
    },
  },
  {
    num: "03",
    name: "Thinking & Idea Structure",
    short: "Thinking",
    def: "Organizing ideas into a clear opening, main reason, and wrap-up.",
    lookFor: "Clear opening · Logical reasons · Neat wrap-up",
    tasks: {
      all: "“Speak on a topic in three steps: Point → Reason → Example.”",
      primary: "“Explain a 4-picture story in order from start to end.”",
      middle: "“Give two clear reasons why schools need outdoor learning.”",
      senior: "“Weigh pros and cons before stating your conclusion.”",
    },
  },
  {
    num: "04",
    name: "Expression & Tone",
    short: "Expression",
    def: "Using expressive voice tone and clear words that engage listeners.",
    lookFor: "Expressive voice · Clear word choice · Key emphasis",
    tasks: {
      all: "“Read and retell a passage so listeners feel the key point.”",
      primary: "“Read a dialogue aloud with expressive voice.”",
      middle: "“Describe an invention vividly so peers can picture it.”",
      senior: "“Deliver an engaging pitch to a school panel.”",
    },
  },
  {
    num: "05",
    name: "Articulation & Clarity",
    short: "Articulation",
    def: "Turning complex thoughts into crisp, easy-to-follow sentences.",
    lookFor: "Direct sentences · Zero rambling · Unmistakable point",
    tasks: {
      all: "“Explain how something works in 60 seconds in simple words.”",
      primary: "“Explain the rules of a playground game step by step.”",
      middle: "“Explain how rainwater forms clouds and rain clearly.”",
      senior: "“Summarize a complex issue clearly in 60 seconds.”",
    },
  },
  {
    num: "06",
    name: "Listening & Interviews",
    short: "Interviews",
    def: "Understanding spoken questions and giving relevant, thoughtful answers.",
    lookFor: "Answers the real question · Recalls details · Stays focused",
    tasks: {
      all: "“Answer three guided 1-on-1 interview questions with examples.”",
      primary: "“Listen to an audio story and answer two 'why' questions.”",
      middle: "“Complete a 2-minute 1-on-1 interview about a project.”",
      senior: "“Handle unexpected follow-ups in a mock leadership interview.”",
    },
  },
  {
    num: "07",
    name: "Group Discussion Skills",
    short: "Group Discussion",
    def: "Listening to peers, taking turns respectfully, and adding value.",
    lookFor: "Respectful turns · Builds on peers · Polite disagreement",
    tasks: {
      all: "“Join a group discussion, build on a peer’s idea, and propose a step.”",
      primary: "“Pick a class activity together and share one reason.”",
      middle: "“Build on a teammate’s point in a 4-student discussion.”",
      senior: "“Guide a group discussion toward a shared decision.”",
    },
  },
  {
    num: "08",
    name: "Writing & Situation Fit",
    short: "Writing & Fit",
    def: "Writing clear paragraphs and matching tone to peers, teachers, or panels.",
    lookFor: "Clear written structure · Appropriate casual vs. formal tone",
    tasks: {
      all: "“Write a summary and adapt how you explain it to peers vs. Principals.”",
      primary: "“Write a polite note inviting parents to project day.”",
      middle: "“Write a clear 100-word proposal for a new school club.”",
      senior: "“Explain one idea to Grade 7 peers, then to an interview panel.”",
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
  all: "Sample Activity · Grades 1–12",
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
