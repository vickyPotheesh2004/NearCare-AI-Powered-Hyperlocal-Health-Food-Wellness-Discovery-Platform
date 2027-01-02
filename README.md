# NearCare

NearCare is a light-only, responsive discovery prototype for finding real nearby
healthcare, pharmacy, food, and wellness businesses. It is a discovery tool,
not a medical diagnosis, emergency service, or substitute for professional care.

NearCare uses real provider data, preserves unknown fields as unavailable, and
does not create fake businesses, ratings, opening hours, reviews, addresses, or
medical claims.

## Submission status

| Area | Status | Evidence |
|---|---|---|
| NearCare scope | Complete | TopicPulse was not modified |
| Backend validation | PASS | Ruff and 28 pytest tests |
| Frontend validation | PASS | TypeScript, ESLint, 13 Vitest tests, production build |
| MapLibre worker | PASS | Package-native worker emitted: 506.83 kB |
| GitHub CI | PASS | Run 53292573899 |
| Production frontend | PASS | [nearcare-tawny.vercel.app](https://nearcare-tawny.vercel.app/) |
| Production backend health | PASS | [health endpoint](https://nearcare-api.onrender.com/api/v1/health) returned HTTP 200 |
| Production map | PASS | Real browser showed Geoapify roads, labels, canvas, controls, and business markers |
| Forced map failure/retry interception | NOT_RUN | Connected browser surface did not expose request interception |
| Overall readiness | PARTIALLY_READY | One browser-only failure-recovery check remains unexecuted |

Latest documentation commit: `54b677a38ee54324d60a1d78f3c7b04d1cf55041`.
The V6.2 implementation commit is `b7af097bc8d83341395a9e1e6a88b31569e44caf`.

## What the user can do

1. Choose a location with browser GPS or search for a public address.
2. Select a returned location candidate and confirm the search origin.
3. Type a natural-language request such as `pharmacies within 2 km`.
4. Use category chips for pharmacies, clinics, hospitals, healthy food, organic
   stores, or wellness.
5. Review real nearby results, distance, source attribution, available hours,
   available ratings, phone numbers, directions, and Google Maps links.
6. Pan and zoom the map, select a result, and keep the results list usable even
   when the map or provider metadata is unavailable.

## System architecture

NearCare is a modular monolith with typed service boundaries. The provider,
intent, search, location, and map modules can be extracted later, but they are
not deployed as independent microservices today.

```mermaid
flowchart LR
    U[User browser] --> UI[React + TypeScript UI]
    UI --> INT[Deterministic intent resolver]
    UI --> API[FastAPI API]
    API --> LOC[Location service]
    API --> SEARCH[Search service]
    SEARCH --> BUDGET[Provider budget + concurrency guard]
    LOC --> BUDGET
    BUDGET --> GEO[Geoapify adapter]
    GEO --> DATA[Provider response]
    DATA --> API
    API --> UI
    UI --> MAP[MapLibre map + Geoapify style]
```

### Repository layout

```text
NearCare/
├── backend/
│   ├── app/api/             HTTP routes and error envelopes
│   ├── app/core/            configuration, HTTP client, budget guard
│   ├── app/providers/       provider interfaces and Geoapify adapter
│   ├── app/services/        intent, search, hours, ranking, links
│   ├── app/schemas/         Pydantic request and response contracts
│   └── tests/               provider fixtures and service tests
├── frontend/
│   ├── src/App.tsx          authoritative UI/query state
│   ├── src/api.ts           typed backend client
│   ├── src/location.ts      GPS refinement and cancellation
│   ├── src/MapView.tsx      persistent MapLibre lifecycle and markers
│   ├── src/mapWorker.ts     package-native MapLibre worker URL
│   └── src/searchIntent.ts  frontend intent parity
├── docs/                    evidence, reports, decisions, and runbooks
└── .github/workflows/       CI without provider requests
```

## Search and intent flow

The typed query and selected category are resolved into one request. A recognized
category or radius in the query overrides stale controls. A category-chip click
rewrites conflicting query text so the UI does not silently submit contradictory
intent.

```mermaid
sequenceDiagram
    participant User
    participant UI as React UI
    participant Intent as Intent resolver
    participant API as FastAPI
    participant Provider as Geoapify
    User->>UI: Type query or select category
    UI->>Intent: query + category + radius + sort + open-now
    Intent-->>UI: resolved category, radius, qualifier
    UI->>API: one consistent search request
    API->>Intent: validate and normalize request
    API->>Provider: bounded async request
    Provider-->>API: provider records and metadata
    API-->>UI: normalized places, warnings, source, retrieved time
    UI-->>User: synchronized cards, markers, and state
```

Examples:

| Input | Stale selection | Resolved intent |
|---|---|---|
| `pharmacies within 10 km` | Hospitals | Pharmacy, 10 km |
| `hospitals near me` | Pharmacies | Hospital, configured default radius |
| `clinics within 2 km` | Wellness | Clinic, 2 km |
| `organic stores within 5 km` | Healthy food | Organic stores, 5 km |
| `pharmacy within 500 metres` | Clinics | Pharmacy, 500 m |

Out-of-order responses are ignored, obsolete requests are aborted when possible,
and location changes clear previous results before a new search can replace them.

## Location and reverse-geocoding flow

GPS coordinates are usable immediately. Reverse geocoding runs asynchronously and
does not block search. The address is provider-returned and may be approximate.
The displayed accuracy is the browser's real reported accuracy; the 32-metre
goal is best effort and is never fabricated.

```mermaid
stateDiagram-v2
    [*] --> NoLocation
    NoLocation --> RequestingGPS: Use my location
    RequestingGPS --> GPSAvailable: browser returns coordinates
    RequestingGPS --> LocationError: denied / timeout / unavailable
    GPSAvailable --> ResolvingAddress: reverse-geocode asynchronously
    ResolvingAddress --> ConfirmedOrigin: candidate selected or origin confirmed
    ResolvingAddress --> GPSAvailable: address unavailable
    NoLocation --> SearchingAddress: manual location search
    SearchingAddress --> CandidateList: provider candidates returned
    CandidateList --> ConfirmedOrigin: user selects candidate
    ConfirmedOrigin --> Searching: search uses confirmed coordinates
    LocationError --> NoLocation: retry or manual selection
```

Privacy rules:

- Precise coordinates and addresses are not persisted in diagnostic artifacts.
- Raw provider payloads and credentials are not logged.
- Backend keys remain server-side.
- Manual location and GPS-estimated location remain distinguishable.

## Map lifecycle

The map host remains mounted even with zero results. Loading, degraded, and error
states are overlays, not replacements for the map container. One MapLibre
instance is owned by each mounted `MapView` component and is disposed on cleanup.

```mermaid
stateDiagram-v2
    [*] --> Unconfigured
    Unconfigured --> Initializing: valid style URL + mounted host
    Initializing --> Loading: constructor succeeds
    Initializing --> Failed: constructor or timeout failure
    Loading --> Ready: style and map load
    Loading --> Degraded: recoverable tile/resource issue
    Loading --> Failed: fatal map error
    Degraded --> Ready: resources recover
    Failed --> Initializing: user clicks bounded Retry
    Ready --> Ready: search results or selection changes
    Ready --> Disposed: unmount
    Degraded --> Disposed: unmount
    Failed --> Disposed: unmount
    Disposed --> [*]
```

The production build configures the MapLibre worker from the installed package,
emits it as a separate Vite asset, and configures it before map construction.
Business markers, user-location markers, and accuracy geometry have independent
ownership.

## Provider and data rules

- Geoapify is the active provider for live search and reverse geocoding.
- Google Places mode remains gated until its access, field mask, and cost policy
  are explicitly verified.
- Pharmacy inclusion requires exact provider category membership
  `healthcare.pharmacy`; category array order is not trusted.
- A provider record named “Diagnostic Laboratory” is not automatically excluded
  if the provider explicitly supplies `healthcare.pharmacy` evidence. Name-only
  reclassification is prohibited.
- Hours, ratings, phone numbers, and operational status are displayed only when
  explicitly returned by the provider.
- Missing fields remain unavailable.
- Restricted provider content is not generically cached or rehosted.

## Environment variables

Create local environment files from the examples; never commit them.

### Backend

| Variable | Purpose |
|---|---|
| `GEOAPIFY_API_KEY` | Private server-side Geoapify key |
| `PLACES_PROVIDER` | Active provider selection |
| `CORS_ORIGINS` | Explicit allowed frontend origins |
| `APP_ENV` | Runtime environment label |
| `ENABLE_LLM` | Optional AI fallback flag; deterministic path is primary |
| `ENABLE_PROVIDER_CACHE` | Provider cache flag, subject to policy |
| `PROVIDER_DAILY_BUDGET` | Process-local outbound attempt budget |

### Frontend

| Variable | Purpose |
|---|---|
| `VITE_API_BASE_URL` | Public backend base URL |
| `VITE_MAP_STYLE_URL` | Browser-visible, origin-restricted Geoapify style URL |

Never put `GEOAPIFY_API_KEY` or another private REST key in a `VITE_*` variable.

## Windows setup

Run from the repository root. The path contains an ampersand, so use
`Set-Location -LiteralPath` when needed.

```powershell
$root = 'D:\temp project\NearCare — AI-Powered Hyperlocal Health, Food & Wellness Discovery Platform'
Set-Location -LiteralPath $root
py -3.11 -m venv backend\.venv
backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
Copy-Item .env.example .env
backend\.venv\Scripts\python.exe -m uvicorn app.main:app --app-dir backend --reload --port 8000
```

In a second PowerShell window:

```powershell
$root = 'D:\temp project\NearCare — AI-Powered Hyperlocal Health, Food & Wellness Discovery Platform'
$frontend = Join-Path $root 'frontend'
Set-Location -LiteralPath $frontend
npm.cmd ci
npm.cmd run dev
```

If npm misparses the path and reports that `Wellness` is not a command, use a
temporary drive alias only for local frontend commands:

```powershell
subst N: "D:\temp project\NearCare — AI-Powered Hyperlocal Health, Food & Wellness Discovery Platform"
N:
cd frontend
npm.cmd ci
npm.cmd run dev
# after stopping the dev server
subst N: /D
```

Open `http://localhost:5173`. The local API health endpoint is
`http://localhost:8000/api/v1/health`.

## Validation commands

```powershell
$root = 'D:\temp project\NearCare — AI-Powered Hyperlocal Health, Food & Wellness Discovery Platform'
Set-Location -LiteralPath $root
backend\.venv\Scripts\python.exe -m ruff check backend
backend\.venv\Scripts\python.exe -m pytest backend\tests -q
$frontend = Join-Path $root 'frontend'
Set-Location -LiteralPath $frontend
node (Join-Path $frontend 'node_modules\typescript\bin\tsc') --noEmit
node (Join-Path $frontend 'node_modules\eslint\bin\eslint.js') .
node (Join-Path $frontend 'node_modules\vitest\vitest.mjs') run
node (Join-Path $frontend 'node_modules\vite\bin\vite.js') build
Set-Location -LiteralPath $root
git diff --check
git status --short
```

The direct Node entry points avoid the Windows ampersand-path npm shim issue.
CI runs tests without provider requests. Live smoke tests must be run separately
within the authorized provider quota.

## Deployment architecture

```mermaid
flowchart TB
    DEV[Git push to main] --> CI[GitHub Actions]
    CI --> CHECKS[Backend + frontend checks]
    CHECKS --> VERCEL[Vercel: nearcare / frontend]
    DEV --> RENDER[Render: nearcare-api / backend]
    VERCEL --> PUBLIC[nearcare-tawny.vercel.app]
    RENDER --> APIURL[nearcare-api.onrender.com]
    PUBLIC --> APIURL
    APIURL --> GEO[Geoapify]
```

Deployment settings:

- Vercel root directory: `frontend`
- Vercel install command: `npm ci --include=dev`
- Vercel build command: `npm run build`
- Vercel output directory: `dist`
- Render root directory: `backend`
- Render start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- No new hosting project, paid service, Docker requirement, or billing action.

## Release and verification flow

```mermaid
flowchart LR
    A[Inspect] --> B[Run local gates]
    B --> C[Secret scan + diff check]
    C --> D[Commit and push]
    D --> E[GitHub CI]
    E --> F[Vercel / Render deployment]
    F --> G[HTTP health checks]
    G --> H[Real-browser map and search checks]
    H --> I{All mandatory checks?}
    I -->|Yes| J[Production verified]
    I -->|No| K[Partial readiness with explicit blocker]
```

## Current limitations

- The browser request-interception test for forced map failure and Retry recovery
  remains `NOT_RUN` because the connected browser surface did not expose that
  capability.
- A fresh isolated pinned dependency installation was not rerun in the final
  release cycle.
- Provider hours and ratings are frequently unavailable and remain explicitly
  unavailable when Geoapify does not return them.
- Render Free may have cold-start latency; no artificial keep-alive traffic is
  used.
- Browser GPS accuracy is device-dependent. NearCare displays the actual
  browser-reported value and does not guarantee 32 metres.

## Evidence documents

- [`docs/RELEASE_REPORT_V6_2.md`](docs/RELEASE_REPORT_V6_2.md)
- [`docs/REGRESSION_TEST_REPORT_V6_2.md`](docs/REGRESSION_TEST_REPORT_V6_2.md)
- [`docs/DEPLOYMENT_RUNBOOK.md`](docs/DEPLOYMENT_RUNBOOK.md)
- [`docs/MAP_LIFECYCLE_ARCHITECTURE.md`](docs/MAP_LIFECYCLE_ARCHITECTURE.md)
- [`docs/MAP_WORKER_ARCHITECTURE.md`](docs/MAP_WORKER_ARCHITECTURE.md)
- [`docs/PRODUCTION_VALIDATION_V6_1.md`](docs/PRODUCTION_VALIDATION_V6_1.md)
- [`docs/PROVIDER_PROBES.md`](docs/PROVIDER_PROBES.md)

## Safety and scope

NearCare is the only project in this repository scope. TopicPulse is excluded
from implementation, testing, deployment, and modification for this execution.
