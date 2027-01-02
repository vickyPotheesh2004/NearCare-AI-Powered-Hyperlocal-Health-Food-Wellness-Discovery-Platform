# Location engine

The browser requests location only after the user clicks `Use my location`.
NearCare starts one high-accuracy `getCurrentPosition` call and one bounded
`watchPosition` refinement. It retains only valid readings that improve the
reported accuracy, stops at 32 metres when achieved or after 30 seconds, and
clears the watcher and timer on completion/cancellation.

The UI displays the actual browser value using application labels:

- 0–32 m: High accuracy
- >32–100 m: Approximate location
- >100–500 m: Low accuracy
- >500 m: Very approximate location

Coordinates are sent to the server unchanged. Reverse geocoding is debounced,
cancelled when superseded, and never replaces the coordinates with a POI's
coordinates. If a provider returns a business landmark, the UI treats it as a
provider-returned label and does not claim the user is inside that business.

Typed location candidates remain available. A draggable map marker creates a
pending manual point; confirming it stops automatic refinement, reverse-geocodes
the point, and uses it as the next search origin. Manual selections do not claim
GPS accuracy.

Precise coordinates are not written to logs or persisted by the application.
