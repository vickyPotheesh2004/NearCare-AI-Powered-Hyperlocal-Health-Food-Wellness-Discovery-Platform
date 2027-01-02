# NearCare V6 regression report

## Automated evidence

| Gate | Result | Evidence |
|---|---|---|
| Backend Ruff | PASS | `All checks passed!` |
| Backend pytest | PASS | `22 passed in 3.41s` |
| Frontend typecheck | PASS | `npm.cmd run typecheck` |
| Frontend ESLint | PASS | `npm.cmd run lint` |
| Frontend Vitest | PASS | 3 files, 4 tests |
| Frontend production build | PASS | Vite 8.4.6; worker emitted |
| Git diff check | PASS | no whitespace errors |

## New coverage

- Pharmacy category order invariance.
- Missing and malformed category metadata.
- Duplicate provider IDs.
- Exact pharmacy evidence retention.

Real-browser mobile viewport and intercepted retry recovery remain separate acceptance checks and are not claimed here.
