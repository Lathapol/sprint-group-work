# Agent-executed live UAT record

**Disposition: Agent-run UAT complete — all six live cases passed. This record is not itself independent human acceptance; Kittakorn's separate six-case self-attestation is recorded in PR #122.**

This run was performed at the user's direction through the Copilot browser panel. The user entered the approved synthetic account credentials; no credentials or tokens are recorded here. The execution was performed by an AI assistant and is **not independent human UAT or course sign-off**.

## Release and execution identity

- Date: 10 December 2026 (UTC)
- Application: https://approvals-ia5ybuqdoq-as.a.run.app
- Commit: `364f0ca8418d770663202b3235384e072ff0019f`
- UAT-F-01..05 revision: `approvals-r48334779324-1` (100% traffic)
- UAT-F-01..05 image: `sha256:5fd99b05346a81a054b7dc33c3e06f8ef1e78a13f19c4902f361737596e88493`
- UAT-F-06 redeployment: workflow [48476024627](https://github.com/Lathapol/sprint-group-work/actions/runs/48476024627) rebuilt the same source commit and deployed revision `approvals-r48476024627-1` at 100%.
- UAT-F-06 image: `sha256:f465b459750728630340fc0a24c5e4a00151a0765ca35be4ec48227bd5b4783d` (rebuilt from the same commit; not the byte-identical prior image).
- Test roles: `requester1`, `requester2`, `reviewer1`, `reviewer2` (synthetic accounts)
- Health/version recheck after redeployment: HTTP 200; health `ok`; version returned the commit above.

## Case results

| Case | Expected | Actual result and evidence | Result |
|---|---|---|---|
| UAT-F-01 | Requester submits a valid below-threshold request; saved values remain after reload. | `requester1` created request **26**, `Final UAT agent-run F01 below threshold 2026-12-10`, PURCHASE, THB 125.50. It appeared Pending with the expected justification and remained visible after reload. Later used for the rejection-reason check; final state is Rejected. | PASS |
| UAT-F-02 | THB 49,999.99 follows the single-reviewer approval path and persists. | Request **27** was created at THB 49,999.99, claimed and approved by `reviewer1`. After `requester1` signed back in, the record and history showed Approved with one reviewer. | PASS |
| UAT-F-03 | THB 50,000.00 requires a different second Reviewer; history identifies both stages and final actor. | Request **28** reached Awaiting second approval after `reviewer1`'s first approval. A direct `POST /api/requests/28/second-approve` by `reviewer1` returned **403 FORBIDDEN** with “A different Reviewer must make the second decision.” `reviewer2` then approved it. After `requester1` signed back in, the record showed Approved, first Reviewer `reviewer1`, final Reviewer `reviewer2`, and all four history events. | PASS |
| UAT-F-04 | A Requester cannot perform Reviewer actions or read another Requester's record. | `requester1`'s `POST /api/requests/26/claim` returned **403 FORBIDDEN**. As `requester2`, the list showed only its own request; direct navigation to `/requests/26` displayed “Request not found.” `requester2`'s `POST /api/requests/28/second-approve` returned **403 FORBIDDEN**. | PASS |
| UAT-F-05 | A blank decision reason is rejected without mutation; a valid reason is retained. | On request **26**, `reviewer1` attempted Reject with a blank reason. The UI displayed “Enter a valid decision reason.” and the request remained In review with no new history event. After entering “Synthetic UAT: required receipt evidence missing.”, rejection succeeded. The reason appeared in the final record and history. | PASS |
| UAT-F-06 | Re-read the same controlled records and complete histories after the final redeployment; compare to a before-deploy snapshot. | Captured detail and ordered-history API responses for requests 26–28 before and after deployment run 48476024627. All response digests match; see comparison below. The source commit and API version remained `364f0ca8418d770663202b3235384e072ff0019f`; post-deploy health returned HTTP 200 / `ok`. | PASS |

### UAT-F-06 before/after comparison

The before snapshot was captured at `2026-12-10T04:56:24.983Z` from revision `approvals-r48334779324-1`. The after snapshot was captured at `2026-12-10T05:05:26.479Z` from revision `approvals-r48476024627-1`, after the workflow completed CI, migration and read-only smoke checks. For each request, SHA-256 was calculated over `JSON.stringify({request: detail.data, history: orderedHistory.data})` from `GET /api/requests/{id}` and `GET /api/requests/{id}/history`.

| Request | State / amount | History events | Before SHA-256 | After SHA-256 | Result |
|---|---|---:|---|---|---|
| 26 | Rejected / THB 125.50 | 3 (IDs 68, 73, 74) | `090106054a856aed629ed8da9ca3f62fa975fe7bc1a288742b638de20270b6cb` | `090106054a856aed629ed8da9ca3f62fa975fe7bc1a288742b638de20270b6cb` | MATCH |
| 27 | Approved / THB 49,999.99 | 3 (IDs 69, 71, 72) | `e5f843a67528fa42654b986035b31c5e4c538c97da6e20c827103b554e0f7c1d` | `e5f843a67528fa42654b986035b31c5e4c538c97da6e20c827103b554e0f7c1d` | MATCH |
| 28 | Approved / THB 50,000.00 | 4 (IDs 70, 75, 76, 77) | `bf23740b64ff3923d7fb8fa16ccaf5e43403c221cec6566e7eb7d8bd1c468749` | `bf23740b64ff3923d7fb8fa16ccaf5e43403c221cec6566e7eb7d8bd1c468749` | MATCH |

Unauthenticated checks were also performed against the same app: `GET /api/requests` returned **401 UNAUTHENTICATED**; one deliberately invalid, nonexistent synthetic login returned **401 INVALID_CREDENTIALS** with the generic message. The public UI returned HTTP 200.

## Supporting verification (not a substitute for live UAT)

- On a new isolated local PostgreSQL database, migrations applied and the seeded API regression passed **41/41 tests** (0 failures, 0 skipped); build succeeded.
- The local process-restart check passed: a synthetic request and all six history entries had identical before/after JSON digests across two separate API process IDs.
- The local 1,000-row list benchmark passed all **10** scenarios; slowest scenario p95 was **116.27 ms** on loopback/local PostgreSQL. This is not a GCP latency measurement.
- The local synthetic password/log audit passed for four seeded accounts (four bcrypt hashes, four unique salts, no plaintext password column, no synthetic secret in controlled error logs).
- Local Playwright could not launch because Chromium is unavailable on macOS 13; `npx playwright install chromium` reports that Playwright does not support Chromium on mac13. The live UI scenarios above were executed manually in the authenticated browser panel. PR CI run [48460350050](https://github.com/Lathapol/sprint-group-work/actions/runs/48460350050) passed on PR head `11ca495de6d860802aa52cae8ae4ab07ae8c9673`.
- An initial auxiliary benchmark/audit attempt used the seeded regression database and was invalidated by fixture-count/hash assertions. Both checks were rerun successfully in separate clean isolated databases.
- Redeployment workflow [48476024627](https://github.com/Lathapol/sprint-group-work/actions/runs/48476024627) passed validation, candidate CI/E2E/Docker build, migration, release and live smoke for the same source commit. The user approved the same-commit redeployment after the repository's supported workflow required rebuilding the image.

## Acceptance status

This record documents agent-run observations only. Kittakorn's separate six-case human self-attestation and UAT report sign-off are recorded in PR #122; no human-run screenshots or saved responses were supplied, and this is not instructor/course sign-off. The persistence comparison in this agent run passed. The assessed release is now frozen by tag `final-delivery-2026-12-10`. Lathapol reported on 10 December that both students approve the final PDF/video and appear together in the video. Keep issue #115 open until the assessed repo/deployment has been available through grading.
