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

PR #113 requires teammate review before merge. After approval, run the repository's reviewed migration/deployment workflow, verify the deployed revision and source SHA, then perform independent live smoke tests and append the actual results here. Do not describe this local evidence as a deployed release.
