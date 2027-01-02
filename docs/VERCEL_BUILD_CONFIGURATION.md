# NearCare V4 — Vercel Build Configuration

## Repository configuration

`frontend/vercel.json` pins the frontend build contract:

- Framework: Vite
- Install command: `npm ci --include=dev`
- Build command: `npm run build`
- Output directory: `dist`

The Vercel project must use `frontend` as its Root Directory and `main` as its production branch. These dashboard values were not changed by Codex and remain account-side verification items.

## Local evidence

From an isolated temporary copy containing the committed frontend inputs:

```powershell
npm.cmd ci --include=dev
npm.cmd run build
```

Both commands completed successfully with zero reported vulnerabilities after installation. The build emitted a separate MapLibre worker asset. Vite still reports a non-failing large-chunk warning for the MapLibre map chunk; it is not suppressed.

## User-side dashboard check

In the existing Vercel project, confirm only:

```text
Root Directory: frontend
Framework Preset: Vite
Install Command: npm ci --include=dev
Build Command: npm run build
Output Directory: dist
Production Branch: main
```

No new Vercel project was created and no deployment was initiated.
