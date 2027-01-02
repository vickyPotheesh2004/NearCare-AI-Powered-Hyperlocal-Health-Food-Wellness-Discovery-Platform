# NearCare V4 — Production Validation

## Public services observed before this local-only repair

- Frontend: `https://nearcare-tawny.vercel.app/` responded and displayed live results.
- Backend health: `https://nearcare-api.onrender.com/api/v1/health` returned HTTP 200.
- Reverse geocoding: public endpoint returned a provider address for the sampled coordinate.
- Public pharmacy probe: 20 results returned; one named `Anand Diagnostic Laboratory` was still returned as `category: pharmacy`.
- Public map: markers were present in the supplied/current page state, but the basemap was blank.

## V4 status

The source repair and clean build are local-verified. The public frontend and backend were not changed because deployment and push require explicit authorization. Therefore the final V4 verdict cannot be `PRODUCTION_VERIFIED`.

## Required post-deployment verification

On the existing public origin, verify the worker request, worker execution, style/source/tile/sprite/glyph requests, visible roads and labels, business/user markers, retry recovery, and strict pharmacy results. Record the deployment commit and browser timestamp before upgrading this status.
