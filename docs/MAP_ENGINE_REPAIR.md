# Map engine repair

NearCare uses MapLibre GL JS 6.23.1 with a Geoapify style URL supplied through
`VITE_MAP_STYLE_URL`. The URL is accepted only when it is HTTPS, uses the
`maps.geoapify.com` host, has a `/v1/styles/` path, and contains an API-key
parameter. Invalid or missing configuration produces a list-preserving message.

The map lifecycle is now independent from result changes. A map instance is
created only after the container exists and a valid style is configured. Style
load, map error, retry, cleanup, and `ResizeObserver` resizing are handled
explicitly. Marker updates occur in a separate effect and remove prior markers
before adding the current stable IDs. Geographic coordinates are validated.

The map includes a distinct search-origin marker, a provider-supported accuracy
circle for GPS readings, place markers, marker selection, fit-to-results, and
Geoapify/OpenStreetMap attribution. A dragged origin is pending until the user
confirms it.

The production style endpoint was publicly smoke-tested at HTTP 200. A full
browser capture of worker, sprite, glyph, tile, WebGL and CSP requests remains
required before claiming production map verification.
