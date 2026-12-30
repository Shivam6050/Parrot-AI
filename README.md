# Parrot Lab

Parrot Lab is the school communication and individual practice website. It uses the original Parrot AI production project, receiver and protected main branch. The public operator remains Parrot AI.

## Develop and verify

Use Node 22 and run `npm ci`, `npx playwright install chromium firefox webkit`, `npm run build` and `npm start`. The local server defaults to email contact unless configured. Use `npm run verify` to check source, unit tests and the browser suite. Browser tests use an isolated loopback preview with fictional submissions. Build output goes to `dist`. Generated screenshots and PDFs stay in `review`.

`index.html` holds the four views. Styles live in `css/`, behaviour in `js/`, and illustrations and fonts in `assets/`. The build versions scripts and styles, creates distinct metadata at /schools, /you and /approach, and lists only approved public files. Run `node scripts/share-cards.cjs` to refresh the illustrated social images after changing their copy.

## Enquiry flow

The classroom opens `GET /api/enquiries` for availability and sends a validated request to `POST /api/enquiries`. The server adapts the grade selection to the established receiver contract. Pre-primary requests go to the Primary routing group. The Objectives column names the exact requested grades, including Pre-primary. The legacy `/api/pilots` endpoint remains available for compatible clients and the authenticated administration tool.

The receiver saves the lead to a private `LeadRequests_v2` sheet under a script lock. It checks the request identifier and content fingerprint before writing. Duplicate attempts return the existing receipt; changed details with the same identifier are rejected. There are 10 new enquiries per network key per 10 minutes and 200 per day across the receiver. The network key is an HMAC pseudonym; the application does not add raw IPs to the Sheet.

Only a protocol-2 acknowledgement naming the expected saved reference can produce a received receipt. Destination failures return 503, never a confirmed receipt. No SQLite, temporary file, or in-memory store is used for lead persistence. A request may have been saved even if its acknowledgement is lost; retrying the same attempt is safe.

Email notifications are queued in the Sheet and sent by hourly maintenance. They contain a reference and private Sheet link, not enquiry contact details. Failures are retried with backoff, then marked `needs_attention`. Notification delivery is separate from lead receipt. The Sheet remains the source of truth.

## Production settings

Keep the existing production settings and Apps Script deployment when updating the frontend. For a new installation, see [the deployment and operations runbook](docs/OPERATIONS.md) for the complete sequence. Initial installation requires deploying the Apps Script receiver, running `installMaintenance`, setting production secrets, and checking `/api/ready`. Existing version-1 webhooks are deliberately incompatible and cannot produce a false success.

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

The public config endpoint exposes only business contact information, retention, and whether collection is configured. Secrets are server-side. If configuration is missing, the form stays disabled and the email link is available. Its HTML fallback uses POST and a hidden form; contact details cannot fall into a default GET URL submission.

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

## Publishing

The production hostname is https://parrot-ai-mu.vercel.app. Keep the same Vercel project and existing production variables. The check-production workflow probes liveness and receiver readiness. If it fails, follow docs/OPERATIONS.md to inspect the maintenance trigger, expiry dates and notification queue. A stored enquiry and an email notification are separate events. Check the notification status in the private Sheet and resolve failed jobs without submitting the enquiry again.

For a rollback, restore the last healthy deployment on the same project. No spreadsheet migration is required. The original application remains in Git history.
