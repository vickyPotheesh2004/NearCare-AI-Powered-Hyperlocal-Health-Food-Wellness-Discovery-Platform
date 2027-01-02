# NearCare root-cause analysis V2

Date: 2027-01-02. Scope: NearCare only.

| Issue | Finding | Status |
|---|---|---|
| Blank basemap | The supplied screenshot proves the symptom. The style endpoint is reachable, but a complete live browser/WebGL/network capture was not available in this run, so the exact worker/tile failure is UNKNOWN. The local component now validates the style URL, separates initialization from marker updates, reports map errors, retries, resizes with `ResizeObserver`, and preserves the list. | FIXED_LOCALLY |
| Worker/resource failure | MapLibre GL JS is `6.23.1`; current Vite build emits a lazy MapView chunk and no explicit custom worker override was added because the installed version's normal bundled worker path remains the least speculative option. Production worker MIME/network validation remains NOT_TESTED. | NOT_TESTED |
| GPS label | The earlier UI wrote a literal label after coordinates arrived. A server reverse-geocode route now returns provider fields and the client updates the label asynchronously while retaining coordinates. | FIXED_LOCALLY; production endpoint smoke PASS |
| GPS precision | Browser-reported accuracy is now retained and shown honestly. Best-reading refinement is bounded to 30 seconds and never claims a better value than the browser reports. | FIXED_LOCALLY |
| Manual correction | Typed candidate selection remains available. A draggable map-origin marker now creates a pending point that requires explicit confirmation before search-origin replacement. | FIXED_LOCALLY; browser interaction NOT_TESTED |
| Map height | Grid stretching caused the map panel to follow the results column. Viewport-aware panel heights and independent results scrolling now bound it. | FIXED_LOCALLY |
| Pharmacy classification | Production evidence showed `Anand Diagnostic Laboratory` labelled pharmacy while its metadata was `commercial.health_and_beauty`. Strict pharmacy results now require `healthcare.pharmacy` provider evidence. | FIXED_LOCALLY |
| Hours/ratings | Geoapify search and Place Details may omit these fields. The UI preserves unavailable values; it does not fabricate them. | PARTIALLY_RESOLVED; provider limitation |
| Observability | Requests now log method/path/status/duration/request ID without bodies, coordinates or credentials; response IDs are returned. | FIXED_LOCALLY |

No production deployment was performed by Codex in this run.
