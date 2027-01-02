# NearCare V6.2 release report

## Status

V6.2 is locally verified and deployed to the existing production infrastructure.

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

## Deployment evidence

- Commit pushed to `main`: `b7af097bc8d83341395a9e1e6a88b31569e44caf`.
- GitHub Actions run `53292160550`: success.
- Existing Vercel project: production deployment Ready; public alias retained:
  `https://nearcare-tawny.vercel.app/`.
- Existing Render service: `/api/v1/health` returned HTTP 200 after the
  deployment window.
- Production browser: mounted non-zero MapLibre canvas, rendered Geoapify roads
  and labels, and live business markers were observed.
- Live Bengaluru pharmacy smoke test: records without exact
  `healthcare.pharmacy` evidence are excluded. `Anand Diagnostic Laboratory`
  was retained because the live provider record explicitly returned that exact
  evidence; name alone is not used for classification.

## Not run

- Isolated browser network-interception retry test.
- Fresh pinned clean-install reproduction.

The retry test was not available because the connected browser surface did not
expose request interception. This is not represented as a pass.

No credentials, private locations, provider results, or performance claims are
included in this report.
