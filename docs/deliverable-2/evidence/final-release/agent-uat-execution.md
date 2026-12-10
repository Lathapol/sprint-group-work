# Agent-executed live UAT record

**Disposition: PARTIAL — five live cases passed; persistence after a final redeployment remains blocked.**

This run was performed at the user's direction through the Copilot browser panel. The user entered the approved synthetic account credentials; no credentials or tokens are recorded here. The execution was performed by an AI assistant and is **not independent human UAT or course sign-off**.

## Release and execution identity

- Date: 10 December 2026 (UTC)
- Application: https://approvals-ia5ybuqdoq-as.a.run.app
- Commit: `364f0ca8418d770663202b3235384e072ff0019f`
- Cloud Run revision: `approvals-r48334779324-1` (100% traffic)
- Image: `sha256:5fd99b05346a81a054b7dc33c3e06f8ef1e78a13f19c4902f361737596e88493`
- Test roles: `requester1`, `requester2`, `reviewer1`, `reviewer2` (synthetic accounts)
- Health/version recheck after execution: HTTP 200; health `ok`; version returned the commit above.

## Case results

| Case | Expected | Actual result and evidence | Result |
|---|---|---|---|
| UAT-F-01 | Requester submits a valid below-threshold request; saved values remain after reload. | `requester1` created request **26**, `Final UAT agent-run F01 below threshold 2026-12-10`, PURCHASE, THB 125.50. It appeared Pending with the expected justification and remained visible after reload. Later used for the rejection-reason check; final state is Rejected. | PASS |
| UAT-F-02 | THB 49,999.99 follows the single-reviewer approval path and persists. | Request **27** was created at THB 49,999.99, claimed and approved by `reviewer1`. After `requester1` signed back in, the record and history showed Approved with one reviewer. | PASS |
| UAT-F-03 | THB 50,000.00 requires a different second Reviewer; history identifies both stages and final actor. | Request **28** reached Awaiting second approval after `reviewer1`'s first approval. A direct `POST /api/requests/28/second-approve` by `reviewer1` returned **403 FORBIDDEN** with “A different Reviewer must make the second decision.” `reviewer2` then approved it. After `requester1` signed back in, the record showed Approved, first Reviewer `reviewer1`, final Reviewer `reviewer2`, and all four history events. | PASS |
| UAT-F-04 | A Requester cannot perform Reviewer actions or read another Requester's record. | `requester1`'s `POST /api/requests/26/claim` returned **403 FORBIDDEN**. As `requester2`, the list showed only its own request; direct navigation to `/requests/26` displayed “Request not found.” `requester2`'s `POST /api/requests/28/second-approve` returned **403 FORBIDDEN**. | PASS |
| UAT-F-05 | A blank decision reason is rejected without mutation; a valid reason is retained. | On request **26**, `reviewer1` attempted Reject with a blank reason. The UI displayed “Enter a valid decision reason.” and the request remained In review with no new history event. After entering “Synthetic UAT: required receipt evidence missing.”, rejection succeeded. The reason appeared in the final record and history. | PASS |
| UAT-F-06 | Re-read the same controlled records and complete histories after the final redeployment; compare to a before-deploy snapshot. | No redeployment was performed during this run, and there is no controlled pre-redeployment snapshot for the newly created records. A fresh login/reload did retrieve the saved records, but this does not prove persistence across redeployment. | BLOCKED |

Unauthenticated checks were also performed against the same app: `GET /api/requests` returned **401 UNAUTHENTICATED**; one deliberately invalid, nonexistent synthetic login returned **401 INVALID_CREDENTIALS** with the generic message. The public UI returned HTTP 200.

## Supporting verification (not a substitute for live UAT)

- On a new isolated local PostgreSQL database, migrations applied and the seeded API regression passed **41/41 tests** (0 failures, 0 skipped); build succeeded.
- The local process-restart check passed: a synthetic request and all six history entries had identical before/after JSON digests across two separate API process IDs.
- The local 1,000-row list benchmark passed all **10** scenarios; slowest scenario p95 was **116.27 ms** on loopback/local PostgreSQL. This is not a GCP latency measurement.
- The local synthetic password/log audit passed for four seeded accounts (four bcrypt hashes, four unique salts, no plaintext password column, no synthetic secret in controlled error logs).
- Local Playwright could not launch because Chromium is unavailable on macOS 13; `npx playwright install chromium` reports that Playwright does not support Chromium on mac13. The live UI scenarios above were executed manually in the authenticated browser panel. PR CI run [48460350050](https://github.com/Lathapol/sprint-group-work/actions/runs/48460350050) passed on PR head `11ca495de6d860802aa52cae8ae4ab07ae8c9673`.
- An initial auxiliary benchmark/audit attempt used the seeded regression database and was invalidated by fixture-count/hash assertions. Both checks were rerun successfully in separate clean isolated databases.

## Acceptance status

This record documents actual agent-run observations only. It does not assert independent acceptance, a final release tag, or redeployment persistence. Keep issue #115 open until the remaining persistence comparison, final release freeze, human review/sign-offs, and submission evidence are complete.
