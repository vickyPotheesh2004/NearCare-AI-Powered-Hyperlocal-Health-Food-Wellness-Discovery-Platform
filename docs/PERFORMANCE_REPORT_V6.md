# NearCare V6 performance report

V6 introduced no new infrastructure or paid service.

- Production build: PASS.
- MapLibre worker: `maplibre-gl-worker-CLgqgpg1.mjs`, 506.83 kB.
- Main JavaScript: 240.52 kB minified, 76.10 kB gzip.
- MapView chunk: 1,017.37 kB minified, 269.76 kB gzip.
- CSS: 84.81 kB minified, 14.00 kB gzip.
- Existing Vite large-chunk warning remains visible and was not suppressed.

V5 production observations remain the latest measured timings: health n=5, p50 398 ms, p95 720 ms; pharmacy search n=3, p50 1082 ms, p95 1215 ms. V6 does not claim a latency improvement because these timings were not repeated in this execution.
