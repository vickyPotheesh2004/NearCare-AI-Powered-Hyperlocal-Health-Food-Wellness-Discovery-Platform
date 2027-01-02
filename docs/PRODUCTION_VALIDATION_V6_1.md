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

Deployment and public browser acceptance are performed after this document is
committed. Any check not actually run is reported as `NOT_RUN`; no provider data
or benchmark is fabricated.
