# NearCare V2 implementation tracker

| ID | Priority | Status | Evidence |
|---|---|---|---|
| NC01 map configuration | P0 | PASSED | URL validator tests pass; invalid backend URL cannot become a map style |
| NC02 worker runtime | P0 | NOT_TESTED | MapLibre version inspected; live worker MIME/network capture still required |
| NC03 map rendering | P0 | FIXED_LOCALLY | Stable lifecycle, loading/error/retry, resize and list fallback implemented |
| NC04 map markers | P0 | FIXED_LOCALLY | Stable IDs, coordinate validation, user marker, accuracy circle and selection implemented |
| NC05 smart location | P0 | FIXED_LOCALLY | Bounded high-accuracy watch, best-reading selection and cleanup implemented |
| NC06 location correction | P1 | FIXED_LOCALLY | Candidate selection and draggable confirmed search-origin marker implemented |
| NC07 reverse geocoding | P0 | PASSED | Production reverse endpoint returned HTTP 200 and provider address during smoke test |
| NC08 search state | P1 | FIXED_LOCALLY | Effective category synchronized after response; stale search guard retained |
| NC09 provider classification | P1 | PASSED | Strict pharmacy fixture excludes diagnostic-only metadata |
| NC10 performance | P2 | PARTIALLY_RESOLVED | Main bundle is 240.27 kB; MapView chunk is 1,015.67 kB; map is lazy-loaded, warning remains |
| NC11 security | P0 | PASSED | Secret scan clean; no private key in frontend source or logs |
| NC12 regression testing | P1 | PARTIALLY_RESOLVED | Backend 13 passed; frontend 3 files/4 tests passed; real-browser map test remains NOT_TESTED |
| NC13 documentation | P1 | PASSED | V2 reports, runbook, tracker and README updates present |
