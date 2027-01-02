# NearCare V6 release checklist

- [x] NearCare-only scope preserved.
- [x] Existing changes preserved; baseline was clean.
- [x] Exact pharmacy category membership implemented.
- [x] Malformed category metadata safely excluded.
- [x] Duplicate provider IDs deduplicated after validation.
- [x] Empty-result map overlay made non-blocking.
- [x] Failed map initialization no longer loops through ResizeObserver.
- [x] Manual pin path no longer fabricates accuracy.
- [x] Backend Ruff passed.
- [x] Backend pytest passed: 22 tests.
- [x] Frontend typecheck passed.
- [x] Frontend lint passed.
- [x] Frontend Vitest passed: 4 tests.
- [x] Frontend production build passed and emitted MapLibre worker.
- [x] `git diff --check` passed.
- [ ] V6 commit/push: pending user authorization for rollout.
- [ ] V6 Render deployment: not run.
- [ ] V6 Vercel deployment: not run.
- [ ] V6 real-browser mobile viewport validation: not run.
- [ ] V6 intercepted map retry recovery: not run.

Current honest readiness: `LOCAL_VERIFIED` for implementation and automated gates; production readiness remains pending the authorized release and browser acceptance checks.
