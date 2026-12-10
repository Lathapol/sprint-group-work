# Final QA and Product Definition of Done review (draft)

**Deployed candidate:** main commit `364f0ca8418d770663202b3235384e072ff0019f`, Cloud Run revision `approvals-r48334779324-1`, 100% traffic. Final acceptance/tag remains pending. This draft does not assert Final Delivery readiness.

| DoD area | Evidence/status now | Required close-out before submission |
|---|---|---|
| Required features and domain rules | F-01..F-11 implemented; automated contract/integration tests and F-11 evidence are recorded. | Bind status matrix to final release SHA/tag after deployment. |
| Build/regression/CI | After #119 merged at `364f0ca`, deployment run [48334779324](https://github.com/Lathapol/sprint-group-work/actions/runs/48334779324) passed unit/API tests, E2E tests, and Docker build before deploying. PR #120 CI also passes. A prior attempt-2 suffix assertion failure was fixed by #119. | Preserve this run as candidate evidence; record the exact final test counts and rerun if code changes after the candidate. |
| Security and access | API tests cover session/role/ownership, self-review guards, 404 cross-owner behavior, and synthetic password/log audit. | Independent UAT must verify final deployed backend denials and capture sanitized evidence. |
| Persistence | Local actual-process stop/start preserved a synthetic request and all six history events. Earlier releases preserved selected existing data across redeployment. | Independent tester must re-compare selected controlled saved resources and complete histories across the candidate redeployment and record sanitized evidence. |
| Independent acceptance | User-authorized agent-run live UAT on candidate `364f0ca` / revision `approvals-r48334779324-1` passed UAT-F-01..05; UAT-F-06 cross-redeploy comparison is blocked. This is not independent human acceptance. See [execution record](agent-uat-execution.md). | A named independent team tester must still review/accept the exact release and record the actual cases, expected/actual results, timestamp, SHA and revision. |
| Deploy/reproduction | Candidate run `48334779324` passed migration-before-deploy, deployed exact image digest `sha256:5fd99b05346a81a054b7dc33c3e06f8ef1e78a13f19c4902f361737596e88493` as revision `approvals-r48334779324-1` at 100% traffic, and passed live UI/database/commit smoke. Direct `/api/health` and `/api/version` checks also match. | After UAT and team approval, freeze the assessed candidate with a final tag; rerun deployment verification if release code changes. |
| Documents/report | SRS, feature inventory, System SDS, contracts and traceability now identify candidate `364f0ca`; historical test results remain scoped to their original versions. The current report PDF is a reviewed preparation draft. | After independent UAT and tag freeze, regenerate and inspect the self-contained PDF with actual final evidence and both sign-offs. |
| Team/video | Contribution/review records and a draft four-minute run sheet are present. | Both students review the accurate final PDF, appear together in the recording, publish the video with link-view permission, and verify timestamps. |

## Known defects, limitations and technical debt

| Item | Impact | Next action / status |
|---|---|---|
| Historical GitHub deployment run attempt 2 blocked by a test assertion pinned to suffix `-1` | Initially prevented the merged #118 commit from reaching the deploy job; it did not indicate a GCP runtime defect. | Resolved by PR #119. The subsequent main deployment run `48334779324` passed. Retain the failure and recovery in the audit trail. |
| Playwright browser install on macOS 13.7.8 | Teammate could not execute Chromium E2E locally; 8 launches failed because Playwright 1.65 no longer supports mac13. | Disclosed in Kittakorn's clean-clone report. Linux PR CI and Windows local E2E both pass 8/8. Do not claim mac13 E2E passed. |
| Four high-severity npm audit findings | Dependency risk is known; this work did not identify or patch the exact advisories. | Run `npm audit --json`, triage dependency paths, then propose a reviewed patch or an explicit accepted-risk note. |
| Peer-review comments are brief | GitHub has approvals but the comments alone do not document a substantive walkthrough. | Both students add truthful concise review/retrospective evidence; never fabricate discussion. |
| Independent acceptance, cross-redeploy persistence comparison, video and reviewed final PDF | Required Final Delivery evidence is not yet complete. Agent-run UAT covers five live cases; one persistence comparison remains blocked until a controlled redeployment. | Keep #115 open and disclose each item until actually completed. |

## Reproducible setup summary

From a clean clone: install Node 24 and PostgreSQL; configure `.env` from `.env.example` with local synthetic values; run `npm ci`, `npx prisma generate`, `npx prisma migrate deploy`, `npx prisma db seed`; configure a separate migrated/seeded test database; run `npm test`, `npx playwright install chromium`, `npm run test:e2e`, and `docker build --tag approvals:ci .`. Never seed/reset a shared deployed database. Deployment runs through the protected main workflow and GitHub OIDC; do not place secrets in evidence or the PDF.

## Completion decision

**Not ready to submit yet.** The deployment-test fix is merged and the candidate is deployed successfully. User-authorized agent-run UAT passed five live cases on the exact candidate; the sixth case needs a controlled redeployment and before/after comparison. Independent human acceptance, final tag after acceptance, completed video, refreshed final PDF, and both students' review/sign-off also remain outstanding. The previous checkpoint PDF and F-09 deployment are not substitutes for those milestones.
