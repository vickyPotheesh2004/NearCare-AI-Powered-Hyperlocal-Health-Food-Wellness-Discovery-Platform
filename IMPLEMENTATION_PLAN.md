# NESCA Round 1 implementation plan

This workspace follows the local specification package in `NESCA_Codex_Handoff/`.
That folder is deliberately ignored by Git; it is an instruction/reference bundle,
not a submission artifact.

## Current understanding

- Deliver two separate working prototypes: NearCare and TopicPulse.
- Prioritize live P0 journeys before optional AI, polish, or deployment work.
- Use a modular monolith per product: typed module boundaries inside one FastAPI
  process, with React + TypeScript + Vite frontends.
- Keep provider credentials server-side, use only authorized official APIs, and
  record unknown or blocked provider states instead of inventing data.
- Treat real provider results, tests, latency, deployment, and evidence as
  separate statuses: `VERIFIED`, `FAILED`, `BLOCKED`, `NOT_RUN`, or `UNKNOWN`.

## Submission structure

```text
NearCare-AI-Powered-Hyperlocal-Health-Food-Wellness-Discovery-Platform/
├─ NearCare/
│  ├─ backend/app/{api,core,providers,schemas,services,observability}/
│  ├─ backend/tests/{unit,integration}/
│  ├─ frontend/src/{api,components,features,hooks,styles,types}/
│  ├─ frontend/tests/
│  ├─ docs/{DECISIONS.md,PROVIDER_PROBES.md,TEST_RESULTS.md,PERFORMANCE.md}
│  ├─ .github/workflows/ci.yml
│  ├─ .env.example
│  └─ README.md
├─ TopicPulse/
│  ├─ backend/app/{api,core,providers,schemas,services,observability}/
│  ├─ backend/tests/{unit,integration}/
│  ├─ frontend/src/{api,components,features,hooks,styles,types}/
│  ├─ frontend/tests/
│  ├─ docs/{DECISIONS.md,PROVIDER_PROBES.md,TEST_RESULTS.md,PERFORMANCE.md}
│  ├─ .github/workflows/ci.yml
│  ├─ .env.example
│  └─ README.md
├─ IMPLEMENTATION_PLAN.md
├─ README.md
└─ .gitignore
```

`NESCA_Codex_Handoff/` is intentionally excluded from this tree in Git.

## Execution order

1. Preflight: inspect Git, verify available Python/Node/npm tools, and confirm
   clean scoped paths. Do not alter unrelated files.
2. Scaffold both repositories, shared scripts, environment examples, CI, and
   documentation placeholders. Keep the two apps independently runnable.
3. Probe authorized providers with minimal safe requests. Record endpoint,
   status, fields, timing, quota/terms state, and decision in each
   `docs/PROVIDER_PROBES.md`. Missing keys block live claims but do not block
   fixture-based tests or UI work.
4. Implement NearCare backend vertical slice: health/config, manual location,
   deterministic intent parsing, provider adapter, normalized search response,
   bounded errors, and tests.
5. Implement TopicPulse backend vertical slice: normalized topic/date request,
   two official source adapters, exact-ID deduplication, deterministic merge,
   partial source status, and tests.
6. Implement both frontends: explicit submit/refresh, latest-request-wins
   behavior, accessible loading/empty/error states, and responsive layouts.
   NearCare keeps list/map selection synchronized; TopicPulse exposes source,
   creator, timestamp, and original links.
7. Run unit/integration/build/CI checks from clean installs, secret scans, and
   quota-safe live smoke tests only when authorized. Repair failures and record
   exact commands and results.
8. Measure actual latency with sample size and cold/warm labels; verify mobile,
   keyboard, CORS, map failure, stale response, and provider partial-failure
   behavior.
9. Prepare deployment configuration only where access and free-tier terms are
   verified. Never claim a public URL until it is actually reachable.
10. Complete the evidence note and final handoff with truthful per-requirement
    statuses, commit hashes, limitations, blockers, and next actions.

## P0 gates

### NearCare

- Manual location works even when GPS is denied.
- Deterministic natural-language intent supports category/radius searches.
- Real nearby businesses come from one authorized provider.
- Results include source/retrieval metadata and only provider-supported fields.
- Refreshing query/location replaces stale results and synchronizes list/map.

### TopicPulse

- Topic search returns real recent results.
- Normal operation uses two distinct permitted platforms.
- One scrollable, source-attributed feed preserves original links and metadata.
- Query/date/source changes replace stale results.
- One source failing remains visible as partial status when another succeeds.

## Decision checkpoints

- Do not add optional OpenRouter parsing until deterministic P0 behavior is
  verified and the model/free eligibility is explicitly confirmed.
- Do not mix Google Places data with a non-Google map; select one compliant
  provider mode for each NearCare response.
- Do not add databases, queues, Redis, vector search, Docker, or independently
  deployed microservices unless measured requirements justify them.
- If provider access or deployment accounts are unavailable, mark the affected
  gate `BLOCKED` and deliver reproducible local code plus exact next steps.

## Initial status

| Area | Status | Evidence |
|---|---|---|
| Handoff and requirements understood | VERIFIED | `NESCA_Codex_Handoff/START_HERE.md`, `AGENTS.md`, traceability |
| Implementation repositories | NOT_STARTED | Not present in workspace at preflight |
| Provider access/probes | NOT_RUN | No credentials or probe authorization checked yet |
| NearCare P0 | NOT_STARTED | No application code yet |
| TopicPulse P0 | NOT_STARTED | No application code yet |
| Tests/build/CI | NOT_RUN | No application code yet |
| Public deployment | UNKNOWN | No deployment attempted |
