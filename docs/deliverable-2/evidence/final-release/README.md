# Final Delivery UAT/demo evidence: current status

The final assessment requires evidence tied to one immutable main release and its deployed Cloud Run revision. This directory records the final-version UAT and video separately from historical Sprint/Lab evidence.

- `README.md`: release gate, required evidence, and known issues.
- `independent-uat-plan.md`: tester identity, release binding and cases; replace/add results only after testing the final deployed SHA.
- `demo-run-sheet.md`: proposed under-four-minute two-student recording outline; fill video URL/timestamps after publication.
- `release.json`: to be created after the exact final main SHA is deployed and verified.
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
