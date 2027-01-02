# NearCare V6 deployment report

## Status

V6 is locally verified and deployment-ready, but not deployed. The V6 instruction explicitly required authorization before production rollout; this execution performed code changes, tests, and documentation only.

## Release scope

- NearCare only.
- No TopicPulse changes.
- No new services, paid infrastructure, billing, or credentials.

## Deployment commands after authorization

```powershell
Set-Location N:\
git status --short
git diff --check
git add backend/app/providers/geoapify.py backend/tests/test_geoapify.py frontend/src/App.tsx frontend/src/MapView.tsx frontend/src/styles.css docs
git commit -m "Stabilize NearCare V6 search and map lifecycle"
git push origin main
vercel.cmd deploy --prod
```

Render should consume the existing `main` integration for `nearcare-api`; no replacement service is required.
