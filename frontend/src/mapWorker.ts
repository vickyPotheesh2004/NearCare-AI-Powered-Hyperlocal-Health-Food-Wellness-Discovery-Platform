import { setWorkerUrl } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';

// MapLibre 6 exposes this supported setter. Vite emits the package worker as a
// deployable asset instead of relying on a module-relative runtime guess.
setWorkerUrl(workerUrl);

export { workerUrl };
