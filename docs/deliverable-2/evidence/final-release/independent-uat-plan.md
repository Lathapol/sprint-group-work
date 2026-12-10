# Final-version independent UAT plan

**Status:** planned; target candidate is deployed, but no independent UAT has been performed. This file is a test plan, not acceptance evidence. The tester must be independent of the code change being tested and must identify themself.

## Release identity (complete before testing)

- Tester name and role:
- Date/time/timezone:
- Main commit: `364f0ca8418d770663202b3235384e072ff0019f` (tag pending acceptance)
- Cloud Run revision and traffic allocation: `approvals-r48476024627-1` (100%)
- Current image digest: `sha256:f465b459750728630340fc0a24c5e4a00151a0765ca35be4ec48227bd5b4783d`
- App URL: https://approvals-ia5ybuqdoq-as.a.run.app
- Browser/device:
- Evidence folder:

The deployment workflow [48476024627](https://github.com/Lathapol/sprint-group-work/actions/runs/48476024627) and a separate read-only request verified that `/api/version` returns `364f0ca8418d770663202b3235384e072ff0019f` and `/api/health` returns status `ok` on revision `approvals-r48476024627-1`. This image was rebuilt from the same source commit as the prior candidate. The independent tester must verify these again before running any case. Stop and record a blocker on mismatch; do not test a stale revision as final.

## Cases

| ID | Setup and action | Expected result | Actual result / evidence |
|---|---|---|---|
| UAT-F-01 | Log in as a synthetic Requester; submit a valid request below THB 50,000; reload and open the saved record/history. | Login succeeds; request is persisted Pending/unassigned and remains visible after reload. | Pending |
| UAT-F-02 | In isolated synthetic data, submit THB 49,999.99; have one Reviewer claim and approve. | Single-stage approval reaches Approved; summary/history show one final Reviewer. | Pending |
| UAT-F-03 | Submit THB 50,000.00; Reviewer A claims and performs first approval; Reviewer A attempts second decision; Reviewer B performs final decision. | Record waits for a second different Reviewer; first Reviewer cannot complete it; Reviewer B can; history and summary identify both stages and final actor. | Pending |
| UAT-F-04 | As a Requester, attempt a protected Reviewer action and retrieve another Requester's record. | Backend denies the role operation and hides the cross-owner record; record and history are unchanged. Record exact status codes. | Pending |
| UAT-F-05 | Attempt a decision with a blank rejection/return reason; then correct it and continue using the valid workflow. | Blank reason is rejected with a field error and no mutation; valid reason is saved in history. | Pending |
| UAT-F-06 | Re-read the test records, full histories, and summary after the final redeploy/restart. | Saved fields, actors, timestamps, reasons, histories and counts match the before-deploy baseline, except for intentionally created synthetic test records. | Pending |

Use only approved synthetic accounts/records. Never copy real passwords, tokens, or database connection strings into the report. Record every failure and retry rather than replacing failed evidence.

## Result record

For each case, record: case ID; tester; start condition; exact steps; expected result; actual result; pass/fail/blocked; HTTP status where applicable; timestamp; final commit/revision; screenshot or sanitized response path; whether data changed. The tester should sign or explicitly approve the final report.
