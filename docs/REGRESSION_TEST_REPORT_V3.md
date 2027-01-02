# NearCare V3 regression test report

## Executed

- Backend Ruff: PASS.
- Backend pytest: PASS — 13 tests.
- Frontend typecheck: PASS.
- Frontend ESLint: PASS.
- Frontend Vitest: PASS — 3 files, 4 tests.
- Frontend production build: PASS.
- `git diff --check`: PASS.

The existing frontend tests cover map URL validation, location accuracy
classification, and better-reading selection. Backend tests cover reverse
geocode validation, provider absence and strict pharmacy filtering.

## V3 browser scenarios

The following scenarios are implemented by the persistent-container lifecycle but
were not all exercised in a real browser against the newly built local bundle:

1. Initial mount with zero places: PASS in local Vite browser smoke; the map host and `Map of nearby results` container were present while the configuration overlay was shown.
2. Zero-to-many places: structurally repaired; browser run pending.
3. Many-to-zero places: overlay remains mounted; browser run pending.
4. Constructor failure and retry: guarded in code; browser run pending.
5. Recoverable post-load resource error: degraded overlay path implemented.
6. StrictMode cleanup: effect cleanup is idempotent by reference ownership.
7. Marker ownership: business/user/pending references are separate.
8. Mobile hidden-to-visible resize: ResizeObserver path implemented.
9. GPS timeout and stale reverse geocoding: covered by existing location logic.
10. Pharmacy filtering: automated backend fixture passes.

No browser result is claimed as passed unless it is run against the repaired
bundle.
