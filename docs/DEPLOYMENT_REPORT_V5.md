# NearCare V5 — Deployment Report

## Release

- GitHub repository: https://github.com/vickyPotheesh2004/NearCare-AI-Powered-Hyperlocal-Health-Food-Wellness-Discovery-Platform
- Production branch: `main`
- V4 release commit: `b07a55fd099d913a68d6e2a5b5484aeca4911df7`
- Pharmacy correction commit: `cead17dc6689254e466561ecc8e1d6ca0a3a9610`
- Frontend: https://nearcare-tawny.vercel.app/
- Backend: https://nearcare-api.onrender.com/
- Backend health: https://nearcare-api.onrender.com/api/v1/health

## Deployment evidence

- GitHub push: PASS.
- GitHub Actions CI for `b07a55f`: PASS.
- Vercel project settings corrected: Root Directory `frontend`, install `npm ci --include=dev`, build `npm run build`, output `dist`.
- Vercel production deployment for `b07a55f`: Ready and current.
- Render deployment for `b07a55f`: succeeded/live.
- Render deployment for `cead17d`: succeeded/live; redundant queued manual deployment was canceled after the automatic deployment completed.

## Final production findings

- MapLibre worker: PASS; production map initializes.
- Basemap: PASS; Geoapify roads, labels, and geographic features visibly render.
- Business markers: PASS; 20 markers appeared for the live pharmacy response before strict filtering.
- GPS: PASS; browser reported a real 89 m accuracy and the location input was populated with a provider-returned address.
- Strict pharmacy filtering: PASS; the final public API returned zero diagnostic rows and an explicit exclusion warning for unverified provider categories.
- Console: no errors; three non-fatal Geoapify missing style-image warnings were observed.

## Rollback

Use the existing Vercel deployment history or Render rollback control to return to the previous known-good deployment. Do not force-push Git history.
