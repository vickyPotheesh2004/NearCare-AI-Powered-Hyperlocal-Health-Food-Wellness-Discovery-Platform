# NearCare V5 — Release Checklist

- [x] NearCare-only scope preserved; TopicPulse untouched.
- [x] Local backend Ruff and pytest pass (14 tests after pharmacy regression).
- [x] Frontend typecheck, lint, tests, and production build pass.
- [x] Worker asset emitted and referenced.
- [x] Staged secret scan and diff check pass.
- [x] Commit `b07a55f` pushed.
- [x] Vercel root/build configuration repaired and production deployment ready.
- [x] Render backend deployed on `b07a55f`.
- [x] Pharmacy correction committed as `cead17d` and deployed on Render.
- [x] Public basemap and MapLibre worker verified in a real browser.
- [x] Public GPS address and real accuracy verified.
- [x] Public strict pharmacy exclusion verified.
- [x] Actual latency samples recorded.
- [ ] Non-fatal Geoapify style-image warnings eliminated; provider-style dependent and not blocking map rendering.
- [ ] Full automated mobile browser run; viewport override was not applied by the connected browser.
