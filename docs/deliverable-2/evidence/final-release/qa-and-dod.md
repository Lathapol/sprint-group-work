# Final QA and Product Definition of Done review (draft)

**Deployed candidate:** main commit `364f0ca8418d770663202b3235384e072ff0019f`, Cloud Run revision `approvals-r48476024627-1`, 100% traffic, image digest `sha256:f465b459750728630340fc0a24c5e4a00151a0765ca35be4ec48227bd5b4783d`. Final acceptance/tag remains pending. This draft does not assert Final Delivery readiness.

| DoD area | Evidence/status now | Required close-out before submission |
|---|---|---|
| Required features and domain rules | F-01..F-11 implemented; automated contract/integration tests and F-11 evidence are recorded. | Bind status matrix to final release SHA/tag after deployment. |
| Build/regression/CI | Deployment run [48476024627](https://github.com/Lathapol/sprint-group-work/actions/runs/48476024627) for source `364f0ca` passed unit/API tests, E2E tests, Docker build, migration, release, and live smoke. PR #120 CI passes on its evidence head. A prior attempt-2 suffix assertion failure was fixed by #119. | Preserve both deployment runs and rerun if release code changes after this candidate. |
| Security and access | API tests cover session/role/ownership, self-review guards, 404 cross-owner behavior, and synthetic password/log audit. | Independent UAT must verify final deployed backend denials and capture sanitized evidence. |
| Persistence | Local actual-process stop/start preserved a synthetic request and all six history events. Agent-run UAT-F-06 compared full detail/history API response SHA-256 digests for requests 26–28 across redeployment; all three matched. | Independent tester/team review of this evidence remains outstanding. See the [before/after record](agent-uat-execution.md#uat-f-06-beforeafter-comparison). |
| Independent acceptance | User-authorized agent-run UAT on source `364f0ca` passed UAT-F-01..06 across revisions `approvals-r48334779324-1` and `approvals-r48476024627-1`. The user accepted the reported results, but this is not independent human test execution. | A named independent team tester must still perform/review the exact-release cases and record actual results, timestamp, SHA and revision. |
| Deploy/reproduction | Candidate run `48334779324` deployed the original image as revision `approvals-r48334779324-1`; redeployment run `48476024627` rebuilt the same source commit and deployed image digest `sha256:f465b459750728630340fc0a24c5e4a00151a0765ca35be4ec48227bd5b4783d` as revision `approvals-r48476024627-1` at 100%. CI, migration, smoke, `/api/health`, and `/api/version` passed. | After independent acceptance and team approval, freeze the assessed source commit with a final tag; rerun deployment verification if release code changes. |
| Documents/report | SRS, feature inventory, System SDS, contracts and traceability now identify candidate `364f0ca`; historical test results remain scoped to their original versions. The current report PDF is a reviewed preparation draft. | After independent UAT and tag freeze, regenerate and inspect the self-contained PDF with actual final evidence and both sign-offs. |
| Team/video | Contribution/review records and a draft four-minute run sheet are present. | Both students review the accurate final PDF, appear together in the recording, publish the video with link-view permission, and verify timestamps. |

## Known defects, limitations and technical debt

| Item | Impact | Next action / status |
|---|---|---|
| Historical GitHub deployment run attempt 2 blocked by a test assertion pinned to suffix `-1` | Initially prevented the merged #118 commit from reaching the deploy job; it did not indicate a GCP runtime defect. | Resolved by PR #119. The subsequent main deployment run `48334779324` passed. Retain the failure and recovery in the audit trail. |
| Playwright browser install on macOS 13.7.8 | Teammate could not execute Chromium E2E locally; 8 launches failed because Playwright 1.65 no longer supports mac13. | Disclosed in Kittakorn's clean-clone report. Linux PR CI and Windows local E2E both pass 8/8. Do not claim mac13 E2E passed. |
| Four high-severity npm audit findings | Dependency risk is known; this work did not identify or patch the exact advisories. | Run `npm audit --json`, triage dependency paths, then propose a reviewed patch or an explicit accepted-risk note. |
| Peer-review comments are brief | GitHub has approvals but the comments alone do not document a substantive walkthrough. | Both students add truthful concise review/retrospective evidence; never fabricate discussion. |
| Independent acceptance, video and reviewed final PDF | Required Final Delivery evidence is not yet complete. All six agent-run UAT cases, including cross-redeploy persistence, passed; the user accepted the reported results, but no independent human acceptance is claimed. | Keep #115 open and disclose each item until actually completed. |

## Reproducible setup summary

From a clean clone: install Node 24 and PostgreSQL; configure `.env` from `.env.example` with local synthetic values; run `npm ci`, `npx prisma generate`, `npx prisma migrate deploy`, `npx prisma db seed`; configure a separate migrated/seeded test database; run `npm test`, `npx playwright install chromium`, `npm run test:e2e`, and `docker build --tag approvals:ci .`. Never seed/reset a shared deployed database. Deployment runs through the protected main workflow and GitHub OIDC; do not place secrets in evidence or the PDF.

## Completion decision

**Not ready to submit yet.** The deployment-test fix is merged and the same source commit was redeployed successfully. All six user-authorized agent-run UAT cases passed, including the controlled before/after persistence comparison. The user accepted the reported results, but independent human acceptance, final tag, completed video, refreshed final PDF, and both students' review/sign-off remain outstanding. The previous checkpoint PDF and F-09 deployment are not substitutes for those milestones.
