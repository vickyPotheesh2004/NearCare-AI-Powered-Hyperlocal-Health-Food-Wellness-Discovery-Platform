import { useEffect, useRef, useState } from 'react';
import './mapWorker';
import { LngLatBounds, Map as MapLibreMap, Marker, NavigationControl, Popup } from 'maplibre-gl';
import { validMapStyleUrl } from './mapConfig';
import type { MapLocation, Place } from './types';

type Props = { places: Place[]; selectedId: string | null; onSelect: (id: string) => void; userLocation: MapLocation | null; pendingLocation: MapLocation | null; onLocationDrag: (latitude: number, longitude: number) => void };

function validPlaces(places: Place[]): Place[] {
  return places.filter((place) => Number.isFinite(place.latitude) && place.latitude >= -90 && place.latitude <= 90 && Number.isFinite(place.longitude) && place.longitude >= -180 && place.longitude <= 180);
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
  const businessMarkers = useRef(new Map<string, Marker>());
  const userMarker = useRef<Marker | null>(null);
  const pendingMarker = useRef<Marker | null>(null);
  const resizeObserver = useRef<ResizeObserver | null>(null);
  const onSelectRef = useRef(onSelect);
  const onLocationDragRef = useRef(onLocationDrag);
  const [lifecycle, setLifecycle] = useState<'unconfigured' | 'initializing' | 'loading' | 'ready' | 'degraded' | 'failed' | 'disposed'>('unconfigured');
  const [retry, setRetry] = useState(0);
  const configuredStyleUrl = import.meta.env.VITE_MAP_STYLE_URL as string | undefined;
  const styleUrl = validMapStyleUrl(configuredStyleUrl) ? configuredStyleUrl : undefined;

  useEffect(() => { onSelectRef.current = onSelect; onLocationDragRef.current = onLocationDrag; }, [onSelect, onLocationDrag]);

  useEffect(() => {
    const host = container.current;
    if (!host || !styleUrl) { setLifecycle('unconfigured'); return; }
    let disposed = false;
    let loaded = false;
    let initializationStopped = false;
    let timeoutId: number | null = null;
    const start = () => {
      if (disposed || initializationStopped || map.current) return;
      const rect = host.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      setLifecycle('initializing');
      let instance: MapLibreMap;
      try {
        instance = new MapLibreMap({ container: host, style: styleUrl, center: [77.5946, 12.9716], zoom: 11, attributionControl: false });
      } catch {
        initializationStopped = true;
        setLifecycle('failed');
        return;
      }
      map.current = instance;
      setLifecycle('loading');
      instance.addControl(new NavigationControl(), 'top-right');
      const onLoad = () => { loaded = true; if (!disposed) { setLifecycle('ready'); instance.resize(); } };
      const onError = (event: { error?: { status?: number } }) => {
        if (disposed) return;
        if (!loaded) { initializationStopped = true; setLifecycle('failed'); }
        else if (event.error?.status === 401 || event.error?.status === 403) setLifecycle('degraded');
      };
      instance.on('load', onLoad); instance.on('error', onError);
      timeoutId = window.setTimeout(() => { if (!loaded && !disposed) { initializationStopped = true; setLifecycle('failed'); instance.remove(); map.current = null; } }, 15000);
    };
    resizeObserver.current = new ResizeObserver(() => { if (map.current) map.current.resize(); else start(); });
    resizeObserver.current.observe(host);
    start();
    return () => {
      disposed = true; setLifecycle('disposed');
      if (timeoutId != null) window.clearTimeout(timeoutId);
      resizeObserver.current?.disconnect(); resizeObserver.current = null;
      businessMarkers.current.forEach((marker) => marker.remove()); businessMarkers.current.clear();
      userMarker.current?.remove(); userMarker.current = null; pendingMarker.current?.remove(); pendingMarker.current = null;
      const instance = map.current; map.current = null;
      if (instance) {
        if (instance.getLayer('nearcare-accuracy-fill')) instance.removeLayer('nearcare-accuracy-fill');
        if (instance.getLayer('nearcare-accuracy-line')) instance.removeLayer('nearcare-accuracy-line');
        if (instance.getSource('nearcare-accuracy')) instance.removeSource('nearcare-accuracy');
        instance.remove();
      }
    };
  }, [styleUrl, retry]);

  useEffect(() => {
    const instance = map.current;
    if (!instance || (lifecycle !== 'ready' && lifecycle !== 'degraded')) return;
    businessMarkers.current.forEach((marker) => marker.remove()); businessMarkers.current.clear();
    const usable = validPlaces(places);
    usable.forEach((place) => {
      const marker = new Marker({ color: '#146549' }).setLngLat([place.longitude, place.latitude]).setPopup(new Popup({ offset: 24 }).setText(place.name)).addTo(instance);
      marker.getElement().addEventListener('click', () => onSelectRef.current(place.id));
      businessMarkers.current.set(place.id, marker);
    });
    instance.resize();
  }, [places, lifecycle]);

  useEffect(() => {
    if (lifecycle !== 'ready' && lifecycle !== 'degraded') return;
    businessMarkers.current.forEach((marker, id) => {
      const element = marker.getElement();
      element.classList.toggle('selected-marker', id === selectedId);
      const path = element.querySelector('svg path');
      path?.setAttribute('fill', id === selectedId ? '#9a5b13' : '#146549');
    });
  }, [selectedId, lifecycle]);

  useEffect(() => {
    const instance = map.current;
    if (!instance || (lifecycle !== 'ready' && lifecycle !== 'degraded')) return;
    const usable = validPlaces(places);
    const bounds = new LngLatBounds();
    usable.forEach((place) => bounds.extend([place.longitude, place.latitude]));
    const origin = pendingLocation ?? userLocation;
    if (origin) bounds.extend([origin.longitude, origin.latitude]);
    if (usable.length > 1 || origin) instance.fitBounds(bounds, { padding: 70, maxZoom: 15 });
    else if (usable.length === 1) instance.setCenter([usable[0].longitude, usable[0].latitude]);
  }, [places, userLocation, pendingLocation, lifecycle]);

  useEffect(() => {
    const instance = map.current;
    if (!instance || (lifecycle !== 'ready' && lifecycle !== 'degraded')) return;
    userMarker.current?.remove(); userMarker.current = null;
    pendingMarker.current?.remove(); pendingMarker.current = null;
    if (userLocation) userMarker.current = new Marker({ color: '#2563eb', draggable: !pendingLocation }).setLngLat([userLocation.longitude, userLocation.latitude]).setPopup(new Popup({ offset: 24 }).setText('Device-estimated location')).addTo(instance);
    if (userMarker.current) userMarker.current.on('dragend', () => { const point = userMarker.current?.getLngLat(); if (point) onLocationDragRef.current(point.lat, point.lng); });
    if (pendingLocation) { pendingMarker.current = new Marker({ color: '#9a5b13', draggable: true }).setLngLat([pendingLocation.longitude, pendingLocation.latitude]).setPopup(new Popup({ offset: 24 }).setText('Pending selected location')).addTo(instance); pendingMarker.current.on('dragend', () => { const point = pendingMarker.current?.getLngLat(); if (point) onLocationDragRef.current(point.lat, point.lng); }); }
    const source = instance.getSource('nearcare-accuracy') as { setData?: (value: unknown) => void } | undefined;
    const feature = userLocation ? circleFeature(userLocation) : null;
    if (feature && source?.setData) source.setData(feature);
    else if (feature && !source) { instance.addSource('nearcare-accuracy', { type: 'geojson', data: feature }); instance.addLayer({ id: 'nearcare-accuracy-fill', type: 'fill', source: 'nearcare-accuracy', paint: { 'fill-color': '#2563eb', 'fill-opacity': 0.12 } }); instance.addLayer({ id: 'nearcare-accuracy-line', type: 'line', source: 'nearcare-accuracy', paint: { 'line-color': '#2563eb', 'line-width': 1 } }); }
    else if (source?.setData) source.setData({ type: 'FeatureCollection', features: [] });
  }, [userLocation, pendingLocation, lifecycle]);

  return <div className="map-host"><div ref={container} className="map-canvas" aria-label="Map of nearby results" />
    {lifecycle === 'unconfigured' && <div className="map-empty"><span className="map-unavailable-icon">⌖</span><p>Map configuration is unavailable. Nearby results are still accessible.</p></div>}
    {(lifecycle === 'initializing' || lifecycle === 'loading') && <div className="map-loading" role="status">Loading map…</div>}
    {lifecycle === 'failed' && <div className="map-empty"><span className="map-unavailable-icon">!</span><p>The map could not load.<br />Your live results remain available in the list.</p><button className="secondary-button" type="button" onClick={() => setRetry((value) => value + 1)}>Retry map</button></div>}
    {lifecycle === 'degraded' && <div className="map-warning" role="status">Some map resources failed to load. <button type="button" onClick={() => setRetry((value) => value + 1)}>Retry</button></div>}
    {lifecycle === 'ready' && !places.length && <div className="map-empty map-empty-hint" aria-hidden="true"><span className="map-unavailable-icon">⌖</span><p>Your live results will appear here after a search.</p></div>}
    {styleUrl && <div className="map-attribution">© Geoapify · © OpenStreetMap contributors</div>}
  </div>;
}
