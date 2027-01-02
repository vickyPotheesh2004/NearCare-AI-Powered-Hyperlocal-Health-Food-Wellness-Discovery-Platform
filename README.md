# NearCare

NearCare is a light-only responsive prototype for discovering real nearby
healthcare, pharmacy, food, and wellness businesses. It uses explicit provider
configuration and never enables fixture data as live results.

## Current status

The application includes a FastAPI contract, deterministic intent parser,
Geoapify adapter, server-side reverse geocoding, strict provider-category
filtering, typed React UI, bounded map/results layout, map error recovery, and
tests. Live provider search requires an authorized server-side provider key.
Google mode remains gated until its field mask and key are explicitly probed.

## Structure

- `backend/` — FastAPI, Pydantic schemas, provider adapters, domain services, tests.
- `frontend/` — React + TypeScript + Vite + Tailwind-compatible UI.
- `docs/` — provider, decision, test, and performance evidence.

## Windows setup

From the repository root:

```powershell
py -3.11 -m venv backend\.venv
backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
Copy-Item .env.example .env
```

Set exactly one authorized provider key in `.env` before live calls:

- `GEOAPIFY_API_KEY` for the Geoapify + permitted MapLibre/list mode.
- `GOOGLE_MAPS_REST_API_KEY` only after Google access and field policy are verified.

Start the API:

```powershell
backend\.venv\Scripts\python.exe -m uvicorn app.main:app --app-dir backend --reload --port 8000
```

In a second terminal:

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Because this Windows workspace path contains an ampersand, Windows npm shims
may misparse the path. If a local npm command reports that `Wellness` is not a
command, create a temporary drive alias and run the frontend from it:

```powershell
subst N: "D:\temp project\NearCare — AI-Powered Hyperlocal Health, Food & Wellness Discovery Platform"
N:
cd N:\frontend
npm.cmd ci
npm.cmd run dev
# after stopping the dev server:
subst N: /D
```

Open `http://localhost:5173`. The backend health endpoint is
`http://localhost:8000/api/v1/health`.

## Validation commands

```powershell
backend\.venv\Scripts\python.exe -m pytest backend\tests -q
backend\.venv\Scripts\python.exe -m ruff check backend
cd frontend
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
npm.cmd test
```

These commands do not call a provider. Live smoke tests must be run separately,
within the authorized quota, and recorded in `docs/PROVIDER_PROBES.md`.

## Environment variables

Backend keys remain server-side. `VITE_*` values are public browser settings;
never put REST or OpenRouter secrets in them.

See `.env.example` for the complete variable-name list.

## Production repair notes

- GPS coordinates are used immediately for search; the location input is then
  replaced asynchronously with the provider-returned reverse-geocoded address.
- Pharmacy results are shown only when Geoapify metadata verifies
  `healthcare.pharmacy`; unsupported provider rows are excluded with a warning.
- The results panel scrolls independently from the bounded map panel.
- Map style failures show a retry state and never hide the live result list.
- Request logs contain method, path, status, duration, and a request ID only;
  they do not contain provider keys, request bodies, precise coordinates, or
  raw provider payloads.

See `docs/PRODUCTION_FIX_REPORT.md` and `docs/PRODUCTION_VALIDATION.md` for
the evidence and remaining deployment checks.

The V3 map lifecycle repair is documented in `docs/ROOT_CAUSE_ANALYSIS_V3.md`,
`docs/MAP_LIFECYCLE_ARCHITECTURE.md`, and
`docs/PRODUCTION_VALIDATION_V3.md`. The map canvas remains mounted while live
results are empty or a map error is displayed; overlays communicate the state
and retry keeps the same host container.

V4 adds package-native MapLibre worker URL configuration in
`frontend/src/mapWorker.ts` and the Vite/Vercel build contract in
`frontend/vercel.json`. See `docs/MAP_WORKER_ARCHITECTURE.md`,
`docs/VERCEL_BUILD_CONFIGURATION.md`, and
`docs/PRODUCTION_VALIDATION_V4.md`. The worker is emitted by the production
build, but public basemap rendering is not claimed until the repaired build is
deployed and verified on the authorized origin.

V5 production deployment evidence is recorded in
`docs/DEPLOYMENT_REPORT_V5.md`, `docs/PRODUCTION_VALIDATION_V5.md`, and
`docs/RELEASE_CHECKLIST_V5.md`. The current public deployment includes the
MapLibre worker repair and strict pharmacy classification. If the provider does
not verify a pharmacy category, NearCare reports an empty result with a warning
instead of inventing a category.

## Honest limitations in this checkpoint

- No provider credential is present in the repository or chat, so live data is
  not claimed until a local key is configured and probed.
- Google Places is intentionally gated pending an authorized live field-mask
  probe.
- The current map panel is a safe list-preserving fallback surface; provider
  map style configuration and actual map rendering must be verified before
  claiming full map-provider completion.
- Hours and ratings remain unknown unless returned by the selected provider.

## V6 local stabilization checkpoint

V6 repairs exact, order-independent Geoapify pharmacy evidence, stable provider-ID
deduplication, non-blocking empty-result map messaging, controlled failed-map
initialization, and honest manual-pin accuracy handling. Local release gates pass:
backend Ruff, 22 backend tests, frontend typecheck, ESLint, 4 Vitest tests,
production build, and `git diff --check`. V6 has not been committed, pushed, or
deployed in this checkpoint; see `docs/RELEASE_CHECKLIST_V6.md` for the remaining
authorized production and browser-validation gates.

V6.1 adds deterministic search-intent synchronization. Typed categories and
radii override stale controls, conflicting categories are rejected, and
category-chip selection rewrites misleading query text. See
`docs/PRODUCTION_VALIDATION_V6_1.md` for the release evidence.

V6.2 stabilization adds process-local provider attempt budgeting, safer
location/search generations, unit-parity validation, explicit unknown-hours
handling, zero-distance sorting, safe external-link rendering, and conservative
unverified category display. See `docs/RELEASE_REPORT_V6_2.md`. Commit
`b7af097bc8d83341395a9e1e6a88b31569e44caf` is deployed through the existing
GitHub/Vercel flow, with the public frontend at
`https://nearcare-tawny.vercel.app/`. The existing Render backend health
endpoint returns HTTP 200. Forced browser network interception for map retry
recovery remains NOT_RUN because it is not exposed by the connected browser
surface.
