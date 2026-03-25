# Numeo QA Challenge — My Solution

This is my submission for the Numeo QA Engineering Challenge. I built the demo system from scratch and wrote a full test automation suite around it.

## What's inside

**Backend** — Express.js API with JWT auth and CRUD for a simple task manager. There's a flaky middleware baked in that randomly delays responses and throws 500s to mimic real-world conditions. It's toggleable via env vars so tests stay deterministic.

**Frontend** — React + Vite. Login screen, task list with create/edit/delete. Nothing fancy, just enough to have real user flows to test against.

**Tests** — 50 total, all Playwright:
- 30 API tests (auth, CRUD, validation, edge cases)
- 20 E2E browser tests (login flow, full CRUD lifecycle, error handling)

## Running it

```bash
# install everything
npm install
cd backend && npm install && cd ..
cd frontend && npm install && cd ..
npx playwright install chromium

# run all tests
npx playwright test

# or separately
npx playwright test --project=api
npx playwright test --project=e2e
```

## How I handled flakiness

The backend has intentional flaky behavior (random delays up to 2s, ~10% failure rate). For tests, I disable it via `FLAKY_ENABLED=false` in the Playwright config so results are reliable. The test helper (`ApiClient`) still has a retry wrapper built in for cases where you'd want to test with flakiness on.

No hard sleeps anywhere — everything uses Playwright's built-in waiting (`waitFor`, `toBeVisible`, etc).

## Observability

- Screenshots on failure (automatic)
- Traces and video on first retry
- Backend logs every request as structured JSON (method, path, status, duration)
- Tests are grouped by feature with descriptive names so failures are obvious

## CI

GitHub Actions runs both API and E2E suites on every push/PR. Test reports and artifacts get uploaded automatically. Retries are set to 2 in CI to handle any transient issues.

## Trade-offs and assumptions

- Used in-memory storage instead of a real DB — keeps setup simple, tests fast. Each test resets the store via a `/api/test/reset` endpoint.
- Went with Playwright for both API and E2E tests to keep one framework. Could've used Jest + supertest for API tests but didn't see enough benefit to justify the extra dependency.
- Frontend is minimal on purpose. The goal was testable flows, not a polished UI.
- Test data is created fresh in each test (`beforeEach` reset) rather than using shared fixtures. Slower but way more reliable.

## Project structure

```
backend/          Express API (auth, tasks CRUD, flaky middleware)
frontend/         React app (login, task management)
tests/
  api/            API test specs
  e2e/            Browser test specs
  helpers/        Shared utilities (ApiClient, page helpers)
playwright.config.js
.github/workflows/ci.yml
```
