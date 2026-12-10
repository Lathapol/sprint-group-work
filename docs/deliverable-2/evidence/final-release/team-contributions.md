# Team contributions and review chains (draft for both students)

This table is based on GitHub authorship/review records as of 10 December 2026. Both students must confirm, correct and approve this account before submission. PR authorship identifies who submitted the branch; it does not prove every line was written unaided. AI assistance is described separately in `docs/ai_use.md`.

## Contribution table

| Student | Verifiable project work in GitHub | Status / limits |
|---|---|---|
| Lathapol Srikhiao (67070503475) | Authored the Sprint 2 F-07 feature PR #79; authored F-09 implementation PR #116; authored F-11 verification PR #118; authored retry-safe deployment-test fix PR #119; reviewed and merged Kittakorn's UAT observation PR #121 and self-attestation PR #122; tagged deployed candidate `final-delivery-2026-12-10`. | Code, tests and report evidence were prepared with Codex assistance, as the AI-use declaration states. Both students' final PDF/video approvals were reported on 10 Dec and are recorded in the sign-off section; confirmation that both appear together in the video remains pending. |
| Kittakorn Poungpien (67070503401) | Reviewed/approved PR #79 and #116; contributed the clean-clone report as commit `339e8ec1cc65a28f75dde9ab802ea012b54fb1fa` on PR #118 (41 API tests passed; macOS 13 blocked Playwright); reviewed PR #119; opened PR #121 with current-release UI observations after entering test-account logins (Codex operated the UI), merged as `3c3578475ed9d169b5ab4b66a2fd784153955313`; opened PR #122 with independent six-case UAT self-attestation and UAT report sign-off, merged as `079599481d391247617931a98205d4aa0aa293df`. | PR #122 records Kittakorn’s human self-attestation; human-run screenshots/status-code evidence was not supplied and remains separately disclosed. Both final PDF/video approvals were reported on 10 Dec; confirmation that both students appear together in the video remains pending. |

Other work across the course appears in actual PR history, including Kittakorn-authored Lab 7 maintenance code/evidence (#101–#110), which is a separate lab assessment. Do not count that as Sprint feature implementation without clearly labeling the assessment scope.

## Selected Issue/PR chains from different sprints

| Sprint | Actual chain | Verified authorship/review/release |
|---|---|---|
| Sprint 2 | Issue #70 (F-07) -> contract #77 -> feature PR #79 -> release PR #82 -> main tag `sprint-2-2026-11-25` | Lathapol authored #79; Kittakorn approved the reviewed head `8c57c4d2ba64bf241c31920d6da6f985e79fe6f3` with the literal comment `Approve`; merged #79 at `95786a83bd15a9929d92e6d983a75e5c27a99ed2`; #82 deployed `f9a0d2f...` at `approvals-r45629268302-1`. Approval content was brief, not substantive discussion. |
| Sprint 3 | Issue #114 -> F-11 PR #118 -> deployment-test fix PR #119 | Lathapol authored #118 and #119; Kittakorn approved #118, added the clean-clone evidence commit, and reviewed #119; #119 merged as `364f0ca8418d770663202b3235384e072ff0019f`. Deployment run #48334779324 passed and deployed the candidate. Final tag `final-delivery-2026-12-10` now freezes main `9cc3b6c`; Kittakorn's six-case human UAT self-attestation is recorded in #122, with no human-run artifacts supplied. Both final PDF/video approvals were reported on 10 Dec; together-in-video confirmation remains open. F-09 implementation/release PRs #116/#117 are adjacent Sprint 3 release history and are recorded elsewhere. |

The final report must replace any planned action with actual evidence, record the real timestamp and commit, and preserve any failed check. The two students should add a short substantive retrospective of what they personally reviewed/contributed; it is not authored here on their behalf.
