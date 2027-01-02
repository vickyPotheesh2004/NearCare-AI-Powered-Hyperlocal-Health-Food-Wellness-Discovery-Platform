# NearCare map lifecycle architecture

States are represented by overlays over one persistent host/canvas:

`unconfigured → initializing → loading → ready`

Runtime resource failures after readiness become `degraded`; constructor,
style-load, or timeout failures become `failed`. A user retry increments a
bounded retry generation, disposes the existing instance, and initializes a
fresh instance against the same mounted container. Unmount transitions to
`disposed` and removes controls, markers, observers, layers and the map.

The initializer refuses zero-sized containers. This is important for the mobile
list view, where the map panel can be hidden initially; ResizeObserver retries
initialization when the panel becomes visible.

Marker ownership:

- `businessMarkers`: stable provider IDs and business popups.
- `userMarker`: device-estimated search origin.
- `pendingMarker`: dragged, not-yet-confirmed origin.
- `nearcare-accuracy`: GeoJSON source and fill/line layers for actual GPS error.

No custom worker override or CSP relaxation was added. MapLibre GL JS remains
the installed version `6.23.1`; a real browser deployment test must still verify
worker, style, tile, glyph, sprite and WebGL behavior.
