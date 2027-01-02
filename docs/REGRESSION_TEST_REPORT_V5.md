# NearCare V5 — Regression Test Report

## Automated

- Backend Ruff: PASS.
- Backend pytest: PASS — 14 passed.
- FastAPI import: PASS.
- Frontend typecheck: PASS.
- Frontend ESLint: PASS.
- Frontend Vitest: PASS — 4 tests in 3 files.
- Frontend production build: PASS.
- Worker asset: PASS — 506,836 bytes.
- GitHub Actions CI: PASS for `b07a55f`.
- Secret scan: PASS; no runtime environment file or credential hit staged.

## Production browser

- Initial map with zero results: PASS.
- Public worker execution and basemap rendering: PASS.
- Live pharmacy search and business markers: PASS before strict filter rollout.
- Strict pharmacy zero-result warning: PASS after `cead17d` rollout.
- Browser GPS and address resolution: PASS; 89 m displayed.
- Retry/error path: NOT_RUN against a forced production fault.
- Mobile visual override: NOT_RUN; connected browser did not apply the temporary viewport override.

No test result is inferred from a build alone.
