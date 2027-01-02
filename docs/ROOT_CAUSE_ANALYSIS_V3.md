# NearCare V3 root-cause analysis

## Confirmed defect

`frontend/src/MapView.tsx` previously returned an empty-state element before
rendering the `ref` container when `places` was empty. The initialization effect
ran once, found `container.current === null`, and returned. When results later
arrived, the effect did not rerun because its dependencies were only the style
URL and retry counter. The map therefore never constructed, explaining the
absence of canvas, markers and automatic map requests.

The map-error return had the same lifecycle problem: it removed the container
before retry, so retry could not reliably initialize a new instance.

## Repair

The map host and canvas now render on every MapView render. Loading, empty,
configuration, degraded and failed states are overlays. Map initialization waits
for a valid non-zero container and uses a ResizeObserver to start after a hidden
mobile view becomes visible. A single instance is owned by the lifecycle effect,
with bounded timeout, constructor exception handling, cleanup and retry.

Business markers, the user marker, the pending marker and accuracy geometry now
have independent ownership. Business result changes no longer remove the user
marker. Search selection remains synchronized without changing the map instance.

## Evidence

- Before repair: empty-results render had no map container; the lifecycle effect
  could not recover after results arrived.
- After repair: the production build passes and the container is unconditionally
  present in the MapView output. Browser-level live basemap verification remains
  required after deploying this exact source.
