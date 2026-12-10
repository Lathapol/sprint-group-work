# Final-release independent human UAT report

**Status:** PASS by tester self-attestation; not independently corroborated by saved human-run artifacts.

## Release and tester

- Tester: Kittakorn Poungpien (ME), teammate who did not author the release changes under test.
- Attestation date: 10 December 2026.
- Assessed tag and commit: `final-delivery-2026-12-10` / `9cc3b6c740333a906bf0cff11657e0cb90c73624`.
- Cloud Run revision: `approvals-r48479885134-1`, 100% traffic; image digest `sha256:24e28a3a4b0d28087aa2ac7a32036772a27e76c8a9c697bf307283679da94149`.
- Application: [Workflow and Approval System](https://approvals-ia5ybuqdoq-as.a.run.app).
- Report source: Kittakorn’s self-attestation and UAT report sign-off in PR [#122](https://github.com/Lathapol/sprint-group-work/pull/122), merged as `079599481d391247617931a98205d4aa0aa293df`.

Kittakorn attests that he independently performed and passed all six cases below against the assessed release. His human-run screenshots, saved responses and numeric HTTP status codes were not supplied. The separate observations made by Codex are transcribed in the [UAT plan and evidence record](independent-uat-plan.md); those observations are not attributed to Kittakorn.

| Case | Expected result | Actual result (tester attestation) | Result |
|---|---|---|---|
| UAT-F-01 | A valid request below THB 50,000 is saved Pending/unassigned and remains visible after reload. | Kittakorn self-attests that the expected behavior occurred; no human-run artifact supplied. | PASS |
| UAT-F-02 | A THB 49,999.99 request completes with one Reviewer and reaches Approved. | Kittakorn self-attests that the expected behavior occurred; no human-run artifact supplied. | PASS |
| UAT-F-03 | At THB 50,000, the first Reviewer cannot complete the second stage; a different Reviewer can, and both stages are recorded. | Kittakorn self-attests that the expected behavior occurred; no human-run artifact supplied. | PASS |
| UAT-F-04 | Requester role actions are denied by the backend; another Requester’s record is hidden and unchanged. | Kittakorn self-attests that the expected behavior occurred; no human-run artifact supplied. | PASS |
| UAT-F-05 | Blank decision reason is rejected without mutation; a valid reason is saved in history. | Kittakorn self-attests that the expected behavior occurred; no human-run artifact supplied. | PASS |
| UAT-F-06 | Saved requests, histories and counts remain equivalent across the release redeployment, apart from intentional test data. | Kittakorn self-attests that the expected behavior occurred; no human-run artifact supplied. | PASS |

## Tester sign-off and evidence limits

Kittakorn signs off on this UAT report and its six self-attested PASS results. This is a tester self-attestation; the report does not claim screenshots, response captures, or independent corroboration. Codex’s separate observed traces show that its F-04 backend-role denial and full before/after persistence comparisons were not captured; those gaps remain visible in the UAT plan. The separate final PDF/video approvals reported by Lathapol on 10 December are recorded in `student-signoffs.md`.
