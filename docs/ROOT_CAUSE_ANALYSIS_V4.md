# NearCare V4 — Root-Cause Analysis

## Scope

This repair is NearCare-only. TopicPulse was not inspected or modified.

## Findings

| Issue | Status | Evidence |
|---|---|---|
| MapLibre worker loading | FIXED_LOCALLY | MapLibre 6.23.1 exports `setWorkerUrl`; the previous build had no emitted worker asset. The repaired build emits `assets/maplibre-gl-worker-CLgqgpg1.mjs` (506,836 bytes). |
| Blank deployed basemap | BLOCKED | The public deployment was not changed. The current public page still shows a blank map. Local browser validation uses a browser-restricted style key that is not authorized for `127.0.0.1`, so visible live basemap rendering is NOT_RUN locally. |
| Vercel Git build | FIXED_LOCALLY / NOT_VERIFIED_REMOTE | A clean isolated `npm ci --include=dev` + `npm run build` succeeds. The repository now has `frontend/vercel.json`; Vercel project-root settings still require account-side verification. |
| Pharmacy classification | FIXED_LOCALLY / BLOCKED_REMOTE | Local Geoapify adapter requires `healthcare.pharmacy`. A live public API probe still returned `Anand Diagnostic Laboratory` as `category: pharmacy`, demonstrating the deployed backend is stale or differently configured. |
| Form accessibility | FIXED_LOCALLY | Relevant controls now have unique `id`/`name` attributes and associated labels. |
| GPS accuracy | HONESTLY PRESERVED | The public UI reports the actual observed 87 m accuracy; no 32 m value is fabricated. |

## Implemented minimal correction

`frontend/src/mapWorker.ts` calls `setWorkerUrl()` with the package-native worker imported using Vite's `?url` asset handling. `MapView.tsx` imports this module inside the lazy map boundary before constructing a map. The map host remains mounted across empty, loading, failed, and retry states.

## Not claimed

No production deployment, Vercel dashboard change, backend rollout, or public post-repair browser pass was performed. Those require explicit authorization and are recorded as pending.
