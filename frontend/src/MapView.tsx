import { useEffect, useRef, useState } from 'react';
import { LngLatBounds, Map as MapLibreMap, Marker, NavigationControl, Popup } from 'maplibre-gl';
import type { Place } from './types';
import type { MapLocation } from './types';
import { validMapStyleUrl } from './mapConfig';

type Props = { places: Place[]; selectedId: string | null; onSelect: (id: string) => void; userLocation: MapLocation | null; pendingLocation: MapLocation | null; onLocationDrag: (latitude: number, longitude: number) => void };

function validPlaces(places: Place[]): Place[] {
  return places.filter((place) => Number.isFinite(place.latitude) && Number.isFinite(place.longitude));
}

function circleFeature(location: MapLocation) {
  const radius = location.accuracy ?? 0;
  if (radius <= 0) return null;
  const points = Array.from({ length: 65 }, (_, index) => {
    const angle = (index / 64) * Math.PI * 2;
    const lat = location.latitude + (radius / 111320) * Math.sin(angle);
    const lon = location.longitude + (radius / (111320 * Math.max(Math.cos((location.latitude * Math.PI) / 180), 0.2))) * Math.cos(angle);
    return [lon, lat];
  });
  return { type: 'Feature' as const, geometry: { type: 'Polygon' as const, coordinates: [points] }, properties: {} };
}

export default function MapView({ places, selectedId, onSelect, userLocation, pendingLocation, onLocationDrag }: Props) {
  const container = useRef<HTMLDivElement | null>(null);
  const map = useRef<MapLibreMap | null>(null);
  const markers = useRef(new Map<string, Marker>());
  const resizeObserver = useRef<ResizeObserver | null>(null);
  const [mapError, setMapError] = useState(false);
  const [mapLoading, setMapLoading] = useState(false);
  const [retry, setRetry] = useState(0);
  const [mapReady, setMapReady] = useState(false);
  const configuredStyleUrl = import.meta.env.VITE_MAP_STYLE_URL as string | undefined;
  const styleUrl = validMapStyleUrl(configuredStyleUrl) ? configuredStyleUrl : undefined;
  const onSelectRef = useRef(onSelect);

  useEffect(() => { onSelectRef.current = onSelect; }, [onSelect]);

  useEffect(() => {
    if (!container.current || !styleUrl) return;
    setMapError(false); setMapLoading(true);
    const mapInstance = new MapLibreMap({ container: container.current, style: styleUrl, center: [77.5946, 12.9716], zoom: 11, attributionControl: false });
    map.current = mapInstance;
    mapInstance.addControl(new NavigationControl(), 'top-right');
    const onLoad = () => { setMapLoading(false); setMapReady(true); mapInstance.resize(); };
    const onError = () => { setMapLoading(false); setMapReady(false); setMapError(true); };
    mapInstance.on('load', onLoad); mapInstance.on('error', onError);
    resizeObserver.current = new ResizeObserver(() => mapInstance.resize());
    resizeObserver.current.observe(container.current);
    return () => {
      resizeObserver.current?.disconnect(); resizeObserver.current = null;
      markers.current.forEach((marker) => marker.remove()); markers.current.clear();
      setMapReady(false); mapInstance.off('load', onLoad); mapInstance.off('error', onError); mapInstance.remove(); map.current = null;
    };
  }, [styleUrl, retry]);

  useEffect(() => {
    const mapInstance = map.current;
    if (!mapInstance || mapError || !mapReady) return;
    markers.current.forEach((marker) => marker.remove()); markers.current.clear();
    const usable = validPlaces(places); const bounds = new LngLatBounds();
    usable.forEach((place) => {
      bounds.extend([place.longitude, place.latitude]);
      const marker = new Marker({ color: place.id === selectedId ? '#9a5b13' : '#146549' }).setLngLat([place.longitude, place.latitude]).setPopup(new Popup({ offset: 24 }).setText(place.name)).addTo(mapInstance);
      marker.getElement().addEventListener('click', () => onSelectRef.current(place.id)); markers.current.set(place.id, marker);
    });
    const viewportLocation = pendingLocation ?? userLocation;
    if (viewportLocation) bounds.extend([viewportLocation.longitude, viewportLocation.latitude]);
    if (usable.length > 1) mapInstance.fitBounds(bounds, { padding: 70, maxZoom: 15 });
    else if (usable.length === 1) mapInstance.setCenter([usable[0].longitude, usable[0].latitude]);
    mapInstance.resize();
  }, [places, selectedId, mapError, mapReady, pendingLocation, userLocation]);

  useEffect(() => {
    const mapInstance = map.current;
    if (!mapInstance || !mapReady || mapError) return;
    const location = pendingLocation ?? userLocation;
    const existing = markers.current.get('__user__');
    existing?.remove(); markers.current.delete('__user__');
    if (location) {
      const marker = new Marker({ color: pendingLocation ? '#9a5b13' : '#2563eb', draggable: Boolean(pendingLocation || userLocation) }).setLngLat([location.longitude, location.latitude]).setPopup(new Popup({ offset: 24 }).setText(pendingLocation ? 'Selected location' : 'Your search origin')).addTo(mapInstance);
      marker.on('dragend', () => { const point = marker.getLngLat(); onLocationDrag(point.lat, point.lng); });
      markers.current.set('__user__', marker);
      const feature = circleFeature(location);
      const source = mapInstance.getSource('nearcare-accuracy') as { setData?: (value: unknown) => void } | undefined;
      if (feature && source?.setData) source.setData(feature);
      else if (feature && !source) { mapInstance.addSource('nearcare-accuracy', { type: 'geojson', data: feature }); mapInstance.addLayer({ id: 'nearcare-accuracy-fill', type: 'fill', source: 'nearcare-accuracy', paint: { 'fill-color': '#2563eb', 'fill-opacity': 0.12 } }); mapInstance.addLayer({ id: 'nearcare-accuracy-line', type: 'line', source: 'nearcare-accuracy', paint: { 'line-color': '#2563eb', 'line-width': 1 } }); }
    } else if (mapInstance.getSource('nearcare-accuracy')) {
      const source = mapInstance.getSource('nearcare-accuracy') as { setData?: (value: unknown) => void };
      source.setData?.({ type: 'FeatureCollection', features: [] });
    }
  }, [userLocation, pendingLocation, onLocationDrag, mapReady, mapError]);

  if (!styleUrl) return <div className="map-empty"><span className="map-unavailable-icon">⌖</span><p>Map configuration is unavailable. Nearby results are still accessible.</p></div>;
  if (mapError) return <div className="map-empty"><span className="map-unavailable-icon">!</span><p>The map background could not load.<br />Your live results remain available in the list.</p><button className="secondary-button" type="button" onClick={() => setRetry((value) => value + 1)}>Retry map</button></div>;
  if (!places.length) return <div className="map-empty"><span className="map-unavailable-icon">⌖</span><p>Your live results will appear here after a search.</p></div>;
  return <div className="map-host"><div ref={container} className="map-canvas" aria-label="Map of nearby results" />{mapLoading && <div className="map-loading" role="status">Loading map…</div>}<div className="map-attribution">© Geoapify · © OpenStreetMap contributors</div></div>;
}
