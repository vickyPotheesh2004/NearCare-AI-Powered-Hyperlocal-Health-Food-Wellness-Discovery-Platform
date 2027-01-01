# NearCare implementation plan

This workspace follows the supplied NESCA handoff package in
`NESCA_Codex_Handoff/`. This execution is NearCare-exclusive. TopicPulse is
strictly out of scope and must not be scaffolded, implemented, modified,
tested, deployed, or created as a repository.

## Scope lock

- Active product: NearCare — AI-Powered Hyperlocal Health, Food & Wellness Discovery Platform.
- Excluded product: TopicPulse.
- No TopicPulse repository, folder, code, tests, deployment, or documentation will be created or changed.
- Build work is paused until the user explicitly says to start.
- No publishing, billing activation, destructive Git operation, or external account action will happen without authorization.

## Requirements understood

- Browser GPS is opt-in and manual location selection remains usable when GPS is denied, unavailable, or timed out.
- Natural-language business search is deterministic first, with optional OpenRouter fallback only after P0 works and eligibility is verified.
- Results are live and provider-sourced: healthcare, pharmacies, healthy food, organic food, and wellness discovery are supported only where provider data supports the mapping.
- One authoritative result response drives both the interactive map and list. Selecting a marker/card synchronizes the other view; map failure must not remove list functionality.
- Hours, working days, open status, ratings, contacts, source, retrieval time, Google Maps listing/review and directions links are shown only when supported. Missing fields remain explicitly unknown.
- Query, location, category, radius, open-now, and sort changes create fresh committed searches. Stale responses cannot replace newer results.
- No medical advice, medicine availability, stock guarantees, fabricated businesses, invented ratings/hours/reviews, scraped content, or restricted Google data on a non-Google map.

## NearCare repository structure

```text
NearCare/
├─ backend/
│  ├─ app/{api,core,providers,schemas,services,observability}/
│  ├─ tests/{unit,integration}/
│  ├─ requirements.txt
│  └─ pyproject.toml
├─ frontend/
│  ├─ src/{api,components,features,hooks,styles,types}/
│  ├─ tests/
│  ├─ package.json
│  └─ vite.config.ts
├─ docs/{DECISIONS.md,PROVIDER_PROBES.md,TEST_RESULTS.md,PERFORMANCE.md}
├─ .github/workflows/ci.yml
├─ .env.example
├─ .gitignore
└─ README.md
```

The supplied handoff remains local-only through the root `.gitignore`.

## Architecture decisions

- React + TypeScript + Vite + Tailwind frontend.
- FastAPI + HTTPX + Pydantic backend, Python 3.11+ compatible.
- Modular monolith with independently testable interfaces: `IGeocoder`,
  `IPlacesProvider`, `IIntentParser`, `IHoursEvaluator`, and `IRanker`. These
  are microservice-ready boundaries, not separately deployed services.
- A shared bounded async HTTPX client, provider-specific timeouts, finite retry
  for safe transient failures, concurrency limits, explicit error envelopes,
  and no automatic polling or keystroke-paid calls.
- Google mode is preferred only after live terms, key, fields, quota, and map
  compatibility are probed. Geoapify + permitted MapLibre is a complete
  fallback mode, not a mixed Google/non-Google response.
- No database, queue, Redis, vector database, Docker, or background worker is
  needed for the prototype.

## Execution phases — do not start until authorized

1. **Inspect:** verify scoped Git status, Python/Node/npm tools, and all
   NearCare/shared handoff requirements. Do not inspect or work on TopicPulse.
2. **Plan:** finalize provider mode, contracts, directory skeleton, test matrix,
   and evidence templates. Record unknowns before implementation.
3. **Provider probe:** use minimal authorized calls only. Record sanitized
   endpoint, status, fields, quota/terms state, timing, and provider decision in
   `docs/PROVIDER_PROBES.md`. Missing credentials become `BLOCKED`, not a reason
   to fabricate live data.
4. **Backend vertical slice:** health/config, strict schemas, manual geocoding,
   deterministic intent parser, provider adapter, normalization, hours/ranking,
   links, search orchestration, and unit/integration tests.
5. **Frontend vertical slice:** manual/GPS location, candidate selection,
   natural-language search, category/radius controls, real result rendering,
   synchronized map/list, accessible loading/empty/error/fallback states, and
   responsive 360/768/1440 layouts.
6. **Resilience and security:** stale request protection, map failure fallback,
   provider quota/timeout/malformed response handling, CORS, input bounds,
   secret checks, URL validation, and redacted logs.
7. **Measure and repair:** run clean-install tests, lint/typecheck/build, live
   smoke checks only within authorized quota, actual latency samples with
   cold/warm labels, then fix and revalidate failures.
8. **Release preparation:** create README/setup commands, CI, Vercel/Render
   configuration only when access and terms are verified. Do not claim a URL
   until it is reachable and checked.
9. **Audit:** complete NearCare traceability, evidence, limitations, candidate
   walkthrough, commit hash, and final status. Stop after NearCare; do not begin
   TopicPulse.

## Mandatory API contract targets

- `GET /health`
- `GET /api/v1/capabilities`
- `POST /api/v1/locations/resolve`
- `POST /api/v1/search`
- Optional P1: `POST /api/v1/places/details` on explicit user action only.

All contracts use strict Pydantic schemas, bounded input, request IDs, safe
error envelopes, nullable unknown fields, and no provider secrets or raw
provider errors in responses.

## NearCare verification gates

| Gate | Requirement | Initial status |
|---|---|---|
| N0 | Toolchain, scoped workspace, provider terms/access probes | NOT_STARTED |
| N1 | Live-capable FastAPI backend and deterministic parser | NOT_STARTED |
| N2 | GPS/manual location, responsive UI, synchronized list/map | NOT_STARTED |
| N3 | Hours, days, contacts, links, wellness/food queries, error states | NOT_STARTED |
| N4 | Tests, builds, CI, live smoke evidence, latency, release artifacts | NOT_STARTED |

## Evidence rules

- Status values: `VERIFIED`, `FAILED`, `BLOCKED`, `NOT_RUN`, `UNKNOWN`.
- Fixtures are allowed only in tests and are never enabled as live results.
- Every claim must point to a file, command, provider probe, or measured sample.
- Latency must include `n`, p50/p95, cold/warm label, environment, timestamp,
  commit, and error count; otherwise it remains `UNKNOWN`.
- GitHub link, deployment link, quota, terms compatibility, and performance are
  `UNKNOWN` until actually verified.

## Initial status

| Area | Status | Evidence |
|---|---|---|
| NearCare handoff reviewed | VERIFIED | `START_HERE.md`, `AGENTS.md`, NearCare specs, shared architecture/provider docs |
| NearCare implementation | NOT_STARTED | Build intentionally paused by user |
| TopicPulse work | EXCLUDED | Explicit scope prohibition |
| Provider access/probes | NOT_RUN | No live probe performed in this planning phase |
| Tests/build/CI | NOT_RUN | No NearCare implementation exists yet |
| GitHub publication | UNKNOWN | Requires authorized account action |
| Vercel/Render deployment | UNKNOWN | Requires verified access and deployment authorization |
