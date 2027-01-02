# NearCare V6.1 production validation

## Root cause

The frontend submitted stale chip state together with a newer typed query, and
the backend previously gave explicit category and radius priority over query
intent. For example, `pharmacies within 10 km` could be submitted with
`hospital` and `2000` from older controls.

## Correction

- Typed category and radius override stale controls.
- Conflicting category names are rejected explicitly.
- Category chips rewrite conflicting query text while preserving radius.
- Synchronization state updates are guarded against duplicate searches.
- Backend parsing applies the same precedence and rejects invalid radii.
- Abort and sequence guards remain in place for stale responses.

## Automated evidence

| Gate | Result |
|---|---|
| Backend Ruff | PASS |
| Backend pytest | PASS — 25 tests |
| Frontend typecheck | PASS |
| Frontend ESLint | PASS |
| Frontend Vitest | PASS — 4 files, 13 tests |
| Frontend production build | PASS |
| MapLibre worker asset | PASS — 506.83 kB emitted |
| `git diff --check` | PASS |

## Deployment and browser status

- Git commit: `ccf4f59e16174e029fff962a44b33008a3d2c76a`.
- GitHub Actions: PASS, run `53284544788`.
- Vercel: PASS, production deployment Ready and current; existing alias retained.
- Render health: PASS, HTTP 200 at `/api/v1/health`.
- Public API search: PASS; `pharmacies within 10 km` with a public Bengaluru
  test location returned effective category `pharmacy`, radius `10000`, 20 live
  results, and all sampled categories `pharmacy`.
- Public browser: PASS; manual location resolution, Pharmacy chip/query state,
  20 live pharmacy cards, map markers, basemap controls, and attribution were
  visible.
- Responsive browser: PASS for 360x800, 390x844, 768x1024, and 1440x900;
  measured document scroll width equaled client width at each viewport.
- Map retry interception: NOT_RUN; the connected browser surface did not expose
  request interception. No public failure was induced.
- Console: non-fatal provider style-image warnings remain (for example
  `atm_11`, `office_11`, and `gate_11`); no map initialization error was seen.

No provider data, address, accuracy, or benchmark was fabricated. The exact
Render source revision was not exposed by the public health endpoint.
