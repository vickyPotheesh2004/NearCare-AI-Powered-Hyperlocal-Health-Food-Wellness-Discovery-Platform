# NearCare V6 performance report

The V6 code path was validated without adding infrastructure or paid services.

- Production frontend build: PASS.
- MapLibre worker emitted: `maplibre-gl-worker-CLgqgpg1.mjs`, 506.83 kB.
- Main JavaScript bundle: 240.52 kB minified, 76.10 kB gzip.
- MapView chunk: 1,017.37 kB minified, 269.76 kB gzip.
- CSS: 84.81 kB minified, 14.00 kB gzip.
- Vite reported the existing large-chunk warning; it was not suppressed.

V5 public observations remain the latest measured service timings: health n=5, p50 398 ms, p95 720 ms; pharmacy search n=3, p50 1082 ms, p95 1215 ms. V6 did not repeat those production measurements and does not claim a latency improvement.
