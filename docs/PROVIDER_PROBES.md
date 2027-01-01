# NearCare provider probes

Status: Geoapify live probe completed; Google remains unprobed.

No credentials are stored in this document. Live evidence must record the
provider, endpoint without keys, auth mode, generalized query/location, HTTP
status, result count, returned fields, elapsed time, quota/terms state, date,
decision, and reviewer. Do not paste raw private payloads or restricted content.

## Google Places

- Access: UNKNOWN
- Key: NOT PROVIDED
- Field mask: NOT PROBED
- Map compatibility: NOT PROBED
- Quota/terms: must be rechecked before use
- Decision: gated until authorized minimal probe succeeds

## Geoapify

- Access: VERIFIED for this local probe
- Key: configured only in the process environment; value is not recorded
- Free allowance: official documentation currently states up to 3000 requests/day; recheck account dashboard before extended testing
- Geocoding `BTM Layout, Bengaluru`: HTTP 200, 2 candidates, clarification required, 1,193 ms
- Geocoding `Anna Nagar, Chennai`: HTTP 200, 5 candidates, clarification required, 1,277 ms
- Pharmacy search near selected Bengaluru candidate: HTTP 200, 10 results, 554 ms; 10 addresses, 1 phone, 0 ratings, 0 schedules
- Clinic search near selected Chennai candidate: HTTP 200, 9 results; latency sample n=5, p50=484 ms, p95=519 ms, 0 errors
- Organic-store search near selected Chennai candidate: HTTP 200 empty result; no unsupported organic claim made
- Place Details for one sampled pharmacy: HTTP 200; provider ID resolved, but hours, phone, website, and rating were absent in that response
- Map style/attribution: Geoapify `osm-bright` style JSON fetched successfully; style metadata includes Geoapify/OpenStreetMap attribution, and the UI also renders an explicit attribution overlay
- Browser map rendering with a live style key and production key restriction: NOT_RUN; local style verification must not be treated as deployment verification
- Decision: selected as the current live provider mode; Google remains optional and disabled
