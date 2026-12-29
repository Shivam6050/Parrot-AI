# Production readiness verification

**Local release candidate.** The redesigned website and updated receiver are pending approval. The production verification below describes the earlier deployment. See [upgrade order](OPERATIONS.md#upgrading-an-existing-deployment) before publishing.

The production-readiness branch implements the code remedies from the 27 December 2026 audit. The fixes were merged and deployed as a public marketing site and fictional product preview. **Production enquiries are activated and the durable receipt/duplicate retry flow has passed live verification.** This is not a release of a validated student assessment platform.

| Audit finding | Remedy in this branch | Verification |
| --- | --- | --- |
| Temporary/volatile storage | Google Sheets is the acknowledged durable destination; SQLite/memory fallback removed | API, receiver, and HTTP tests |
| False success after failed delivery | Strict versioned application acknowledgement; safe Google result redirect; unavailable destination returns 503 | API and browser failure-path tests |
| Anonymous teacher approvals | Server write API retired; fictional toggle uses tab memory only | API and browser tests |
| Unsafe GET form fallback | Explicit POST action, disabled fieldset until handler/config ready, usable public email fallback | Source and disabled-JavaScript browser tests |
| Missing disclosure/unsupported claims | Privacy notice with Parrot AI, supplied email, 90-day retention; fictional labeling and qualified claims | Source, browser, and print checks; operational review still required |
| Unvalidated grading | Unused scoring/snippet APIs and heuristic engine retired | API 410 tests; fictional previews retained |
| Reference collisions/retries | Full UUID references, destination-side lock and content fingerprint | API and receiver idempotency/conflict tests |
| Payload/rate limits | Byte limits for object/string/buffer/stream; allowed fields/selections; shared receiver quota | API, real HTTP chunked-body, and receiver tests |
| Form/clipboard recovery | Bounded wait, preserved entries, reusable attempt ID, truthful drafts, handled clipboard failure | Browser failure/retry checks; clipboard path reviewed |
| Accessibility/motion/print | Pause control, reduced motion, inert modal backgrounds, focus/keyboard relationships, persistent print disclaimer | Three-engine browser checks and axe scans |
| No regression gate | Node tests, Playwright/axe, lockfile, GitHub CI workflow | Local suite and hosted GitHub verify job pass |
| Operations/health | Distinct liveness/readiness, maintenance trigger check, retention cleanup, notification retry queue, operations/recovery runbook | Receiver/readiness tests and live durable-write/notification checks |

Verified locally on Node 22:

- `npm run check`: passed (26 scripts; all 3 HTML pages, referenced assets, IDs, structured metadata, and safe form defaults).
- `npm test`: 33 tests passed, including actual local HTTP transport.
- Browser suite: all 16 checks passed in Chromium; all 16 in Firefox; all 16 in WebKit. Firefox was rerun after adding an application-ready wait and an engine-appropriate time budget. The earlier race/timeouts are not counted as successful runs.
- Axe checks: no WCAG 2 A/AA or 2.1 AA rule violations in the scanned page, report modal, and privacy page in each engine. This does not certify every accessibility requirement.
- Responsive checks: document bounds and enquiry input bounds at 320, 375, 768, 1024, 1440, 1920, and 2560 CSS pixels.
- Git diff whitespace check: passed.
- Development dependency install audit: zero reported vulnerabilities at installation.

Hosted verification also passed on Ubuntu/Node 22: dependency installation, source checks, all 33 Node tests, and all 48 browser checks in one CI run. Evidence: https://github.com/Shivam6050/Parrot-AI/actions/runs/52062962366 (commit 6aa4a278d345274d47abd0249ab93eb5d02df797).

Release progress: the owner completed Google authorization; the protocol-2 receiver was deployed separately as version 3, and its new private LeadRequests_v2 sheet and hourly maintainLeads trigger were verified. Notification and public contact use the owner-approved interim Gmail inbox. Vercel production now uses Node 22, the new receiver URL, the exact public origin, and 90-day retention. Existing secrets were left unchanged. Vercel account verification is complete, collection is enabled, and the deployed `/api/ready` endpoint returns HTTP 200 with status ready.

Seventeen read-only HTTP checks passed on the deployed website: homepage/privacy, liveness/public configuration, readiness (initially 503 while disabled, then 200 after activation), retired APIs, protected enquiry listing, blocked source paths, 404 behavior, cache headers, and HEAD. After activation, a synthetic enquiry was submitted twice in the actual browser. Both submissions returned the same reference and the private Sheet contained exactly one row, expiring exactly 90 days after creation. Running maintenance completed successfully and marked the notification sent with one attempt. The owner confirmed receipt of the test notification in the configured inbox. The owner-approved contact update passed hosted verification: https://github.com/Shivam6050/Parrot-AI/actions/runs/52068211538.

Returning-browser verification revealed cached modules from the former deployment. The follow-up release versions the complete module/import/preload/stylesheet graph and adds source guards; see PR #2. PR #2 was merged and deployed. The existing browser session was revisited and confirmed the versioned module URL, explicit demo approval label, working pause control, and inert modal background. The earlier stale-session behavior is not counted as a successful check.

Remaining operational acceptance:

1. Google receiver deployment and maintenance setup are complete. Preserve the existing deployment during cutover; review legacy version-1 rows separately under the retention policy.
2. Production Vercel settings and receiver readiness are verified. Preview collection remains disabled and has no production receiver credentials.
3. Live synthetic enquiry, duplicate retry, and notification processing passed. Cleanup and failure/retry behavior passed receiver tests; the separate private restore/data-loss exercise and real Google receiver execution also passed. The synthetic production test row is clearly labeled and remains under the 90-day retention policy.
4. The owner supplied an interim Gmail address for public support/privacy and notifications. Review the notice/provider arrangements for the actual business. Parrot AI and 90 days were confirmed by the owner.
5. Main protection is saved and verified, including GitHub Actions verify enforced for everyone. Failed-only Actions email preferences are verified and the repository is watched; the isolated alert test failed intentionally and both failure emails were verified in the owner Inbox/Updates. The scheduled readiness monitor passed separately. Assign the recurring backup owner, cadence and recovery targets; the one-time restore drill has passed.

Physical-device testing, assistive-technology sessions, and measured production Core Web Vitals remain release-QA items. See [OPERATIONS.md](OPERATIONS.md) for the exact activation, monitoring, retention, and recovery procedure.

Final runtime release evidence: https://github.com/Shivam6050/Parrot-AI/actions/runs/52072509382 (merged commit 82ba12b6e6c6d607717f0d7847b9818e54b4f14d), all source/backend/three-engine browser checks passed. Vercel reports that release successfully deployed. The follow-up operations change adds a bounded, retrying, read-only production health/readiness monitor; its local run returned alive and ready.

After activation and the cache release, all 23 final HTTP checks passed: 17 route/configuration/header/HEAD checks plus 6 rejection checks (cross-origin, missing client header, non-JSON, invalid fields, oversized JSON, and conflicting duplicate). The conflict returned 409 and did not modify the synthetic enquiry. Notification arrival was confirmed by the owner.

Signoff follow-up: a real private Google Sheets backup and a separate disposable restore copy were created. The known synthetic row was cleared only in the disposable copy, confirmed absent, restored from backup, and verified with matching values/cell metadata, original identifiers/timestamps/90-day expiry and sent notification state. Owner-only permissions and unchanged production data were checked. A guarded Google-side receiver verifier and a manual alert-delivery workflow are provided in SIGNOFF.md. Seven restore safety tests pass (40 backend/receiver/HTTP tests total). Google logged PASS at 08:54:29 UTC on 27 December 2026, including temporary configuration removal; its trigger screen showed zero triggers. Post-run restored values/cell metadata matched the backup and the checked production range was unchanged. Main protection is verified. Both failed-workflow emails were verified in the connected owner Inbox/Updates. The two temporary drill copies were moved to Drive Trash after evidence was recorded; this is recoverable removal, not immediate permanent erasure.
