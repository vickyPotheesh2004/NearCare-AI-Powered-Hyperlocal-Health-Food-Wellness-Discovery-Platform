# NearCare performance evidence

Status: live Geoapify backend sample recorded; broader browser E2E remains
unmeasured.

Recorded local smoke: health and capabilities requests returned HTTP 200 and a
missing-location search returned HTTP 422.

Live Geoapify clinic search: n=5 sequential backend requests, p50=484 ms,
p95=519 ms, 0 errors, sample collected 2027-01-01 in the local Windows
environment. This is a small backend/provider sample, not a guaranteed SLA.

No target is reported as an actual result. Future measurements must include
sample size, cold/warm label, browser/backend environment, commit, p50, p95,
min/max, provider timings, error/429 count, and timestamp.
