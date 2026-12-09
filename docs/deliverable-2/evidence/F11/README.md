# F-11 final verification evidence

Work on issue #114 starts from the reviewed F-09 release on main, `ea972260722f3f56a89f20fb4a34574c7559cd8e` (9 Dec 2026). Scripts use synthetic data in a disposable local PostgreSQL database. No passwords, session tokens or password hashes are retained in evidence.

## AC-11-01 — 1,000-request p95 list latency

`node test/performance/list-latency.cjs` created exactly 1,000 synthetic requests across two Requesters and two Reviewers, seven workflow states and four categories. It measured ten authorized role/scope/filter scenarios separately, with 20 warm-ups and 100 samples each; setup, fixture creation, authentication and warm-ups are excluded from timings. Raw samples, p50/p95/max, dataset distribution, CPU/RAM, OS, Node and PostgreSQL versions are in [`list-latency.json`](list-latency.json). Every scenario passed the **p95 < 500 ms** target. The slowest scenario p95 was **144.18 ms** and its max sample was **303.52 ms**.

This measures the loopback API and local PostgreSQL on the recorded Windows machine; it is not a production or GCP latency claim.

## AC-11-02 — form errors, input retention, busy state and conflicts

`test/browser/f11-forms.spec.ts` checks sign-in failure, all four create-field validation errors, returned-edit validation, retained values, a disabled Save button during a pending request, a simulated HTTP 409, explicit refresh to the latest stored values, and a successful retry. Existing `test/browser/filters.spec.ts` checks invalid date fields, retained filter values, a failed list read and retry. The Playwright run passed all **8** browser tests.

The 409 path exposed and fixed a UI issue: after refreshing the stale record, the editor now clears its conflict lock and displays the current saved values so the user can make and save a fresh edit.

## AC-11-03 — domain, security, persistence and regression checks

`test/requests.test.cjs` exercises whitespace-only title/justification, an invalid category, zero/negative amount, excess decimal places, amounts beyond the range and scientific notation, and unchanged request count on invalid creates. It also accepts the inclusive maximum amount `9999999999.99`, denies a self-claim without mutation, and races approve against reject, requiring one success, one 409 and one terminal history event.

`test/self-review-guard.test.cjs` exercises the route's self-decision guard with a test double and asserts no history write. The actual PostgreSQL CHECK constraint independently rejects a same-requester/reviewer row, so the malformed route state is not representable in normal persisted data.

## AC-11-03 — actual server process restart

`node test/persistence/process-restart.cjs` starts the API as a separate OS process, reads a saved Approved request and all six history entries, stops that process, starts a new process against the same PostgreSQL database, and compares the full requester-visible JSON. [`process-restart.json`](process-restart.json) records distinct process IDs and identical before/after SHA-256 digests.

`node test/security/password-audit.cjs` audits the four synthetic seeded accounts without printing hashes: all four are bcrypt hashes with unique salts, the schema has no plaintext-password column, and a synthetic sensitive error marker does not enter the controlled error log. The existing `test/auth.test.cjs` asserts the login and `/api/auth/me` public response contains only `id`, `username` and `role`. Sanitized output is in [`password-log-audit.json`](password-log-audit.json).

## Final integrated checks

The final run on the issue branch completed with `npm test`: build succeeded; **41 passed, 0 failed, 0 skipped**. `npm run test:e2e -- --reporter=line` completed with **8 passed**. The Docker image `approvals:f11-issue114` built successfully; the build output is in [`docker-build.log`](docker-build.log). The production dependency prune printed an npm audit notice reporting four high-severity vulnerabilities; this issue did not change dependencies or claim those findings were remediated.

These checks used the reviewed F-09 main source commit listed above plus the issue branch changes. Logs and generated measurements are retained beside this file.

## Teammate clean-clone verification (Kittakorn)

Kittakorn independently cloned `feat/f11-verification` at `e9fb9c32b2e5563a8b353650391dbbd4f31e0946` on macOS 13.7.8 (`x86_64`, Node `v24.14.0`, PostgreSQL 14) and executed the README setup and test steps. See [`clean-clone-kittakorn.md`](clean-clone-kittakorn.md) for exact commands and outputs.

- **Passed:** fresh database setup (`approvals` and `approvals_test`), `.env` setup, `npm ci`, `npx prisma generate`, `npx prisma migrate deploy` (7 migrations), `npx prisma db seed`, `npm run build`, `npm start` + `/api/health` and `/api/auth/{login,me,logout}` HTTP 200 checks, and `npm test` (**41 passed, 0 failed, 0 skipped**).
- **Failed / Blocked on macOS 13.7.8:** `npx playwright install chromium` exited 1 (`ERROR: Playwright does not support chromium on mac13` under `@playwright/test@1.65.0`), so `npm run test:e2e -- --reporter=line` failed **8/8** at browser launch (`chromium_headless_shell-1254` missing). Clean-clone Playwright execution remains unverified on `mac13` and requires a supported OS/container (macOS 14+, Linux/Docker, or Windows).
