# Feature Inventory

**Product:** Workflow and Approval System | **Version:** 0.5 | **Date:** 9 December 2026 | **Issue:** #74 baseline, #114 verification update

Whole-product inventory. IDs and sprint allocation are retained. Current F-09 implementation: main `ea972260722f3f56a89f20fb4a34574c7559cd8e`, deployed by run `48302141993` to `approvals-r48302141993-1`. F-11 verification is being added on issue #114's branch. Implemented, tested, reviewed and independently accepted are separate statuses.

| ID | Feature/responsibility | Requirements | Depends on | Sprint | Current status |
|---|---|---|---|---|---|
| F-01 | Login/logout/current user, sessions, roles and ownership | FR-01..03; BR-11..12; NFR-01..03 | F-05 | 1 | Implemented/deployed; auth and domain access tests pass. Complete hash/log audit remains a gap. |
| F-02 | Submit validated request and track own records | FR-04..06; BR-01..02,08; NFR-08 | F-01,F-05 | 1 | Implemented/deployed; original UI journey still passes. All-form field-error verification incomplete. |
| F-03 | Reviewer All/Queue/Mine, claim and assignment | FR-07..08,12; BR-03..04,06; NFR-06 | F-01,F-02 | 1 | Implemented/deployed; claim concurrency and self-claim denial verified locally. |
| F-04 | Assigned approve/reject with reasons and atomic history | FR-09..11; BR-03,05..07,09..10 | F-03 | 1 | Implemented/deployed; self-decision guard and approve-versus-reject race verified locally. |
| F-05 | Persistence, schema/migrations, synthetic seed, setup and delivery | NFR-04,07 | none | 1 | Implemented/deployed; request and full six-event history survived a real API process stop/start. Kittakorn clean clone (`e9fb9c3`) passed setup/build/auth/41 API tests on macOS 13.7.8; Playwright Chromium blocked on `mac13`. |
| F-06 | Safe visible history chronology and retry | FR-13; BR-10..11; NFR-01..02,04 | F-04 | 2 | #69/#78 reviewed/merged/deployed; TEST-06-01..04 API/UI pass. Evidence #84 approved/merged. |
| F-07 | Return with reason, owner Returned edit and same-reviewer resubmit | FR-14..15; BR-03,05,07..08,10,13; NFR-01..02,08 | F-04,F-06 | 2 | #70/#79 reviewed/merged/deployed; TEST-07-01..05 API plus selected UI pass, migration/races verified. Exhaustive UI conflict/busy permutations remain F-11. |
| F-08 | Scope-preserving state/category/UTC date/literal-text filters | FR-16; BR-11; NFR-01..02,08 | F-02,F-03 | 2 | #71/#81 reviewed/merged/deployed; TEST-08-01..04 API/UI pass, including 64 exact scope/filter combinations and date extremes. |
| F-09 | Second approval at amount >=THB 50,000, distinct Reviewer | FR-17; BR-03,05..06,09..10,14; NFR-01..02,06 | F-04,F-07 | 3 | PR #116 reviewed/merged; deployment automation fix #117 reviewed/merged. Release `ea972260722f3f56a89f20fb4a34574c7559cd8e` on revision `approvals-r48302141993-1` passed automated live smoke; authenticated synthetic UAT also passed. |
| F-10 | Global consistent summary, final decision actor and legacy unattributed counts | FR-18; BR-10..12; NFR-01..02,04 | F-04,F-06,F-07 | 3 | #73/#85/#86 reviewed/merged/deployed; TEST-10-01..04 API/UI pass; 61 live calls and independent reconciliation pass. Evidence #87 approved/merged; #73 closed. Future F-09 integration remains planned. |
| F-11 | Performance, comprehensive usability/failure handling, final regression/setup | NFR-03..08 (remaining hardening/verification) | all | 3 | Issue #114 verification: 1,000-row role/filter p95, browser invalid/error/busy/409 coverage, self-review/race/create boundaries, password/log audit, process-restart checks, and Kittakorn's clean-clone setup/41 API test pass (macOS 13.7.8; Playwright E2E blocked on `mac13`) are recorded in [F-11 evidence](deliverable-2/evidence/F11/README.md). |
| F-12 (CR-L7-01) | Requester withdrawal of own unclaimed Pending request, retained audit history | FR-19; BR-03,09,10,11,15; AC-12-01..06 | F-01,F-02,F-03,F-05 | Lab 7 maintenance change to Sprint 1 behavior | Existing implementation and reviewed live evidence remain as recorded in the Lab 7 release evidence; this inventory refresh does not claim new Lab 7 approval or submission. |

## Contracts and releases

- [Sprint 1 contracts](sprints/sprint-1/contracts.md): F-01..05; implementation in `src/app.ts`, `src/requests.ts`, `prisma/`, `web/main.tsx`. Proposed Lab 7 F-12 impact and test contract is appended there; no source implementation yet. [Lab 5 persistence](labs/lab-05/release-persistence.md) and current regression preserve earlier evidence.
- [Sprint 2 contracts](sprints/sprint-2/contracts.md), reviewed #77 before implementation: F-06..08 in requests/routes, filters, Returned migrations and UI. [Sprint 2 release](deliverable-2/evidence/sprint-2-release/README.md): `sprint-2-2026-11-25`, source `f9a0d2f704c868e4a0b2048f4cc85c2bf8949997`, run 45629268302, 22 Node / 4 browser tests, 43 live API calls. No Sprint 2 work moved to Sprint 3.
- [Sprint 3 contracts](sprints/sprint-3/contracts.md), reviewed #77: F-09..11. F-09 is deployed at the current main release; [F-10 deployed evidence](deliverable-2/evidence/F10-release/README.md) records the prior F-10 release. F-11 test/evidence work and Kittakorn's clean-clone run (`e9fb9c3`, setup/API pass, `mac13` Playwright blocker disclosed) are recorded for issue #114.

The [complete matrix](traceability.md) maps every requirement and AC to actual tests/results or explicit gaps. The [finish plan](deliverable-2/finish-plan.md) records proposed owners/dates/dependencies; these are not commitments invented on behalf of the teammate. Full UAT acceptance remains separate. Earlier inventory versions remain in Git.
