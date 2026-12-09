# Final-version independent UAT plan

**Status:** planned; fill results only after the final commit is deployed. This file is a test plan, not acceptance evidence. The tester must be independent of the code change being tested and must identify themself.

## Release identity (complete before testing)

- Tester name and role:
- Date/time/timezone:
- Main commit and tag:
- Cloud Run revision and traffic allocation:
- App URL:
- Browser/device:
- Evidence folder:

First verify the app's `/api/version` matches the final assessed commit and `/api/health` reports ready. Stop and record a blocker on mismatch; do not test a stale revision as final.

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
