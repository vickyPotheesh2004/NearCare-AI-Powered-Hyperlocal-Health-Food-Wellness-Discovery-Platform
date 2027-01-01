# NearCare production repair validation

## Commands executed locally

| Check | Result |
|---|---|
| `backend\\.venv\\Scripts\\python.exe -m ruff check backend` | PASS — all checks passed |
| `backend\\.venv\\Scripts\\python.exe -m pytest backend\\tests -q` | PASS — 13 passed |
| `npm.cmd run typecheck` | PASS |
| `npm.cmd run lint` | PASS |
| `npm.cmd run build` | PASS — Vite production build succeeded |
| `npm.cmd test -- --run` | PASS — 1 file, 1 test passed |
| Production frontend HTTP smoke | PASS — HTTP 200 |
| Production backend health smoke | PASS — HTTP 200, `{"status":"ok","version":"0.1.0"}` |
| Git diff check | PASS before handoff |
| Secret scan | PASS — no credential value in tracked source/output |

## Regression evidence

- Invalid reverse-geocode coordinates return HTTP 422.
- Reverse geocoding without a configured server key returns an explicit HTTP 503 rather than exposing a provider error.
- A mocked provider response containing one diagnostic row and one verified pharmacy returns only the verified pharmacy and a filtering warning.
- Frontend reverse geocoding preserves the GPS coordinates while updating only the human-readable label.
- Obsolete reverse-geocode calls are aborted and sequence-guarded.
- Map errors render a retry state while preserving the result list.

## Remaining production verification

- `VITE_MAP_STYLE_URL` and its browser-key restrictions must be checked in the existing Vercel project; the browser key must never be the private backend key.
- The changed frontend/backend must be deployed through the existing Vercel/Render projects, then the GPS, map, pharmacy, and reverse-geocode flows must be re-tested at the production URLs.
- Geoapify may continue to omit hours and ratings. NearCare must keep showing those fields as unavailable when omitted.
- The Vite build emits a non-failing chunk-size warning for the lazily loaded MapLibre chunk; the main application bundle is split from the map chunk. This is a performance consideration, not a build failure.
