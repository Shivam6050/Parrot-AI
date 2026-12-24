/* ==========================================================================
   PARROT AI — Illustrative K-12 Student Samples, Cohorts & Live Presets
   ========================================================================== */

export const COHORTS = {
  primary: {
    breadcrumb: "Primary School · Year 5 (Grade 4)",
    rosterLabel: "Year 5 Sample Learners",
    students: [
      {
        id: "pri-1",
        initials: "AT",
        name: "Aarav Taylor",
        yearLabel: "Year 5 (Grade 4)",
        subline: "Strong listening recall · Working on causal connectors",
        confidence: 91,
        duration: "00:38",
        levels: ["Developing", "Proficient", "Proficient", "Developing", "Proficient", "Emerging", "Proficient", "Developing"],
        focusComp: 0,
        taskType: "45-Second Story Sequence Retelling",
        prompt: "“Retell what happened in the four garden picture panels so a classmate who hasn’t seen them understands why the plant grew.”",
        segments: [
          ["00:03", "The boy found a sunflower seed near the fence <mark>and then</mark> he put it into a pot."],
          ["00:15", "It rained for two days <mark>and then</mark> a tall yellow stem grew up <mark>and then</mark> finches landed on it."],
        ],
        observation: "Recalls all four events accurately, but links clauses exclusively with repetitive 'and then' chaining rather than cause-and-effect words.",
        practice: "Story Bridge roadmap prompts practicing 'First', 'After the rain', and 'As a result' → Reassess sequence clarity in the loop.",
      },
      {
        id: "pri-2",
        initials: "CH",
        name: "Clara Hughes",
        yearLabel: "Year 5 (Grade 4)",
        subline: "Clear instructional writing · Developing opinion reasons",
        confidence: 93,
        duration: "00:42",
        levels: ["Proficient", "Proficient", "Proficient", "Developing", "Proficient", "Developing", "Advanced", "Developing"],
        focusComp: 1,
        taskType: "5-Sentence Instructional Paragraph",
        prompt: "“Write clear rules for Shadow Tag so a pupil joining at breaktime can play right away.”",
        segments: [
          ["Line 1", "<mark>To stay safe in Shadow Tag, every runner must stay inside the white court lines.</mark>"],
          ["Line 3", "<mark>If the caller steps on your shadow,</mark> you swap places and count to five before chasing."],
        ],
        observation: "Leads with an unambiguous boundary rule followed by a concrete conditional example.",
        practice: "Extend structured clarity into 2-reason opinion tasks ('Health benefit' vs. 'Fairness benefit').",
      },
      {
        id: "pri-3",
        initials: "NO",
        name: "Noah Okafor",
        yearLabel: "Year 5 (Grade 4)",
        subline: "Thoughtful quiet speaker · Strong listening inference",
        confidence: 89,
        duration: "00:34",
        levels: ["Developing", "Developing", "Advanced", "Developing", "Proficient", "Proficient", "Proficient", "Developing"],
        focusComp: 2,
        taskType: "Spoken Fable Inference Check",
        prompt: "“After listening to Aesop’s pitcher story, explain why the crow dropped pebbles instead of tipping the jar.”",
        segments: [
          ["00:04", "The jar was too heavy to tip without breaking, <mark>so dropping pebbles pushed the water level up</mark> to its beak."],
        ],
        observation: "Quiet, measured delivery; accurately infers both the physical constraint and causal mechanism.",
        practice: "Paired curiosity turn-taking where Noah leads with his reasoning without time-pressure rush.",
      },
    ],
  },
  middle: {
    breadcrumb: "Middle School · Year 8 (Grade 7)",
    rosterLabel: "Year 8 Sample Learners",
    students: [
      {
        id: "mid-1",
        initials: "ML",
        name: "Maya Lin",
        yearLabel: "Year 8 (Grade 7)",
        subline: "Rich science vocabulary · Self-interrupts sequence",
        confidence: 93,
        duration: "00:46",
        levels: ["Developing", "Proficient", "Proficient", "Developing", "Proficient", "Developing", "Advanced", "Developing"],
        focusComp: 0,
        taskType: "60-Second Concept Explanation",
        prompt: "“Explain how ocean water evaporates, forms clouds, and returns as rainfall. Use clear cause-and-effect steps.”",
        segments: [
          ["00:04", "Evaporation starts across warm oceans, <mark>actually wait—clouds condense higher up when air cools,</mark>"],
          ["00:21", "let me go back: solar heat turns surface water into vapour first, <mark>which rises and cools into droplets.</mark>"],
        ],
        observation: "Accurate scientific vocabulary, but self-interrupts mid-clause because the 3-step sequence wasn't planned before speaking.",
        practice: "15-second pre-speech mental outline scaffold (Stage 1 → Mechanism → Outcome) → Guided practice → Reassess causal flow.",
      },
      {
        id: "mid-2",
        initials: "AM",
        name: "Arjun Mehta",
        yearLabel: "Year 8 (Grade 7)",
        subline: "Persuasive written structure · Omits counterpoints",
        confidence: 95,
        duration: "00:51",
        levels: ["Proficient", "Advanced", "Proficient", "Proficient", "Proficient", "Developing", "Proficient", "Proficient"],
        focusComp: 5,
        taskType: "Claim-Evidence-Counterpoint Prompt",
        prompt: "“Should school libraries replace half of their print books with digital tablets? Defend your view and address one objection.”",
        segments: [
          ["00:05", "<mark>First, tablets lighten daily schoolbags</mark> and give 30 pupils simultaneous access to the same set text."],
          ["00:27", "<mark>Everyone prefers reading on screens anyway,</mark> so keeping shelves of paper copies wastes space."],
        ],
        observation: "Strong opening practical evidence, yet substitutes a sweeping generalization ('everyone prefers') where a real counterpoint belongs.",
        practice: "'Although some readers worry about eye strain…' counter-argument framing roadmap → Reassess rebuttal balance.",
      },
      {
        id: "mid-3",
        initials: "OG",
        name: "Oliver Grant",
        yearLabel: "Year 8 (Grade 7)",
        subline: "Strong collaborative mediator · Informal written register",
        confidence: 90,
        duration: "00:41",
        levels: ["Proficient", "Developing", "Proficient", "Developing", "Advanced", "Developing", "Advanced", "Developing"],
        focusComp: 7,
        taskType: "Audience Register Adaptation",
        prompt: "“Rewrite your group’s informal Eco-Week chat update as a concise formal summary for the School Principal.”",
        segments: [
          ["Draft", "Dear Mrs. Patel, <mark>our book-swap stall went super great and tons of Year 7s traded comics</mark> during lunch."],
        ],
        observation: "Uses polite salutation, but retains casual spoken intensifiers ('super great', 'tons of') inside formal reporting.",
        practice: "Dual-register rewrite exercise: replacing informal intensifiers with specific quantities and outcomes.",
      },
    ],
  },
  senior: {
    breadcrumb: "Senior School · Year 12 (Grade 11)",
    rosterLabel: "Year 12 Sample Learners",
    students: [
      {
        id: "sen-1",
        initials: "SK",
        name: "Sofia Kapoor",
        yearLabel: "Year 12 (Grade 11)",
        subline: "Rigorous rebuttal synthesis · Refining lay register",
        confidence: 96,
        duration: "00:58",
        levels: ["Proficient", "Advanced", "Proficient", "Developing", "Proficient", "Advanced", "Proficient", "Developing"],
        focusComp: 5,
        taskType: "90-Second Policy Steelman & Rebuttal",
        prompt: "“Articulate the strongest equity objection against urban congestion pricing, then explain under what condition your thesis still holds.”",
        segments: [
          ["00:06", "<mark>The strongest objection to congestion charges is regressive cost pressure on outer-borough shift workers.</mark>"],
          ["00:31", "<mark>Therefore, the policy is defensible only when ring-fenced revenue expands night and orbital bus frequency</mark> before tolling begins."],
        ],
        observation: "Formulates the counter-argument charitably and modifies policy preconditions with disciplined causal logic.",
        practice: "Pair analytical precision with plain-language opening hooks for non-specialist presentation panels.",
      },
      {
        id: "sen-2",
        initials: "LB",
        name: "Liam Brooks",
        yearLabel: "Year 12 (Grade 11)",
        subline: "Deep technical knowledge · Jargon-heavy delivery",
        confidence: 92,
        duration: "00:52",
        levels: ["Proficient", "Proficient", "Advanced", "Developing", "Proficient", "Proficient", "Proficient", "Developing"],
        focusComp: 3,
        taskType: "2-Minute Capstone Briefing for Lay Judges",
        prompt: "“Summarize your computer-science capstone project for visiting governors who do not have a coding background.”",
        segments: [
          ["00:04", "Our classifier minimizes <mark>cross-entropy loss across imbalanced token distributions via focal weighting</mark> prior to threshold tuning."],
        ],
        observation: "Mathematically accurate, but opens with specialist ML terminology before establishing the real-world problem solved.",
        practice: "15-Word Human Problem Lead drill before introducing technical methodology.",
      },
      {
        id: "sen-3",
        initials: "ZA",
        name: "Zara Al-Mansoor",
        yearLabel: "Year 12 (Grade 11)",
        subline: "Exceptional source analysis & Socratic questioning",
        confidence: 95,
        duration: "00:55",
        levels: ["Advanced", "Advanced", "Proficient", "Proficient", "Advanced", "Advanced", "Proficient", "Proficient"],
        focusComp: 4,
        taskType: "Socratic Seminar Exchange",
        prompt: "“Build on a peer’s argument regarding AI consent in healthcare and test an edge-case boundary.”",
        segments: [
          ["00:08", "<mark>Building on Ethan’s point about opt-in forms—does consent stay meaningful</mark> if patients cannot inspect which variables drove risk triage?"],
        ],
        observation: "Credits peer premise accurately and sharpens inquiry with a testable accountability boundary.",
        practice: "Seminar synthesis role: bridging two divergent discussion threads into a shared closing question.",
      },
    ],
  },
};

export const SANDBOX_PRESETS = {
  short: "I think school libraries need tablets because books are heavy.",
  emerging:
    "School libraries should get tablets and then students can read on them and then bags are lighter and then everyone likes tablets a lot more than old paper books in class.",
  proficient:
    "First, replacing half of duplicate textbooks with tablets reduces bag weight and lets an entire class open the same reference chapter at once. Because digital editions can enlarge font sizes, pupils with visual fatigue also read more comfortably. For example, our science department shared thirty digital atlases across three year groups this term.",
  advanced:
    "While printed books remain superior for sustained, distraction-free deep reading, replacing half of high-turnover reference sets with managed library tablets solves an acute access bottleneck. First, digital licensing lets thirty pupils annotate the same primary historical source simultaneously because copies never run out. However, to prevent screen distraction, devices should operate in locked reader mode; therefore, a hybrid half-print, half-tablet collection balances cognitive depth with equitable access.",
};

export const STUDIO_SAMPLES = {
  primary: {
    key: "pri-1-0",
    badge: "Aarav Taylor · Year 5 · Spoken",
    taskLabel: "45-Second Story Sequence Prompt",
    prompt:
      "“Retell what happened in the four garden picture panels so a classmate understands why the sunflower grew.”",
    quoteHtml:
      "“The boy found a seed near the fence <mark>and then</mark> put it in a pot. It rained for two days <mark>and then</mark> a yellow stem grew up <mark>and then</mark> birds landed on it.”",
    duration: "0:38",
    seconds: 38,
    compIndex: 0,
    level: "Developing",
    evidence:
      "Recalls all four events in order, but connects clauses solely with repetitive 'and then' chaining rather than causal transitions.",
    plan:
      "Story Bridge prompts practicing 'First', 'After the rain', and 'As a result' → Comparable reassessment on a new story sequence.",
  },
  middle: {
    key: "mid-1-0",
    badge: "Maya Lin · Year 8 · Spoken",
    taskLabel: "60-Second Concept Prompt",
    prompt:
      "“Explain how ocean water evaporates, forms clouds, and returns as rainfall.”",
    quoteHtml:
      "“Solar heat turns surface water into vapour, <mark>actually wait—clouds condense higher up first,</mark> let me go back: warm vapour rises and cools into droplets.”",
    duration: "0:46",
    seconds: 46,
    compIndex: 0,
    level: "Developing",
    evidence:
      "Accurate scientific vocabulary, but self-interrupts mid-clause because the 3-step sequence wasn’t framed before speaking.",
    plan:
      "Pre-speech outline scaffold (Cause → Process → Outcome) → Guided sequence practice → Comparable reassessment in the loop.",
  },
  senior: {
    key: "sen-1-5",
    badge: "Sofia Kapoor · Year 12 · Seminar",
    taskLabel: "90-Second Steelman & Rebuttal",
    prompt:
      "“State the strongest equity objection against urban congestion pricing, then explain when your thesis holds.”",
    quoteHtml:
      "“<mark>The strongest objection is regressive cost pressure on outer-borough shift workers;</mark> <mark>therefore, tolling is fair only once ring-fenced revenue expands orbital night buses.</mark>”",
    duration: "0:58",
    seconds: 58,
    compIndex: 5,
    level: "Advanced",
    evidence:
      "Charitably articulates the strongest counter-argument and qualifies policy conditions with disciplined causal logic.",
    plan:
      "Pair analytical precision with a 15-word plain-language opening hook → Reassess clarity for a non-specialist audience.",
  },
};
