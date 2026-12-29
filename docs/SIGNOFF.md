# Production signoff and recovery procedure

The assistant verified a real Google Sheets backup/data restore on 27 December 2026. A separate private copy was used to clear and recover the known synthetic record. Its values and cell metadata matched the backup afterward; original request ID, reference, creation/expiry, fingerprint, client key and sent-notification state were preserved. The production range was unchanged. Both drill files have owner-only sharing. Cell formatting metadata matched; native visual rendering was unavailable. The subsequent real Google receiver execution and cleanup checks also passed, as recorded below.

## 1. Protect main

Completed on 27 December 2026 through the owner's signed-in GitHub session. The GitHub API confirms `main` is protected, `verify` comes from GitHub Actions (app 15368), and enforcement applies to everyone. The settings below are the saved configuration and the reference for future changes in [branch settings](https://github.com/Shivam6050/Parrot-AI/settings/branches).

| Setting | Value |
| --- | --- |
| Require a pull request before merging | On |
| Require approvals | Off for a sole maintainer; use 1 when another reviewer is available |
| Require status checks to pass before merging | On |
| Required check | **verify**, expected source **GitHub Actions** |
| Require branches to be up to date before merging | On |
| Require conversation resolution before merging | On |
| Do not allow bypassing the above settings | On |
| Allow force pushes | Off |
| Allow deletions | Off |
| Lock branch | Off |

The rule was saved successfully. Do not require `check-production` or `intentional-failure`: those jobs are not PR checks. Only an account with repository administration/rule-editing access can change the rule. [GitHub instructions](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/managing-a-branch-protection-rule).

## 2. Confirm failed-workflow alert delivery

The owner saved Actions email/failed-only preferences, and the assistant verified the notification inbox in GitHub. Repository watching was then changed from Participating to All Activity. [The isolated test run](https://github.com/Shivam6050/Parrot-AI/actions/runs/52083291408) failed intentionally; a second attempt was requested after watching was enabled. Both failure emails were found through the connected owner Gmail account in Inbox/Updates; the second arrived at 08:57:39 UTC and links to the same run and intentional-failure job. Delivery is confirmed. The separate [production monitor passed](https://github.com/Shivam6050/Parrot-AI/actions/runs/52082329434).

1. Sign in to GitHub as the repository owner. In [notification settings](https://github.com/settings/notifications), under **System > Actions**, enable **Email** and **Only notify for failed workflows**, then **Save**. Check that the selected notification address is verified and monitored. Ensure the repository is watched and not ignored. [GitHub notification instructions](https://docs.github.com/en/subscriptions-and-notifications/how-tos/managing-github-actions-notifications).
2. Once this change is merged, open [Alert delivery test](https://github.com/Shivam6050/Parrot-AI/actions/workflows/alert-test.yml), click **Run workflow**, select **main**, type **SEND-TEST**, and click **Run workflow**.
3. Expect one deliberately failed run named **Alert delivery test**. It performs no website, Sheet, secret or production configuration operations. Confirm the corresponding failure email arrives; check Spam. An expected red test run is the evidence, not an outage.
4. Confirm the separate [Production readiness workflow](https://github.com/Shivam6050/Parrot-AI/actions/workflows/production.yml) still passes. Scheduled notifications go to the creator/latest schedule editor (or the person who re-enabled it); confirm the run actor is your monitored owner account. [GitHub recipient behavior](https://docs.github.com/en/actions/concepts/workflows-and-actions/notifications-for-workflow-runs).

Do not send passwords, recovery codes or webhook secrets to the assistant. Report **alert received** and the run URL.

## 3. Repeat the restored receiver drill in Google

Completed in the private disposable copy on 27 December 2026 at 08:54:29 UTC after the owner authorized its separate bound project. Google logged `status: PASS`, all receiver checks true, and `temporaryConfigurationRemoved: true`; the trigger screen independently showed zero triggers. Post-run Sheets reads matched the backup values and cell metadata, and the checked production range was unchanged. The first run failed during temporary-trigger cleanup and is not counted as a pass. The verifier now re-fetches its trigger by ID before deletion and preserves the original check error if cleanup also fails; two regression tests cover this recovery.

1. For a future exercise, make a private backup and a separate disposable restore copy named **Parrot AI restore drill** followed by its date. Use a current known synthetic fixture; never revive an expired/deleted record. Check the disposable title, then choose **Extensions > Apps Script**. Stay in that copied project. The two 27 December drill copies were moved to Drive Trash after the successful evidence was recorded.
2. Check that `Code.gs` contains the current [receiver code](../scripts/google-sheets-webhook.gs). If the copy has no code, paste that file into `Code.gs`. Spreadsheet copying can include bound script code, but credentials, triggers and deployment configuration must be treated as separate recovery steps. [Bound script documentation](https://developers.google.com/apps-script/guides/bound).
3. Add a script file named **RestoreCheck**. Paste [verify-restored-receiver.gs](../scripts/verify-restored-receiver.gs), save, choose **verifyRestoredReceiver**, and click **Run**. Review and complete Google authorization yourself if prompted.
4. The verifier requires the disposable file title and an unconfigured project with no installed triggers. If it reports an already configured project, stop and report the message; do not clear production properties. It generates a temporary test credential, points only this copied project at its bound restored spreadsheet, creates a temporary maintenance trigger, and removes the temporary configuration afterward. It does not send email or deploy a public endpoint.
5. Expect one log entry with **status: PASS** and **temporaryConfigurationRemoved: true**. It checks restored readiness, the original receipt on retry without another record, changed-payload conflict rejection, expired-record cleanup, application of a verified deletion fixture, and preservation of the original notification state. Share that PASS result with the assistant. The helper explicitly reports `httpTransportTested: false`; production HTTP transport was tested separately in the live website checks.
6. In the copied project, verify no maintenance trigger remains. The production receiver and Vercel configuration must still point to the original production destination. The assistant can recheck production readiness after your run.
7. After recording the successful result, move the two disposable drill files to Trash. They contain backed-up enquiry data. Do not keep an unmanaged copy beyond the original records' retention. Keep the recovery evidence (time, checks and operator) without copying real contact data into GitHub.

The Sheets connector cannot run Apps Script. Native Windows browser controls were used to prepare and execute this drill; the owner completed Google's authorization. Future copied projects may require fresh owner authorization. For an actual incident, deploy a separate recovered receiver and verify it before switching the production webhook; this drill does not perform a production cutover.

## Acceptance record

| Check | Current evidence |
| --- | --- |
| Main requires PR + verify check | Saved and verified; applies to everyone |
| Failed-workflow email arrives | Passed: both intentional-failure emails verified in owner Inbox/Updates |
| Private backup and data restore | Passed through Google Drive/Sheets APIs |
| Production record unchanged | Passed for the checked enquiry range |
| Original ID/reference/expiry/sent state preserved | Passed |
| Restored receiver retry/retention/deletion/config cleanup | Google PASS at 08:54:29 UTC; zero triggers afterward; seven local safety tests pass |
| Production HTTP transport | Passed in the earlier live tests |

This exercise does not establish a recurring backup schedule. The proposed owner, schedule, deletion handling, recovery targets and next drill are in [Operations](OPERATIONS.md#backup-and-restore). Activation and recurring evidence remain pending. Record an accountable operator, backup cadence/recovery-point objective, recovery-time target, deletion-log handling, and backup expiry policy before final operational signoff.
