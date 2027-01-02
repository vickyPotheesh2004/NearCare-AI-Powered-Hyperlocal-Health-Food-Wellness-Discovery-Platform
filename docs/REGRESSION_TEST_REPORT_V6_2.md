# NearCare V6.2 regression test report

## Backend

`python -m ruff check N:\backend` — PASS.

`python -m pytest N:\backend\tests -q` — PASS, 28 tests.

Added or retained coverage for:

- Shared provider attempt budget and retry counting.
- Budget exhaustion before outbound dispatch.
- `kilometres` radius parsing.
- Query category/radius precedence and conflicting categories.
- Pharmacy exact membership, malformed metadata, and deduplication.
- Zero-distance sorting and explicit unknown-provider behavior.

## Frontend

- `npm.cmd run typecheck` — PASS.
- `npm.cmd run lint` — PASS.
- `npm.cmd test -- --run` — PASS, 4 files and 13 tests.
- `npm.cmd run build` — PASS.

The real-browser map failure/retry interception test was not run because the
available browser surface did not expose request interception. It remains
`NOT_RUN`, not PASS.
