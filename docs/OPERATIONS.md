# Deployment and operations

## Upgrading an existing deployment

Update the private receiver first, keeping the same Sheet, deployment URL and properties. Run `maintainLeads()` once with a monitored inbox before releasing the website. It can send real queued messages and expire old records. The new site requires the receiver's `maintenanceHealthy` result. A previous receiver will cause readiness to return 503. Test the sequence on a separate synthetic staging Sheet before production. Roll back the website first if needed.

## Production activation

1. Confirm the responsible business name and that `60shivam50@gmail.com` is controlled and monitored. Review the privacy notice against the actual organization, lawful processing basis, provider agreements, transfers, and recovery-copy retention. The owner selected a 90-day lead retention period.
2. Use a private Google Sheet with access limited to staff handling enquiries. In its bound Apps Script project, replace the receiver with `scripts/google-sheets-webhook.gs`. It uses a new named `LeadRequests_v2` sheet, avoiding accidental overwrite of old data. Review and migrate or delete old version-1 enquiry rows under the same retention policy; the new cleanup cannot assume the old schema.
3. Set Apps Script Properties: `WEBHOOK_SECRET` (new random 32+ character value), `RETENTION_DAYS=90`, `NOTIFY_EMAIL` (monitored internal notification inbox), and `SPREADSHEET_ID` if the project is not bound to the intended Sheet. Do not paste secrets into GitHub, PR comments, or chat. Restrict Sheet sharing and protect the script project.
4. Run `installMaintenance()` in the Apps Script editor and authorize the required Google permissions. Check that `LeadRequests_v2` exists and exactly one hourly `maintainLeads` trigger is installed. Set Apps Script failure notifications to the responsible operator. Run `maintainLeads()` once to establish the first successful heartbeat.
5. Deploy a new Web App version, executing as the authorized Sheet owner, reachable by Anyone. Authentication is the shared secret checked by the receiver; the Sheet itself remains private. Copy the `/exec` deployment URL. Updating source in the editor alone does not update an existing versioned deployment.
6. In Vercel, use the Other preset, Node.js 22, no build command, and root output. Set the environment variables in `.env.example`, keeping `ENQUIRIES_ENABLED=0` initially. Use different receiver deployments/Sheets/secrets for preview and production. Preview can remain disabled. `PUBLIC_ORIGIN` must exactly match each active website origin; a Vercel Preview URL can be supplied through its system variable for previews.
7. Set `ENQUIRIES_ENABLED=1` in the intended environment, redeploy, and run `npm run readiness` against the same receiver configuration. Check `GET /api/ready` on the deployed website. It must return 200. `/api/health` is only liveness.
8. In an isolated staging Sheet/inbox, submit a synthetic school enquiry from the website. Confirm one row exists, the received reference matches, retrying the same attempt does not add a row, notification maintenance works, and a simulated receiver failure does not confirm receipt. Do not test failure cases against real user leads.
9. Merge/release only after the `verify` GitHub job passes. Enable main-branch protection/rulesets requiring that check and PR review in GitHub Settings. This repository does not have permission to configure those account settings automatically.
10. Enable Vercel firewall/bot controls appropriate for the site and review provider quotas. The receiver enforces a shared quota, but neither it nor the process-local limiter substitutes for platform DDoS protection. Enquiry volumes above the configured 200/day cap need an explicit capacity review.

## Monitoring and failures

Readiness checks the configured recipient, installed trigger, last completed sweep (under three hours), overdue notifications, exhausted retries, invalid deadlines and overdue cleanup. A successful check cannot verify inbox delivery. Check the Sheet and trigger logs on failure. The hourly sweep reserves up to 20 jobs for 15 minutes and sends mail outside the write lock. Delivery is at least once. A process interruption after mail delivery may cause a duplicate. Match the reference before responding.

The hourly sweep removes network keys after their ten-minute quota window. A missing or overly late expiry is capped using creation time plus the retention limit. If both timestamps are invalid, readiness fails. Reconcile against the original receipt or erase the unverifiable record promptly. Avoid manual edits while a sweep is active.


The `Production readiness` GitHub workflow checks `/api/health` and `/api/ready` on a five-minute schedule, on main updates, and on manual dispatch. It requires the expected JSON state, bounds response size and time, retries twice, and fails the job after repeated failure. Enable and verify failed-workflow notifications for the repository owner. Also monitor `/api/health`, Vercel error rates, Apps Script trigger failures, the pending/needs_attention notification states, and Google quotas. Never log contact payloads or webhook credentials. Runtime errors include event/action and status only.

A destination outage returns 503 and preserves the visitor's entries. A timeout may mean a row was written but its receipt was lost; retry the same request identifier. An HTTP 409 means the identifier was reused for different details; create a new attempt by refreshing only after retaining the enquiry if needed. A 429 asks the visitor to wait or email the team.

If notifications fail, the saved row remains available. `maintainLeads` retries up to eight times, then marks `needs_attention`. After fixing the inbox/quota issue, an operator can set the affected row's notification state to pending, attempts to zero, and next-notification time to the current UTC timestamp. Notifications can be repeated after an uncertain mail send, but do not include contact details.

If storage/schema/permissions/trigger configuration changes, disable collection with `ENQUIRIES_ENABLED=0` and redeploy until readiness is restored. The public email link remains available. Keep the currently compatible receiver deployed during a website rollback. Do not roll back to the old code that acknowledges temporary storage or unverified delivery.

## Retention and privacy requests

The receiver assigns each record an expiry 90 days after receipt. Hourly `maintainLeads` deletes expired rows. Confirm trigger execution history at least weekly; missing triggers fail readiness and new submissions. Provider-managed version history, Trash/recovery, exports, and email correspondence require separate retention handling under the actual organization/provider settings; row deletion does not erase Google's recovery history.

For a verified correction/access/deletion request, find the reference in the private Sheet. Correct/export only the verified requester's details. For deletion, the operator-only `deleteEnquiryByReference(ref)` helper removes matching rows under the script lock; it is intentionally not a public HTTP action. Run it through a temporary editor function with the verified reference, then remove that function. Record the request's completion without retaining unnecessary contact details. Remove matching exports/recovery copies where applicable, and inform the requester of any lawful exception or provider recovery period. Handle accidentally submitted student information promptly.

## Backup and restore

Proposed policy pending owner approval. The private Sheet owner is responsible for the following tasks. No recurring job or additional copies are created by this code.

- Each day at 09:00 local time, verify a recoverable private revision or create a restricted, encrypted snapshot. Log the revision time, expiry and operator in a private register. Escalate any gap over 24 hours. Target at most 24 hours of lost changes and restoration within four hours.
- Keep supplemental snapshots for at most seven days. Expire or redact affected copies sooner for each original deletion deadline or verified erasure. Keep a separate restricted register of erased references and dates through the last applicable recovery window. Never record names or email addresses in this register.
- Before reopening a restored Sheet, apply the register, purge expired records, check the schema, verify no duplicate references and run the disposable receiver drill. Confirm a previously erased reference remains absent and dispose of test copies. Never send notifications from a restored test project.
- Next proposed restore drill is 27 March 2027, then quarterly and after receiver changes. Record actual recovery time, revision age and deletion reconciliation. Review provider-managed recovery windows separately.

Before release, test recovery in a separate private Sheet: restore a known synthetic record and the exact version-2 header, confirm its original request ID/reference/expiry, configure a staging receiver for that Sheet, run readiness, and retry the original request. It must still produce one record. Restore must not revive expired/deleted records; run retention cleanup and apply the privacy-deletion log before re-enabling collection. Never change a production receiver's Sheet ID solely to run this exercise.

## Secrets and releases

Generate independent random secrets for the webhook and admin access. Rotate through secure project settings, redeploy both sides as necessary, and verify readiness. The old public sample token is not accepted. Preview environments must never inherit production lead credentials. `.vercelignore` excludes tests, tools, docs, environment files, and local exports; runtime static routing uses an explicit asset allowlist.

Keep dependency lockfiles and run `npm ci`, `npm run check`, `npm test`, and the three-engine browser suite on every PR. Review dependency advisories when updating test tooling. Browser traces contain only synthetic test data. Recheck keyboard/screen-reader behavior, physical mobile devices, and Core Web Vitals as part of release QA; automated axe checks cannot certify all accessibility requirements.

## Returning-visitor cache updates

HTML asset URLs and every relative module import use the same release version query. When releasing changed JavaScript or CSS, update that version throughout the module graph and all three HTML pages; `npm run check` rejects omissions. This forces browsers that cached the former long-lived URLs to fetch the release. New asset responses also require revalidation.

GitHub schedules are best effort: runs can be delayed or dropped during load, and public-repository schedules are disabled after 60 days without repository activity. Review the workflow history and use a dedicated external uptime service if the business needs guaranteed alerting intervals. See [GitHub schedule documentation](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule). Change the monitor origin when moving the public domain.

## Production signoff status

Main protection is saved and verified: pull requests, GitHub Actions verify, up-to-date branch, resolved conversations, administrator enforcement, and no force pushes or branch deletion. Sole-maintainer approvals remain off.

The owner saved failed-only Actions email preferences. The repository is watched with All Activity. The isolated alert test failed as expected and was retried after watching was enabled; both failure emails were verified in the owner Inbox/Updates. Delivery is confirmed. The production readiness workflow passed separately.

A real private backup/data-loss/restore exercise and the Google-side receiver drill passed. Original identifiers, receipt, expiry and sent-notification state were preserved; conflicts, expiry/deletion reconciliation, and temporary configuration cleanup passed. The copied project has zero triggers, and post-run checks matched the backup and unchanged production range. No production cutover or restored public HTTP deployment was performed. Both temporary drill files were moved to Drive Trash after recording the result.

Follow [SIGNOFF.md](SIGNOFF.md) for the evidence and repeatable procedure. Confirm and activate the proposed backup policy above. This one-time drill is not a recurring backup schedule. Provider/privacy arrangements, legacy lead retention review, physical-device/assistive-technology QA and production performance measurement remain business acceptance tasks.
