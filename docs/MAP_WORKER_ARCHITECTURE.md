# NearCare V4 — MapLibre Worker Architecture

## Selected integration

NearCare uses the installed MapLibre 6.23.1 package as the source of truth:

```ts
import { setWorkerUrl } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';

setWorkerUrl(workerUrl);
```

The import lives in `frontend/src/mapWorker.ts`, which is imported by the lazy `MapView` module before the first `new MapLibreMap(...)` call. Vite emits the worker as a separate hashed asset; no CDN, Blob replacement, hardcoded filename, or runtime download was added.

## Lifecycle invariants

- One map instance per mounted `MapView`.
- The map host remains mounted when there are zero results or an error.
- ResizeObserver starts initialization after the host has nonzero dimensions.
- Constructor failures and the 15-second initialization timeout enter a bounded retry state.
- Business markers are owned separately from user and pending-location markers.
- Selection changes update existing business marker styling instead of reconstructing all markers.

## Evidence

- `npm.cmd run typecheck`: passed.
- `npm.cmd run lint`: passed.
- `npm.cmd test -- --run`: passed (4 tests in 3 files).
- `npm.cmd run build`: passed.
- Clean isolated install/build: passed; worker emitted at 506,836 bytes.
- Local preview: container and canvas existed. Live map reached the error overlay because the browser-restricted Geoapify key is not authorized for the localhost origin; visible basemap rendering is therefore NOT_RUN, not claimed.
