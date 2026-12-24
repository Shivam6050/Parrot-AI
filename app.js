/* ==========================================================================
   PARROT AI — Full-Stack Interactive & Motion Engine (v3 Elevated)
   • Sliding Spring Segmented Indicators & Micro-Blur Panel Transitions
   • Scroll-Linked Hero Perspective, Progress Hairline & Staggered Reveals
   • Interactive Bento Widgets (Sparkline, Approval Stack, Divergent Paths)
   • Live SQLite Rubric Sub-Meters, Educator Overrides & Sonner-Style Toasts
   ========================================================================== */

(function () {
  "use strict";

  document.documentElement.classList.add("js-ready");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const TIER_TO_COUNT = {
    Emerging: 1,
    Developing: 2,
    Proficient: 3,
    Advanced: 4,
  };

  /* ------------------------------------------------------------------------
     1. MOTION & UI CHOREOGRAPHY HELPERS
     ------------------------------------------------------------------------ */
  function animatePanel(el) {
    if (!el || reducedMotion.matches) return;
    el.classList.remove("is-transitioning");
    // Force reflow to cleanly restart keyframe animation
    void el.offsetWidth;
    el.classList.add("is-transitioning");
  }

  function syncSlidingSegment(container) {
    if (!container) return;
    const pill = container.querySelector(".sliding-pill-bg");
    const activeBtn = container.querySelector('[aria-selected="true"]');
    if (!pill || !activeBtn) return;
    const x = activeBtn.offsetLeft;
    const w = activeBtn.offsetWidth;
    pill.style.width = `${w}px`;
    pill.style.transform = `translateX(${x}px)`;
  }

  function syncAllSlidingSegments() {
    document.querySelectorAll("[data-sliding-seg]").forEach(syncSlidingSegment);
  }

  let resizeRaf = false;
  window.addEventListener("resize", () => {
    if (resizeRaf) return;
    resizeRaf = true;
    window.requestAnimationFrame(() => {
      syncAllSlidingSegments();
      updateScrollSpy();
      syncNavActivePill();
      handleScrollEffects();
      resizeRaf = false;
    });
  });

  // Sonner-Style Stacked Floating Toasts
  const toastViewport = document.getElementById("toastViewport");
  function showToast(title, subtext) {
    if (!toastViewport) return;
    const item = document.createElement("div");
    item.className = "toast-item";
    item.innerHTML = `
      <span class="toast-dot" aria-hidden="true"></span>
      <div>
        <strong style="display:block; font-size:0.82rem;">${title}</strong>
        ${subtext ? `<span style="color:#A3ABB8; font-size:0.75rem;">${subtext}</span>` : ""}
      </div>
    `;
    toastViewport.appendChild(item);

    setTimeout(() => {
      item.classList.add("is-leaving");
      setTimeout(() => {
        if (item.parentNode) item.parentNode.removeChild(item);
      }, 240);
    }, 2900);
  }

  // Cursor-Reactive Surface Spotlight on `.elevated-card`
  let rafSpot = false;
  document.addEventListener(
    "pointermove",
    (e) => {
      if (reducedMotion.matches || rafSpot) return;
      rafSpot = true;
      window.requestAnimationFrame(() => {
        const card = e.target && e.target.closest ? e.target.closest(".elevated-card") : null;
        if (card) {
          const r = card.getBoundingClientRect();
          card.style.setProperty("--mx", `${(e.clientX - r.left).toFixed(1)}px`);
          card.style.setProperty("--my", `${(e.clientY - r.top).toFixed(1)}px`);
        }
        rafSpot = false;
      });
    },
    { passive: true }
  );

  // Scroll Reveals (`[data-reveal]`), Header Progress Hairline & Hero Perspective Settle
  const revealEls = Array.from(document.querySelectorAll("[data-reveal]"));
  if ("IntersectionObserver" in window && !reducedMotion.matches) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  const progressBar = document.getElementById("scrollProgressBar");
  const siteHeader = document.getElementById("siteHeader");
  const appBezel = document.getElementById("workspace");

  function handleScrollEffects() {
    const y = window.scrollY || 0;
    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", y > 14);
    }
    const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.max(0, Math.min(1, y / docHeight));
    if (progressBar) {
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
    if (appBezel && !reducedMotion.matches && window.innerWidth > 840) {
      const heroProgress = Math.max(0, Math.min(1, y / 340));
      const tilt = ((1 - heroProgress) * 2.2).toFixed(2);
      const lift = ((1 - heroProgress) * 6).toFixed(1);
      appBezel.style.setProperty("--hero-tilt", `${tilt}deg`);
      appBezel.style.setProperty("--hero-lift", `${lift}px`);
    }
  }

  window.addEventListener("scroll", handleScrollEffects, { passive: true });
  handleScrollEffects();

  /* ------------------------------------------------------------------------
     2. EIGHT CORE K-12 COMPETENCIES
     ------------------------------------------------------------------------ */
  const COMPETENCIES = [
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

  /* ------------------------------------------------------------------------
     3. NINE ILLUSTRATIVE K-12 STUDENT RECORDS
     ------------------------------------------------------------------------ */
  const COHORTS = {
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

  /* ------------------------------------------------------------------------
     4. INTERACTIVE BENTO WIDGETS (`#capabilities`)
     ------------------------------------------------------------------------ */
  const SPARK_MILESTONES = [
    {
      label: "<strong>Year 6 Summer</strong> · Baseline story sequence with 'and then' chaining",
      tier: "Emerging",
    },
    {
      label: "<strong>Year 7 Winter</strong> · Adopts clear opening claims &amp; causal connectors",
      tier: "Developing",
    },
    {
      label: "<strong>Year 8 Spring</strong> · Connects 2 independent reasons with evidence",
      tier: "Proficient",
    },
    {
      label: "<strong>Year 9 Autumn</strong> · Synthesizes counter-arguments in live seminar",
      tier: "Advanced",
    },
  ];

  const sparkNodes = Array.from(document.querySelectorAll(".spark-node"));
  const sparkBox = document.getElementById("sparklineDetailBox");

  function selectSparkMilestone(idx) {
    const item = SPARK_MILESTONES[idx];
    if (!item || !sparkBox) return;
    sparkNodes.forEach((n, i) => {
      const active = i === idx;
      n.classList.toggle("is-active", active);
      n.setAttribute("r", active ? "6.8" : "5.5");
      n.setAttribute("fill", active ? "#7D1D32" : "#FAF5EE");
      n.setAttribute("stroke", active ? "#FAF5EE" : "#7D1D32");
    });
    sparkBox.innerHTML = `<span>${item.label}</span><span class="tier-badge" data-tier="${item.tier}">${item.tier}</span>`;
    animatePanel(sparkBox);
  }

  sparkNodes.forEach((node) => {
    const idx = Number(node.getAttribute("data-spark"));
    node.addEventListener("click", () => selectSparkMilestone(idx));
    node.addEventListener("pointerenter", () => selectSparkMilestone(idx));
  });

  // Bento 3: Educator Quick-Approve Card Stack
  const DRAFT_QUEUE = [
    {
      student: "Year 8 · Learner #14",
      tier: "Developing",
      note: "“Clear thesis stated at 00:04; needs transition before counter-example.”",
    },
    {
      student: "Year 8 · Learner #22",
      tier: "Proficient",
      note: "“Synthesizes both listening perspectives and cites concrete survey figure.”",
    },
    {
      student: "Year 8 · Learner #07",
      tier: "Advanced",
      note: "“Addresses strongest objection charitably and adapts tone for lay panel.”",
    },
  ];
  let draftIdx = 0;
  const cycleDraftBtn = document.getElementById("cycleDraftStackBtn");
  const bentoDraftCard = document.getElementById("bentoDraftCard");

  if (cycleDraftBtn && bentoDraftCard) {
    cycleDraftBtn.addEventListener("click", () => {
      bentoDraftCard.classList.add("is-cycling");
      setTimeout(() => {
        draftIdx = (draftIdx + 1) % DRAFT_QUEUE.length;
        const d = DRAFT_QUEUE[draftIdx];
        document.getElementById("bentoDraftStudent").textContent = d.student;
        const tb = document.getElementById("bentoDraftTier");
        tb.textContent = d.tier;
        tb.setAttribute("data-tier", d.tier);
        document.getElementById("bentoDraftNote").textContent = d.note;
        document.getElementById("bentoDraftCounter").textContent = `Queue ${draftIdx + 1} of ${DRAFT_QUEUE.length}`;
        bentoDraftCard.classList.remove("is-cycling");
      }, 170);
      showToast("Draft Approved ✓", "Personalized student roadmap unlocked.");
    });
  }

  // Bento 4: Divergent Personalized Roadmap Branch Switcher
  const BRANCH_PLANS = {
    sequence: {
      heading: "Personalized Roadmap · Idea Sequencing",
      w1: "Targeted Practice: 15-second pre-speech outline (Opening Claim → Mechanism → Outcome) + causal connector drills replacing “and then”.",
      w2: "Loop Reassessment: Comparable 60-second explanation on an unseen topic to verify transfer and calibrate the next roadmap milestone.",
    },
    counter: {
      heading: "Personalized Roadmap · Counter-Perspective Framing",
      w1: "Targeted Practice: Identify one reasonable objection to your own claim before concluding + guided rebuttal framing (“Although critics note X, evidence shows Y”).",
      w2: "Loop Reassessment: Comparable persuasive response assessed for balanced counterpoint integration before advancing the roadmap.",
    },
    register: {
      heading: "Personalized Roadmap · Audience Register Calibration",
      w1: "Targeted Practice: Replace casual spoken intensifiers ('tons of', 'super') with precise quantities across dual-audience rewrites (peer vs. Head of School).",
      w2: "Loop Reassessment: Formal summary task evaluated in the loop to confirm register adaptability and set the next goal.",
    },
  };

  const branchBtns = Array.from(document.querySelectorAll("[data-branch]"));
  const branchOutputBox = document.getElementById("branchOutputBox");
  branchBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-branch");
      const plan = BRANCH_PLANS[key];
      branchBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      if (plan && branchOutputBox) {
        branchOutputBox.innerHTML = `
          <strong style="color: var(--brand); font-size: 0.76rem;">${plan.heading}</strong>
          <span>${plan.w1}</span>
          <span>${plan.w2}</span>
        `;
        animatePanel(branchOutputBox);
      }
    });
  });

  /* ------------------------------------------------------------------------
     5. FIVE-STEP CYCLE DATA
     ------------------------------------------------------------------------ */
  const LOOP_STEPS = [
    {
      kicker: "Step 01 · Multimodal Baseline",
      title: "Short, low-anxiety tasks across speaking, writing, and listening",
      desc: "Students complete 20-minute age-calibrated activities during normal English or homeroom periods—combining 60-second spoken explanations, short structured writing, and active listening checks.",
      bullets: [
        "Calibrated separately for Primary (Y1–Y6), Middle (Y7–Y9), and Senior (Y10–Y13)",
        "30-second silent planning prompt before recording reduces performance anxiety",
        "Teachers can attach live classroom collaboration notes alongside digital tasks",
      ],
      artifactHtml: `
        <span class="sidebar-label">Sample Baseline Prompt · Year 8</span>
        <div style="background:var(--bg-card); border:1px solid var(--line-card); border-radius:8px; padding:0.9rem;">
          <div style="font-size:0.74rem; color:var(--brand); font-weight:600; margin-bottom:0.25rem;">Verbal Expression · 60s Spoken</div>
          <p style="margin:0 0 0.65rem; font-size:0.88rem; font-weight:600;">“Explain why seasons change on Earth so a Year 6 pupil can picture it clearly.”</p>
          <div style="font-size:0.77rem; color:var(--ink-500); background:var(--bg-subtle); padding:0.55rem 0.7rem; border-radius:6px;">
            Planning cue: 1. Earth’s tilt · 2. Sunlight angle · 3. Opposite hemispheres
          </div>
        </div>
      `,
    },
    {
      kicker: "Step 02 · Criterion Rubric Mapping",
      title: "Quoted discourse evidence—with epistemic honesty when samples are brief",
      desc: "Instead of opaque percentage scores, Parrot AI highlights the exact clauses behind each rubric placement (Emerging → Advanced) and refuses to guess when an audio clip is too short.",
      bullets: [
        "Links directly to observed causal transitions, signposts, and counterpoints",
        "Flags recordings under minimum word thresholds for a gentle student retry",
        "Zero weight given to accent, voice volume, eye contact, or extroversion",
      ],
      artifactHtml: `
        <span class="sidebar-label">Epistemic Guardrail Comparison</span>
        <div style="display:grid; gap:0.55rem;">
          <div style="background:var(--bg-card); border:1px solid var(--line-card); border-radius:8px; padding:0.75rem; font-size:0.8rem;">
            <div style="display:flex; justify-content:space-between; margin-bottom:0.25rem;"><strong>Valid 48s Sample</strong><span class="tier-badge" data-tier="Proficient">Proficient · 94%</span></div>
            <span style="color:var(--ink-500);">3 causal clauses &amp; explicit example quoted for teacher review.</span>
          </div>
          <div style="background:var(--bg-card); border:1px solid var(--danger-bd); border-radius:8px; padding:0.75rem; font-size:0.8rem;">
            <div style="display:flex; justify-content:space-between; margin-bottom:0.25rem;"><strong>11s Noisy Sample</strong><span class="tier-badge" data-tier="Insufficient Evidence">Retry Queued</span></div>
            <span style="color:var(--ink-500);">Score withheld · Learner prompted for calm 45s re-sample.</span>
          </div>
        </div>
      `,
    },
    {
      kicker: "Step 03 · Personalized Student Roadmap",
      title: "Two learners at ‘Developing’ receive different individualized roadmaps",
      desc: "A fluent speaker whose ideas jump out of order needs sequencing practice; a concise writer who hesitates in live discussion needs turn-taking scaffolds.",
      bullets: [
        "Builds a custom roadmap around each student’s specific needs and bottlenecks",
        "Teachers approve or adjust roadmaps in 45 seconds per student",
        "Automatically clusters classmates sharing the same skill focus",
      ],
      artifactHtml: `
        <span class="sidebar-label">Divergent Roadmaps at Same Tier</span>
        <div style="display:grid; gap:0.55rem; font-size:0.8rem;">
          <div style="background:var(--bg-card); border:1px solid var(--line-card); border-radius:8px; padding:0.75rem;">
            <strong>Learner A (Developing · Sequencing Gap)</strong>
            <div style="color:var(--ink-500); margin-top:0.2rem;">Roadmap: Claim → Mechanism → Outcome storyboard practice → Reassess.</div>
          </div>
          <div style="background:var(--bg-card); border:1px solid var(--line-card); border-radius:8px; padding:0.75rem;">
            <strong>Learner B (Developing · Counterpoint Gap)</strong>
            <div style="color:var(--ink-500); margin-top:0.2rem;">Roadmap: “Although some argue X, evidence shows Y” rebuttals → Reassess.</div>
          </div>
        </div>
      `,
    },
    {
      kicker: "Step 04 · Targeted Roadmap Practice",
      title: "Focused practice matched to each student’s improvement needs",
      desc: "Students work through structured activities aligned to their active roadmap milestone—building clarity steadily without noisy gamification or public rankings.",
      bullets: [
        "Fits easily into homeroom, form time, or independent study",
        "Immediate structural check prompts students to self-reflect",
        "Teachers get alerted only when a learner stalls across multiple attempts",
      ],
      artifactHtml: `
        <span class="sidebar-label">Active Roadmap Milestone</span>
        <div style="background:var(--bg-card); border:1px solid var(--line-card); border-radius:8px; padding:0.85rem; font-size:0.82rem;">
          <div style="display:flex; justify-content:space-between; margin-bottom:0.4rem;"><strong>Focus · Causal Signposting</strong><span style="font-family:var(--font-mono); color:var(--brand);">Active Goal</span></div>
          <p style="margin:0; color:var(--ink-500);">Deliver a 60-second explanation using <em>“First,” “As a result,”</em> and <em>“For instance”</em> to link your evidence.</p>
        </div>
      `,
    },
    {
      kicker: "Step 05 · Comparable Longitudinal Reassessment",
      title: "Reassess in the loop and evolve the student’s roadmap",
      desc: "Comparable tasks verify whether skills transfer to fresh topics—updating each learner’s roadmap continuously as they progress from Primary through Senior school.",
      bullets: [
        "Side-by-side baseline vs. reassessment evidence comparison for teachers",
        "Continuity preserved across Grade 5 → 6 and Year 8 → 9 transitions",
        "Division-level cohort reporting for Principals and Heads of School",
      ],
      artifactHtml: `
        <span class="sidebar-label">Continuous Loop Progression Record</span>
        <div style="display:grid; gap:0.45rem; font-size:0.8rem;">
          <div style="background:var(--bg-card); border:1px solid var(--line-card); border-radius:7px; padding:0.6rem 0.75rem; display:flex; justify-content:space-between; align-items:center;">
            <span>Initial Assessment · Verbal Sequencing</span><span class="tier-badge" data-tier="Emerging">Emerging</span>
          </div>
          <div style="background:var(--bg-card); border:1px solid var(--line-card); border-radius:7px; padding:0.6rem 0.75rem; display:flex; justify-content:space-between; align-items:center;">
            <span>Roadmap Milestone · Targeted Scaffolds</span><span class="tier-badge" data-tier="Developing">Developing</span>
          </div>
          <div style="background:var(--bg-card); border:1px solid var(--brand-border); border-radius:7px; padding:0.6rem 0.75rem; display:flex; justify-content:space-between; align-items:center;">
            <span>Loop Reassessment · Teacher Verified</span><span class="tier-badge" data-tier="Proficient">Proficient</span>
          </div>
        </div>
      `,
    },
  ];

  /* ------------------------------------------------------------------------
     6. STREAMLINED ALL-DEVICE PROCESS STUDIO (`#workspace`)
     One Response -> Clear Rubric Evidence & Teacher-Approved Weekly Plan
     ------------------------------------------------------------------------ */
  const SANDBOX_PRESETS = {
    short: "I think school libraries need tablets because books are heavy.",
    emerging:
      "School libraries should get tablets and then students can read on them and then bags are lighter and then everyone likes tablets a lot more than old paper books in class.",
    proficient:
      "First, replacing half of duplicate textbooks with tablets reduces bag weight and lets an entire class open the same reference chapter at once. Because digital editions can enlarge font sizes, pupils with visual fatigue also read more comfortably. For example, our science department shared thirty digital atlases across three year groups this term.",
    advanced:
      "While printed books remain superior for sustained, distraction-free deep reading, replacing half of high-turnover reference sets with managed library tablets solves an acute access bottleneck. First, digital licensing lets thirty pupils annotate the same primary historical source simultaneously because copies never run out. However, to prevent screen distraction, devices should operate in locked reader mode; therefore, a hybrid half-print, half-tablet collection balances cognitive depth with equitable access.",
  };

  const STUDIO_SAMPLES = {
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

  const state = {
    tab: "middle", // "primary" | "middle" | "senior" | "custom"
    division: "middle",
    overrideCompIndex: null,
    persistedOverrides: {},
    customEval: null,
    audioPlaying: false,
    audioTimer: null,
    audioTick: 0,
  };

  const studioTabs = Array.from(document.querySelectorAll("[data-studio-tab]"));
  const studioFlowGrid = document.getElementById("studioFlowGrid");
  const studioInputHeading = document.getElementById("studioInputHeading");
  const studioStudentBadge = document.getElementById("studioStudentBadge");
  const studioSampleBody = document.getElementById("studioSampleBody");
  const studioCustomBody = document.getElementById("studioCustomBody");
  const studioTaskLabel = document.getElementById("studioTaskLabel");
  const studioPromptText = document.getElementById("studioPromptText");
  const studioQuoteHtml = document.getElementById("studioQuoteHtml");
  const studioTraceBtn = document.getElementById("studioTraceBtn");
  const studioTraceIcon = document.getElementById("studioTraceIcon");
  const studioTraceLabel = document.getElementById("studioTraceLabel");
  const studioMiniWave = document.getElementById("studioMiniWave");
  const studioDuration = document.getElementById("studioDuration");
  const studioTierBadge = document.getElementById("studioTierBadge");
  const studioCompTitle = document.getElementById("studioCompTitle");
  const studioTierDots = document.getElementById("studioTierDots");
  const studioEvidenceText = document.getElementById("studioEvidenceText");
  const studioPlanText = document.getElementById("studioPlanText");
  const studioApproveStatus = document.getElementById("studioApproveStatus");
  const studioApproveBtn = document.getElementById("studioApproveBtn");
  const sandboxInput = document.getElementById("sandboxInput");
  const sandboxWordCounter = document.getElementById("sandboxWordCounter");
  const runEvalApiBtn = document.getElementById("runEvalApiBtn");

  // Populate compact waveform bars
  const waveSticks = [];
  if (studioMiniWave) {
    for (let i = 0; i < 28; i++) {
      const stick = document.createElement("span");
      stick.className = "wave-stick";
      const h = 5 + ((i * 9 + (i % 4) * 4) % 13);
      stick.style.height = `${h}px`;
      studioMiniWave.appendChild(stick);
      waveSticks.push(stick);
    }
  }

  function getActiveSampleData() {
    const divKey = state.tab === "custom" ? state.division : state.tab;
    const base = STUDIO_SAMPLES[divKey] || STUDIO_SAMPLES.middle;
    if (state.overrideCompIndex === null || state.overrideCompIndex === base.compIndex) {
      return base;
    }
    const compIdx = state.overrideCompIndex;
    const compMeta = COMPETENCIES[compIdx];
    const cohort = COHORTS[divKey] || COHORTS.middle;
    const matchedStudent =
      cohort.students.find((s) => s.focusComp === compIdx) || cohort.students[0];
    const tier = matchedStudent.levels[compIdx] || "Proficient";
    const isDirectFocus = matchedStudent.focusComp === compIdx;

    return {
      key: `${matchedStudent.id}-${compIdx}`,
      badge: `${matchedStudent.name} · ${matchedStudent.yearLabel.split(" ")[0]} ${matchedStudent.yearLabel.split(" ")[1]}`,
      taskLabel: isDirectFocus ? matchedStudent.taskType : `${compMeta.short} Benchmark`,
      prompt: isDirectFocus ? matchedStudent.prompt : `“${compMeta.tasks[divKey]}”`,
      quoteHtml: isDirectFocus
        ? `“${matchedStudent.segments.map((s) => s[1]).join(" ")}”`
        : `“Response evaluated against ${compMeta.name.toLowerCase()} rubric criteria (<mark>${tier}</mark> placement).”`,
      duration: matchedStudent.duration.replace(/^0/, ""),
      seconds: Number(matchedStudent.duration.split(":")[1]) || 44,
      compIndex: compIdx,
      level: tier,
      evidence: isDirectFocus ? matchedStudent.observation : compMeta.lookFor,
      plan: matchedStudent.practice,
    };
  }

  function stopAudioScrubber() {
    state.audioPlaying = false;
    if (state.audioTimer) clearInterval(state.audioTimer);
    state.audioTimer = null;
    state.audioTick = 0;
    if (studioTraceIcon) studioTraceIcon.textContent = "▶";
    if (studioTraceLabel) studioTraceLabel.textContent = "Trace Speech";
    waveSticks.forEach((s) => s.classList.remove("is-played"));
    if (studioDuration && state.tab !== "custom") {
      studioDuration.textContent = getActiveSampleData().duration;
    }
  }

  if (studioTraceBtn) {
    studioTraceBtn.addEventListener("click", () => {
      if (state.audioPlaying) {
        stopAudioScrubber();
        return;
      }
      const sample = getActiveSampleData();
      state.audioPlaying = true;
      state.audioTick = 0;
      if (studioTraceIcon) studioTraceIcon.textContent = "■";
      if (studioTraceLabel) studioTraceLabel.textContent = "Stop";

      state.audioTimer = setInterval(() => {
        state.audioTick += 1;
        const progress = state.audioTick / Math.max(1, waveSticks.length);
        waveSticks.forEach((s, idx) => {
          s.classList.toggle("is-played", idx < state.audioTick);
        });
        const curSec = Math.min(sample.seconds, Math.round(progress * sample.seconds));
        if (studioDuration) {
          studioDuration.textContent = `0:${String(curSec).padStart(2, "0")} / ${sample.duration}`;
        }
        if (state.audioTick >= waveSticks.length) {
          stopAudioScrubber();
        }
      }, 110);
    });
  }

  function setTierDots(level) {
    if (!studioTierDots) return;
    const count = TIER_TO_COUNT[level] || 0;
    const dots = studioTierDots.querySelectorAll(".studio-meter__dot");
    dots.forEach((dot, idx) => {
      dot.classList.toggle("is-on", idx < count);
    });
  }

  function syncApproveBar(overrideKey, defaultStatusText) {
    const saved = state.persistedOverrides[overrideKey];
    const isApproved = Boolean(saved && saved.verified);
    if (studioApproveStatus) {
      studioApproveStatus.textContent = isApproved
        ? `✓ Approved by Teacher (${saved.level}) · Saved`
        : defaultStatusText;
    }
    if (studioApproveBtn) {
      studioApproveBtn.textContent = isApproved ? "✓ Approved" : "✓ Teacher Approve";
      studioApproveBtn.classList.toggle("btn--brand", isApproved);
      studioApproveBtn.classList.toggle("btn--dark", !isApproved);
    }
  }

  function renderStudio(withTransition = true) {
    studioTabs.forEach((btn) => {
      const active = btn.getAttribute("data-studio-tab") === state.tab;
      btn.setAttribute("aria-selected", String(active));
    });
    if (studioTabs[0]) {
      syncSlidingSegment(studioTabs[0].closest("[data-sliding-seg]"));
    }

    const isCustom = state.tab === "custom";
    if (studioSampleBody) studioSampleBody.hidden = isCustom;
    if (studioCustomBody) studioCustomBody.hidden = !isCustom;

    if (!isCustom) {
      const sample = getActiveSampleData();
      const compMeta = COMPETENCIES[sample.compIndex];
      const saved = state.persistedOverrides[sample.key];
      const effectiveLevel = saved && saved.level ? saved.level : sample.level;

      if (studioInputHeading) studioInputHeading.textContent = "Student Response";
      if (studioStudentBadge) studioStudentBadge.textContent = sample.badge;
      if (studioTaskLabel) studioTaskLabel.textContent = sample.taskLabel;
      if (studioPromptText) studioPromptText.textContent = sample.prompt;
      if (studioQuoteHtml) studioQuoteHtml.innerHTML = sample.quoteHtml;
      if (studioDuration && !state.audioPlaying) studioDuration.textContent = sample.duration;

      if (studioTierBadge) {
        studioTierBadge.textContent = effectiveLevel;
        studioTierBadge.setAttribute("data-tier", effectiveLevel);
      }
      if (studioCompTitle) studioCompTitle.textContent = compMeta.name;
      setTierDots(effectiveLevel);

      if (studioEvidenceText) studioEvidenceText.textContent = sample.evidence;
      if (studioPlanText) studioPlanText.textContent = sample.plan;
      syncApproveBar(sample.key, "AI draft · Accent & volume ignored");
    } else {
      stopAudioScrubber();
      if (studioInputHeading) studioInputHeading.textContent = "Try Your Own Response";
      if (studioStudentBadge) studioStudentBadge.textContent = "Live Rubric Engine · K–12";

      if (sandboxInput && !sandboxInput.value.trim()) {
        sandboxInput.value = SANDBOX_PRESETS.proficient;
        updateWordCounter();
      }

      if (state.customEval) {
        applyCustomEvalToOutcome(state.customEval);
      } else {
        runLiveEvaluation(false);
      }
    }

    if (withTransition && studioFlowGrid) {
      animatePanel(studioFlowGrid);
    }
  }

  function selectStudioTab(tabKey, withTransition = true, overrideCompIdx = null) {
    stopAudioScrubber();
    state.tab = tabKey;
    if (tabKey !== "custom") {
      state.division = tabKey;
    }
    state.overrideCompIndex = overrideCompIdx;
    renderStudio(withTransition);
  }

  studioTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      selectStudioTab(btn.getAttribute("data-studio-tab"), true, null);
    });
  });

  if (studioApproveBtn) {
    studioApproveBtn.addEventListener("click", async () => {
      const isCustom = state.tab === "custom";
      const sample = isCustom ? null : getActiveSampleData();
      const overrideKey = isCustom ? "custom-live-eval" : sample.key;
      const currentLevel = studioTierBadge ? studioTierBadge.textContent.trim() : "Proficient";
      if (currentLevel === "Insufficient Evidence") {
        showToast("More Evidence Needed", "Provide at least 12 words before approving a rubric tier.");
        return;
      }

      const existing = state.persistedOverrides[overrideKey];
      const nextVerified = !(existing && existing.verified);
      const compName = studioCompTitle ? studioCompTitle.textContent.trim() : "Verbal Expression";

      state.persistedOverrides[overrideKey] = {
        level: currentLevel,
        verified: nextVerified,
        teacherNote: "",
      };
      try {
        window.localStorage.setItem("parrot_ai_overrides_v1", JSON.stringify(state.persistedOverrides));
      } catch (_e) {
        // Ignore private browsing storage restriction
      }

      syncApproveBar(
        overrideKey,
        isCustom ? "Live API draft · Accent & volume ignored" : "AI draft · Accent & volume ignored"
      );

      try {
        await fetch("/api/overrides", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            studentKey: overrideKey,
            competency: compName,
            level: currentLevel,
            verified: nextVerified,
            teacherNote: "",
          }),
        });
      } catch (_err) {
        // Local session state already updated gracefully
      }

      showToast(
        nextVerified ? `Approved · ${currentLevel}` : "Reverted to AI Draft",
        nextVerified
          ? `${compName} roadmap approved for personalized student practice.`
          : "Educator approval cleared."
      );
    });
  }

  function updateWordCounter() {
    if (!sandboxInput || !sandboxWordCounter) return;
    const text = (sandboxInput.value || "").trim();
    const count = text ? text.split(/\s+/).length : 0;
    sandboxWordCounter.textContent = `${count} word${count === 1 ? "" : "s"}`;
  }

  if (sandboxInput) {
    sandboxInput.addEventListener("input", updateWordCounter);
  }

  function evaluateLocallyFallback(text) {
    const clean = (text || "").trim();
    const words = clean ? clean.split(/\s+/) : [];
    if (words.length < 12) {
      return {
        sufficient: false,
        wordCount: words.length,
        confidence: 0,
        level: "Insufficient Evidence",
        observation: `Only ${words.length} words captured. Parrot AI withholds rubric scoring below 12 words rather than guessing.`,
        weeklyPlan: [
          "Prompt the student for one concrete reason ('because...') and one example before scoring.",
        ],
      };
    }
    const hasContrast = /\b(while|although|however|therefore|consequently)\b/i.test(clean);
    const hasReason = /\b(first|second|because|since|for example|for instance)\b/i.test(clean);
    const level = hasContrast && words.length >= 35 ? "Advanced" : hasReason ? "Proficient" : "Emerging";
    return {
      sufficient: true,
      wordCount: words.length,
      confidence: 90,
      level,
      observation:
        level === "Advanced"
          ? "Frames a clear position, supports it with causal reasoning, and qualifies a counterpoint."
          : level === "Proficient"
          ? "Organizes claim and supporting evidence clearly; ready to add counterpoint framing."
          : "Expresses an initial viewpoint cleanly, but relies on additive chaining rather than causal structure.",
      weeklyPlan: [
        level === "Advanced"
          ? "Roadmap Focus: Condense multi-clause synthesis into a 45-second plain-language opener → Reassess audience adaptability."
          : "Roadmap Focus: Claim → Because → Counterpoint scaffolded exercises → Comparable reassessment in the loop.",
      ],
    };
  }

  function applyCustomEvalToOutcome(ev) {
    if (studioCompTitle) studioCompTitle.textContent = "Critical Thinking & Articulation";
    if (studioTierBadge) {
      studioTierBadge.textContent = ev.level;
      studioTierBadge.setAttribute("data-tier", ev.level);
    }
    setTierDots(ev.level);
    if (studioEvidenceText) studioEvidenceText.textContent = ev.observation;
    if (studioPlanText) {
      studioPlanText.textContent = Array.isArray(ev.weeklyPlan)
        ? ev.weeklyPlan.join(" ")
        : String(ev.weeklyPlan || "");
    }
    const statusText = ev.sufficient
      ? `Evaluated ${ev.wordCount} words (${ev.confidence}% conf.) · Accent ignored`
      : "Score withheld · Minimum 12-word guardrail";
    syncApproveBar("custom-live-eval", statusText);
  }

  async function runLiveEvaluation(notify = true) {
    if (!sandboxInput) return;
    const text = (sandboxInput.value || "").trim();
    if (runEvalApiBtn) runEvalApiBtn.disabled = true;
    delete state.persistedOverrides["custom-live-eval"];

    try {
      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          division: state.division,
          promptTitle: "Student Explanation Sample",
          text,
        }),
      });
      if (!res.ok) throw new Error("Evaluation endpoint unavailable");
      const data = await res.json();
      if (!data.ok || !data.evaluation) throw new Error("Invalid evaluation payload");
      state.customEval = data.evaluation;
      applyCustomEvalToOutcome(data.evaluation);
      if (notify) {
        if (studioFlowGrid) animatePanel(studioFlowGrid);
        showToast(
          `Rubric Engine · ${data.evaluation.level}`,
          data.evaluation.sufficient
            ? `Analyzed ${data.evaluation.wordCount} words (${data.evaluation.confidence}% confidence).`
            : "Below 12-word guardrail—score safely withheld."
        );
      }
    } catch (_err) {
      const fallback = evaluateLocallyFallback(text);
      state.customEval = fallback;
      applyCustomEvalToOutcome(fallback);
      if (notify) {
        showToast(`Rubric Check · ${fallback.level}`, `Evaluated ${fallback.wordCount} words.`);
      }
    } finally {
      if (runEvalApiBtn) runEvalApiBtn.disabled = false;
    }
  }

  document.querySelectorAll("[data-preset]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const key = chip.getAttribute("data-preset");
      if (sandboxInput) {
        sandboxInput.value = SANDBOX_PRESETS[key] || "";
        updateWordCounter();
        runLiveEvaluation(true);
      }
    });
  });

  if (runEvalApiBtn) {
    runEvalApiBtn.addEventListener("click", () => runLiveEvaluation(true));
  }

  const openHeroCustomBtn = document.getElementById("openLiveSandboxHeroBtn");
  if (openHeroCustomBtn) {
    openHeroCustomBtn.addEventListener("click", () => {
      selectStudioTab("custom", true);
      document.getElementById("workspace").scrollIntoView({ behavior: "smooth" });
      setTimeout(() => {
        if (sandboxInput) sandboxInput.focus();
      }, 340);
    });
  }

  const footerSandbox = document.getElementById("footerOpenSandboxLink");
  if (footerSandbox) {
    footerSandbox.addEventListener("click", () => {
      selectStudioTab("custom", true);
      setTimeout(() => {
        if (sandboxInput) sandboxInput.focus();
      }, 340);
    });
  }

  async function hydrateFromBackend() {
    try {
      const cachedRaw = window.localStorage.getItem("parrot_ai_overrides_v1");
      if (cachedRaw) {
        const parsed = JSON.parse(cachedRaw);
        if (parsed && typeof parsed === "object") {
          Object.assign(state.persistedOverrides, parsed);
          renderStudio(false);
        }
      }
    } catch (_e) {
      // Ignore storage read failure
    }

    try {
      const overridesRes = await fetch("/api/overrides");

      if (overridesRes.ok) {
        const o = await overridesRes.json();
        if (o.ok && Array.isArray(o.overrides)) {
          o.overrides.forEach((row) => {
            state.persistedOverrides[row.student_key] = {
              level: row.level,
              verified: Boolean(row.verified),
              teacherNote: row.teacher_note || "",
            };
          });
          renderStudio(false);
        }
      }
    } catch (_err) {
      // Runs smoothly offline if static previewed without server
    }
  }

  /* ------------------------------------------------------------------------
     9. SECTION 3: 5-PROCESS ORBITAL LOOP + 3D STACKED PROCESS DESIGNER CARDS
        Each card features a bespoke realistic continuous-line human diagram
     ------------------------------------------------------------------------ */
  const ICONS = {
    assess: '<path d="M8 2h8v4H8z"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M8 12h.01M8 16h.01M12 12h4M12 16h4"/>',
    understand: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    personalize: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
    practice: '<path d="M16 10a2 2 0 0 1-2 2H6.8a2 2 0 0 0-1.4.6L3.2 14.8A.7.7 0 0 1 2 14.3V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/><path d="M20 9a2 2 0 0 1 2 2v10.3a.7.7 0 0 1-1.2.5l-2.2-2.2a2 2 0 0 0-1.4-.6H10a2 2 0 0 1-2-2v-1"/>',
    reassess: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  };

  // Shared realistic continuous-line human profile (matches hero first-screen open-profile portrait)
  function miniHumanProfile({ jawClass = "", earRingClass = "", headClass = "" } = {}) {
    return `
      <g class="${headClass}">
        <path d="M 36 46 C 58 33, 88 33, 108 48 C 119 57, 123 72, 123 88 C 123 96, 119 101, 120 107 C 126 118, 138 129, 143 138 C 146 144, 137 149, 126 149 C 125 154, 131 158, 133 162 C 134 166, 127 168, 120 169" stroke="#161412" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none" />
        <path d="M 97 88 C 106 85, 114 86, 119 90" stroke="#342F2A" stroke-width="1.15" stroke-linecap="round" fill="none" />
        <path d="M 101 100 C 107 97, 113 98, 117 101" stroke="#342F2A" stroke-width="1.15" stroke-linecap="round" fill="none" />
        <path d="M 67 110 C 57 106, 52 119, 56 135 C 59 145, 66 148, 71 142" stroke="#342F2A" stroke-width="1.2" stroke-linecap="round" fill="none" />
        <path d="M 62 121 C 59 127, 60 133, 65 136" stroke="#5E564D" stroke-width="1" stroke-linecap="round" fill="none" />
        <g class="pcard-jaw ${jawClass}">
          <path d="M 120 169 C 127 170, 132 173, 131 178 C 130 182, 124 184, 125 190 C 127 196, 129 202, 122 208 C 113 214, 88 208, 64 190" stroke="#161412" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none" />
        </g>
        <path d="M 94 208 C 87 224, 88 240, 98 254" stroke="#342F2A" stroke-width="1.35" stroke-linecap="round" opacity="0.72" fill="none" />
        ${earRingClass ? `<circle class="pcard-ear-ring ${earRingClass}" cx="62" cy="128" r="16" stroke="#B84D63" stroke-width="1.1" fill="none" />` : ""}
      </g>
    `;
  }

  // 5 Bespoke Animated Process Diagrams (360 x 118 coordinate stage)
  function renderProcessDiagramSvg(stepIdx) {
    switch (stepIdx) {
      // 01 ASSESS: Student speaking + 5 cascading voice waves -> Live acoustic waveform & written response capture
      case 0:
        return `
          <svg class="pcard-svg" viewBox="0 0 360 118" fill="none" aria-hidden="true">
            <g transform="translate(4, 2) scale(0.43)">
              ${miniHumanProfile({ jawClass: "pcard-jaw--speak" })}
              <path class="pcard-wave pcard-wave--1" d="M 147 160 C 153 165, 153 175, 147 180" stroke="#7D1D32" stroke-width="1.4" stroke-linecap="round" />
              <path class="pcard-wave pcard-wave--2" d="M 159 153 C 168 162, 168 178, 159 187" stroke="#7D1D32" stroke-width="1.35" stroke-linecap="round" />
              <path class="pcard-wave pcard-wave--3" d="M 171 146 C 182 159, 182 181, 171 194" stroke="#9B2C44" stroke-width="1.25" stroke-linecap="round" />
              <path class="pcard-wave pcard-wave--4" d="M 183 139 C 196 156, 196 184, 183 201" stroke="#B84D63" stroke-width="1.15" stroke-linecap="round" />
              <path class="pcard-wave pcard-wave--5" d="M 195 132 C 210 153, 210 187, 195 208" stroke="#D47A8D" stroke-width="1.05" stroke-linecap="round" />
            </g>

            <path class="pcard-flow-ray" d="M 98 62 L 130 62" stroke="#9B2C44" stroke-width="1.2" stroke-linecap="round" />

            <!-- Spoken Waveform Capture Card -->
            <rect x="134" y="20" width="96" height="78" rx="10" fill="#FAF5EE" stroke="#D8C7B2" stroke-width="1.1" />
            <text x="144" y="34" fill="#7D1D32" font-family="JetBrains Mono, monospace" font-size="7.5" font-weight="600">SPOKEN 60S</text>
            <circle cx="218" cy="31" r="3" fill="#7D1D32" />
            ${[18, 30, 24, 38, 28, 42, 22, 34, 26, 16]
              .map(
                (h, k) =>
                  `<line class="pcard-eq-bar" style="--eq-d:${(k * 0.12).toFixed(2)}s" x1="${146 + k * 7.8}" y1="${66 - h / 2}" x2="${146 + k * 7.8}" y2="${66 + h / 2}" stroke="#7D1D32" stroke-width="2.2" stroke-linecap="round" />`
              )
              .join("")}

            <!-- Written & Listening Capture Card -->
            <rect x="240" y="20" width="106" height="78" rx="10" fill="#FAF5EE" stroke="#D8C7B2" stroke-width="1.1" />
            <text x="250" y="34" fill="#5E564D" font-family="JetBrains Mono, monospace" font-size="7.5" font-weight="600">WRITTEN &amp; REASON</text>
            <line x1="250" y1="49" x2="332" y2="49" stroke="#E2D3C1" stroke-width="2" stroke-linecap="round" />
            <line x1="250" y1="63" x2="324" y2="63" stroke="#E2D3C1" stroke-width="2" stroke-linecap="round" />
            <line x1="250" y1="77" x2="310" y2="77" stroke="#E2D3C1" stroke-width="2" stroke-linecap="round" />
            <line class="pcard-ink-line" style="--ink-d:0s" x1="250" y1="49" x2="332" y2="49" stroke="#161412" stroke-width="2" stroke-linecap="round" />
            <line class="pcard-ink-line" style="--ink-d:0.35s" x1="250" y1="63" x2="324" y2="63" stroke="#7D1D32" stroke-width="2" stroke-linecap="round" />
            <line class="pcard-ink-line" style="--ink-d:0.7s" x1="250" y1="77" x2="310" y2="77" stroke="#161412" stroke-width="2" stroke-linecap="round" />
          </svg>
        `;

      // 02 UNDERSTAND: Student profile -> Quoted evidence transcript with gliding rubric scanner -> 4-tier ladder
      case 1:
        return `
          <svg class="pcard-svg" viewBox="0 0 360 118" fill="none" aria-hidden="true">
            <g transform="translate(2, 2) scale(0.43)">
              ${miniHumanProfile()}
            </g>

            <!-- Quoted Transcript Sheet -->
            <rect x="84" y="16" width="128" height="86" rx="10" fill="#FAF5EE" stroke="#D8C7B2" stroke-width="1.1" />
            <text x="94" y="30" fill="#807569" font-family="JetBrains Mono, monospace" font-size="7" font-weight="600">QUOTED EVIDENCE</text>
            <line x1="94" y1="43" x2="196" y2="43" stroke="#D8C7B2" stroke-width="2" stroke-linecap="round" />
            <rect class="pcard-evidence-hl" style="--hl-d:0s" x="92" y="52" width="84" height="9" rx="3" fill="#F4E4E7" stroke="#DFBAC1" stroke-width="0.9" />
            <line x1="96" y1="56.5" x2="172" y2="56.5" stroke="#7D1D32" stroke-width="2" stroke-linecap="round" />
            <rect class="pcard-evidence-hl" style="--hl-d:0.4s" x="92" y="67" width="104" height="9" rx="3" fill="#F4E4E7" stroke="#DFBAC1" stroke-width="0.9" />
            <line x1="96" y1="71.5" x2="191" y2="71.5" stroke="#7D1D32" stroke-width="2" stroke-linecap="round" />
            <line x1="94" y1="86" x2="162" y2="86" stroke="#D8C7B2" stroke-width="2" stroke-linecap="round" />

            <!-- Gliding Magnifying Rubric Lens -->
            <g class="pcard-scan-lens">
              <circle cx="132" cy="54" r="14" fill="rgba(250, 245, 238, 0.55)" stroke="#7D1D32" stroke-width="1.5" />
              <line x1="142" y1="64" x2="150" y2="72" stroke="#7D1D32" stroke-width="1.8" stroke-linecap="round" />
            </g>

            <!-- Mapping Ray to Criterion Rubric Ladder -->
            <path class="pcard-flow-ray" d="M 212 60 C 228 60, 232 45, 248 45" stroke="#7D1D32" stroke-width="1.3" />

            <!-- 4-Tier Criterion Rubric Scale -->
            <rect x="248" y="16" width="98" height="18" rx="5" fill="#FAF5EE" stroke="#D8C7B2" stroke-width="1" />
            <text x="256" y="28" fill="#807569" font-family="Inter, sans-serif" font-size="8" font-weight="600">Advanced</text>

            <rect x="248" y="38" width="98" height="20" rx="5" fill="#F4E4E7" stroke="#7D1D32" stroke-width="1.35" />
            <circle cx="258" cy="48" r="3" fill="#7D1D32" />
            <text x="266" y="51" fill="#7D1D32" font-family="Inter, sans-serif" font-size="8.5" font-weight="700">Proficient ✓</text>

            <rect x="248" y="62" width="98" height="18" rx="5" fill="#FAF5EE" stroke="#D8C7B2" stroke-width="1" />
            <text x="256" y="74" fill="#807569" font-family="Inter, sans-serif" font-size="8" font-weight="600">Developing</text>

            <rect x="248" y="84" width="98" height="18" rx="5" fill="#FAF5EE" stroke="#D8C7B2" stroke-width="1" />
            <text x="256" y="96" fill="#807569" font-family="Inter, sans-serif" font-size="8" font-weight="600">Emerging</text>
          </svg>
        `;

      // 03 PERSONALIZE: Student profile -> Divergent branching trajectories -> Active Burgundy Student Roadmap + Teacher Sign-Off
      case 2:
        return `
          <svg class="pcard-svg" viewBox="0 0 360 118" fill="none" aria-hidden="true">
            <g transform="translate(2, 2) scale(0.43)">
              ${miniHumanProfile()}
            </g>

            <!-- Alternative Unselected Branches (Dashed Sandstone) -->
            <path d="M 80 62 C 118 62, 134 26, 184 26 L 274 26" stroke="#C3AF97" stroke-width="1.2" stroke-dasharray="3 4" />
            <path d="M 80 62 C 118 62, 134 96, 184 96 L 274 96" stroke="#C3AF97" stroke-width="1.2" stroke-dasharray="3 4" />

            <!-- Selected Personalized Student Roadmap Base & Animated Burgundy Trace -->
            <path d="M 80 62 C 118 62, 136 56, 172 56 C 212 56, 236 62, 286 62" stroke="#DFBAC1" stroke-width="2.2" stroke-linecap="round" />
            <path class="pcard-roadmap-trace" d="M 80 62 C 118 62, 136 56, 172 56 C 212 56, 236 62, 286 62" stroke="#7D1D32" stroke-width="2.5" stroke-linecap="round" />

            <!-- 3 Personalized Roadmap Milestones -->
            <g class="pcard-milestone" style="--ms-d:0.15s">
              <circle cx="128" cy="59" r="6" fill="#FAF5EE" stroke="#7D1D32" stroke-width="2" />
              <text x="128" y="46" text-anchor="middle" fill="#5E1424" font-family="JetBrains Mono, monospace" font-size="7.2" font-weight="600">01 FOCUS</text>
            </g>
            <g class="pcard-milestone" style="--ms-d:0.55s">
              <circle cx="188" cy="56" r="6" fill="#FAF5EE" stroke="#7D1D32" stroke-width="2" />
              <text x="188" y="43" text-anchor="middle" fill="#5E1424" font-family="JetBrains Mono, monospace" font-size="7.2" font-weight="600">02 SCAFFOLD</text>
            </g>
            <g class="pcard-milestone" style="--ms-d:0.95s">
              <circle cx="248" cy="61" r="6" fill="#7D1D32" stroke="#FAF5EE" stroke-width="1.8" />
              <text x="248" y="48" text-anchor="middle" fill="#5E1424" font-family="JetBrains Mono, monospace" font-size="7.2" font-weight="600">03 GOAL</text>
            </g>

            <!-- Teacher Approval Seal -->
            <rect x="292" y="37" width="56" height="50" rx="11" fill="#F4E4E7" stroke="#7D1D32" stroke-width="1.3" />
            <path d="M 311 58 l 6 6 l 13 -13" stroke="#7D1D32" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" />
            <text x="320" y="78" text-anchor="middle" fill="#7D1D32" font-family="JetBrains Mono, monospace" font-size="6.8" font-weight="700">TEACHER</text>
          </svg>
        `;

      // 04 PRACTICE: Two Realistic Continuous-Line Human Profiles Communicating Across 3 Structured Scaffolds
      case 3:
        return `
          <svg class="pcard-svg" viewBox="0 0 360 118" fill="none" aria-hidden="true">
            <!-- Left Student Profile (Turn A Speaker / Listener) -->
            <g transform="translate(2, 2) scale(0.43)">
              ${miniHumanProfile({ jawClass: "pcard-jaw--turn-a", earRingClass: "pcard-ear-ring--a" })}
              <path class="pcard-turn-wave pcard-turn-a--1" d="M 147 160 C 153 165, 153 175, 147 180" stroke="#7D1D32" stroke-width="1.45" stroke-linecap="round" />
              <path class="pcard-turn-wave pcard-turn-a--2" d="M 159 153 C 168 162, 168 178, 159 187" stroke="#7D1D32" stroke-width="1.35" stroke-linecap="round" />
              <path class="pcard-turn-wave pcard-turn-a--3" d="M 171 146 C 182 159, 182 181, 171 194" stroke="#9B2C44" stroke-width="1.25" stroke-linecap="round" />
              <path class="pcard-turn-wave pcard-turn-a--4" d="M 183 139 C 196 156, 196 184, 183 201" stroke="#C86D80" stroke-width="1.15" stroke-linecap="round" />
            </g>

            <!-- Center Guided 3-Step Practice Scaffolds (Claim -> Reason -> Example) -->
            <g class="pcard-scaffold-pill" style="--sp-d:0s">
              <rect x="122" y="18" width="116" height="22" rx="11" fill="#FAF5EE" stroke="#DFBAC1" stroke-width="1.15" />
              <text x="180" y="32" text-anchor="middle" fill="#5E1424" font-family="Inter, sans-serif" font-size="8.2" font-weight="600">01 · Opening Claim</text>
            </g>
            <g class="pcard-scaffold-pill" style="--sp-d:0.45s">
              <rect x="122" y="48" width="116" height="22" rx="11" fill="#F4E4E7" stroke="#7D1D32" stroke-width="1.3" />
              <text x="180" y="62" text-anchor="middle" fill="#7D1D32" font-family="Inter, sans-serif" font-size="8.2" font-weight="700">02 · Causal Reason</text>
            </g>
            <g class="pcard-scaffold-pill" style="--sp-d:0.9s">
              <rect x="122" y="78" width="116" height="22" rx="11" fill="#FAF5EE" stroke="#DFBAC1" stroke-width="1.15" />
              <text x="180" y="92" text-anchor="middle" fill="#5E1424" font-family="Inter, sans-serif" font-size="8.2" font-weight="600">03 · Concrete Example</text>
            </g>

            <!-- Right Dialogue Partner Profile (Turn B Listener / Responder, Facing Left) -->
            <g transform="translate(358, 2) scale(-0.43, 0.43)">
              ${miniHumanProfile({ jawClass: "pcard-jaw--turn-b", earRingClass: "pcard-ear-ring--b", headClass: "pcard-head-nod--b" })}
              <path class="pcard-turn-wave pcard-turn-b--1" d="M 147 160 C 153 165, 153 175, 147 180" stroke="#7D1D32" stroke-width="1.45" stroke-linecap="round" />
              <path class="pcard-turn-wave pcard-turn-b--2" d="M 159 153 C 168 162, 168 178, 159 187" stroke="#7D1D32" stroke-width="1.35" stroke-linecap="round" />
              <path class="pcard-turn-wave pcard-turn-b--3" d="M 171 146 C 182 159, 182 181, 171 194" stroke="#9B2C44" stroke-width="1.25" stroke-linecap="round" />
              <path class="pcard-turn-wave pcard-turn-b--4" d="M 183 139 C 196 156, 196 184, 183 201" stroke="#C86D80" stroke-width="1.15" stroke-linecap="round" />
            </g>
          </svg>
        `;

      // 05 REASSESS: Student profile -> Baseline vs Reassessed Growth Curve -> Continuous Loop Cycle Emblem
      default:
        return `
          <svg class="pcard-svg" viewBox="0 0 360 118" fill="none" aria-hidden="true">
            <g transform="translate(2, 2) scale(0.43)">
              ${miniHumanProfile({ jawClass: "pcard-jaw--speak" })}
              <path class="pcard-wave pcard-wave--1" d="M 147 160 C 153 165, 153 175, 147 180" stroke="#7D1D32" stroke-width="1.4" stroke-linecap="round" />
              <path class="pcard-wave pcard-wave--2" d="M 159 153 C 168 162, 168 178, 159 187" stroke="#9B2C44" stroke-width="1.3" stroke-linecap="round" />
            </g>

            <!-- Longitudinal Comparison Chart Frame -->
            <rect x="92" y="16" width="186" height="86" rx="10" fill="#FAF5EE" stroke="#D8C7B2" stroke-width="1.1" />
            <line x1="106" y1="84" x2="264" y2="84" stroke="#E2D3C1" stroke-dasharray="3 3" />
            <line x1="106" y1="58" x2="264" y2="58" stroke="#E2D3C1" stroke-dasharray="3 3" />
            <line x1="106" y1="32" x2="264" y2="32" stroke="#E2D3C1" stroke-dasharray="3 3" />

            <!-- Earlier Baseline Attempt (Muted Dashed Curve) -->
            <path d="M 110 82 C 152 80, 198 76, 258 72" stroke="#B5A38E" stroke-width="1.4" stroke-dasharray="3 3" stroke-linecap="round" />
            <text x="234" y="81" fill="#807569" font-family="JetBrains Mono, monospace" font-size="6.8">BASELINE</text>

            <!-- Reassessed Verified Growth Trajectory -->
            <path d="M 110 82 C 148 76, 174 56, 204 49 C 228 43, 242 31, 258 27" stroke="#DFBAC1" stroke-width="2" stroke-linecap="round" />
            <path class="pcard-growth-curve" d="M 110 82 C 148 76, 174 56, 204 49 C 228 43, 242 31, 258 27" stroke="#7D1D32" stroke-width="2.5" stroke-linecap="round" />
            <circle cx="110" cy="82" r="4" fill="#FAF5EE" stroke="#7D1D32" stroke-width="1.8" />
            <circle cx="186" cy="54" r="4.5" fill="#FAF5EE" stroke="#7D1D32" stroke-width="1.8" />
            <circle cx="258" cy="27" r="5.2" fill="#7D1D32" stroke="#FAF5EE" stroke-width="1.8" />
            <text x="196" y="26" fill="#7D1D32" font-family="JetBrains Mono, monospace" font-size="7" font-weight="700">REASSESSED ↑</text>

            <!-- Continuous Loop Return Rotor -->
            <circle cx="318" cy="59" r="24" fill="#F4E4E7" stroke="#DFBAC1" stroke-width="1.15" />
            <g class="pcard-loop-rotor">
              <path d="M 318 43 A 16 16 0 1 1 303 53" stroke="#7D1D32" stroke-width="2" stroke-linecap="round" />
              <path d="M 299 56 l 4 -5 l 5 4" stroke="#7D1D32" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" />
            </g>
            <text x="318" y="62" text-anchor="middle" fill="#5E1424" font-family="JetBrains Mono, monospace" font-size="6.4" font-weight="700">LOOP</text>
          </svg>
        `;
    }
  }

  const PHASES = [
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

  const orbit = {
    current: 0,
    dialPos: 0,
    auto: false, // Always start deterministically at Process 01 (Assess)
    inView: false,
    timer: null,
    hover: false,
  };

  const orbitNodesBox = document.getElementById("orbitalNodesContainer");
  const orbitalDeckStack = document.getElementById("orbitalDeckStack");
  const orbitNodes = [];
  let orbitalCards = [];

  function svgIcon(name, size = 22) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;
  }

  // Build all 5 stacked physical designer cards for How It Works (matching What We Develop card craft)
  if (orbitalDeckStack) {
    orbitalDeckStack.innerHTML = PHASES.map(
      (p, i) => `
      <article class="designer-comp-card process-deck-card" data-tone="${i % 4}" data-stack-pos="rest" data-pcard="${i}" aria-hidden="true">
        <div class="dcard-top">
          <div>
            <span class="dcard-kicker">Process 0${i + 1} / 05 · ${p.time}</span>
            <h3 class="dcard-title">${p.title}</h3>
            <p class="dcard-def">${p.desc}</p>
          </div>
          <span class="dcard-crest">${svgIcon(p.icon, 25)}</span>
        </div>

        <div class="pcard-diagram-stage">
          <div class="pcard-diagram-bar">
            <span class="pcard-diagram-tag">${p.diagramTag}</span>
            <span class="pcard-diagram-meta">0${i + 1} · ${p.label}</span>
          </div>
          ${renderProcessDiagramSvg(i)}
        </div>

        <div class="pcard-example-footer">
          <span class="pcard-example-label">Classroom Example</span>
          <p class="pcard-example-quote">${p.example}</p>
        </div>
      </article>`
    ).join("");
    orbitalCards = Array.from(orbitalDeckStack.querySelectorAll(".process-deck-card"));
  }

  if (orbitNodesBox) {
    PHASES.forEach((p, i) => {
      const a = (i * Math.PI * 2) / PHASES.length;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "orbital-node";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", "false");
      btn.setAttribute("aria-label", `Process ${i + 1}: ${p.label}`);
      btn.style.left = `${(50 + 38.25 * Math.sin(a)).toFixed(2)}%`;
      btn.style.top = `${(50 - 38.25 * Math.cos(a) + (i === 0 ? 0 : 1)).toFixed(2)}%`;
      btn.innerHTML = `
        <span class="orbital-node__disc">${svgIcon(p.icon)}<span class="orbital-node__dot"></span></span>
        <span class="orbital-node__title">${p.label}</span>`;
      btn.addEventListener("click", () => {
        showPhase(i);
        restartAuto();
      });
      orbitNodesBox.appendChild(btn);
      orbitNodes.push(btn);
    });
  }

  function layoutOrbitalDeck(target, dir) {
    const n = PHASES.length;
    orbitalCards.forEach((card, i) => {
      const pos = (i - target + n) % n;
      const key = pos <= 3 ? String(pos) : "rest";
      card.setAttribute("data-stack-pos", key);
      card.setAttribute("aria-hidden", String(pos !== 0));
      if (pos === 0 && dir && !reducedMotion.matches) {
        card.style.setProperty("--deal-dir", String(dir));
        card.classList.remove("is-dealing");
        void card.offsetWidth;
        card.classList.add("is-dealing");
      }
    });
  }

  function showPhase(next) {
    const n = PHASES.length;
    const target = ((next % n) + n) % n;
    // Shortest-path rotation so the dial never spins the long way round
    let jump = target - orbit.current;
    if (jump > n / 2) jump -= n;
    if (jump < -n / 2) jump += n;
    const dir = jump === 0 ? 0 : jump > 0 ? 1 : -1;
    orbit.dialPos += jump;
    orbit.current = target;
    const p = PHASES[target];

    const dial = document.getElementById("orbitalDial");
    if (dial) dial.style.setProperty("--dial-turn", `${orbit.dialPos * 72}deg`);

    const arc = document.getElementById("orbitalProgressArc");
    if (arc) arc.setAttribute("stroke-dashoffset", String(100 - Math.max(5, target * 20 + 5)));

    const pulse = document.getElementById("orbitalPulseTrace");
    if (pulse && !reducedMotion.matches && dir !== 0) {
      pulse.setAttribute("transform", `rotate(${target * 72 - 90 - 50} 200 200)`);
      pulse.classList.remove("is-tracing");
      void pulse.getBoundingClientRect();
      pulse.classList.add("is-tracing");
    }

    orbitNodes.forEach((b, i) => b.setAttribute("aria-selected", String(i === target)));
    layoutOrbitalDeck(target, dir);

    const set = (id, v) => {
      const el = document.getElementById(id);
      if (el) el.textContent = v;
    };
    set("orbitalStepCount", `Step 0${target + 1} of 0${n}`);
    set("orbitalHubActiveTag", `0${target + 1} · ${p.label.toUpperCase()}`);
  }

  function stopAuto() {
    if (orbit.timer) clearInterval(orbit.timer);
    orbit.timer = null;
  }

  function restartAuto() {
    stopAuto();
    if (orbit.auto && orbit.inView && !orbit.hover && !document.hidden) {
      orbit.timer = setInterval(() => showPhase(orbit.current + 1), 5200);
    }
  }

  function syncAutoUi() {
    const btn = document.getElementById("orbitalAutoBtn");
    if (!btn) return;
    btn.setAttribute("aria-pressed", String(orbit.auto));
    document.getElementById("orbitalAutoIcon").textContent = orbit.auto ? "❚❚" : "▶";
    document.getElementById("orbitalAutoLabel").textContent = orbit.auto ? "Auto-Flow On" : "Auto-Flow";
  }

  const orbPrev = document.getElementById("orbitalPrevBtn");
  const orbNext = document.getElementById("orbitalNextBtn");
  const orbAuto = document.getElementById("orbitalAutoBtn");
  const orbStage = document.getElementById("how-it-works");
  if (orbPrev) orbPrev.addEventListener("click", () => { showPhase(orbit.current - 1); restartAuto(); });
  if (orbNext) orbNext.addEventListener("click", () => { showPhase(orbit.current + 1); restartAuto(); });
  if (orbAuto) {
    orbAuto.addEventListener("click", () => {
      orbit.auto = !orbit.auto;
      syncAutoUi();
      restartAuto();
    });
  }
  if (orbStage) {
    orbStage.addEventListener("pointerenter", () => { orbit.hover = true; stopAuto(); });
    orbStage.addEventListener("pointerleave", () => { orbit.hover = false; restartAuto(); });
    if ("IntersectionObserver" in window) {
      let initializedOnEntry = false;
      const orbIo = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            orbit.inView = entry.isIntersecting;
            if (entry.isIntersecting && !initializedOnEntry) {
              initializedOnEntry = true;
              showPhase(0);
            }
            restartAuto();
          });
        },
        { threshold: 0.2 }
      );
      orbIo.observe(orbStage);
    }
  }
  document.addEventListener("visibilitychange", restartAuto);

  // Also reset to Process 01 whenever user explicitly clicks a "How It Works" navigation link
  document.querySelectorAll('a[href="#how-it-works"]').forEach((link) => {
    link.addEventListener("click", () => {
      orbit.auto = false;
      syncAutoUi();
      stopAuto();
      showPhase(0);
    });
  });

  /* ------------------------------------------------------------------------
     10. SECTION 4: 8-COMPETENCY STACKED DESIGNER CARD DECK
     ------------------------------------------------------------------------ */
  const COMP_ICONS = [
    '<path d="M12 19v3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><rect x="9" y="2" width="6" height="13" rx="3"/>',
    '<path d="M13 21h8"/><path d="M21.2 6.8a1 1 0 0 0-4-4L3.8 16.2a2 2 0 0 0-.5.8L2 21.4a.5.5 0 0 0 .6.6l4.4-1.3a2 2 0 0 0 .8-.5z"/>',
    '<path d="M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 10a3.5 3.5 0 1 1-7 0"/><path d="M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 1 1 0 4"/>',
    '<path d="M2 3h20"/><path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"/><path d="m7 21 5-5 5 5"/>',
    '<path d="M16 10a2 2 0 0 1-2 2H6.8a2 2 0 0 0-1.4.6L3.2 14.8A.7.7 0 0 1 2 14.3V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/><path d="M20 9a2 2 0 0 1 2 2v10.3a.7.7 0 0 1-1.2.5l-2.2-2.2a2 2 0 0 0-1.4-.6H10a2 2 0 0 1-2-2v-1"/>',
    '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    '<path d="m18 14 4 4-4 4"/><path d="m18 2 4 4-4 4"/><path d="M2 18h1.97a4 4 0 0 0 3.3-1.7l5.45-8.6a4 4 0 0 1 3.3-1.7H22"/><path d="M2 6h1.97a4 4 0 0 1 3.6 2.2"/><path d="M22 18h-6.04a4 4 0 0 1-3.3-1.8l-.36-.45"/>',
  ];

  const deck = { filter: "all", active: 0 };
  const deckStack = document.getElementById("designerDeckStack");
  const deckHeadList = document.getElementById("deckHeadingList");
  const deckSelect = document.getElementById("deckMobileSelect");
  const matrixPills = Array.from(document.querySelectorAll("[data-matrix]"));
  const MATRIX_LABELS = {
    all: "K–12 Progression",
    primary: "Primary Task (Y1–Y6)",
    middle: "Middle Task (Y7–Y9)",
    senior: "Senior Task (Y10–Y13)",
  };
  let deckCards = [];
  let deckHeads = [];

  function compIcon(i, size = 22) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${COMP_ICONS[i]}</svg>`;
  }

  const COMP_DIAGRAM_TAGS = [
    "Sequenced Speech Flow",
    "Structured Composition",
    "Active Comprehension",
    "Audience Signposting",
    "Contextual Turn-Taking",
    "Claim · Evidence · Rebuttal",
    "Collaborative Mediation",
    "Audience Register Shift",
  ];

  // 8 Bespoke Animated Continuous-Line Human Diagrams — One Custom Scene per Core Competency
  function renderCompetencyDiagramSvg(compIdx) {
    switch (compIdx) {
      // 01 VERBAL EXPRESSION: Speaker profile + 5 cascading voice waves -> 3-stage sequenced oral explanation
      case 0:
        return `
          <svg class="pcard-svg" viewBox="0 0 360 112" fill="none" aria-hidden="true">
            <g transform="translate(4, 0) scale(0.42)">
              ${miniHumanProfile({ jawClass: "pcard-jaw--speak" })}
              <path class="pcard-wave pcard-wave--1" d="M 147 160 C 153 165, 153 175, 147 180" stroke="#7D1D32" stroke-width="1.45" stroke-linecap="round" />
              <path class="pcard-wave pcard-wave--2" d="M 159 153 C 168 162, 168 178, 159 187" stroke="#7D1D32" stroke-width="1.35" stroke-linecap="round" />
              <path class="pcard-wave pcard-wave--3" d="M 171 146 C 182 159, 182 181, 171 194" stroke="#9B2C44" stroke-width="1.25" stroke-linecap="round" />
              <path class="pcard-wave pcard-wave--4" d="M 183 139 C 196 156, 196 184, 183 201" stroke="#B84D63" stroke-width="1.15" stroke-linecap="round" />
              <path class="pcard-wave pcard-wave--5" d="M 195 132 C 210 153, 210 187, 195 208" stroke="#D47A8D" stroke-width="1.05" stroke-linecap="round" />
            </g>

            <path class="pcard-flow-ray" d="M 98 58 L 280 58" stroke="#9B2C44" stroke-width="1.3" />

            <g class="pcard-scaffold-pill" style="--sp-d:0s">
              <rect x="114" y="34" width="68" height="48" rx="9" fill="#FAF5EE" stroke="#DFBAC1" stroke-width="1.15" />
              <text x="148" y="51" text-anchor="middle" fill="#7D1D32" font-family="JetBrains Mono, monospace" font-size="7.2" font-weight="700">01 FIRST</text>
              <text x="148" y="67" text-anchor="middle" fill="#342F2A" font-family="Inter, sans-serif" font-size="8" font-weight="600">Context</text>
            </g>

            <g class="pcard-scaffold-pill" style="--sp-d:0.45s">
              <rect x="194" y="34" width="72" height="48" rx="9" fill="#F4E4E7" stroke="#7D1D32" stroke-width="1.3" />
              <text x="230" y="51" text-anchor="middle" fill="#7D1D32" font-family="JetBrains Mono, monospace" font-size="7.2" font-weight="700">02 CAUSE</text>
              <text x="230" y="67" text-anchor="middle" fill="#5E1424" font-family="Inter, sans-serif" font-size="8" font-weight="700">Process</text>
            </g>

            <g class="pcard-scaffold-pill" style="--sp-d:0.9s">
              <rect x="278" y="34" width="70" height="48" rx="9" fill="#FAF5EE" stroke="#DFBAC1" stroke-width="1.15" />
              <text x="313" y="51" text-anchor="middle" fill="#7D1D32" font-family="JetBrains Mono, monospace" font-size="7.2" font-weight="700">03 RESULT</text>
              <text x="313" y="67" text-anchor="middle" fill="#342F2A" font-family="Inter, sans-serif" font-size="8" font-weight="600">Outcome</text>
            </g>
          </svg>
        `;

      // 02 WRITTEN COMMUNICATION: Reflective writer profile -> Structured manuscript page drafted by animated fountain-pen nib
      case 1:
        return `
          <svg class="pcard-svg" viewBox="0 0 360 112" fill="none" aria-hidden="true">
            <g transform="translate(4, 0) scale(0.42)">
              ${miniHumanProfile()}
            </g>

            <path class="pcard-flow-ray" d="M 76 46 C 98 46, 104 40, 122 40" stroke="#8A2623" stroke-width="1.2" />

            <!-- Structured Composition Manuscript Sheet -->
            <rect x="124" y="14" width="218" height="84" rx="10" fill="#FAF5EE" stroke="#D8C7B2" stroke-width="1.15" />
            <text x="138" y="28" fill="#8A2623" font-family="JetBrains Mono, monospace" font-size="7" font-weight="700">THESIS &amp; SUPPORTING STRUCTURE</text>

            <!-- Base Faint Guide Lines -->
            <line x1="138" y1="43" x2="294" y2="43" stroke="#E6DACB" stroke-width="2.2" stroke-linecap="round" />
            <line x1="150" y1="58" x2="318" y2="58" stroke="#E6DACB" stroke-width="2" stroke-linecap="round" />
            <line x1="150" y1="73" x2="286" y2="73" stroke="#E6DACB" stroke-width="2" stroke-linecap="round" />
            <line x1="138" y1="86" x2="254" y2="86" stroke="#E6DACB" stroke-width="2" stroke-linecap="round" />

            <!-- Paragraph Bracket -->
            <path d="M 142 54 L 138 54 L 138 77 L 142 77" stroke="#8A2623" stroke-width="1.2" stroke-linecap="round" />

            <!-- Progressive Animated Ink Drafting Lines -->
            <line class="pcard-ink-line" style="--ink-d:0s" x1="138" y1="43" x2="232" y2="43" stroke="#7D1D32" stroke-width="2.3" stroke-linecap="round" />
            <line class="pcard-ink-line" style="--ink-d:0.35s" x1="150" y1="58" x2="244" y2="58" stroke="#161412" stroke-width="2" stroke-linecap="round" />
            <line class="pcard-ink-line" style="--ink-d:0.7s" x1="150" y1="73" x2="226" y2="73" stroke="#161412" stroke-width="2" stroke-linecap="round" />

            <!-- Animated Gliding Fountain-Pen Nib -->
            <g class="pcard-pen-nib">
              <path d="M 168 42 L 179 31 L 184 36 L 173 47 Z" fill="#F4E4E7" stroke="#7D1D32" stroke-width="1.25" stroke-linejoin="round" />
              <circle cx="170" cy="45" r="1.4" fill="#7D1D32" />
            </g>
          </svg>
        `;

      // 03 LISTENING & COMPREHENSION: Incoming spoken audio stream -> Attentive Listener Profile with pulsing ear rings -> Core Claim vs Detail
      case 2:
        return `
          <svg class="pcard-svg" viewBox="0 0 360 112" fill="none" aria-hidden="true">
            <!-- Incoming Audio Source Bars & Sound Waves Travelling Rightward to Listener -->
            <rect x="12" y="28" width="66" height="56" rx="9" fill="#FAF5EE" stroke="#D8C7B2" stroke-width="1.1" />
            ${[16, 28, 22, 34, 24, 18]
              .map(
                (h, k) =>
                  `<line class="pcard-eq-bar" style="--eq-d:${(k * 0.14).toFixed(2)}s" x1="${24 + k * 8.2}" y1="${56 - h / 2}" x2="${24 + k * 8.2}" y2="${56 + h / 2}" stroke="#8C4A0E" stroke-width="2.1" stroke-linecap="round" />`
              )
              .join("")}
            <path class="pcard-wave pcard-wave--1" d="M 86 46 C 92 52, 92 60, 86 66" stroke="#8C4A0E" stroke-width="1.35" stroke-linecap="round" />
            <path class="pcard-wave pcard-wave--2" d="M 96 40 C 104 49, 104 63, 96 72" stroke="#7D1D32" stroke-width="1.3" stroke-linecap="round" />
            <path class="pcard-wave pcard-wave--3" d="M 106 34 C 116 46, 116 66, 106 78" stroke="#B84D63" stroke-width="1.2" stroke-linecap="round" />

            <!-- Attentive Listener Profile (Facing Left Toward Audio, Nodding + Ear Comprehension Rings) -->
            <g transform="translate(208, 0) scale(-0.42, 0.42)">
              ${miniHumanProfile({ headClass: "pcard-head-nod--listen" })}
              <circle class="pcard-ear-ring pcard-ear-ring--pulse" style="--er-d:0s" cx="62" cy="128" r="15" stroke="#7D1D32" stroke-width="1.3" fill="none" />
              <circle class="pcard-ear-ring pcard-ear-ring--pulse" style="--er-d:0.55s" cx="62" cy="128" r="24" stroke="#B84D63" stroke-width="1.1" fill="none" />
            </g>

            <!-- Extracted Core Meaning vs Detail Cards -->
            <path class="pcard-flow-ray" d="M 196 48 L 228 36" stroke="#7D1D32" stroke-width="1.2" />
            <path class="pcard-flow-ray" d="M 196 62 L 228 76" stroke="#B5A38E" stroke-width="1.1" />

            <rect x="230" y="20" width="118" height="30" rx="8" fill="#F4E4E7" stroke="#7D1D32" stroke-width="1.3" />
            <text x="240" y="38" fill="#7D1D32" font-family="Inter, sans-serif" font-size="8.4" font-weight="700">✓ Core Premise Inferred</text>

            <rect x="230" y="60" width="118" height="28" rx="8" fill="#FAF5EE" stroke="#D8C7B2" stroke-width="1.05" />
            <text x="240" y="77" fill="#5E564D" font-family="Inter, sans-serif" font-size="8" font-weight="600">· Supporting Anecdote</text>
          </svg>
        `;

      // 04 PRESENTATION SKILLS: Presenter profile -> Structured Visual Data Board -> Two Attentive Audience Profiles
      case 3:
        return `
          <svg class="pcard-svg" viewBox="0 0 360 112" fill="none" aria-hidden="true">
            <g transform="translate(2, 0) scale(0.42)">
              ${miniHumanProfile({ jawClass: "pcard-jaw--speak" })}
              <path class="pcard-wave pcard-wave--1" d="M 147 160 C 153 165, 153 175, 147 180" stroke="#7D1D32" stroke-width="1.4" stroke-linecap="round" />
              <path class="pcard-wave pcard-wave--2" d="M 159 153 C 168 162, 168 178, 159 187" stroke="#9B2C44" stroke-width="1.3" stroke-linecap="round" />
            </g>

            <!-- Structured Presentation Board -->
            <rect x="96" y="14" width="132" height="82" rx="10" fill="#FAF5EE" stroke="#7D1D32" stroke-width="1.25" />
            <rect x="106" y="23" width="112" height="15" rx="4" fill="#F4E4E7" />
            <text x="162" y="33" text-anchor="middle" fill="#7D1D32" font-family="JetBrains Mono, monospace" font-size="7" font-weight="700">KEY TAKEAWAY</text>

            <line x1="110" y1="82" x2="214" y2="82" stroke="#D8C7B2" stroke-width="1.2" />
            <rect class="pcard-chart-bar" style="--cb-d:0s" x="122" y="60" width="16" height="22" rx="3" fill="#DFBAC1" />
            <rect class="pcard-chart-bar" style="--cb-d:0.25s" x="154" y="50" width="16" height="32" rx="3" fill="#9B2C44" />
            <rect class="pcard-chart-bar" style="--cb-d:0.5s" x="186" y="42" width="16" height="40" rx="3" fill="#7D1D32" />

            <!-- Audience Profiles Listening & Nodding on Right -->
            <g opacity="0.46" transform="translate(332, 6) scale(-0.34, 0.34)">
              ${miniHumanProfile()}
            </g>
            <g transform="translate(358, 2) scale(-0.4, 0.4)">
              ${miniHumanProfile({ headClass: "pcard-head-nod--listen" })}
              <circle class="pcard-ear-ring pcard-ear-ring--pulse" cx="62" cy="128" r="16" stroke="#7D1D32" stroke-width="1.2" fill="none" />
            </g>
          </svg>
        `;

      // 05 CONVERSATIONAL ABILITY: Two Facing Human Profiles in Live Turn-Taking + Connected Follow-Up Thread
      case 4:
        return `
          <svg class="pcard-svg" viewBox="0 0 360 112" fill="none" aria-hidden="true">
            <!-- Speaker A -->
            <g transform="translate(2, 0) scale(0.42)">
              ${miniHumanProfile({ jawClass: "pcard-jaw--turn-a", earRingClass: "pcard-ear-ring--a" })}
              <path class="pcard-turn-wave pcard-turn-a--1" d="M 147 160 C 153 165, 153 175, 147 180" stroke="#7D1D32" stroke-width="1.45" stroke-linecap="round" />
              <path class="pcard-turn-wave pcard-turn-a--2" d="M 159 153 C 168 162, 168 178, 159 187" stroke="#9B2C44" stroke-width="1.35" stroke-linecap="round" />
              <path class="pcard-turn-wave pcard-turn-a--3" d="M 171 146 C 182 159, 182 181, 171 194" stroke="#C86D80" stroke-width="1.2" stroke-linecap="round" />
            </g>

            <!-- Connected Context Dialogue Bubbles -->
            <g class="pcard-scaffold-pill" style="--sp-d:0s">
              <rect x="98" y="20" width="118" height="28" rx="14" fill="#FAF5EE" stroke="#D8C7B2" stroke-width="1.15" />
              <text x="157" y="37" text-anchor="middle" fill="#342F2A" font-family="Inter, sans-serif" font-size="8.2" font-weight="600">Peer Premise Shared →</text>
            </g>

            <path class="pcard-flow-ray" d="M 180 48 C 180 58, 188 58, 198 64" stroke="#7D1D32" stroke-width="1.35" />

            <g class="pcard-scaffold-pill" style="--sp-d:0.65s">
              <rect x="142" y="64" width="122" height="28" rx="14" fill="#F4E4E7" stroke="#7D1D32" stroke-width="1.3" />
              <text x="203" y="81" text-anchor="middle" fill="#7D1D32" font-family="Inter, sans-serif" font-size="8.2" font-weight="700">← Connected Follow-Up?</text>
            </g>

            <!-- Speaker B -->
            <g transform="translate(358, 0) scale(-0.42, 0.42)">
              ${miniHumanProfile({ jawClass: "pcard-jaw--turn-b", earRingClass: "pcard-ear-ring--b", headClass: "pcard-head-nod--b" })}
              <path class="pcard-turn-wave pcard-turn-b--1" d="M 147 160 C 153 165, 153 175, 147 180" stroke="#7D1D32" stroke-width="1.45" stroke-linecap="round" />
              <path class="pcard-turn-wave pcard-turn-b--2" d="M 159 153 C 168 162, 168 178, 159 187" stroke="#9B2C44" stroke-width="1.35" stroke-linecap="round" />
              <path class="pcard-turn-wave pcard-turn-b--3" d="M 171 146 C 182 159, 182 181, 171 194" stroke="#C86D80" stroke-width="1.2" stroke-linecap="round" />
            </g>
          </svg>
        `;

      // 06 CRITICAL THINKING & ARTICULATION: Analytical Speaker -> Claim + Evidence + Counterpoint -> Synthesized Defense
      case 5:
        return `
          <svg class="pcard-svg" viewBox="0 0 360 112" fill="none" aria-hidden="true">
            <g transform="translate(2, 0) scale(0.42)">
              ${miniHumanProfile({ jawClass: "pcard-jaw--speak" })}
              <path class="pcard-wave pcard-wave--1" d="M 147 160 C 153 165, 153 175, 147 180" stroke="#7D1D32" stroke-width="1.4" stroke-linecap="round" />
              <path class="pcard-wave pcard-wave--2" d="M 159 153 C 168 162, 168 178, 159 187" stroke="#9B2C44" stroke-width="1.3" stroke-linecap="round" />
            </g>

            <!-- Dialectical Reasoning Graph -->
            <path d="M 176 28 C 216 28, 224 56, 258 56" stroke="#DFBAC1" stroke-width="1.8" />
            <path d="M 176 84 C 216 84, 224 56, 258 56" stroke="#C3AF97" stroke-width="1.6" stroke-dasharray="3 3" />
            <path class="pcard-roadmap-trace" d="M 88 56 C 104 56, 106 28, 122 28 L 176 28 C 216 28, 224 56, 258 56" stroke="#7D1D32" stroke-width="2.2" stroke-linecap="round" />

            <rect x="104" y="16" width="88" height="24" rx="7" fill="#FAF5EE" stroke="#7D1D32" stroke-width="1.2" />
            <text x="148" y="31" text-anchor="middle" fill="#7D1D32" font-family="Inter, sans-serif" font-size="8" font-weight="700">Claim + Evidence</text>

            <rect x="104" y="72" width="88" height="24" rx="7" fill="#FAF5EE" stroke="#C3AF97" stroke-width="1.1" />
            <text x="148" y="87" text-anchor="middle" fill="#5E564D" font-family="Inter, sans-serif" font-size="8" font-weight="600">⇄ Counterpoint</text>

            <g class="pcard-milestone" style="--ms-d:0.55s">
              <rect x="256" y="38" width="92" height="36" rx="10" fill="#F4E4E7" stroke="#7D1D32" stroke-width="1.4" />
              <text x="302" y="54" text-anchor="middle" fill="#7D1D32" font-family="JetBrains Mono, monospace" font-size="7" font-weight="700">SYNTHESIS</text>
              <text x="302" y="66" text-anchor="middle" fill="#5E1424" font-family="Inter, sans-serif" font-size="8" font-weight="700">Defended ✓</text>
            </g>
          </svg>
        `;

      // 07 INTERPERSONAL COMMUNICATION: Two Facing Collaborators -> Perspective A & Perspective B Weaving Into Shared Common Ground
      case 6:
        return `
          <svg class="pcard-svg" viewBox="0 0 360 112" fill="none" aria-hidden="true">
            <!-- Collaborator A -->
            <g transform="translate(2, 0) scale(0.42)">
              ${miniHumanProfile({ jawClass: "pcard-jaw--turn-a", earRingClass: "pcard-ear-ring--a" })}
            </g>

            <!-- Converging Perspective Curves Weaving into Shared Resolution Bridge -->
            <path d="M 80 38 C 122 38, 134 56, 152 56" stroke="#8C4A0E" stroke-width="1.8" stroke-dasharray="3 3" stroke-linecap="round" />
            <path d="M 280 74 C 238 74, 226 56, 208 56" stroke="#7D1D32" stroke-width="1.8" stroke-dasharray="3 3" stroke-linecap="round" />

            <path class="pcard-flow-ray" d="M 80 68 C 122 68, 134 56, 152 56" stroke="#7D1D32" stroke-width="1.6" />
            <path class="pcard-flow-ray" d="M 280 40 C 238 40, 226 56, 208 56" stroke="#8C4A0E" stroke-width="1.6" />

            <!-- Central Constructive Common-Ground Node -->
            <g class="pcard-milestone" style="--ms-d:0.25s">
              <rect x="132" y="36" width="96" height="40" rx="20" fill="#F4E4E7" stroke="#7D1D32" stroke-width="1.4" />
              <text x="180" y="53" text-anchor="middle" fill="#7D1D32" font-family="JetBrains Mono, monospace" font-size="6.8" font-weight="700">SHARED BRIDGE</text>
              <text x="180" y="66" text-anchor="middle" fill="#5E1424" font-family="Inter, sans-serif" font-size="8.2" font-weight="700">Agreed Solution ✓</text>
            </g>

            <!-- Collaborator B -->
            <g transform="translate(358, 0) scale(-0.42, 0.42)">
              ${miniHumanProfile({ jawClass: "pcard-jaw--turn-b", earRingClass: "pcard-ear-ring--b", headClass: "pcard-head-nod--b" })}
            </g>
          </svg>
        `;

      // 08 COMMUNICATION ADAPTABILITY: Speaker -> Register Calibration Node -> Alternating Peer vs Formal Panel Channels
      default:
        return `
          <svg class="pcard-svg" viewBox="0 0 360 112" fill="none" aria-hidden="true">
            <g transform="translate(2, 0) scale(0.42)">
              ${miniHumanProfile({ jawClass: "pcard-jaw--speak" })}
              <path class="pcard-wave pcard-wave--1" d="M 147 160 C 153 165, 153 175, 147 180" stroke="#5C163B" stroke-width="1.4" stroke-linecap="round" />
              <path class="pcard-wave pcard-wave--2" d="M 159 153 C 168 162, 168 178, 159 187" stroke="#7D1D32" stroke-width="1.3" stroke-linecap="round" />
            </g>

            <!-- Central Tone & Register Calibration Prism -->
            <line x1="88" y1="56" x2="128" y2="56" stroke="#7D1D32" stroke-width="1.6" />
            <circle cx="144" cy="56" r="16" fill="#F2E5EE" stroke="#5C163B" stroke-width="1.35" />
            <path d="M 138 56 L 150 50 M 138 56 L 150 62" stroke="#5C163B" stroke-width="1.5" stroke-linecap="round" />

            <!-- Channel A: Warm Peer / Younger Audience Register -->
            <g class="pcard-reg-chan--a">
              <path class="pcard-flow-ray" d="M 160 49 C 184 44, 194 31, 216 31" stroke="#7D1D32" stroke-width="1.4" />
              <rect x="218" y="16" width="128" height="30" rx="9" fill="#F4E4E7" stroke="#7D1D32" stroke-width="1.25" />
              <text x="228" y="29" fill="#7D1D32" font-family="JetBrains Mono, monospace" font-size="6.8" font-weight="700">AUDIENCE A · PEER</text>
              <text x="228" y="40" fill="#342F2A" font-family="Inter, sans-serif" font-size="7.8" font-weight="600">Accessible analogy &amp; tone</text>
            </g>

            <!-- Channel B: Formal / Academic Panel Register -->
            <g class="pcard-reg-chan--b">
              <path class="pcard-flow-ray" d="M 160 63 C 184 68, 194 81, 216 81" stroke="#5C163B" stroke-width="1.4" />
              <rect x="218" y="66" width="128" height="30" rx="9" fill="#F2E5EE" stroke="#5C163B" stroke-width="1.25" />
              <text x="228" y="79" fill="#5C163B" font-family="JetBrains Mono, monospace" font-size="6.8" font-weight="700">AUDIENCE B · FORMAL</text>
              <text x="228" y="90" fill="#342F2A" font-family="Inter, sans-serif" font-size="7.8" font-weight="600">Precise formal synthesis</text>
            </g>
          </svg>
        `;
    }
  }

  function buildDeck() {
    if (!deckStack || !deckHeadList) return;
    deckStack.innerHTML = COMPETENCIES.map(
      (c, i) => `
      <article class="designer-comp-card" data-tone="${i % 4}" data-stack-pos="rest" data-card="${i}" aria-hidden="true">
        <div class="dcard-top">
          <div>
            <span class="dcard-kicker">Competency ${c.num} / 08</span>
            <h3 class="dcard-title">${c.name}</h3>
            <p class="dcard-def">${c.def}</p>
          </div>
          <span class="dcard-crest">${compIcon(i, 25)}</span>
        </div>

        <div class="pcard-diagram-stage">
          <div class="pcard-diagram-bar">
            <span class="pcard-diagram-tag">${COMP_DIAGRAM_TAGS[i]}</span>
            <span class="pcard-diagram-meta">${c.num} · ${c.short}</span>
          </div>
          ${renderCompetencyDiagramSvg(i)}
        </div>

        <div class="dcard-activity">
          <div class="dcard-subhead"><span class="dcard-label">${MATRIX_LABELS[deck.filter]}</span></div>
          <p class="dcard-quote">${c.tasks[deck.filter]}</p>
        </div>

        <div class="dcard-footer">
          <div class="dcard-lookfor"><strong>What educators look for</strong>${c.lookFor}</div>
          <button type="button" class="matrix-inspect-btn" data-inspect-comp="${i}">Inspect ↑</button>
        </div>
      </article>`
    ).join("");

    deckHeadList.innerHTML = COMPETENCIES.map(
      (c, i) => `
      <button type="button" class="deck-heading-btn" role="tab" aria-selected="false" data-head="${i}">
        <span class="deck-heading-icon">${compIcon(i, 20)}</span>
        <span class="deck-heading-meta">
          <span class="deck-heading-num">${c.num}</span>
          <span class="deck-heading-title">${c.name}</span>
        </span>
        <svg class="deck-heading-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
      </button>`
    ).join("");

    if (deckSelect) {
      deckSelect.innerHTML = COMPETENCIES.map((c, i) => `<option value="${i}">${c.num} · ${c.name}</option>`).join("");
    }

    deckCards = Array.from(deckStack.querySelectorAll(".designer-comp-card"));
    deckHeads = Array.from(deckHeadList.querySelectorAll("[data-head]"));

    deckHeads.forEach((b) => b.addEventListener("click", () => selectDeckCard(Number(b.getAttribute("data-head")))));
    deckStack.querySelectorAll("[data-inspect-comp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const compIdx = Number(btn.getAttribute("data-inspect-comp"));
        const targetDiv =
          deck.filter !== "all" ? deck.filter : state.tab !== "custom" ? state.tab : "middle";
        selectStudioTab(targetDiv, true, compIdx);
        document.getElementById("workspace").scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  function layoutDeck(dir) {
    const n = COMPETENCIES.length;
    deckCards.forEach((card, i) => {
      const pos = (i - deck.active + n) % n;
      const key = pos <= 3 ? String(pos) : "rest";
      card.setAttribute("data-stack-pos", key);
      card.setAttribute("aria-hidden", String(pos !== 0));
      card.querySelectorAll("button").forEach((b) => (b.tabIndex = pos === 0 ? 0 : -1));
      if (pos === 0 && dir && !reducedMotion.matches) {
        card.style.setProperty("--deal-dir", String(dir));
        card.classList.remove("is-dealing");
        void card.offsetWidth;
        card.classList.add("is-dealing");
      }
    });
    deckHeads.forEach((b, i) => b.setAttribute("aria-selected", String(i === deck.active)));
    const counter = document.getElementById("deckIndexCounter");
    if (counter) counter.textContent = `0${deck.active + 1} of 0${n}`;
    if (deckSelect) deckSelect.value = String(deck.active);
  }

  function selectDeckCard(idx) {
    const n = COMPETENCIES.length;
    const target = ((idx % n) + n) % n;
    if (target === deck.active) return;
    const dir = target > deck.active ? 1 : -1;
    deck.active = target;
    layoutDeck(dir);
  }

  const deckPrev = document.getElementById("deckPrevBtn");
  const deckNext = document.getElementById("deckNextBtn");
  if (deckPrev) deckPrev.addEventListener("click", () => selectDeckCard(deck.active - 1));
  if (deckNext) deckNext.addEventListener("click", () => selectDeckCard(deck.active + 1));
  if (deckSelect) deckSelect.addEventListener("change", () => selectDeckCard(Number(deckSelect.value)));

  // Horizontal touch/pointer swipe & keyboard arrow support for both 3D stacked card decks
  function bindDeckSwipeAndKeys(containerEl, onStep) {
    if (!containerEl) return;
    let startX = null;
    let startY = null;

    containerEl.addEventListener(
      "pointerdown",
      (e) => {
        if (e.target && e.target.closest && e.target.closest("button, a, select, input")) return;
        startX = e.clientX;
        startY = e.clientY;
      },
      { passive: true }
    );

    containerEl.addEventListener(
      "pointerup",
      (e) => {
        if (startX === null || startY === null) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        startX = null;
        startY = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.25) {
          onStep(dx < 0 ? 1 : -1);
        }
      },
      { passive: true }
    );

    containerEl.addEventListener("pointercancel", () => {
      startX = null;
      startY = null;
    });
  }

  bindDeckSwipeAndKeys(orbitalDeckStack, (delta) => {
    showPhase(orbit.current + delta);
    restartAuto();
  });
  bindDeckSwipeAndKeys(deckStack, (delta) => {
    selectDeckCard(deck.active + delta);
  });

  if (orbStage) {
    orbStage.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        showPhase(orbit.current + 1);
        restartAuto();
      } else if (e.key === "ArrowLeft") {
        showPhase(orbit.current - 1);
        restartAuto();
      }
    });
  }

  const compSection = document.getElementById("competencies");
  if (compSection) {
    compSection.addEventListener("keydown", (e) => {
      if (e.target && e.target.tagName === "SELECT") return;
      if (e.key === "ArrowRight") selectDeckCard(deck.active + 1);
      else if (e.key === "ArrowLeft") selectDeckCard(deck.active - 1);
    });
  }

  function activateMatrixFilter(key) {
    deck.filter = key;
    matrixPills.forEach((p) => {
      p.setAttribute("aria-selected", String(p.getAttribute("data-matrix") === key));
      syncSlidingSegment(p.closest("[data-sliding-seg]"));
    });
    deckCards.forEach((card, i) => {
      const c = COMPETENCIES[i];
      card.querySelector(".dcard-label").textContent = MATRIX_LABELS[key];
      card.querySelector(".dcard-quote").textContent = c.tasks[key];
    });
    animatePanel(deckStack);
  }

  matrixPills.forEach((pill) => {
    pill.addEventListener("click", () => activateMatrixFilter(pill.getAttribute("data-matrix")));
  });

  document.querySelectorAll("[data-jump-div]").forEach((link) => {
    link.addEventListener("click", () => activateMatrixFilter(link.getAttribute("data-jump-div")));
  });

  buildDeck();
  layoutDeck(0);
  showPhase(0);
  syncAutoUi();
  restartAuto();

  /* ------------------------------------------------------------------------
     11. SECTION 6: ROLE VIEWS + COHORT CSV EXPORT
     ------------------------------------------------------------------------ */
  const roleBtns = Array.from(document.querySelectorAll("[data-role]"));
  roleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      roleBtns.forEach((b) => {
        const active = b === btn;
        b.setAttribute("aria-selected", String(active));
        const panel = document.getElementById(b.getAttribute("aria-controls"));
        if (panel) {
          panel.hidden = !active;
          if (active) animatePanel(panel);
        }
      });
      syncSlidingSegment(btn.closest("[data-sliding-seg]"));
    });
  });

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: `${mime};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 500);
  }

  const csvBtn = document.getElementById("downloadCohortCsvBtn");
  if (csvBtn) {
    csvBtn.addEventListener("click", () => {
      const csv = [
        "Notice,ILLUSTRATIVE SAMPLE COHORT REPORT - PARROT AI K-12",
        "Division,Years,Completion_Pct,Emerging_Pct,Developing_Pct,Proficient_Pct,Advanced_Pct,Teacher_Verified_Pct",
        "Primary,Years 1-6 / K-5,95%,20%,42%,30%,8%,100%",
        "Middle,Years 7-9 / 6-8,94%,14%,38%,36%,12%,100%",
        "Senior,Years 10-13 / 9-12,93%,9%,31%,42%,18%,100%",
      ].join("\n");
      downloadFile("parrot-ai-k12-cohort-summary.csv", csv, "text/csv");
      showToast("Cohort CSV Exported", "Downloaded parrot-ai-k12-cohort-summary.csv");
    });
  }

  /* ------------------------------------------------------------------------
     12. SECTION 8: FULL-STACK SCHOOL PILOT APPLICATION (`POST /api/pilots`)
     ------------------------------------------------------------------------ */
  const pilotForm = document.getElementById("pilotForm");
  const receiptBox = document.getElementById("pilotReceiptBox");
  const receiptPre = document.getElementById("receiptBriefText");

  function setErr(fieldId, msg) {
    const input = document.getElementById(fieldId);
    const err = document.getElementById(`err-${fieldId}`);
    if (err) err.textContent = msg || "";
    if (input) {
      if (msg) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
    }
  }

  function formatPilotBrief(p) {
    const divs = Array.isArray(p.divisions) ? p.divisions.join("; ") : p.divisions;
    return [
      `PARROT AI — SCHOOL DEMO SESSION REQUEST (${p.refCode})`,
      "==========================================================",
      `Timestamp:   ${p.createdAt}`,
      `School:      ${p.schoolName} (${p.location})`,
      `Contact:     ${p.contactName} <${p.contactEmail}>`,
      `Divisions:   ${divs}`,
      `Curriculum:  ${p.curriculum}`,
      `Cohort Size: ${p.cohortSize}`,
      `Objectives:  ${p.objectives || "K-12 communication assessment, personalized student roadmaps & continuous reassessment loop walkthrough."}`,
    ].join("\n");
  }

  if (pilotForm) {
    pilotForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const schoolName = document.getElementById("schoolName").value.trim();
      const schoolLocation = document.getElementById("schoolLocation").value.trim();
      const contactName = document.getElementById("contactName").value.trim();
      const contactEmail = document.getElementById("contactEmail").value.trim();
      const curriculum = document.getElementById("curriculum").value;
      const cohortSize = document.getElementById("cohortSize").value;
      const pilotGoals = document.getElementById("pilotGoals").value.trim();
      const divisions = Array.from(
        document.querySelectorAll('input[name="divisions"]:checked')
      ).map((c) => c.value);

      let bad = null;
      if (schoolName.length < 2) { setErr("schoolName", "Enter school or trust name."); bad = bad || "schoolName"; } else setErr("schoolName", "");
      if (schoolLocation.length < 2) { setErr("schoolLocation", "Enter city and country."); bad = bad || "schoolLocation"; } else setErr("schoolLocation", "");
      if (contactName.length < 2) { setErr("contactName", "Enter your name and title."); bad = bad || "contactName"; } else setErr("contactName", "");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contactEmail)) {
        setErr("contactEmail", "Enter a valid institutional email.");
        bad = bad || "contactEmail";
      } else setErr("contactEmail", "");

      const divErr = document.getElementById("err-divisions");
      if (divisions.length === 0) {
        divErr.textContent = "Select at least one K–12 division.";
        bad = bad || "divisions";
      } else divErr.textContent = "";

      if (bad) {
        if (bad !== "divisions") document.getElementById(bad).focus();
        return;
      }

      const submitBtn = document.getElementById("submitPilotBtn");
      const statusSpan = document.getElementById("pilotSubmitStatus");
      submitBtn.disabled = true;

      try {
        const res = await fetch("/api/pilots", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            schoolName,
            schoolLocation,
            contactName,
            contactEmail,
            divisions,
            curriculum,
            cohortSize,
            pilotGoals,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error || "Submission error");

        document.getElementById("receiptRefBadge").textContent = `Confirmed · ${data.pilot.refCode}`;
        document.getElementById("receiptTime").textContent = new Date(data.pilot.createdAt).toUTCString();
        receiptPre.textContent = formatPilotBrief(data.pilot);
        receiptBox.hidden = false;
        statusSpan.textContent = "Demo request confirmed ✓";

        showToast(`Demo Request Confirmed · ${data.pilot.refCode}`, `Walkthrough brief prepared for ${schoolName}.`);
      } catch (_err) {
        const fallbackPilot = {
          refCode: "PAI-SESSION-BRIEF",
          createdAt: new Date().toISOString(),
          schoolName,
          location: schoolLocation,
          contactName,
          contactEmail,
          divisions,
          curriculum,
          cohortSize,
          objectives: pilotGoals,
        };
        document.getElementById("receiptRefBadge").textContent = "Walkthrough Brief Ready";
        document.getElementById("receiptTime").textContent = new Date(fallbackPilot.createdAt).toUTCString();
        receiptPre.textContent = formatPilotBrief(fallbackPilot);
        receiptBox.hidden = false;
        statusSpan.textContent = "Agenda brief prepared ✓";
        showToast("Demo Request Prepared", "Copy or download your session brief below.");
      } finally {
        submitBtn.disabled = false;
      }
    });
  }

  document.getElementById("copyReceiptBtn").addEventListener("click", () => {
    if (navigator.clipboard && receiptPre.textContent) {
      navigator.clipboard.writeText(receiptPre.textContent);
      showToast("Copied to Clipboard ✓", "Demo session brief ready to share.");
    }
  });

  document.getElementById("downloadReceiptBtn").addEventListener("click", () => {
    if (receiptPre.textContent) {
      downloadFile("parrot-ai-demo-session-brief.txt", receiptPre.textContent, "text/plain");
      showToast("Demo Brief Downloaded", "Saved parrot-ai-demo-session-brief.txt");
    }
  });

  /* ------------------------------------------------------------------------
     13. PRECISION NAVIGATION DOCK (Magnetic Hover Pill, Scroll-Spy & Drawer)
     ------------------------------------------------------------------------ */
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileMenuLabel = document.getElementById("mobileMenuLabel");
  const primaryNav = document.getElementById("primaryNav");
  const navScrim = document.getElementById("navScrim");
  const navDockTrack = document.getElementById("navDockTrack");
  const navHoverPill = document.getElementById("navHoverPill");
  const navActivePill = document.getElementById("navActivePill");
  const navLinks = Array.from(document.querySelectorAll(".site-nav__link"));

  function setDrawerOpen(open) {
    if (!primaryNav || !mobileMenuBtn) return;
    primaryNav.classList.toggle("is-open", open);
    mobileMenuBtn.setAttribute("aria-expanded", String(open));
    if (mobileMenuLabel) mobileMenuLabel.textContent = open ? "Close" : "Menu";
    if (navScrim) navScrim.hidden = !open;
  }

  if (mobileMenuBtn && primaryNav) {
    mobileMenuBtn.addEventListener("click", () => {
      setDrawerOpen(!primaryNav.classList.contains("is-open"));
    });
    primaryNav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => setDrawerOpen(false))
    );
  }

  if (navScrim) {
    navScrim.addEventListener("click", () => setDrawerOpen(false));
  }

  const drawerSandboxBtn = document.getElementById("drawerSandboxBtn");
  if (drawerSandboxBtn) {
    drawerSandboxBtn.addEventListener("click", () => {
      setDrawerOpen(false);
      selectStudioTab("custom", true);
      document.getElementById("workspace").scrollIntoView({ behavior: "smooth" });
      setTimeout(() => {
        if (sandboxInput) sandboxInput.focus();
      }, 320);
    });
  }

  const drawerPilotLink = document.getElementById("drawerPilotLink");
  if (drawerPilotLink) {
    drawerPilotLink.addEventListener("click", () => setDrawerOpen(false));
  }

  window.matchMedia("(min-width: 1061px)").addEventListener("change", (e) => {
    if (e.matches) setDrawerOpen(false);
  });

  // Sync Gliding Active Pill to Currently Active Link
  function syncNavActivePill() {
    if (!navActivePill) return;
    const visibleLinks = navLinks.filter((l) => l.offsetParent !== null);
    if (!visibleLinks.length) return;
    const current =
      visibleLinks.find((l) => l.getAttribute("aria-current") === "location") || visibleLinks[0];
    if (!current) return;
    navActivePill.style.width = `${current.offsetWidth}px`;
    navActivePill.style.transform = `translateX(${current.offsetLeft}px)`;
  }

  // Magnetic Hover Ghost Pill inside Capsule Track
  if (navDockTrack && navHoverPill) {
    navLinks.forEach((link) => {
      const moveHover = () => {
        navHoverPill.style.width = `${link.offsetWidth}px`;
        navHoverPill.style.transform = `translateX(${link.offsetLeft}px)`;
        navHoverPill.style.opacity = "1";
      };
      link.addEventListener("pointerenter", moveHover);
      link.addEventListener("focus", moveHover);
      link.addEventListener("click", () => {
        navLinks.forEach((l) => {
          if (l === link) l.setAttribute("aria-current", "location");
          else l.removeAttribute("aria-current");
        });
        syncNavActivePill();
      });
    });

    navDockTrack.addEventListener("pointerleave", () => {
      navHoverPill.style.opacity = "0";
    });
    navDockTrack.addEventListener("focusout", (e) => {
      if (!navDockTrack.contains(e.relatedTarget)) {
        navHoverPill.style.opacity = "0";
      }
    });
  }

  // Continuous Full-Document Scroll-Spy (Zero Top Blind Spot)
  const spyTargets = navLinks
    .map((link) => {
      const id = link.getAttribute("data-nav-target");
      // Map 'workspace' to #top hero container so top-of-page always highlights Product cleanly
      const sec = document.getElementById(id === "workspace" ? "top" : id);
      return sec ? { link, sec } : null;
    })
    .filter(Boolean);

  function updateScrollSpy() {
    const threshold = 155;
    const isDesktop = window.innerWidth > 1060;
    let activeItem = spyTargets[0];
    for (const item of spyTargets) {
      if (isDesktop && item.link.classList.contains("site-nav__link--drawer-only")) continue;
      const rect = item.sec.getBoundingClientRect();
      if (rect.top <= threshold) {
        activeItem = item;
      }
    }
    if (!activeItem) return;
    let changed = false;
    navLinks.forEach((l) => {
      const isMatch = l === activeItem.link;
      const hadAttr = l.getAttribute("aria-current") === "location";
      if (isMatch && !hadAttr) {
        l.setAttribute("aria-current", "location");
        changed = true;
      } else if (!isMatch && hadAttr) {
        l.removeAttribute("aria-current");
        changed = true;
      }
    });
    if (changed) syncNavActivePill();
  }

  window.addEventListener("scroll", updateScrollSpy, { passive: true });

  const cmdModal = document.getElementById("cmdModal");
  const cmdInput = document.getElementById("cmdInput");
  const cmdResults = document.getElementById("cmdResults");

  const COMMANDS = [
    {
      label: "Try Live Communication Rubric Evaluator With Custom Text",
      tag: "Try Live",
      action: () => {
        selectStudioTab("custom", true);
        document.getElementById("workspace").scrollIntoView({ behavior: "smooth" });
        setTimeout(() => {
          if (sandboxInput) sandboxInput.focus();
        }, 300);
      },
    },
    {
      label: "Explore Interactive Bento Capabilities Showcase",
      tag: "Bento",
      action: () => document.getElementById("capabilities").scrollIntoView({ behavior: "smooth" }),
    },
    {
      label: "Preview Walkthrough → Primary School (Year 5 Sample)",
      tag: "Primary",
      action: () => {
        selectStudioTab("primary", true);
        document.getElementById("workspace").scrollIntoView({ behavior: "smooth" });
      },
    },
    {
      label: "Preview Walkthrough → Middle School (Year 8 Sample)",
      tag: "Middle",
      action: () => {
        selectStudioTab("middle", true);
        document.getElementById("workspace").scrollIntoView({ behavior: "smooth" });
      },
    },
    {
      label: "Preview Walkthrough → Senior School (Year 12 Sample)",
      tag: "Senior",
      action: () => {
        selectStudioTab("senior", true);
        document.getElementById("workspace").scrollIntoView({ behavior: "smooth" });
      },
    },
    {
      label: "View 8-Competency K–12 Curriculum Cards",
      tag: "Framework",
      action: () => document.getElementById("competencies").scrollIntoView({ behavior: "smooth" }),
    },
    {
      label: "Book a Demo Session",
      tag: "Demo",
      action: () => {
        document.getElementById("pilot").scrollIntoView({ behavior: "smooth" });
        document.getElementById("schoolName").focus();
      },
    },
  ];

  function renderCmdList(q = "") {
    const query = q.trim().toLowerCase();
    const list = COMMANDS.filter(
      (c) => !query || c.label.toLowerCase().includes(query) || c.tag.toLowerCase().includes(query)
    );
    cmdResults.innerHTML = "";
    list.forEach((item) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cmd-btn";
      btn.innerHTML = `<span>${item.label}</span><span style="font-family:var(--font-mono); font-size:0.7rem; color:var(--ink-400);">${item.tag}</span>`;
      btn.addEventListener("click", () => {
        cmdModal.hidden = true;
        item.action();
      });
      li.appendChild(btn);
      cmdResults.appendChild(li);
    });
  }

  document.getElementById("openCmdBtn").addEventListener("click", () => {
    cmdModal.hidden = false;
    cmdInput.value = "";
    renderCmdList("");
    cmdInput.focus();
  });
  document.getElementById("closeCmdBtn").addEventListener("click", () => (cmdModal.hidden = true));
  cmdModal.addEventListener("click", (e) => {
    if (e.target === cmdModal) cmdModal.hidden = true;
  });
  cmdInput.addEventListener("input", () => renderCmdList(cmdInput.value));

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      cmdModal.hidden = !cmdModal.hidden;
      if (!cmdModal.hidden) {
        cmdInput.value = "";
        renderCmdList("");
        cmdInput.focus();
      }
    } else if (e.key === "Escape") {
      cmdModal.hidden = true;
      if (primaryNav && primaryNav.classList.contains("is-open")) {
        setDrawerOpen(false);
        if (mobileMenuBtn) mobileMenuBtn.focus();
      }
    }
  });

  /* ------------------------------------------------------------------------
     14. INITIALIZE
     ------------------------------------------------------------------------ */
  renderStudio(false);
  updateScrollSpy();
  window.requestAnimationFrame(() => {
    syncAllSlidingSegments();
    syncNavActivePill();
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      syncAllSlidingSegments();
      syncNavActivePill();
    });
  }
  hydrateFromBackend();
})();
