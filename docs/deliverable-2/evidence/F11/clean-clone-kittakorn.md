# Kittakorn Clean-Clone README Setup and Test Record

- **Tester:** Kittakorn (`Kittakorn-P`)
- **Date:** 9 December 2026
- **Source Branch & Tested Commit:** `feat/f11-verification` at `e9fb9c32b2e5563a8b353650391dbbd4f31e0946` (PR #118)
- **Environment:** macOS 13.7.8 (Build `22H730`, `x86_64`), Node `v24.14.0`, npm `11.9.0`, PostgreSQL 14 (`postgresql@14`)

## 1. Clean-clone setup and database migration/seed

```sh
git clone --branch feat/f11-verification https://github.com/Lathapol/sprint-group-work.git sprint-group-work-clean-kittakorn
git -C sprint-group-work-clean-kittakorn rev-parse HEAD
# e9fb9c32b2e5563a8b353650391dbbd4f31e0946

psql -U <local-user> -d postgres -c "DROP DATABASE IF EXISTS approvals;" -c "DROP DATABASE IF EXISTS approvals_test;" -c "CREATE DATABASE approvals;" -c "CREATE DATABASE approvals_test;"
# Created fresh empty databases: approvals, approvals_test
```

Configured `.env` from `.env.example` (kept untracked via `.gitignore`) with local `DATABASE_URL=postgresql://<local-user>@localhost:5432/approvals` and a disposable synthetic `SEED_PASSWORD`.

```sh
npm ci
# added 170 packages, and audited 171 packages in 54s (exit 0; 4 high severity vulnerabilities reported)

npx prisma generate
# ✔ Generated Prisma Client (v6.19.3) to ./node_modules/@prisma/client in 214ms (exit 0)

npx prisma migrate deploy
# 7 migrations found in prisma/migrations; All migrations have been successfully applied. (exit 0)

npx prisma db seed
# 🌱  The seed command has been executed. (exit 0)
```

## 2. Build and authentication API checks

```sh
npm run build
# tsc && tsc -p tsconfig.web.json && vite build -> ✓ built in 1.84s (exit 0)

npm start
# API listening on port 3000

curl -sS -w "\nHTTP %{http_code}\n" http://localhost:3000/api/health
# {"data":{"status":"ok"}} / HTTP 200

curl -sS -c /tmp/kittakorn_cookies.txt -w "\nHTTP %{http_code}\n" -H "Content-Type: application/json" -d '{"username":"requester1","password":"<disposable-synthetic-password>"}' http://localhost:3000/api/auth/login
# {"data":{"id":1,"username":"requester1","role":"REQUESTER"}} / HTTP 200

curl -sS -b /tmp/kittakorn_cookies.txt -w "\nHTTP %{http_code}\n" http://localhost:3000/api/auth/me
# {"data":{"id":1,"username":"requester1","role":"REQUESTER"}} / HTTP 200

curl -sS -b /tmp/kittakorn_cookies.txt -w "\nHTTP %{http_code}\n" -H "Content-Type: application/json" -d '{}' http://localhost:3000/api/auth/logout
# {"data":{"loggedOut":true}} / HTTP 200
```

Stopped the local API process before running automated test suites so ports `3000` and `4173` were free.

## 3. Automated API/DB regression (`npm test`)

```sh
DATABASE_URL=postgresql://<local-user>@localhost:5432/approvals_test npx prisma migrate deploy
# 7 migrations found; All migrations have been successfully applied. (exit 0)

DATABASE_URL=postgresql://<local-user>@localhost:5432/approvals_test SEED_PASSWORD=<disposable-synthetic-password> npx prisma db seed
# 🌱  The seed command has been executed. (exit 0)

TEST_DATABASE_URL=postgresql://<local-user>@localhost:5432/approvals_test npm test
```

Result (`exit 0`):
- `npm run build`: succeeded (`✓ built in 648ms`)
- `node --test test/*.test.cjs`:
  - `tests 41`
  - `pass 41`
  - `fail 0`
  - `cancelled 0`
  - `skipped 0`
  - `todo 0`
  - `duration_ms 12840.641326`

## 4. Playwright browser setup and E2E suite (`npm run test:e2e`)

```sh
npx playwright install chromium
```

Result (`exit 1`):
```text
Failed to install browsers
Error: ERROR: Playwright does not support chromium on mac13
```

`@playwright/test` `1.65.0` does not support installing Chromium on `macOS 13.7.8` (`mac13`, `x86_64`). Running the E2E suite nonetheless to record the exact failure:

```sh
TEST_DATABASE_URL=postgresql://<local-user>@localhost:5432/approvals_test SEED_PASSWORD=<disposable-synthetic-password> npm run test:e2e -- --reporter=line
```

Result (`exit 1`):
- `8 failed` (`filters.spec.ts`, `f11-forms.spec.ts`, `history.spec.ts`, `returns.spec.ts`, `second-approval.spec.ts`, `summary.spec.ts`, `withdrawal.spec.ts`, `workflow.spec.ts`)
- Every test failed at `browserType.launch`: `Executable doesn't exist at /Users/DBsNICE/Library/Caches/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-mac-x64/chrome-headless-shell`.

## Summary

- **Passed from clean clone:** repository clone at `e9fb9c32b2e5563a8b353650391dbbd4f31e0946`, `.env` configuration, `npm ci`, `npx prisma generate`, `npx prisma migrate deploy` (7 migrations), `npx prisma db seed`, `npm run build`, `npm start` + `/api/health` and `/api/auth/{login,me,logout}` checks, and full `npm test` suite (**41 passed, 0 failed, 0 skipped**).
- **Blocked / Failed on macOS 13.7.8:** `npx playwright install chromium` and `npm run test:e2e` (**8 failed**) because `@playwright/test@1.65.0` does not support Chromium on `mac13`. Teammate browser E2E re-execution from a clean clone requires macOS 14+, Linux/Docker, or Windows.
