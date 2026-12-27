# Production signoff: owner steps

The assistant verified a real Google Sheets backup/data restore on 27 December 2026. A separate private copy was used to clear and recover the known synthetic record. Its values and cell metadata matched the backup afterward; original request ID, reference, creation/expiry, fingerprint, client key and sent-notification state were preserved. The production range was unchanged. Both drill files have owner-only sharing. Cell formatting metadata matched; native visual rendering was unavailable. This is data recovery evidence, not yet a live execution of the restored receiver.

## 1. Protect main

Open [branch settings](https://github.com/Shivam6050/Parrot-AI/settings/branches), choose **Add classic branch protection rule**, and enter **main** as the branch-name pattern.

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

Click **Create** or **Save changes**. Do not require `check-production` or `intentional-failure`: those jobs are not PR checks. Tell the assistant when saved so protection can be checked through GitHub. Only an account with repository administration/rule-editing access can save this rule. [GitHub instructions](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/managing-a-branch-protection-rule).

## 2. Confirm failed-workflow alert delivery

1. Sign in to GitHub as the repository owner. In [notification settings](https://github.com/settings/notifications), under **System > Actions**, enable **Email** and **Only notify for failed workflows**, then **Save**. Check that the selected notification address is verified and monitored. Ensure the repository is watched and not ignored. [GitHub notification instructions](https://docs.github.com/en/subscriptions-and-notifications/how-tos/managing-github-actions-notifications).
2. Once this change is merged, open [Alert delivery test](https://github.com/Shivam6050/Parrot-AI/actions/workflows/alert-test.yml), click **Run workflow**, select **main**, type **SEND-TEST**, and click **Run workflow**.
3. Expect one deliberately failed run named **Alert delivery test**. It performs no website, Sheet, secret or production configuration operations. Confirm the corresponding failure email arrives; check Spam. An expected red test run is the evidence, not an outage.
4. Confirm the separate [Production readiness workflow](https://github.com/Shivam6050/Parrot-AI/actions/workflows/production.yml) still passes. Scheduled notifications go to the creator/latest schedule editor (or the person who re-enabled it); confirm the run actor is your monitored owner account. [GitHub recipient behavior](https://docs.github.com/en/actions/concepts/workflows-and-actions/notifications-for-workflow-runs).

Do not send passwords, recovery codes or webhook secrets to the assistant. Report **alert received** and the run URL.

## 3. Finish the restored receiver drill in Google

1. Open the private file titled **Parrot AI restore drill — disposable 2026-12-27** from the assistant's delivered link. Check the title, then choose **Extensions > Apps Script**. Stay in this restored copy's project.
2. Check that `Code.gs` contains the current [receiver code](../scripts/google-sheets-webhook.gs). If the copy has no code, paste that file into `Code.gs`. Spreadsheet copying can include bound script code, but credentials, triggers and deployment configuration must be treated as separate recovery steps. [Bound script documentation](https://developers.google.com/apps-script/guides/bound).
3. Add a script file named **RestoreCheck**. Paste [verify-restored-receiver.gs](../scripts/verify-restored-receiver.gs), save, choose **verifyRestoredReceiver**, and click **Run**. Review and complete Google authorization yourself if prompted.
4. The verifier requires the disposable file title and an unconfigured project with no installed triggers. If it reports an already configured project, stop and report the message; do not clear production properties. It generates a temporary test credential, points only this copied project at its bound restored spreadsheet, creates a temporary maintenance trigger, and removes the temporary configuration afterward. It does not send email or deploy a public endpoint.
5. Expect one log entry with **status: PASS** and **temporaryConfigurationRemoved: true**. It checks restored readiness, the original receipt on retry without another record, changed-payload conflict rejection, expired-record cleanup, application of a verified deletion fixture, and preservation of the original notification state. Share that PASS result with the assistant. The helper explicitly reports `httpTransportTested: false`; production HTTP transport was tested separately in the live website checks.
6. In the copied project, verify no maintenance trigger remains. The production receiver and Vercel configuration must still point to the original production destination. The assistant can recheck production readiness after your run.
7. After recording the successful result, move the two disposable drill files to Trash. They contain backed-up enquiry data. Do not keep an unmanaged copy beyond the original records' retention. Keep the recovery evidence (time, checks and operator) without copying real contact data into GitHub.

The assistant can create/copy/verify Sheets through the connected account, but that connector cannot run Apps Script. Google authorization and this final Run action therefore need the owner while browser access is disconnected. For an actual incident, deploy a separate recovered receiver and verify it before switching the production webhook; this drill does not perform a production cutover.

## Acceptance record

| Check | Current evidence |
| --- | --- |
| Main requires PR + verify check | Owner action pending; assistant can verify |
| Failed-workflow email arrives | Owner settings and SEND-TEST run pending |
| Private backup and data restore | Passed through Google Drive/Sheets APIs |
| Production record unchanged | Passed for the checked enquiry range |
| Original ID/reference/expiry/sent state preserved | Passed |
| Restored receiver retry/retention/deletion/config cleanup | Five local safety tests pass; Google Run pending |
| Production HTTP transport | Passed in the earlier live tests |

This exercise does not establish a recurring backup schedule. Record an accountable operator, backup cadence/recovery-point objective, recovery-time target, deletion-log handling, and backup expiry policy before final operational signoff.