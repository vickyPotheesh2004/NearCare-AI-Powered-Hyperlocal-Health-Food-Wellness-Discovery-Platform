# NearCare V4 — Regression Test Report

## Automated checks

| Check | Result |
|---|---|
| Backend Ruff | PASS |
| Backend pytest | PASS — 13 passed |
| Frontend typecheck | PASS |
| Frontend ESLint | PASS |
| Frontend Vitest | PASS — 4 tests in 3 files |
| Frontend production build | PASS |
| Clean isolated dependency install/build | PASS |
| `git diff --check` | PENDING final audit |
| Secret/environment scan | PENDING final audit |

## Worker-specific evidence

The production bundle contains `maplibre-gl-worker-CLgqgpg1.mjs` at 506,836 bytes, and the MapView chunk references the emitted worker URL. This proves bundling and URL wiring, not successful rendering on a restricted production origin.

## Browser checks

The local Vite production preview showed one `.map-host` and one nonzero canvas. The Geoapify map did not reach ready state because the browser-visible map key is origin-restricted and localhost is not an allowed origin. Public production browser validation remains NOT_RUN against the repaired code because deployment was not authorized.

## Known unverified scenarios

StrictMode, retry recovery after a real worker failure, visible roads/labels, vector tiles, markers, and mobile map visibility require an authorized deployed build or a browser key that permits the local test origin. They are not marked PASS from unit tests alone.
