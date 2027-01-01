# NearCare implementation plan

This workspace follows the supplied NESCA handoff package in
`NESCA_Codex_Handoff/`. This execution is NearCare-exclusive. TopicPulse is
strictly out of scope and must not be scaffolded, implemented, modified,
tested, deployed, or created as a repository.

## Scope lock

- Active product: NearCare — AI-Powered Hyperlocal Health, Food & Wellness Discovery Platform.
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

## Complete assessment and quality bar

NearCare will not be declared complete based only on a successful demo. Before
the final handoff, the implementation must go through a complete engineering
assessment. Every result will be recorded as `PASS`, `FAIL`, `BLOCKED`, or
`NOT_RUN` with the exact command, environment, timestamp, and relevant file or
artifact.

### Code and IDE validation

- No syntax, import, type, lint, formatter, or build errors in backend or
  frontend.
- Python diagnostics: compile/import check, Ruff or equivalent lint/format
  validation, strict Pydantic validation tests, and pytest.
- TypeScript diagnostics: `tsc --noEmit`, ESLint, formatter check, Vite
  production build, and frontend tests.
- Verify the editor/IDE diagnostics for the complete NearCare workspace and
  resolve all actionable errors and warnings caused by the implementation.
- Confirm no dead imports, broken paths, missing environment variables in the
  documented setup, unused core modules, or accidental TopicPulse artifacts.
- Perform a clean-install validation from a fresh Python environment and fresh
  Node dependency install; do not rely only on an existing cache.

### Functional validation

- Manual location, ambiguous candidate selection, GPS consent/denial/timeout,
  and location refresh.
- Natural-language parsing for pharmacy, clinic, hospital, healthy food,
  organic store, wellness, radius, `near me`, and unsupported medical advice.
- Live provider results, source attribution, retrieval timestamp, optional
  fields, unknown-field display, Google Maps links, directions, and map mode.
- Synchronized map/list selection, map failure with list recovery, category and
  radius updates, open-now behavior, sort behavior, empty results, quota errors,
  timeouts, malformed provider data, and stale-response protection.
- Responsive behavior at 360px, 768px, and 1440px; keyboard navigation, focus,
  screen-reader status announcements, reduced motion, and minimum tap targets.

### Security, privacy, and policy validation

- Secret scan of tracked files, Git diff, build output, logs, screenshots, and
  frontend bundles; no provider key or private location leakage.
- Explicit CORS, bounded inputs, safe error envelopes, URL/phone validation,
  no arbitrary outbound fetch, no raw untrusted HTML, and redacted logs.
- GPS is requested only after user action; precise coordinates and sensitive
  health queries are not persisted, logged, analyzed, or sent to an LLM.
- Google content/map restrictions, provider attribution, API terms, quota
  limits, retry rules, and fallback map consistency are reviewed against the
  selected provider's current documentation.

### Performance and reliability validation

- Measure actual browser-to-result and backend/provider timings with explicit
  `n`, cold/warm labels, p50/p95, environment, commit, and error/429 counts.
- Verify bounded concurrency, timeout/deadline behavior, finite retry, request
  cancellation/latest-request-wins, connection reuse, and no automatic polling.
- Test repeated searches within the authorized quota and stop immediately when
  the provider limit or terms require it.
- Validate that map/list rendering remains usable when optional fields or map
  tiles fail, and that one malformed provider record cannot corrupt the whole
  response.

### Release and submission validation

- README setup commands work on Windows with the documented Python and Node
  toolchain, including exact local ports and environment variable names only.
- CI runs from a clean checkout without provider calls, secrets, billing, or
  TopicPulse dependencies.
- Vercel/Render configurations are syntactically valid and only marked
  `VERIFIED` after authorized deployment and unauthenticated access checks.
- Git status is reviewed, generated/local files remain ignored, commit history
  contains no secrets, and the final traceability table maps every mandatory
  requirement to actual evidence.
- Final handoff includes known limitations, blocked requirements, actual AI
  usage, measured results, links only when verified, and precise next actions.

“Perfect” means no known actionable implementation errors remain after these
checks; it does not permit claiming zero problems before the checks are run.

## Automatic score-and-repair loop

After implementation begins, NearCare will use this loop for every validation
area:

```text
run assessment
  → collect failures, warnings, regressions, and missing evidence
  → identify root cause
  → implement the smallest safe fix
  → rerun the affected check and all dependent checks
  → repeat until all feasible checks pass
```

The target is 10/10 for every internally controllable area: code quality,
IDE diagnostics, type/lint/format checks, tests, build, functional behavior,
security, accessibility, responsiveness, reliability, documentation, and
repository readiness. A score below 10/10 is not accepted as complete when the
shortfall is caused by fixable implementation work.

The loop stops only when one of these conditions is true:

1. The affected check passes at 10/10 after rerunning it.
2. The issue is an external blocker outside the codebase, such as missing
   authorized credentials, provider outage/quota, account approval, or an
   unavailable deployment service. The item is then marked `BLOCKED` with
   evidence and a precise user action, while all unrelated checks continue.
3. A rerun would violate provider terms, exhaust quota, activate billing,
   expose private data, or perform an unauthorized external action. The item is
   marked `BLOCKED` or `UNKNOWN`, never falsely passed.

No infinite blind retry is allowed. Each iteration must produce a new diagnosis,
fix, or evidence update, and the final report must show the score, checks run,
remaining blockers, and exact reason for any non-10/10 result.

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
