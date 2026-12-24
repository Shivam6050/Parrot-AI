/* ==========================================================================
   PARROT AI — Animated Continuous-Line Human SVG Diagrams for Designer Cards
   • renderProcessDiagramSvg(0..4)     -> 5 How-It-Works Process Cards
   • renderCompetencyDiagramSvg(0..7)  -> 8 What-We-Develop Competency Cards
   ========================================================================== */

export function miniHumanProfile({ jawClass = "", earRingClass = "", headClass = "" } = {}) {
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
export function renderProcessDiagramSvg(stepIdx) {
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

export function renderCompetencyDiagramSvg(compIdx) {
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
