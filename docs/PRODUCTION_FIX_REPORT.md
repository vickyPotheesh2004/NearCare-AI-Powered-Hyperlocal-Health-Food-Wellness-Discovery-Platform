# NearCare production repair report

Date: 2027-01-02  
Scope: NearCare only. TopicPulse was not inspected or modified.

## Evidence-first audit

- Repository: existing NearCare repository, branch `main`.
- Existing working-tree changes were preserved; no reset or destructive operation was used.
- Production frontend returned HTTP 200: `https://nearcare-tawny.vercel.app/`.
- Production backend health returned HTTP 200: `https://nearcare-api.onrender.com/api/v1/health`.
- The current production backend exposes the reverse-geocode route and returned HTTP 200 with a provider-returned Bengaluru address during the latest bounded smoke test.
- The supplied screenshot directly shows a blank basemap, GPS text `Your current location`, and a results-height-driven map surface.
- A production pharmacy response was inspected. `Anand Diagnostic Laboratory` was returned with `category_evidence: commercial.health_and_beauty`, while the API labeled it `pharmacy`. This confirmed the category-normalization defect.

## Issue status

| ID | Status | Confirmed cause / fix |
|---|---|---|
| NC-001 basemap | FIXED_LOCALLY | Map lifecycle now has load/error state, retry, ResizeObserver, stable initialization, marker cleanup, and explicit attribution. The configured production style/tile network response was not independently reproduced in a browser session, so production success remains unverified. |
| NC-002 GPS address | FIXED_LOCALLY | Added server-side Geoapify reverse geocoding at `POST /api/v1/geocode/reverse`; GPS keeps coordinates immediately and asynchronously replaces the input with the provider address. Stale requests are aborted/sequence-guarded. |
| NC-003 map height | FIXED_LOCALLY | Desktop results and map use viewport-aware fixed panel heights; results scroll independently. Mobile retains a fixed usable panel and list/map toggle. |
| NC-004 pharmacy category | FIXED_LOCALLY | Strict pharmacy results now require provider metadata containing `healthcare.pharmacy`; unsupported rows are excluded with a visible warning. No name-based classification is used. |
| NC-005 hours/ratings | PARTIALLY_RESOLVED | Existing on-demand Place Details and honest unknown states remain. Provider-supplied hours/ratings are still absent in sampled Geoapify responses; no values were fabricated. |
| NC-006 reliability/observability | FIXED_LOCALLY | Added request ID response headers and redacted method/path/status/duration logs without query bodies, coordinates, keys, or provider payloads. Added map failure UI and retry. |

## Files changed

- `backend/app/schemas/api.py`, `backend/app/api/routes.py`: reverse-geocode contract and route.
- `backend/app/providers/base.py`, `backend/app/providers/geoapify.py`, `backend/app/providers/google.py`: provider reverse boundary and strict pharmacy evidence filtering.
- `backend/app/main.py`: request observability middleware.
- `frontend/src/api.ts`, `frontend/src/App.tsx`: asynchronous reverse geocoding and stale-response protection.
- `frontend/src/MapView.tsx`: stable map lifecycle, error/retry state, ResizeObserver, marker cleanup, and loading state.
- `frontend/src/styles.css`: independent results scrolling and bounded map height.
- `backend/tests/test_api.py`, `backend/tests/test_geoapify.py`: regression coverage.

## Deployment status

No GitHub push, Vercel deployment, or Render deployment was performed in this repair turn. Existing production URLs were read-only smoke checked. The local fixes require the existing deployment workflow to publish them.
