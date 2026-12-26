/* ==========================================================================
   PARROT AI — Animated Continuous-Line Human SVG Diagrams for Designer Cards
   • renderProcessDiagramSvg(0..4)     -> 5 How-It-Works Process Cards
   • renderCompetencyDiagramSvg(0..7)  -> 8 Core Communication Skill Cards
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
    // 01 ACTIVITIES: Student speaking + Reading, Topic Speaking, Interview & GD capture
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

          <!-- Speaking & GD Voice Capture Card -->
          <rect x="134" y="20" width="96" height="78" rx="10" fill="#FAF5EE" stroke="#D8C7B2" stroke-width="1.1" />
          <text x="143" y="34" fill="#7D1D32" font-family="JetBrains Mono, monospace" font-size="7.2" font-weight="600">SPEAKING &amp; GD</text>
          <circle cx="220" cy="31" r="3" fill="#7D1D32" />
          ${[18, 30, 24, 38, 28, 42, 22, 34, 26, 16]
            .map(
              (h, k) =>
                `<line class="pcard-eq-bar" style="--eq-d:${(k * 0.12).toFixed(2)}s" x1="${146 + k * 7.8}" y1="${66 - h / 2}" x2="${146 + k * 7.8}" y2="${66 + h / 2}" stroke="#7D1D32" stroke-width="2.2" stroke-linecap="round" />`
            )
            .join("")}

          <!-- Interview & Reading Capture Card -->
          <rect x="240" y="20" width="106" height="78" rx="10" fill="#FAF5EE" stroke="#D8C7B2" stroke-width="1.1" />
          <text x="248" y="34" fill="#5E564D" font-family="JetBrains Mono, monospace" font-size="7" font-weight="600">INTERVIEW &amp; READ</text>
          <line x1="250" y1="49" x2="332" y2="49" stroke="#E2D3C1" stroke-width="2" stroke-linecap="round" />
          <line x1="250" y1="63" x2="324" y2="63" stroke="#E2D3C1" stroke-width="2" stroke-linecap="round" />
          <line x1="250" y1="77" x2="310" y2="77" stroke="#E2D3C1" stroke-width="2" stroke-linecap="round" />
          <line class="pcard-ink-line" style="--ink-d:0s" x1="250" y1="49" x2="332" y2="49" stroke="#161412" stroke-width="2" stroke-linecap="round" />
          <line class="pcard-ink-line" style="--ink-d:0.35s" x1="250" y1="63" x2="324" y2="63" stroke="#7D1D32" stroke-width="2" stroke-linecap="round" />
          <line class="pcard-ink-line" style="--ink-d:0.7s" x1="250" y1="77" x2="310" y2="77" stroke="#161412" stroke-width="2" stroke-linecap="round" />
        </svg>
      `;

    // 02 ANALYSE: Student profile -> Core skill scan -> 4 clear skill levels
    case 1:
      return `
        <svg class="pcard-svg" viewBox="0 0 360 118" fill="none" aria-hidden="true">
          <g transform="translate(2, 2) scale(0.43)">
            ${miniHumanProfile()}
          </g>

          <rect x="84" y="16" width="128" height="86" rx="10" fill="#FAF5EE" stroke="#D8C7B2" stroke-width="1.1" />
          <text x="94" y="30" fill="#807569" font-family="JetBrains Mono, monospace" font-size="7" font-weight="600">CORE SKILL SCAN</text>
          <line x1="94" y1="43" x2="196" y2="43" stroke="#D8C7B2" stroke-width="2" stroke-linecap="round" />
          <rect class="pcard-evidence-hl" style="--hl-d:0s" x="92" y="52" width="84" height="9" rx="3" fill="#F4E4E7" stroke="#DFBAC1" stroke-width="0.9" />
          <line x1="96" y1="56.5" x2="172" y2="56.5" stroke="#7D1D32" stroke-width="2" stroke-linecap="round" />
          <rect class="pcard-evidence-hl" style="--hl-d:0.4s" x="92" y="67" width="104" height="9" rx="3" fill="#F4E4E7" stroke="#DFBAC1" stroke-width="0.9" />
          <line x1="96" y1="71.5" x2="191" y2="71.5" stroke="#7D1D32" stroke-width="2" stroke-linecap="round" />
          <line x1="94" y1="86" x2="162" y2="86" stroke="#D8C7B2" stroke-width="2" stroke-linecap="round" />

          <g class="pcard-scan-lens">
            <circle cx="132" cy="54" r="14" fill="rgba(250, 245, 238, 0.55)" stroke="#7D1D32" stroke-width="1.5" />
            <line x1="142" y1="64" x2="150" y2="72" stroke="#7D1D32" stroke-width="1.8" stroke-linecap="round" />
          </g>

          <path class="pcard-flow-ray" d="M 212 60 C 228 60, 232 45, 248 45" stroke="#7D1D32" stroke-width="1.3" />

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

    // 03 REPORT: Student profile -> Strengths + Gaps -> Teacher-Reviewed Personal Report
    case 2:
      return `
        <svg class="pcard-svg" viewBox="0 0 360 118" fill="none" aria-hidden="true">
          <g transform="translate(2, 2) scale(0.43)">
            ${miniHumanProfile()}
          </g>

          <path d="M 80 62 C 118 62, 134 26, 184 26 L 274 26" stroke="#C3AF97" stroke-width="1.2" stroke-dasharray="3 4" />
          <path d="M 80 62 C 118 62, 134 96, 184 96 L 274 96" stroke="#C3AF97" stroke-width="1.2" stroke-dasharray="3 4" />

          <path d="M 80 62 C 118 62, 136 56, 172 56 C 212 56, 236 62, 286 62" stroke="#DFBAC1" stroke-width="2.2" stroke-linecap="round" />
          <path class="pcard-roadmap-trace" d="M 80 62 C 118 62, 136 56, 172 56 C 212 56, 236 62, 286 62" stroke="#7D1D32" stroke-width="2.5" stroke-linecap="round" />

          <g class="pcard-milestone" style="--ms-d:0.15s">
            <circle cx="128" cy="59" r="6" fill="#FAF5EE" stroke="#7D1D32" stroke-width="2" />
            <text x="128" y="46" text-anchor="middle" fill="#5E1424" font-family="JetBrains Mono, monospace" font-size="7.2" font-weight="600">STRENGTHS</text>
          </g>
          <g class="pcard-milestone" style="--ms-d:0.55s">
            <circle cx="188" cy="56" r="6" fill="#FAF5EE" stroke="#7D1D32" stroke-width="2" />
            <text x="188" y="43" text-anchor="middle" fill="#5E1424" font-family="JetBrains Mono, monospace" font-size="7.2" font-weight="600">GAPS</text>
          </g>
          <g class="pcard-milestone" style="--ms-d:0.95s">
            <circle cx="248" cy="61" r="6" fill="#7D1D32" stroke="#FAF5EE" stroke-width="1.8" />
            <text x="248" y="48" text-anchor="middle" fill="#5E1424" font-family="JetBrains Mono, monospace" font-size="7.2" font-weight="600">REPORT</text>
          </g>

          <rect x="292" y="37" width="56" height="50" rx="11" fill="#F4E4E7" stroke="#7D1D32" stroke-width="1.3" />
          <path d="M 311 58 l 6 6 l 13 -13" stroke="#7D1D32" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" />
          <text x="320" y="78" text-anchor="middle" fill="#7D1D32" font-family="JetBrains Mono, monospace" font-size="6.8" font-weight="700">TEACHER</text>
        </svg>
      `;

    // 04 IMPROVE: Two Profiles Practising Custom Improvement Plan Steps
    case 3:
      return `
        <svg class="pcard-svg" viewBox="0 0 360 118" fill="none" aria-hidden="true">
          <g transform="translate(2, 2) scale(0.43)">
            ${miniHumanProfile({ jawClass: "pcard-jaw--turn-a", earRingClass: "pcard-ear-ring--a" })}
            <path class="pcard-turn-wave pcard-turn-a--1" d="M 147 160 C 153 165, 153 175, 147 180" stroke="#7D1D32" stroke-width="1.45" stroke-linecap="round" />
            <path class="pcard-turn-wave pcard-turn-a--2" d="M 159 153 C 168 162, 168 178, 159 187" stroke="#7D1D32" stroke-width="1.35" stroke-linecap="round" />
            <path class="pcard-turn-wave pcard-turn-a--3" d="M 171 146 C 182 159, 182 181, 171 194" stroke="#9B2C44" stroke-width="1.25" stroke-linecap="round" />
            <path class="pcard-turn-wave pcard-turn-a--4" d="M 183 139 C 196 156, 196 184, 183 201" stroke="#C86D80" stroke-width="1.15" stroke-linecap="round" />
          </g>

          <g class="pcard-scaffold-pill" style="--sp-d:0s">
            <rect x="122" y="18" width="116" height="22" rx="11" fill="#FAF5EE" stroke="#DFBAC1" stroke-width="1.15" />
            <text x="180" y="32" text-anchor="middle" fill="#5E1424" font-family="Inter, sans-serif" font-size="8.2" font-weight="600">01 · Main Point</text>
          </g>
          <g class="pcard-scaffold-pill" style="--sp-d:0.45s">
            <rect x="122" y="48" width="116" height="22" rx="11" fill="#F4E4E7" stroke="#7D1D32" stroke-width="1.3" />
            <text x="180" y="62" text-anchor="middle" fill="#7D1D32" font-family="Inter, sans-serif" font-size="8.2" font-weight="700">02 · Clear Reason</text>
          </g>
          <g class="pcard-scaffold-pill" style="--sp-d:0.9s">
            <rect x="122" y="78" width="116" height="22" rx="11" fill="#FAF5EE" stroke="#DFBAC1" stroke-width="1.15" />
            <text x="180" y="92" text-anchor="middle" fill="#5E1424" font-family="Inter, sans-serif" font-size="8.2" font-weight="600">03 · Real Example</text>
          </g>

          <g transform="translate(358, 2) scale(-0.43, 0.43)">
            ${miniHumanProfile({ jawClass: "pcard-jaw--turn-b", earRingClass: "pcard-ear-ring--b", headClass: "pcard-head-nod--b" })}
            <path class="pcard-turn-wave pcard-turn-b--1" d="M 147 160 C 153 165, 153 175, 147 180" stroke="#7D1D32" stroke-width="1.45" stroke-linecap="round" />
            <path class="pcard-turn-wave pcard-turn-b--2" d="M 159 153 C 168 162, 168 178, 159 187" stroke="#7D1D32" stroke-width="1.35" stroke-linecap="round" />
            <path class="pcard-turn-wave pcard-turn-b--3" d="M 171 146 C 182 159, 182 181, 171 194" stroke="#9B2C44" stroke-width="1.25" stroke-linecap="round" />
            <path class="pcard-turn-wave pcard-turn-b--4" d="M 183 139 C 196 156, 196 184, 183 201" stroke="#C86D80" stroke-width="1.15" stroke-linecap="round" />
          </g>
        </svg>
      `;

    // 05 TRACK: Student profile -> Visible Growth Curve -> Continuous Progress Loop
    default:
      return `
        <svg class="pcard-svg" viewBox="0 0 360 118" fill="none" aria-hidden="true">
          <g transform="translate(2, 2) scale(0.43)">
            ${miniHumanProfile({ jawClass: "pcard-jaw--speak" })}
            <path class="pcard-wave pcard-wave--1" d="M 147 160 C 153 165, 153 175, 147 180" stroke="#7D1D32" stroke-width="1.4" stroke-linecap="round" />
            <path class="pcard-wave pcard-wave--2" d="M 159 153 C 168 162, 168 178, 159 187" stroke="#9B2C44" stroke-width="1.3" stroke-linecap="round" />
          </g>

          <rect x="92" y="16" width="186" height="86" rx="10" fill="#FAF5EE" stroke="#D8C7B2" stroke-width="1.1" />
          <line x1="106" y1="84" x2="264" y2="84" stroke="#E2D3C1" stroke-dasharray="3 3" />
          <line x1="106" y1="58" x2="264" y2="58" stroke="#E2D3C1" stroke-dasharray="3 3" />
          <line x1="106" y1="32" x2="264" y2="32" stroke="#E2D3C1" stroke-dasharray="3 3" />

          <path d="M 110 82 C 152 80, 198 76, 258 72" stroke="#B5A38E" stroke-width="1.4" stroke-dasharray="3 3" stroke-linecap="round" />
          <text x="236" y="81" fill="#807569" font-family="JetBrains Mono, monospace" font-size="6.8">START</text>

          <path d="M 110 82 C 148 76, 174 56, 204 49 C 228 43, 242 31, 258 27" stroke="#DFBAC1" stroke-width="2" stroke-linecap="round" />
          <path class="pcard-growth-curve" d="M 110 82 C 148 76, 174 56, 204 49 C 228 43, 242 31, 258 27" stroke="#7D1D32" stroke-width="2.5" stroke-linecap="round" />
          <circle cx="110" cy="82" r="4" fill="#FAF5EE" stroke="#7D1D32" stroke-width="1.8" />
          <circle cx="186" cy="54" r="4.5" fill="#FAF5EE" stroke="#7D1D32" stroke-width="1.8" />
          <circle cx="258" cy="27" r="5.2" fill="#7D1D32" stroke="#FAF5EE" stroke-width="1.8" />
          <text x="206" y="26" fill="#7D1D32" font-family="JetBrains Mono, monospace" font-size="7" font-weight="700">GROWTH ↑</text>

          <g transform="translate(318, 59)">
            <circle cx="0" cy="0" r="24.5" fill="#F4E4E7" stroke="#DFBAC1" stroke-width="1.15" />
            <g class="pcard-loop-rotor">
              <circle cx="0" cy="0" r="19" fill="none" stroke="none" />
              <path d="M 0 -18.5 A 18.5 18.5 0 1 1 -16.8 -7.8" stroke="#7D1D32" stroke-width="1.95" stroke-linecap="round" />
              <path d="M -20.2 -11.8 L -16.8 -7.4 L -12.4 -10.5" stroke="#7D1D32" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" />
            </g>
            <text x="0" y="2.4" text-anchor="middle" fill="#5E1424" font-family="JetBrains Mono, monospace" font-size="6.3" font-weight="700">GROW</text>
          </g>
        </svg>
      `;
  }
}

export function renderCompetencyDiagramSvg(compIdx) {
  switch (compIdx) {
    // 01 CONFIDENCE & POISE: Confident Speaker + 5 strong voice waves -> Steady Start -> Calm Delivery -> Finish Strong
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
            <text x="148" y="51" text-anchor="middle" fill="#7D1D32" font-family="JetBrains Mono, monospace" font-size="7" font-weight="700">01 START</text>
            <text x="148" y="67" text-anchor="middle" fill="#342F2A" font-family="Inter, sans-serif" font-size="8" font-weight="600">Calm Voice</text>
          </g>

          <g class="pcard-scaffold-pill" style="--sp-d:0.45s">
            <rect x="194" y="34" width="72" height="48" rx="9" fill="#F4E4E7" stroke="#7D1D32" stroke-width="1.3" />
            <text x="230" y="51" text-anchor="middle" fill="#7D1D32" font-family="JetBrains Mono, monospace" font-size="7" font-weight="700">02 POISE</text>
            <text x="230" y="67" text-anchor="middle" fill="#5E1424" font-family="Inter, sans-serif" font-size="8" font-weight="700">No Freeze</text>
          </g>

          <g class="pcard-scaffold-pill" style="--sp-d:0.9s">
            <rect x="278" y="34" width="70" height="48" rx="9" fill="#FAF5EE" stroke="#DFBAC1" stroke-width="1.15" />
            <text x="313" y="51" text-anchor="middle" fill="#7D1D32" font-family="JetBrains Mono, monospace" font-size="7" font-weight="700">03 FINISH</text>
            <text x="313" y="67" text-anchor="middle" fill="#342F2A" font-family="Inter, sans-serif" font-size="8" font-weight="600">Confident ✓</text>
          </g>
        </svg>
      `;

    // 02 FLUENCY & NATURAL FLOW: Speaker profile -> Smooth Continuous Rhythm Curve & Equalizer Bars
    case 1:
      return `
        <svg class="pcard-svg" viewBox="0 0 360 112" fill="none" aria-hidden="true">
          <g transform="translate(4, 0) scale(0.42)">
            ${miniHumanProfile({ jawClass: "pcard-jaw--speak" })}
            <path class="pcard-wave pcard-wave--1" d="M 147 160 C 153 165, 153 175, 147 180" stroke="#7D1D32" stroke-width="1.4" stroke-linecap="round" />
            <path class="pcard-wave pcard-wave--2" d="M 159 153 C 168 162, 168 178, 159 187" stroke="#9B2C44" stroke-width="1.3" stroke-linecap="round" />
          </g>

          <rect x="108" y="16" width="236" height="80" rx="10" fill="#FAF5EE" stroke="#D8C7B2" stroke-width="1.15" />
          <text x="122" y="31" fill="#7D1D32" font-family="JetBrains Mono, monospace" font-size="7" font-weight="700">SMOOTH READING &amp; SPEAKING PACE</text>
          <path d="M 124 64 C 152 38, 180 86, 208 60 C 236 36, 264 84, 292 58 C 308 44, 320 56, 330 56" stroke="#DFBAC1" stroke-width="2.2" stroke-linecap="round" />
          <path class="pcard-roadmap-trace" d="M 124 64 C 152 38, 180 86, 208 60 C 236 36, 264 84, 292 58 C 308 44, 320 56, 330 56" stroke="#7D1D32" stroke-width="2.5" stroke-linecap="round" />
          ${[12, 22, 28, 20, 30, 24, 16, 26, 30, 18, 24, 14]
            .map(
              (h, k) =>
                `<line class="pcard-eq-bar" style="--eq-d:${(k * 0.1).toFixed(2)}s" x1="${130 + k * 17}" y1="${64 - h / 2}" x2="${130 + k * 17}" y2="${64 + h / 2}" stroke="#8A2623" stroke-width="2" stroke-linecap="round" opacity="0.45" />`
            )
            .join("")}
        </svg>
      `;

    // 03 THINKING & IDEA STRUCTURE: Speaker -> Point + Reason + Example -> Clear Wrap-Up
    case 2:
      return `
        <svg class="pcard-svg" viewBox="0 0 360 112" fill="none" aria-hidden="true">
          <g transform="translate(2, 0) scale(0.42)">
            ${miniHumanProfile({ jawClass: "pcard-jaw--speak" })}
            <path class="pcard-wave pcard-wave--1" d="M 147 160 C 153 165, 153 175, 147 180" stroke="#7D1D32" stroke-width="1.4" stroke-linecap="round" />
          </g>

          <path d="M 176 28 C 216 28, 224 56, 258 56" stroke="#DFBAC1" stroke-width="1.8" />
          <path d="M 176 84 C 216 84, 224 56, 258 56" stroke="#C3AF97" stroke-width="1.6" stroke-dasharray="3 3" />
          <path class="pcard-roadmap-trace" d="M 88 56 C 104 56, 106 28, 122 28 L 176 28 C 216 28, 224 56, 258 56" stroke="#7D1D32" stroke-width="2.2" stroke-linecap="round" />

          <rect x="104" y="16" width="88" height="24" rx="7" fill="#FAF5EE" stroke="#7D1D32" stroke-width="1.2" />
          <text x="148" y="31" text-anchor="middle" fill="#7D1D32" font-family="Inter, sans-serif" font-size="8" font-weight="700">1. Main Point</text>

          <rect x="104" y="72" width="88" height="24" rx="7" fill="#FAF5EE" stroke="#C3AF97" stroke-width="1.1" />
          <text x="148" y="87" text-anchor="middle" fill="#5E564D" font-family="Inter, sans-serif" font-size="8" font-weight="600">2. Clear Reason</text>

          <g class="pcard-milestone" style="--ms-d:0.55s">
            <rect x="256" y="38" width="92" height="36" rx="10" fill="#F4E4E7" stroke="#7D1D32" stroke-width="1.4" />
            <text x="302" y="54" text-anchor="middle" fill="#7D1D32" font-family="JetBrains Mono, monospace" font-size="7" font-weight="700">3. WRAP-UP</text>
            <text x="302" y="66" text-anchor="middle" fill="#5E1424" font-family="Inter, sans-serif" font-size="8" font-weight="700">Logical ✓</text>
          </g>
        </svg>
      `;

    // 04 EXPRESSION & TONE: Presenter profile -> Engaging Visual Story Board -> Attentive Listeners
    case 3:
      return `
        <svg class="pcard-svg" viewBox="0 0 360 112" fill="none" aria-hidden="true">
          <g transform="translate(2, 0) scale(0.42)">
            ${miniHumanProfile({ jawClass: "pcard-jaw--speak" })}
            <path class="pcard-wave pcard-wave--1" d="M 147 160 C 153 165, 153 175, 147 180" stroke="#7D1D32" stroke-width="1.4" stroke-linecap="round" />
            <path class="pcard-wave pcard-wave--2" d="M 159 153 C 168 162, 168 178, 159 187" stroke="#9B2C44" stroke-width="1.3" stroke-linecap="round" />
          </g>

          <rect x="96" y="14" width="132" height="82" rx="10" fill="#FAF5EE" stroke="#7D1D32" stroke-width="1.25" />
          <rect x="106" y="23" width="112" height="15" rx="4" fill="#F4E4E7" />
          <text x="162" y="33" text-anchor="middle" fill="#7D1D32" font-family="JetBrains Mono, monospace" font-size="7" font-weight="700">ENGAGING TONE</text>

          <line x1="110" y1="82" x2="214" y2="82" stroke="#D8C7B2" stroke-width="1.2" />
          <rect class="pcard-chart-bar" style="--cb-d:0s" x="122" y="60" width="16" height="22" rx="3" fill="#DFBAC1" />
          <rect class="pcard-chart-bar" style="--cb-d:0.25s" x="154" y="50" width="16" height="32" rx="3" fill="#9B2C44" />
          <rect class="pcard-chart-bar" style="--cb-d:0.5s" x="186" y="42" width="16" height="40" rx="3" fill="#7D1D32" />

          <g opacity="0.46" transform="translate(332, 6) scale(-0.34, 0.34)">
            ${miniHumanProfile()}
          </g>
          <g transform="translate(358, 2) scale(-0.4, 0.4)">
            ${miniHumanProfile({ headClass: "pcard-head-nod--listen" })}
            <circle class="pcard-ear-ring pcard-ear-ring--pulse" cx="62" cy="128" r="16" stroke="#7D1D32" stroke-width="1.2" fill="none" />
          </g>
        </svg>
      `;

    // 05 ARTICULATION & CLARITY: Tangled complex thought -> Crisp, Clear Message Card
    case 4:
      return `
        <svg class="pcard-svg" viewBox="0 0 360 112" fill="none" aria-hidden="true">
          <g transform="translate(4, 0) scale(0.42)">
            ${miniHumanProfile({ jawClass: "pcard-jaw--speak" })}
            <path class="pcard-wave pcard-wave--1" d="M 147 160 C 153 165, 153 175, 147 180" stroke="#7D1D32" stroke-width="1.4" stroke-linecap="round" />
            <path class="pcard-wave pcard-wave--2" d="M 159 153 C 168 162, 168 178, 159 187" stroke="#9B2C44" stroke-width="1.3" stroke-linecap="round" />
          </g>

          <!-- Focus Lens Turning Raw Ideas into Crisp Point -->
          <path d="M 96 36 C 118 36, 128 56, 152 56" stroke="#C3AF97" stroke-width="1.4" stroke-dasharray="3 3" />
          <path d="M 96 76 C 118 76, 128 56, 152 56" stroke="#C3AF97" stroke-width="1.4" stroke-dasharray="3 3" />
          <path class="pcard-flow-ray" d="M 96 56 L 212 56" stroke="#7D1D32" stroke-width="2" />

          <circle cx="158" cy="56" r="16" fill="#F4E4E7" stroke="#7D1D32" stroke-width="1.4" />
          <path d="M 152 56 l 4 4 l 8 -8" stroke="#7D1D32" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" />

          <g class="pcard-milestone" style="--ms-d:0.35s">
            <rect x="214" y="28" width="132" height="56" rx="10" fill="#FAF5EE" stroke="#7D1D32" stroke-width="1.35" />
            <text x="280" y="47" text-anchor="middle" fill="#7D1D32" font-family="JetBrains Mono, monospace" font-size="7.2" font-weight="700">CRISP &amp; CLEAR</text>
            <text x="280" y="64" text-anchor="middle" fill="#161412" font-family="Inter, sans-serif" font-size="8.6" font-weight="700">Direct, Simple Message ✓</text>
          </g>
        </svg>
      `;

    // 06 LISTENING & INTERVIEWS: Two Facing Profiles in 1-on-1 Interview Q&A
    case 5:
      return `
        <svg class="pcard-svg" viewBox="0 0 360 112" fill="none" aria-hidden="true">
          <g transform="translate(2, 0) scale(0.42)">
            ${miniHumanProfile({ jawClass: "pcard-jaw--turn-a", earRingClass: "pcard-ear-ring--a" })}
            <path class="pcard-turn-wave pcard-turn-a--1" d="M 147 160 C 153 165, 153 175, 147 180" stroke="#7D1D32" stroke-width="1.45" stroke-linecap="round" />
            <path class="pcard-turn-wave pcard-turn-a--2" d="M 159 153 C 168 162, 168 178, 159 187" stroke="#9B2C44" stroke-width="1.35" stroke-linecap="round" />
          </g>

          <g class="pcard-scaffold-pill" style="--sp-d:0s">
            <rect x="98" y="20" width="122" height="28" rx="14" fill="#FAF5EE" stroke="#D8C7B2" stroke-width="1.15" />
            <text x="159" y="37" text-anchor="middle" fill="#342F2A" font-family="Inter, sans-serif" font-size="8.2" font-weight="600">Interview Question →</text>
          </g>

          <path class="pcard-flow-ray" d="M 180 48 C 180 58, 188 58, 198 64" stroke="#7D1D32" stroke-width="1.35" />

          <g class="pcard-scaffold-pill" style="--sp-d:0.65s">
            <rect x="138" y="64" width="128" height="28" rx="14" fill="#F4E4E7" stroke="#7D1D32" stroke-width="1.3" />
            <text x="202" y="81" text-anchor="middle" fill="#7D1D32" font-family="Inter, sans-serif" font-size="8.2" font-weight="700">← On-Point Answer ✓</text>
          </g>

          <g transform="translate(358, 0) scale(-0.42, 0.42)">
            ${miniHumanProfile({ jawClass: "pcard-jaw--turn-b", earRingClass: "pcard-ear-ring--b", headClass: "pcard-head-nod--b" })}
            <path class="pcard-turn-wave pcard-turn-b--1" d="M 147 160 C 153 165, 153 175, 147 180" stroke="#7D1D32" stroke-width="1.45" stroke-linecap="round" />
            <path class="pcard-turn-wave pcard-turn-b--2" d="M 159 153 C 168 162, 168 178, 159 187" stroke="#9B2C44" stroke-width="1.35" stroke-linecap="round" />
          </g>
        </svg>
      `;

    // 07 GROUP DISCUSSION SKILLS: Collaborative Group Discussion Building Toward Shared Idea
    case 6:
      return `
        <svg class="pcard-svg" viewBox="0 0 360 112" fill="none" aria-hidden="true">
          <g transform="translate(2, 0) scale(0.42)">
            ${miniHumanProfile({ jawClass: "pcard-jaw--turn-a", earRingClass: "pcard-ear-ring--a" })}
          </g>

          <path d="M 80 38 C 122 38, 134 56, 152 56" stroke="#8C4A0E" stroke-width="1.8" stroke-dasharray="3 3" stroke-linecap="round" />
          <path d="M 280 74 C 238 74, 226 56, 208 56" stroke="#7D1D32" stroke-width="1.8" stroke-dasharray="3 3" stroke-linecap="round" />
          <path class="pcard-flow-ray" d="M 80 68 C 122 68, 134 56, 152 56" stroke="#7D1D32" stroke-width="1.6" />
          <path class="pcard-flow-ray" d="M 280 40 C 238 40, 226 56, 208 56" stroke="#8C4A0E" stroke-width="1.6" />

          <g class="pcard-milestone" style="--ms-d:0.25s">
            <rect x="128" y="36" width="104" height="40" rx="20" fill="#F4E4E7" stroke="#7D1D32" stroke-width="1.4" />
            <text x="180" y="53" text-anchor="middle" fill="#7D1D32" font-family="JetBrains Mono, monospace" font-size="6.8" font-weight="700">GROUP DISCUSSION</text>
            <text x="180" y="66" text-anchor="middle" fill="#5E1424" font-family="Inter, sans-serif" font-size="8.2" font-weight="700">Builds on Peers ✓</text>
          </g>

          <g transform="translate(358, 0) scale(-0.42, 0.42)">
            ${miniHumanProfile({ jawClass: "pcard-jaw--turn-b", earRingClass: "pcard-ear-ring--b", headClass: "pcard-head-nod--b" })}
          </g>
        </svg>
      `;

    // 08 WRITING & SITUATION FIT: Adapting Clear Writing & Speech for Classmates vs Interview Panel
    default:
      return `
        <svg class="pcard-svg" viewBox="0 0 360 112" fill="none" aria-hidden="true">
          <g transform="translate(2, 0) scale(0.42)">
            ${miniHumanProfile({ jawClass: "pcard-jaw--speak" })}
            <path class="pcard-wave pcard-wave--1" d="M 147 160 C 153 165, 153 175, 147 180" stroke="#5C163B" stroke-width="1.4" stroke-linecap="round" />
            <path class="pcard-wave pcard-wave--2" d="M 159 153 C 168 162, 168 178, 159 187" stroke="#7D1D32" stroke-width="1.3" stroke-linecap="round" />
          </g>

          <line x1="88" y1="56" x2="128" y2="56" stroke="#7D1D32" stroke-width="1.6" />
          <circle cx="144" cy="56" r="16" fill="#F2E5EE" stroke="#5C163B" stroke-width="1.35" />
          <path d="M 138 56 L 150 50 M 138 56 L 150 62" stroke="#5C163B" stroke-width="1.5" stroke-linecap="round" />

          <g class="pcard-reg-chan--a">
            <path class="pcard-flow-ray" d="M 160 49 C 184 44, 194 31, 216 31" stroke="#7D1D32" stroke-width="1.4" />
            <rect x="218" y="16" width="128" height="30" rx="9" fill="#F4E4E7" stroke="#7D1D32" stroke-width="1.25" />
            <text x="228" y="29" fill="#7D1D32" font-family="JetBrains Mono, monospace" font-size="6.8" font-weight="700">CLASS DISCUSSION</text>
            <text x="228" y="40" fill="#342F2A" font-family="Inter, sans-serif" font-size="7.8" font-weight="600">Friendly, clear tone</text>
          </g>

          <g class="pcard-reg-chan--b">
            <path class="pcard-flow-ray" d="M 160 63 C 184 68, 194 81, 216 81" stroke="#5C163B" stroke-width="1.4" />
            <rect x="218" y="66" width="128" height="30" rx="9" fill="#F2E5EE" stroke="#5C163B" stroke-width="1.25" />
            <text x="228" y="79" fill="#5C163B" font-family="JetBrains Mono, monospace" font-size="6.8" font-weight="700">INTERVIEW &amp; WRITING</text>
            <text x="228" y="90" fill="#342F2A" font-family="Inter, sans-serif" font-size="7.8" font-weight="600">Structured, formal tone</text>
          </g>
        </svg>
      `;
  }
}
