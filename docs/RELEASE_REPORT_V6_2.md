# NearCare V6.2 release report

## Status

V6.2 is locally verified and not deployed. The supplied handoff authorized
implementation but required explicit rollout authorization before commit, push,
or hosting changes.

## Implemented

- Process-local UTC daily provider-attempt budget shared across adapters and
  retries, with bounded concurrency and structured 429 exhaustion.
- Parser parity for kilometres/kilometers, metres/meters, decimals, and bounds.
- Named search locations are rejected unless the committed origin explicitly
  matches the named location.
- Zero-distance nearest sorting is preserved; missing distances sort last.
- Open-now requests keep results visible when provider hours are unknown and
  show an explicit limitation warning.
- Late GPS callbacks are ignored after cleanup.
- Origin changes abort stale search/geocode work and clear old result state.
- External website links are restricted to HTTP(S).
- Broad food/wellness metadata is no longer displayed as a verified category.

## Validation

- Ruff: PASS.
- Backend pytest: PASS — 28 tests.
- Frontend typecheck: PASS.
- Frontend ESLint: PASS.
- Frontend Vitest: PASS — 4 files, 13 tests.
- Frontend build: PASS; MapLibre worker emitted at 506.83 kB.
- `git diff --check`: PASS.
- Credential scan: PASS; `.env.example` remains the only tracked env template.

## Not run

- V6.2 production deployment.
- Isolated browser network-interception retry test.
- Fresh pinned clean-install reproduction.

No credentials, private locations, provider results, or performance claims are
included in this report.
