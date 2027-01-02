# NearCare deployment runbook

Codex is not authorized to push or deploy. These commands use the existing
GitHub, Render and Vercel projects only.

## GitHub

```powershell
subst N: "D:\temp project\NearCare — AI-Powered Hyperlocal Health, Food & Wellness Discovery Platform"
Set-Location N:\
git status
git diff --check
git add .
git commit -m "Repair NearCare production map and location flows"
git push origin main
```

## Render

Use the existing Render service. Root directory: `backend`. Build command:
`pip install -r requirements.txt`. Start command:
`uvicorn app.main:app --host 0.0.0.0 --port $PORT`.

Configure `APP_ENV`, `PLACES_PROVIDER`, `GEOAPIFY_API_KEY`, `CORS_ORIGINS`,
`ENABLE_LLM=false`, `ENABLE_PROVIDER_CACHE=false`, and
`PROVIDER_DAILY_BUDGET`. Enter the private provider key only in Render's
environment settings. Do not place it in the frontend.

## Vercel

```powershell
Set-Location N:\frontend
npx vercel login
npx vercel link
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
npx vercel deploy --prod
```

Set `VITE_API_BASE_URL` to the existing Render URL and
`VITE_MAP_STYLE_URL` to the browser-restricted Geoapify style URL. Never use
the private backend key as a browser key.

## Verification

```powershell
Invoke-RestMethod "https://nearcare-api.onrender.com/api/v1/health"
Invoke-RestMethod "https://nearcare-api.onrender.com/openapi.json"
Invoke-WebRequest "https://nearcare-tawny.vercel.app/"
```

Then perform a real-browser GPS, reverse-geocode, map-resource, marker, drag-pin,
pharmacy-filter and responsive-layout smoke test. If deployment fails, revert
the existing hosting project to its prior deployment; do not create a second
project.
# V4 release notes

The V4 local repair is not committed, pushed, or deployed by Codex. Before
publishing, review `docs/ROOT_CAUSE_ANALYSIS_V4.md` and
`docs/PRODUCTION_VALIDATION_V4.md`, run the complete validation commands in the
README, and confirm no environment file is staged.

For the existing Vercel project, the dashboard must use Root Directory
`frontend`, Install Command `npm ci --include=dev`, Build Command `npm run
build`, Output Directory `dist`, and production branch `main`. The repository
also contains `frontend/vercel.json` with the install/build/output settings.

After an authorized deployment, verify the emitted `maplibre-gl-worker-*.mjs`
asset and the live basemap on the public origin. Do not mark production
verification from a successful build alone.

## V5 evidence

The V5 release was pushed as `b07a55f` and the strict pharmacy follow-up as
`cead17d`. The existing Vercel project and Render service were deployed; see
`docs/DEPLOYMENT_REPORT_V5.md` for sanitized deployment and browser evidence.
