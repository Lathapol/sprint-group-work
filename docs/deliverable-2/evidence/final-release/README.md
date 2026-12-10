# Final Delivery UAT/demo evidence: current status

The final assessment requires evidence tied to one immutable main release and its deployed Cloud Run revision. This directory records the final-version UAT and video separately from historical Sprint/Lab evidence.

## Deployed candidate checkpoint (9–10 December 2026)

PR #119 merged as main commit `364f0ca8418d770663202b3235384e072ff0019f`. Initial deployment workflow [48334779324](https://github.com/Lathapol/sprint-group-work/actions/runs/48334779324) deployed revision `approvals-r48334779324-1` at 100%, image digest `sha256:5fd99b05346a81a054b7dc33c3e06f8ef1e78a13f19c4902f361737596e88493`. For UAT-F-06, workflow [48476024627](https://github.com/Lathapol/sprint-group-work/actions/runs/48476024627) passed CI, migration, release and read-only smoke for the same source commit, deploying revision `approvals-r48476024627-1` at 100% with rebuilt image digest `sha256:f465b459750728630340fc0a24c5e4a00151a0765ca35be4ec48227bd5b4783d`. Post-deploy `/api/health` returned `ok` and `/api/version` returned the same commit.

This is the deployed candidate, not completed independent acceptance. Agent-executed live UAT on 10 December passed all six cases; the controlled cross-redeploy comparison matched the complete detail/history responses for all three saved requests. The [agent-run execution record](agent-uat-execution.md) identifies the tester, release identities, cases and outcomes without presenting them as independent sign-off. The user accepted the reported results, but independent human acceptance remains outstanding. The final tag remains pending human review. No video or student sign-off is claimed yet. `release.json` records the current deployed candidate without calling it the accepted final release.

- `README.md`: release gate, required evidence, and known issues.
- `agent-uat-execution.md`: actual user-authorized agent-run checks on the deployed candidate; all six cases passed, including the cross-redeploy persistence comparison. Not independent acceptance.
- `independent-uat-plan.md`: target commit/revision are prefilled; tester identity and results remain blank until an independent person performs the cases.
- `demo-run-sheet.md`: proposed under-four-minute two-student recording outline; fill video URL/timestamps after publication.
- `release.json`: records the deployed candidate; change its state and add the final immutable tag only after acceptance is complete.
- `independent-uat-report.md`: to be created from actual tester results; do not copy planned expectations into actual results.
- `video-record.md`: to be created after the video is published and its access is checked.
- `qa-and-dod.md`: to be completed against the final CI, deployment and acceptance results.

Build a readable preparation PDF with `python docs/deliverable-2/build_final_delivery.py`. It labels itself as a preparation draft while release/UAT/video/sign-offs are missing. The `--require-complete` option refuses to create a submission edition until the required release, UAT, video and two-student sign-off records exist.

## Structured completion records for the final report builder

`python docs/deliverable-2/build_final_delivery.py --require-complete` accepts a submission edition only after all records agree on one release:

- `release.json`: status `VERIFIED`, immutable 40-character `commit`, tag, HTTPS `url`, revision, `trafficPercent: 100`, `ci: PASS`, `migration: PASS`, image digest, `health: PASS`, and `version: PASS`.
- `independent-uat-report.json`: status `PASS`, named `tester`, `independentTester: true`, matching `testedCommit` and `testedRevision`, plus at least four cases with `result: PASS`, `expected` and `actual` recorded.
- `video-record.json`: `PUBLISHED` YouTube URL, `linkAccessVerified: true`, `durationSeconds <= 240`, `bothStudentsPresentTogether: true`, and at least three verified timestamp entries.
- `student-signoffs.json`: both student IDs approved, each for the same assessed commit.

The corresponding Markdown narrative/report files are embedded in the PDF. Missing or mismatched evidence keeps the artifact marked `preparation-draft`.
