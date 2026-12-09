# Final QA and Product Definition of Done review (draft)

**Assessed final version:** pending final main commit/tag and Cloud Run deployment. This draft does not assert Final Delivery readiness.

| DoD area | Evidence/status now | Required close-out before submission |
|---|---|---|
| Required features and domain rules | F-01..F-11 implemented; automated contract/integration tests and F-11 evidence are recorded. | Bind status matrix to final release SHA/tag after deployment. |
| Build/regression/CI | PR #118 CI passed: 41 API tests, 8 Playwright tests and Docker build. Main push after merge #118 failed before deployment: tests assumed attempt suffix `-1` during GitHub run attempt 2. PR #119 fixes the assertion and its CI passes. | Merge approved #119; capture the new main deployment workflow run and its exact test counts. |
| Security and access | API tests cover session/role/ownership, self-review guards, 404 cross-owner behavior, and synthetic password/log audit. | Independent UAT must verify final deployed backend denials and capture sanitized evidence. |
| Persistence | Local actual-process stop/start preserved a synthetic request and all six history events. Earlier releases preserved selected existing data across redeployment. | Re-compare selected controlled saved resources and complete histories before and after the Final Delivery deployment. |
| Independent acceptance | Prior Lab 6 and Kittakorn clean-clone records exist; no independent UAT on the final deployed version yet. | Named independent tester performs final UAT and records cases, expected/actual results, timestamp, SHA and revision. |
| Deploy/reproduction | Workflow uses GitHub Actions OIDC, Artifact Registry, migration-before-deploy, exact image digests and read-only live smoke. | Obtain successful final GCP run, image digests, migration result, revision/traffic and public health/version/UI smoke. |
| Documents/report | Complete SRS, feature inventory, SDS, contracts and traceability exist, but their runtime source references still point to pre-F-11 main. Current Deliverable 2 PDF is a November checkpoint. | Refresh source/version references; generate and inspect the self-contained final PDF with page map and final evidence. |
| Team/video | Contribution/review records and a draft four-minute run sheet are present. | Both students review the accurate final PDF, appear together in the recording, publish the video with link-view permission, and verify timestamps. |

## Known defects, limitations and technical debt

| Item | Impact | Next action / status |
|---|---|---|
| GitHub deployment run attempt 2 blocked by test assertion pinned to suffix `-1` | Prevented the merged #118 commit from reaching the deploy job; this did not establish a GCP runtime defect. | PR #119 makes the test compare the revision created by that run. CI passes; wait for teammate review/merge, then verify the resulting deployment. |
| Playwright browser install on macOS 13.7.8 | Teammate could not execute Chromium E2E locally; 8 launches failed because Playwright 1.65 no longer supports mac13. | Disclosed in Kittakorn's clean-clone report. Linux PR CI and Windows local E2E both pass 8/8. Do not claim mac13 E2E passed. |
| Four high-severity npm audit findings | Dependency risk is known; this work did not identify or patch the exact advisories. | Run `npm audit --json`, triage dependency paths, then propose a reviewed patch or an explicit accepted-risk note. |
| Peer-review comments are brief | GitHub has approvals but the comments alone do not document a substantive walkthrough. | Both students add truthful concise review/retrospective evidence; never fabricate discussion. |
| Final deployed UAT, final-version persistence comparison, video and reviewed final PDF | Required Final Delivery evidence is not yet complete. | Keep #115 open and disclose each item until actually completed. |

## Reproducible setup summary

From a clean clone: install Node 24 and PostgreSQL; configure `.env` from `.env.example` with local synthetic values; run `npm ci`, `npx prisma generate`, `npx prisma migrate deploy`, `npx prisma db seed`; configure a separate migrated/seeded test database; run `npm test`, `npx playwright install chromium`, `npm run test:e2e`, and `docker build --tag approvals:ci .`. Never seed/reset a shared deployed database. Deployment runs through the protected main workflow and GitHub OIDC; do not place secrets in evidence or the PDF.

## Completion decision

**Not ready to submit yet.** Required external milestones are a reviewed/merged deployment-test fix, successful exact-version main deployment, final-version independent UAT and persistence evidence, completed video, and both students' final review of the regenerated PDF. The previous checkpoint PDF and F-09 deployment are not substitutes for those milestones.
