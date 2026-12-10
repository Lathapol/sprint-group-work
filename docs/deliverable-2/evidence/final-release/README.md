# Final Delivery UAT/demo evidence: current status

The final assessment requires evidence tied to one immutable main release and its deployed Cloud Run revision. This directory records the final-version UAT and video separately from historical Sprint/Lab evidence.

## Deployed candidate checkpoint (9–10 December 2026)

PR #119 merged as main commit `364f0ca8418d770663202b3235384e072ff0019f`. Initial deployment workflow [48334779324](https://github.com/Lathapol/sprint-group-work/actions/runs/48334779324) deployed revision `approvals-r48334779324-1` at 100%, image digest `sha256:5fd99b05346a81a054b7dc33c3e06f8ef1e78a13f19c4902f361737596e88493`. For UAT-F-06, workflow [48476024627](https://github.com/Lathapol/sprint-group-work/actions/runs/48476024627) passed CI, migration, release and read-only smoke for the same source commit, deploying revision `approvals-r48476024627-1` at 100% with rebuilt image digest `sha256:f465b459750728630340fc0a24c5e4a00151a0765ca35be4ec48227bd5b4783d`. Post-deploy `/api/health` returned `ok` and `/api/version` returned the same commit.

Agent-executed live UAT on 10 December passed all six cases; the controlled cross-redeploy comparison matched the complete detail/history responses for all three saved requests. The [agent-run execution record](agent-uat-execution.md) keeps those checks separate from human acceptance. Kittakorn then self-attested PASS for all six cases and signed the UAT report in PR [#122](https://github.com/Lathapol/sprint-group-work/pull/122), merged as `079599481d391247617931a98205d4aa0aa293df`. Human-run screenshots or saved responses were not supplied; the self-attestation is clearly distinguished from corroborating artifacts.

### PR #121 UI observation record

PR [#121](https://github.com/Lathapol/sprint-group-work/pull/121) was merged as `3c3578475ed9d169b5ab4b66a2fd784153955313`. It records live UI observations against current main `9cc3b6c740333a906bf0cff11657e0cb90c73624`, including new synthetic requests #29 and #30. The record identifies that Codex operated the UI after Kittakorn entered the test-account logins; it does not claim independent human acceptance. UAT-F-01, F-03 and F-05 passed at UI level; F-04 and F-06 remain partial, F-02 is an observation of an earlier agent-run request, and no screenshots or numeric HTTP codes were captured. See the updated [UAT plan and result record](independent-uat-plan.md).

### Post-PR #120 deployment checkpoint (10 December 2026)

After PR #120 merged, workflow [48479885134](https://github.com/Lathapol/sprint-group-work/actions/runs/48479885134) passed CI, migration, exact-image deployment and read-only live smoke for main commit `9cc3b6c740333a906bf0cff11657e0cb90c73624`. Cloud Run revision `approvals-r48479885134-1` serves 100% of traffic with image digest `sha256:24e28a3a4b0d28087aa2ac7a32036772a27e76c8a9c697bf307283679da94149`. Live `/api/health` returned `ok`, and `/api/version` returned the merge commit. The diff from the previously UAT-tested application commit `364f0ca8418d770663202b3235384e072ff0019f` contains documentation/traceability and a browser-test selector update; it does not change application source. Agent-run results remain separately identified; PR #122 records Kittakorn’s six-case human self-attestation on the tagged release, with human-run artifacts unavailable.

The team supplied [final software video](https://youtu.be/roS-MJ-ALBA), runtime 3:58, with timestamp chapters recorded in [video-record.md](video-record.md). The user confirms the full recording shows the distinct second-reviewer step for the THB 50,000 request; initial frame sampling did not capture the whole sequence. Sampled frames show the local app and a Cloud Run revision at the end, but not `/api/version` or the assessed SHA. An unauthenticated watch-page request and YouTube oEmbed succeeded. The video metadata and access are recorded in `video-record.json`; whether both students appear together is not confirmed. Lathapol reported on 10 December that both students approve the final PDF and video; the recorded sign-offs are in `student-signoffs.json/md`.

- `README.md`: release gate, required evidence, and known issues.
- `agent-uat-execution.md`: actual user-authorized agent-run checks on the deployed candidate; all six cases passed, including the cross-redeploy persistence comparison. Not independent acceptance.
- `independent-uat-plan.md`: detailed Codex-observed traces are separated from Kittakorn’s human self-attestation; evidence gaps remain explicit.
- `demo-run-sheet.md`: proposed under-four-minute two-student recording outline.
- `video-record.md`: records the supplied 3:58 YouTube video, user-confirmed two-reviewer flow and timestamp chapters; anonymous link access is verified. Final student sign-offs are recorded in `student-signoffs.md`; both-student video presence remains unconfirmed.
- `release.json`: records the technically verified deployed release and immutable tag. This release status does not imply final PDF/video acceptance or student sign-off.
- `independent-uat-report.md/json`: records Kittakorn’s six-case human self-attestation and UAT report sign-off; it does not claim raw human-run artifacts.
- `video-record.json`: records the published video, anonymous-link check, duration and timestamp index; both-student presence remains pending.
- `qa-and-dod.md`: to be completed against the final CI, deployment and acceptance results.

Build a readable preparation PDF with `python docs/deliverable-2/build_final_delivery.py`. It remains a preparation draft until both-student video-presence confirmation and other submission checks are complete. Both students' final PDF/video approvals are recorded. The `--require-complete` option refuses to create a submission edition until the required release, UAT, published video, video-presence confirmation and two-student sign-off records exist.

## Structured completion records for the final report builder

`python docs/deliverable-2/build_final_delivery.py --require-complete` accepts a submission edition only after all records agree on one release:

- `release.json`: status `VERIFIED`, immutable 40-character `commit`, tag, HTTPS `url`, revision, `trafficPercent: 100`, `ci: PASS`, `migration: PASS`, image digest, `health: PASS`, and `version: PASS`.
- `independent-uat-report.json`: status `PASS`, named `tester`, `independentTester: true`, matching `testedCommit` and `testedRevision`, plus at least four cases with `result: PASS`, `expected` and `actual` recorded.
- `video-record.json`: `PUBLISHED` YouTube URL, `linkAccessVerified: true`, `durationSeconds <= 240`, `bothStudentsPresentTogether: true`, and at least three verified timestamp entries.
- `student-signoffs.json`: both student IDs approved, each for the same assessed commit.

The corresponding Markdown narrative/report files are embedded in the PDF. Missing or mismatched evidence keeps the artifact marked `preparation-draft`.
