# NearCare V5 — Production Validation

## Status matrix

| Area | Status | Evidence |
|---|---|---|
| GitHub main | PASS | `cead17d` is pushed to `main`. |
| GitHub CI | PASS | GitHub Actions run for `b07a55f` completed successfully. |
| Vercel build | PASS | Existing project deployed with `frontend` root and `npm ci --include=dev`. |
| Render backend | PASS | `cead17d` deployment reached succeeded/live. |
| MapLibre worker | PASS | Public map loaded without worker failure. |
| Basemap | PASS | Public browser screenshot showed Geoapify map roads and labels. |
| Pharmacy filtering | PASS | Public API returned `empty`, zero diagnostic rows, and an exclusion warning. |
| Reverse geocoding | PASS | Manual location selection returned a provider address. |
| Browser GPS | PASS | Actual browser reading displayed 89 m accuracy; no fabricated precision. |
| Responsive layout | PASS / LIMITED | Desktop production layout verified; mobile breakpoint code remains in place, but the connected browser did not apply the requested viewport override for a visual mobile pass. |
| Console | PASS with warnings | No errors; three non-fatal missing Geoapify style-image warnings. |

## Performance measurements

Measured from the local PowerShell host against the public services; warm/cold state was not controlled:

- Health: `n=5`, samples `720, 398, 420, 298, 290 ms`, p50 `398 ms`, p95 `720 ms`.
- Pharmacy search: `n=3`, samples `1215, 906, 1082 ms`, p50 `1082 ms`, p95 `1215 ms`.
- Map initialization duration: UNKNOWN; not instrumented with a timestamp in the application.

These are observed request timings, not guarantees.

## Provider limitation

The final strict pharmacy query returned no places because the sampled Geoapify rows did not have `healthcare.pharmacy` as their primary verified category. NearCare reports that limitation instead of relabeling diagnostic or broad health-and-beauty rows as pharmacies.
