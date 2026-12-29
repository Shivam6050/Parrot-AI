# Parrot AI public website

This repository is a public marketing site and interactive **fictional product preview**. It accepts adult school partnership enquiries when its Google Sheets destination is configured. It does not assess students, collect recordings, or authenticate teacher approvals. There are no runtime npm dependencies. Browser and accessibility tools are development-only dependencies.

## Develop and verify

Use Node.js 22. Run `npm ci`, then `npm start` and open `http://127.0.0.1:4173`. Enquiries are disabled by default; the public email remains usable. Copy `.env.example` to `.env` for local configuration. Never commit credentials.

- `npm run check`: JavaScript syntax, local asset references, metadata, IDs, and safe form defaults.
- `npm test`: API and Apps Script receiver regression tests using synthetic records and mocked Google services.
- `npx playwright install chromium firefox webkit`, then `npm run test:e2e`: browser workflows, responsive viewports, print labeling, disabled JavaScript, keyboard controls, and axe accessibility checks across three engines.
- `npm run verify`: all source, unit, and browser checks.
- `npm run readiness`: read-only verification of the configured live Sheets receiver.

## Enquiry flow

The browser validates a request, assigns one UUID to that attempt, and posts JSON to `/api/pilots`. An unchanged retry reuses its UUID. The Node service validates byte limits, fields, origin, and allowed selections. It forwards to the exact configured Google Apps Script HTTPS endpoint. A Google Content Service redirect is followed only as a bodyless GET to `script.googleusercontent.com/macros/echo`.

The receiver saves the lead to a private `LeadRequests_v2` sheet under a script lock. It checks the request identifier and content fingerprint before writing. Duplicate attempts return the existing receipt; changed details with the same identifier are rejected. There are 10 new enquiries per network key per 10 minutes and 200 per day across the receiver. The network key is an HMAC pseudonym; the application does not add raw IPs to the Sheet.

Only a protocol-2 acknowledgement naming the expected saved reference can produce a received receipt. Destination failures return 503, never a confirmed receipt. No SQLite, temporary file, or in-memory store is used for lead persistence. A request may have been saved even if its acknowledgement is lost; retrying the same attempt is safe.

Email notifications are queued in the Sheet and sent by hourly maintenance. They contain a reference and private Sheet link, not enquiry contact details. Failures are retried with backoff, then marked `needs_attention`. Notification delivery is separate from lead receipt. The Sheet remains the source of truth.

## Enable collection

See [the deployment and operations runbook](docs/OPERATIONS.md) for the complete sequence. The integration requires deploying the updated Apps Script receiver, running `installMaintenance`, setting production secrets, and checking `/api/ready`. Existing version-1 webhooks are deliberately incompatible and cannot produce a false success.

| Setting | Value |
| --- | --- |
| `ENQUIRIES_ENABLED` | `1` only after the receiver and privacy arrangements are ready; otherwise `0` |
| `PUBLIC_ORIGIN` | Exact HTTPS website origin, without a path |
| `PUBLIC_CONTROLLER_NAME` | Responsible business name; defaults to Parrot AI and needs owner confirmation |
| `PUBLIC_CONTACT_EMAIL` | `60shivam50@gmail.com`, as supplied by the owner |
| `LEAD_RETENTION_DAYS` | `90` by default; match Apps Script `RETENTION_DAYS` |
| `LEAD_WEBHOOK_URL` | `https://script.google.com/macros/s/DEPLOYMENT_ID/exec` |
| `LEAD_WEBHOOK_SECRET` | Random 32+ character secret, matching Apps Script `WEBHOOK_SECRET` |
| `ADMIN_TOKEN` | Separate random 32+ character credential for lead reads; optional if the Sheet is used directly |
| `PARROT_LIVE_URL` | URL used by the admin CLI |

The public config endpoint exposes only business contact information, retention, and whether collection is configured. Secrets are server-side. If configuration is missing, the form stays disabled and the email link is available. Its HTML fallback uses POST and a disabled fieldset; contact details cannot fall into a default GET URL submission.

## Routes

| Route | Behavior |
| --- | --- |
| `GET/HEAD /api/health` | Liveness only; does not claim the destination works |
| `GET/HEAD /api/ready` | 200 only when configured storage, schema/retention, and maintenance pass; otherwise 503 |
| `GET /api/config` | Public contact and collection configuration, with no secrets |
| `POST /api/pilots` | Strictly validated, idempotent, durably acknowledged adult enquiry |
| `GET /api/pilots` | Latest 25 records from the durable Sheet; strong admin bearer credential required |
| `/api/evaluate`, `/api/overrides`, `/api/evaluations/recent` | 410; unvalidated assessment and shared demo writes are retired |
| `/privacy.html` | Adult enquiry privacy notice |

`npm run leads:live` prints a count for the newest 25 unexpired records. The private Sheet contains older enquiries. Production access is limited to the reviewed HTTPS origin. Update the CLI allowlist when changing domains. Redirects are rejected.

If a private export is essential, use `npm run leads:csv -- --include-personal-data --output <absolute-private-path.csv>`. Only the latest 25 records are exported. Choose an encrypted local folder with restricted permissions outside the repository and cloud sync. The tool refuses existing files. Windows inherits folder permissions. Remove exports by the earliest applicable deletion deadline. No secrets are stored in this repository.

## Frontend and accessibility

The landing page keeps the animated faces, process loop and skill cards. The sample report includes a grade selector, practice plan and printable skill breakdown. Demo approvals use current-tab memory and have no backend or localStorage writes. A page-level motion control and operating-system reduced-motion styles are provided. Modals make their background inert, manage keyboard focus, and restore the trigger on close. Tabs expose controls and panel relationships. Fictional-data notices remain in print output. Fonts use local system stacks, avoiding third-party font requests.

`index.html` holds page content; `js/data` holds fictional examples; `js/ui` holds interactions; numbered CSS files hold presentation. `api/_server/config.js`, `lead-service.js`, and `router.js` hold runtime configuration, the durable destination adapter, and routing. `scripts/google-sheets-webhook.gs` is the deployable receiver.

## Release status

A green test suite verifies source behavior, not live Google permissions, inbox ownership, organizational privacy obligations, or physical devices. Before production collection, complete the runbook, confirm the responsible business identity and public mailbox, and test one isolated end-to-end lead plus its duplicate retry. The future student assessment product requires a separately validated workflow and school data agreements; this website makes no claim to provide that service.

Production health can be checked with `node scripts/monitor-production.cjs`. The Production readiness workflow runs this on a five-minute schedule, on main updates, and on manual dispatch. Confirm failed-workflow notification delivery in the repository owner account; see the monitoring limits in `docs/OPERATIONS.md`.
