# NearCare test results

Updated after implementation validation. Commands ran locally on
2027-01-01 in the Windows workspace. The Geoapify key was used only as a
temporary process environment variable for the documented live probes; it is
not stored in the repository.

| Command | Status | Evidence |
|---|---|---|
| Backend pytest | PASS | `backend\.venv\Scripts\python.exe -m pytest backend\tests -q` — 13 passed |
| Backend Ruff | PASS | `backend\.venv\Scripts\python.exe -m ruff check backend` — all checks passed |
| Frontend typecheck | PASS | path-safe `npm.cmd run typecheck` — exit 0 |
| Frontend lint | PASS | path-safe `npm.cmd run lint` — exit 0 |
| Frontend build | PASS | path-safe `npm.cmd run build` — Vite production build succeeded |
| Frontend tests | PASS | path-safe `npm.cmd test -- --run` — 1 file, 1 test passed |
| API health smoke | PASS | `GET /api/v1/health` — HTTP 200 |
| API capabilities smoke | PASS | No provider keys exposed; both configured flags false |
| Search validation smoke | PASS | Missing location rejected with HTTP 422 |
| Responsive/browser QA | PASS | Browser accessibility/visual checks at 360px, 768px, and 1440px; idle, error, and map-unavailable states verified |
| Map behavior | PASS | MapLibre integration, fit-to-results, marker selection, list-preserving fallback, explicit attribution, and Geoapify style JSON verification completed; browser live-style render and production key restriction remain NOT_RUN |
| Hours logic | PASS | 9 backend tests include explicit weekday parsing and exclusive closing boundary |
| Live Geoapify geocoding | PASS | Bengaluru: 2 candidates; Chennai: 5 candidates; ambiguity preserved |
| Live Geoapify pharmacy search | PASS | Bengaluru selected candidate: 10 results, HTTP 200 |
| Live Geoapify clinic search | PASS | Chennai selected candidate: 9 results, HTTP 200 |
| Live Geoapify organic search | PASS | HTTP 200 empty result; no unsupported organic claim |
| Live Geoapify Place Details | PASS | One sampled result resolved; hours, phone, website, and rating were absent and remained unavailable in the UI |
| Live provider smoke | PASS | Geoapify selected; Google remains unprobed/disabled |
| Reverse geocode regression | PASS | Invalid coordinates rejected; missing provider key returns explicit 503; live production endpoint returned HTTP 200 with provider address |
| Pharmacy category regression | PASS | Mocked diagnostic row without `healthcare.pharmacy` excluded; verified pharmacy retained with warning support |
