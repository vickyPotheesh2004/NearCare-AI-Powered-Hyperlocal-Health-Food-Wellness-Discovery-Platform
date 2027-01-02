# NearCare V6 release checklist

- [x] NearCare-only scope preserved.
- [x] Baseline was clean; existing changes preserved.
- [x] Exact pharmacy membership implemented independent of array order.
- [x] Malformed category metadata safely excluded.
- [x] Duplicate provider IDs deduplicated after validation.
- [x] Empty-result map overlay made non-blocking.
- [x] Failed map initialization no longer loops through ResizeObserver.
- [x] Manual pin path no longer fabricates accuracy.
- [x] Backend Ruff passed.
- [x] Backend pytest passed: 22 tests.
- [x] Frontend typecheck, lint, Vitest, and production build passed.
- [x] `git diff --check` passed.
- [ ] V6 commit/push: pending explicit rollout authorization.
- [ ] V6 Render deployment: NOT_RUN.
- [ ] V6 Vercel deployment: NOT_RUN.
- [ ] V6 real-browser mobile viewport validation: NOT_RUN.
- [ ] V6 intercepted map retry recovery: NOT_RUN.

Current readiness: `LOCAL_VERIFIED` for implementation and automated gates; production acceptance remains pending authorized rollout and browser checks.
