# NearCare V6 deployment report

V6 is locally verified and deployment-ready, but not deployed. The V6 instruction required authorization before production rollout; this execution performed code changes, tests, and documentation only.

Scope remained NearCare only. No TopicPulse changes, new services, paid infrastructure, billing, or credentials were introduced.

After explicit rollout authorization, use the existing release path:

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
