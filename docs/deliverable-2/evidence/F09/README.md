# F-09 second-approval implementation evidence

Issue #113, branch `feat/f09-second-approval`. This is local automated verification for the proposed implementation; it is not evidence of teammate approval, GCP deployment, or independent live acceptance.

## Contract and implementation

- Requests below THB 50,000.00 keep the existing one-reviewer approval flow.
- Requests at or above THB 50,000.00 enter `AWAITING_SECOND_APPROVAL` after the first review. The first reviewer and timestamp are retained, and the request has no final decision timestamp yet.
- A distinct reviewer who is not the requester must make the final approval or rejection. A rejection requires a nonblank reason. The original claimant remains `reviewerId`; the final reviewer is stored separately as `secondReviewerId`.
- Competing final decisions are conditional/atomic: only one can transition and append the final history event.
- Migrations add the state and metadata without rewriting existing request records. See [Sprint 3 contract](../../../sprints/sprint-3/contracts.md).

## Verification executed locally

Environment: isolated PostgreSQL 18 database on localhost, synthetic seeded accounts, local app/browser only; no production or GCP mutations.

| Command | Result |
|---|---|
| `npm test` | PASS; production build and 38 API/database tests, including TEST-09-01..03 |
| `npm run test:e2e -- --reporter=line` | PASS; 7 browser tests, including TEST-09-04 |
| `git diff --check` | PASS |
| PostgreSQL legacy upgrade check | PASS; applied the two F-09 migrations to a pre-F-09 schema containing a THB 65,000 legacy Approved request and history row; state, amount, reviewer, reason and history count were unchanged and new F-09 fields remained null |

## RED/GREEN

The same `test/second-approval.test.cjs` was copied into a temporary detached worktree at baseline `c10e969` (main immediately before this feature) and run against its built application with the isolated test database. It failed as expected: TEST-09-01 observed `APPROVED` instead of `AWAITING_SECOND_APPROVAL`; the new second-decision route returned 404; the concurrency case observed `[404,404]` instead of `[200,409]`. On the feature branch, the same suite passed TEST-09-01..03, and TEST-09-04 passed in Playwright. The temporary baseline worktree was used only for this comparison and is not part of the PR.

The API/database checks cover the three threshold amounts, unauthorized and invalid operations without mutation, second-stage rejection reason/actor, and concurrent approval/rejection with one final event. They also reconcile the F-10 summary’s final Reviewer attribution to persisted second-stage decisions. The browser flow creates a THB 50,000 request, performs the first approval, verifies it is still waiting, completes it with a different reviewer, and confirms the Requester can retrieve the completed request with both reviewer identities and the full history.

## Remaining release evidence

## Live release verification — 9 December 2026

PR #116 was approved and merged by Kittakorn-P. The main deployment workflow built and migrated source `18e6e4c9f0aa812aecc859fff7585e5457cef218`; migration execution `approvals-migrate-84bzm` succeeded. Cloud Run created Ready revision `approvals-r48297898695-1` with image digest `sha256:53e7e148dfec65bcb4742efa09aaa1139c728a4a5cb13472b0a01dc801f201b3`.

The existing Cloud Run service had an explicit 100% route to the previous revision. Therefore the first workflow run failed its read-only source-SHA smoke check even though migration and revision creation succeeded. I verified the candidate on a zero-traffic tagged URL, then moved traffic to the exact Ready revision. The canonical URL passed the repository smoke test for `/api/health`, `/api/version` matching the source SHA, and the served UI.

Authenticated synthetic live UAT then passed on the deployed revision:

| Check | Observed result |
|---|---|
| Request | #25, THB 50,000.00, synthetic F-09 live verification |
| First Reviewer | reviewer1 claim/approve moved it to Awaiting second approval; no final timestamp |
| First Reviewer redecision | HTTP 403, no second decision authority |
| Second Reviewer | reviewer2 approved; final state Approved |
| Requester retrieval/history | Requester can read the final record; events are Pending -> In Review -> Awaiting second approval -> Approved |
| Summary | reviewer2 receives the final approval attribution (count 1) |

PR #117 fixes the release script so it creates the new revision without traffic, then routes 100% to that exact revision. Its merge will trigger a fresh green deployment run and final release metadata; until then, preserve the manual live verification above and keep the issue open.
