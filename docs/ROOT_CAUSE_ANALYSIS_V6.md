# NearCare V6 root-cause analysis

## Confirmed findings

- Pharmacy filtering previously depended on `provider_categories[0]`. Geoapify category arrays are not an authority order, so valid pharmacy evidence in another position was rejected.
- The map lifecycle already kept its host mounted, but the zero-result hint used an opaque full-panel overlay. It could visually hide an otherwise healthy basemap.
- `ResizeObserver` could call initialization again after a failed attempt because the effect had no per-attempt stop guard.
- Manual pin confirmation created an internal synthetic `0.1 m` reading. It was not displayed as GPS accuracy, but it was unnecessary and inconsistent with the no-fabrication policy.

## V6 corrections

- Normalize provider category arrays safely, accept exact `healthcare.pharmacy` membership independent of order, retain exact evidence, and deduplicate by provider ID after validation.
- Make the empty-result hint transparent and non-interactive so the map remains visible and usable.
- Stop automatic initialization after a failed attempt; user retry recreates the instance through the existing effect cleanup.
- Treat manual pin confirmation as coordinates without an accuracy claim.

No provider names, addresses, hours, ratings, coordinates, or credentials were fabricated.
