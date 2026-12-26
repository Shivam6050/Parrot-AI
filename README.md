# Parrot AI — K–12 School Communication Assessment, Reports & Personal Improvement Plans

> **Discover. Develop. Demonstrate.**  
> *“Parrot AI assesses students through topic speaking, 1-on-1 interviews, group discussions, and reading—creating a personalised skill report and improvement plan.”*

**Live Deployment:** https://parrot-ai-mu.vercel.app/  
**Target Segment:** K–12 Schools — Primary (*Grades 1–5*), Middle (*Grades 6–8*), and Senior (*Grades 9–12*)

---

## 1. Overview

This repository contains the **institutional B2B landing page and interactive visual product showcase** for **Parrot AI**. Structured around school buyer psychology (**WHY → WHAT → HOW → 8 CORE SKILLS → WHY SCHOOLS BUY → BOOK A SCHOOL DEMO**), the website explains visually—with simple, jargon-free school language—how Parrot AI turns real student communication activities into teacher-reviewed skill profiles and personalised improvement plans.

### Core Engineering Principles
- **Zero external npm dependencies & instant load speed:** Built with native HTML5, modular CSS, `<link rel="modulepreload">` parallel ES Modules (`<script type="module">`), single-`rAF` zero-reflow scroll tracking, and Node.js built-ins (`node:http`, `node:zlib` `gzip` compression, `ETag` `304 Not Modified`, `node:sqlite`). No `node_modules` bloat and no build step required.
- **Dual-mode backend (`Local Node + Vercel Serverless`):** Runs locally via `node server.js` with persistent `parrot.db` SQLite storage, and deploys seamlessly to Vercel where static assets serve from the global edge CDN and `/api/*` endpoints execute via `api/index.js`.
- **Every-device responsive (`320px` → `2560px`):** Warm editorial Cashmere-Beige (`#F4EBE0`) & Heritage Royal Burgundy (`#7D1D32`) design system engineered for desktop monitors, iPads/tablets, and narrow mobile viewports, with full keyboard navigation and `prefers-reduced-motion` support.

---

## 2. Buyer-Psychology Website Flow & Interactive Sections

| Section | ID | Interactive Visual Functionality |
| --- | --- | --- |
| **Precision Sticky Header** | `#siteHeader` | Collision-proof 3-slot layout, gliding capsule navigation dock (`The Problem` → `What It Does` → `How It Works` → `Core Skills` → `Why Schools Buy`), `Ctrl K` / `⌘ K` quick-jump palette, **Book a School Demo** CTA, and an animated 3-line mobile menu drawer (`≤ 1060px`). |
| **Hero & Communicating Profiles Duet** | `#top` | Two continuous-line human profiles on each side across all devices, taking alternating `8.6s` speaking (6 cascading burgundy voice waves + articulated jaw) and listening (concentric ear reception rings) turns. |
| **Visual 4-Activity Studio** | `#workspace` | Switch across **Topic Speaking**, **1-on-1 Interview**, **Group Discussion**, and **Reading & Writing** to inspect **Step 01 (`Student Activity`) → Step 02 (`Personal Report & Plan`)**: 6 spring-morphing core skill bars with 4-tier rubric readouts (`Emerging`–`Advanced`), timestamped transcript cues, live browser `speechSynthesis` voice playback (**`▶ Play Sample`**), a 3-step personalised improvement plan, **Sample Report ↗** modal trigger, and 1-click **✓ Teacher Approve**. |
| **Sample Student Report Modal** | `#sampleReportModal` | Interactive 3-grade student communication report card (**Primary G5**, **Middle G8**, **Senior G11**) displaying all 4 completed activities, all 8 core skill meters, Term 1 → Term 2 growth badge, strengths vs. focus area, 3-step improvement plan, teacher sign-off, and 1-page **`Print / Save PDF`** support (`@media print` with exact color preservation). |
| **The Problem (`WHY`)** | `#why-parrot` | 3 bespoke SVG buyer-pain cards illustrating *(1) High marks, hesitant speakers*, *(2) 1 teacher, 40+ students (true 8×5 40-desk matrix: 3 speak, 37 unheard)*, and *(3) No clear proof or action plan for parents*. |
| **What Parrot AI Does (`WHAT`)** | `#solution` | 4-card interactive bento grid: *(1)* 2×2 real student activity formats, *(2)* interactive personal plan switcher (*Freezes in Interviews*, *Ideas Jump Out of Order*, *Quiet in Group Discussions*), *(3)* 45-second teacher review queue, and *(4)* interactive 4-term growth curve (`Term 1` → `Term 4`). |
| **How It Works (`HOW`)** | `#how-it-works` | Right-side 5-node circular orbital loop (**01 Activities → 02 Analyse → 03 Report → 04 Improve → 05 Track**, starting deterministically at Step 01 with optional **Auto-Flow**) synced 1:1 with a left-side 5-card 3D stacked designer card deck and animated human line-art diagrams. |
| **8 Core Skill Parameters** | `#competencies` | Left-side list of all 8 communication skills (**Confidence & Poise, Fluency & Natural Flow, Thinking & Idea Structure, Expression & Tone, Articulation & Clarity, Listening & Interviews, Group Discussion Skills, Writing & Situation Fit**) synced with an 8-card 3D stacked designer deck, grade filters (`All Grades`, `Primary`, `Middle`, `Senior`), and `Preview ↑` studio jump. |
| **Why Schools Buy (`Buyer ROI`)** | `#roles` | Stakeholder value views defaulting to **Principals & Owners** (with 1-click downloadable sample school CSV report), **Teachers** (class focus groups), and **Students & Parents** (calm private 3-step speaking helper). |
| **Visual Comparison Matrix** | `#comparison` | Scannable `✓` / `✕` table comparing **English / Grammar Apps**, **Occasional Class Speeches**, and **Parrot AI** across real activities, 8 skills, personalised plans, 45s teacher review, and Grades 1–12 tracking. |
| **Fairness, Privacy & Quick FAQ** | `#safeguards` / `#faq` | Dark specification ledger (`✓ What We Measure` vs. `× Never Penalised: Regional Accent, Shyness, Camera Face Tracking`), UK GDPR & India DPDP minor-privacy cards, and 4 concise plain-English leadership FAQs. |
| **Book a School Demo** | `#pilot` | Hardened school demo booking form (`POST /api/pilots` with honeypot filtering, Google Sheets + Gmail Apps Script webhook forwarding, and offline fallback) generating an instant reference (`PAI-YYYY-XXXX`), copyable summary, `.txt` download, and email share link. |

---

## 3. Core Communication Skills & Responsible AI Safeguards

- **Four Multi-Format Student Activities:** Topic Speaking, Guided 1-on-1 Interviews, Collaborative Group Discussions, and Reading & Short Writing.
- **Eight Core Skill Parameters:** Confidence & Poise, Fluency & Natural Flow, Thinking & Idea Structure, Expression & Tone, Articulation & Clarity, Listening & Interviews, Group Discussion Skills, and Writing & Situation Fit.
- **Four Clear Growth Levels:** `Emerging` → `Developing` → `Proficient` → `Advanced`.
- **Short-Sample Retry Protection:** Brief or incomplete recordings withhold unfair low scores and schedule a calm student retry.
- **Personalised Improvement Plans:** Generates targeted practice steps around each student’s specific gap and tracks progress across follow-up activities in the loop.
- **Zero Accent or Personality Bias:** Regional/native accent, shyness, voice loudness alone, eye contact, and camera facial expressions carry **0% scoring weight**.
- **Teacher Oversight & Illustrative Samples:** Teachers review and can edit every report in ~45 seconds; all student profiles shown on the landing page are illustrative synthetic examples.

---

## 4. Technical SEO & Discoverability Architecture

The website is configured for search-engine crawlability, rich SERP snippets, and executive link sharing across LinkedIn, WhatsApp, Slack, and X:

1. **On-Page Metadata & Canonicalization ([index.html](index.html)):**
   - Dedicated `<title>`, `<meta name="description">`, `<link rel="canonical" href="https://parrot-ai-mu.vercel.app/">`, and `robots` directives (`index, follow, max-image-preview:large`).
   - Complete **Open Graph** (`og:locale` `en_GB`, `en_IN`, `en_US`) and **Twitter Summary Large Image** tags backed by a raster `1200×630` editorial social preview card ([og-image.png](og-image.png)) and `180×180` iOS touch icon ([apple-touch-icon.png](apple-touch-icon.png)) compatible with WhatsApp, LinkedIn, Slack, iMessage, and X.
2. **Schema.org `@graph` JSON-LD Structured Data ([index.html](index.html)):**
   - `Organization`: Brand identity, URL, crest logo, and slogan (*"Discover. Develop. Demonstrate."*).
   - `WebSite`: Publisher linkage and language metadata.
   - `SoftwareApplication` (`EducationalApplication`): Explicit `EducationalAudience` (`teacher`, `school administrator`, `student` across K–12) and `featureList`.
   - `FAQPage`: 1:1 structured Q&A entities matching the visible `#faq` section verbatim.
3. **Crawler Directives & Manifests:**
   - [robots.txt](robots.txt): Allows full indexing of the landing page while disallowing `/api/` JSON routes, and points crawlers to `sitemap.xml`.
   - [sitemap.xml](sitemap.xml): Standards-compliant XML 1.0 sitemap.
   - [site.webmanifest](site.webmanifest) & [favicon.svg](favicon.svg): Vector brand icon and theme colors (`#F4EBE0` / `#7D1D32`).
   - **API `noindex` Protection:** Both [api/_server/router.js](api/_server/router.js) and [vercel.json](vercel.json) send `X-Robots-Tag: noindex, nofollow` on `/api/*` endpoints so raw JSON routes never pollute search results.
4. **Semantic Landmarks & Core Web Vitals:**
   - Single `<h1>` (`#heroHeading`), logical `<h2>` → `<h3>` hierarchy, and explicit `aria-labelledby` attributes on all 8 primary `<section>` landmarks.
   - Zero third-party JS framework bundle overhead (`0 KB` React/Vue runtime), ensuring rapid First Contentful Paint (FCP) and zero Cumulative Layout Shift (CLS).

---

## 5. Backend REST API Reference

Shared between `node server.js` (local) and `api/index.js` (Vercel Serverless):

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` / `HEAD` | `/api/health` | Publicly returns `{ ok: true, status: "healthy" }` (`200 OK`, zero-body on `HEAD` for uptime monitors; zero telemetry or record counts exposed without `ADMIN_TOKEN`). |
| `POST` | `/api/evaluate` | Same-origin JSON endpoint evaluating `{ division, promptTitle, text }` with division-calibrated minimum word guardrails (`16 / 24 / 32` words) and whole-word discourse boundary matching; redacts accidental email/phone PII before storing truncated snippets. |
| `GET` | `/api/evaluations/recent` | Lists the 6 most recent redacted evaluation snippets *(fail-closed: requires `Authorization: Bearer <ADMIN_TOKEN>` in all environments)*. |
| `GET` | `/api/overrides` | Returns stored educator approvals *(fail-closed: requires `Authorization: Bearer <ADMIN_TOKEN>` in all environments; visitors never see each other’s state)*. |
| `POST` | `/api/overrides` | Validates allowlisted `studentKey`, `competency`, and `level` (`Emerging`..`Advanced`) with CSRF & per-IP rate limiting. |
| `POST` | `/api/pilots` | Same-origin JSON endpoint validating demo requests, neutralizing HTML/control/CSV-formula payloads, absorbing bots via honeypot + salted HMAC IP rate limiting, and optionally forwarding via HTTPS-only SSRF-guarded `LEAD_WEBHOOK_URL`. |
| `GET` | `/api/pilots` | Lists up to 25 recent demo session inquiries *(fail-closed: requires `Authorization: Bearer <ADMIN_TOKEN>`, minimum 16 chars, constant-time SHA-256 comparison)*. |

### Security Architecture Summary
- **Explicit Public Asset Allowlist & Private Serverless Bundling:** Backend modules live inside Vercel’s private `api/_server/` directory (never exposed as static files or public endpoints by Vercel), `server.js` and `scripts/` are excluded via `.vercelignore`, and `api/_server/router.js` enforces an explicit 29-file public frontend allowlist (`404` on all internal files).
- **Fail-Closed Zero-Trust Data Access:** Every data-reading API endpoint (`GET /api/pilots`, `GET /api/evaluations/recent`, `GET /api/overrides`, and `/api/health` telemetry) denies access (`401`) unless a strong `ADMIN_TOKEN` (`>= 16` chars) is configured and supplied via `Authorization: Bearer <ADMIN_TOKEN>`.
- **CSRF, XSS & Injection Defense:** Mutating `POST` routes enforce `Content-Type: application/json` plus `Origin` and `Sec-Fetch-Site` validation; JSON parsing strips `__proto__` / `constructor` / `prototype`; dynamic UI outputs (`showToast`, discourse highlights, sub-meters) use pure DOM text nodes (`.textContent`); and SQLite runs with `PRAGMA trusted_schema = OFF`, `PRAGMA secure_delete = ON`, `0600` file permissions, and parameterized statements exclusively.
- **Strict Browser Isolation Headers:** Serves `Content-Security-Policy` (`default-src 'none'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'`), `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, and locked-down `Permissions-Policy`.

### Optional Production Environment Variables (Vercel & Local `.env`)
Copy `.env.example` to `.env` locally (never committed to Git) and add the same variables in **Vercel → Project → Settings → Environment Variables**:
- `ADMIN_TOKEN` — Strong Bearer secret (`16+` chars, `32+` recommended) required to query `GET /api/pilots`, `GET /api/evaluations/recent`, and `GET /api/overrides`.
- `LEAD_WEBHOOK_URL` — HTTPS Google Apps Script Web App URL (from `scripts/google-sheets-webhook.gs`) to append every school demo submission to a private Google Sheet and send an instant email alert.
- `LEAD_WEBHOOK_SECRET` — Shared secret verified inside `scripts/google-sheets-webhook.gs` so unauthorized callers cannot write fake rows or trigger email alerts.

### Accessing Submitted School Leads (Admin Only)
1. **Automatic Google Sheets + Email (`scripts/google-sheets-webhook.gs`):** Paste `scripts/google-sheets-webhook.gs` into **Extensions → Apps Script** inside a private Google Sheet, add `WEBHOOK_SECRET` (plus optional `SPREADSHEET_ID` / `NOTIFY_EMAIL`) in **Apps Script → Project Settings → Script Properties** so zero personal email or Sheet IDs live in Git, deploy as a Web App, and set `LEAD_WEBHOOK_URL` + `LEAD_WEBHOOK_SECRET` in Vercel.
2. **Admin CLI Inspector (`scripts/check-leads.js`):**
   ```bash
   # Inspect leads stored in your local parrot.db
   npm run leads

   # Inspect leads on live Vercel (https://parrot-ai-mu.vercel.app)
   npm run leads:live

   # Inspect live leads and save a local private CSV (leads-export.csv, gitignored)
   npm run leads:csv
   ```

---

## 6. Modular Codebase Map & Maintenance Guide

```text
Parrot AI/
├── index.html                        # Semantic HTML5 markup, SEO meta tags & Schema.org JSON-LD
├── 404.html                          # Bespoke branded 404 page (served automatically on missing routes)
├── favicon.svg                       # Burgundy Parrot AI vector crest icon
├── og-image.png                      # 1200x630 raster OpenGraph / WhatsApp / LinkedIn social share card
├── apple-touch-icon.png              # 180x180 iOS / iPad Safari touch icon
├── robots.txt                        # Search crawler rules + sitemap declaration
├── sitemap.xml                       # XML 1.0 search engine sitemap
├── site.webmanifest                  # Browser / PWA web manifest
├── vercel.json                       # Vercel /api/* rewrites, X-Robots-Tag & security headers
├── package.json                      # Scripts & Node >= 20 engine metadata (zero dependencies)
│
├── css/                              # Modular stylesheets (loaded in numbered cascade order)
│   ├── 01-tokens-and-grid.css        # Cashmere-Beige & Royal Burgundy tokens, motion & grid rails
│   ├── 02-header-and-typography.css  # Sticky 3-slot header, capsule nav dock, 3-line mobile menu & buttons
│   ├── 03-hero-faces.css             # Hero layout & animated communicating human line-art profiles
│   ├── 04-hero-studio.css            # Two-step Student Response -> Rubric & Student Roadmap studio
│   ├── 05-bento-showcase.css         # 4-card Platform Capabilities bento showcase
│   ├── 06-orbital-loop.css           # Dark plates, 5-node orbital wheel & process card keyframes
│   ├── 07-competency-deck.css        # 8-Competency 3D stacked designer card deck
│   ├── 08-sections-forms-modals.css  # Safeguards, Role views, FAQ accordion, Demo form & toasts
│   └── 09-responsive.css             # Tablet & mobile breakpoints (2560px -> 320px)
│
├── js/                               # Native Browser ES Modules
│   ├── main.js                       # Entry point wiring all UI modules together
│   ├── data/                         # Pure content & curriculum definitions (safe for copy edits)
│   │   ├── competencies.js           # 8 core communication competencies, icons & division tasks
│   │   ├── studio-samples.js         # Primary/Middle/Senior sample transcripts & live presets
│   │   ├── process-phases.js         # 5 How-It-Works loop stages (Assess -> Reassess)
│   │   └── bento-data.js             # Sparkline milestones, review queue & roadmap branches
│   ├── diagrams/
│   │   └── card-diagrams.js          # Animated continuous-line SVG diagrams (5 process + 8 competency)
│   └── ui/                           # Single-responsibility UI controllers
│       ├── motion.js                 # Scroll reveals, sliding pills, touch swipes, CSV download & toasts
│       ├── navigation.js             # Capsule nav pill, desktop-safe scroll-spy, drawer & Ctrl+K search
│       ├── studio-evaluator.js       # Hero rubric demo, live voice sample playback & teacher approval
│       ├── bento-widgets.js          # Interactive sparkline, draft approval stack & plan switcher
│       ├── orbital-loop.js           # 5-node orbital loop synced 1:1 with 3D process card deck
│       ├── competency-deck.js        # 8-skill 3D card deck, grade filter & Preview jump
│       └── roles-and-pilot.js        # Stakeholder tabs, sample report modal, school CSV & Book-a-School-Demo form
│
├── api/                              # Vercel Serverless Entry & Private Backend Modules
│   ├── index.js                      # 3-line Vercel serverless function entry point
│   └── _server/                      # Private backend modules (never exposed publicly by Vercel CDN)
│       ├── env.js                    # Zero-dependency local .env loader
│       ├── store.js                  # Built-in node:sqlite (parrot.db locally, /tmp on Vercel) + fallback
│       ├── rubric-engine.js          # Criterion-referenced discourse marker evaluator
│       └── router.js                 # Zero-trust /api/* JSON endpoints + allowlisted static server
│
├── scripts/                          # Admin-only utilities (excluded from Vercel CDN via .vercelignore)
│   ├── check-leads.js                # Method 2 Admin CLI lead inspector & CSV exporter
│   └── google-sheets-webhook.gs      # Method 1 Google Sheets + Gmail Apps Script webhook
│
└── server.js                         # Local HTTP server entry point (excluded from Vercel CDN)
```

### Quick Lookup: Where to Make Common Edits

| Task | File to Edit |
| --- | --- |
| Update brand colors, beige backgrounds, burgundy shades, or fonts | `css/01-tokens-and-grid.css` |
| Edit SEO meta tags, social preview text, or JSON-LD FAQ schema | `index.html` + `og-image.png` |
| Change header links, mobile menu drawer, or `Ctrl K` commands | `index.html` + `css/02-header-and-typography.css` + `js/ui/navigation.js` |
| Edit the 8 core competencies or K–12 task prompts | `js/data/competencies.js` |
| Edit Primary / Middle / Senior student sample transcripts | `js/data/studio-samples.js` |
| Edit the 5 "How It Works" loop cards | `js/data/process-phases.js` |
| Update animated SVG diagrams inside the process or competency cards | `js/diagrams/card-diagrams.js` |
| Adjust tablet or mobile responsive rules | `css/09-responsive.css` |
| Modify live rubric evaluation scoring markers | `api/_server/rubric-engine.js` |
| Modify `/api/*` validation or add database integrations | `api/_server/router.js` + `api/_server/store.js` |

---

## 7. Local Development & Deployment

### Run Locally
Requires **Node.js v22.5+** (for built-in `node:sqlite`; Node 20+ also runs automatically via the in-memory store fallback):

```bash
# Start local full-stack server on http://127.0.0.1:4173
node server.js

# Start and open automatically in default browser (Windows)
node server.js --open
```

### Push to GitHub & Deploy on Vercel
Local SQLite files (`parrot.db`, `*.db`) are excluded via `.gitignore` so local test records are never pushed to GitHub.

```bash
git add .
git commit -m "Update Parrot AI modular architecture, technical SEO, and documentation"
git push origin main
```

In **Vercel**:
- **Framework Preset:** `Other`
- **Build Command:** *(leave empty)*
- **Output Directory:** *(leave empty / root)*
- Every push to `main` deploys static assets to Vercel’s global CDN and routes `/api/*` to `api/index.js`.
