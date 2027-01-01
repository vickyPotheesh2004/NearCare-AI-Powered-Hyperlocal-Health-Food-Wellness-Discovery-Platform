import { useEffect, useRef, useState } from 'react';
import { LngLatBounds, Map as MapLibreMap, Marker, NavigationControl, Popup } from 'maplibre-gl';
import type { Place } from './types';

type Props = { places: Place[]; selectedId: string | null; onSelect: (id: string) => void };

function validPlaces(places: Place[]): Place[] {
  return places.filter((place) => Number.isFinite(place.latitude) && Number.isFinite(place.longitude));
}

export default function MapView({ places, selectedId, onSelect }: Props) {
  const container = useRef<HTMLDivElement | null>(null);
  const map = useRef<MapLibreMap | null>(null);
  const markers = useRef(new Map<string, Marker>());
  const resizeObserver = useRef<ResizeObserver | null>(null);
  const [mapError, setMapError] = useState(false);
  const [mapLoading, setMapLoading] = useState(false);
  const [retry, setRetry] = useState(0);
  const styleUrl = import.meta.env.VITE_MAP_STYLE_URL as string | undefined;
  const onSelectRef = useRef(onSelect);

  useEffect(() => { onSelectRef.current = onSelect; }, [onSelect]);

  useEffect(() => {
    if (!container.current || !styleUrl) return;
    setMapError(false); setMapLoading(true);
    const mapInstance = new MapLibreMap({ container: container.current, style: styleUrl, center: [77.5946, 12.9716], zoom: 11, attributionControl: false });
    map.current = mapInstance;
    mapInstance.addControl(new NavigationControl(), 'top-right');
    const onLoad = () => { setMapLoading(false); mapInstance.resize(); };
    const onError = () => { setMapLoading(false); setMapError(true); };
    mapInstance.on('load', onLoad); mapInstance.on('error', onError);
    resizeObserver.current = new ResizeObserver(() => mapInstance.resize());
    resizeObserver.current.observe(container.current);
    return () => {
      resizeObserver.current?.disconnect(); resizeObserver.current = null;
      markers.current.forEach((marker) => marker.remove()); markers.current.clear();
      mapInstance.off('load', onLoad); mapInstance.off('error', onError); mapInstance.remove(); map.current = null;
    };
  }, [styleUrl, retry]);

  useEffect(() => {
    const mapInstance = map.current;
    if (!mapInstance || mapError) return;
    markers.current.forEach((marker) => marker.remove()); markers.current.clear();
    const usable = validPlaces(places); const bounds = new LngLatBounds();
    usable.forEach((place) => {
      bounds.extend([place.longitude, place.latitude]);
      const marker = new Marker({ color: place.id === selectedId ? '#9a5b13' : '#146549' }).setLngLat([place.longitude, place.latitude]).setPopup(new Popup({ offset: 24 }).setText(place.name)).addTo(mapInstance);
      marker.getElement().addEventListener('click', () => onSelectRef.current(place.id)); markers.current.set(place.id, marker);
    });
    if (usable.length > 1) mapInstance.fitBounds(bounds, { padding: 70, maxZoom: 15 });
    else if (usable.length === 1) mapInstance.setCenter([usable[0].longitude, usable[0].latitude]);
    mapInstance.resize();
  }, [places, selectedId, mapError]);

  if (!styleUrl) return <div className="map-empty"><span className="map-unavailable-icon">⌖</span><p>Map unavailable until a permitted MapLibre style is configured.<br />The list remains the source of truth.</p></div>;
  if (mapError) return <div className="map-empty"><span className="map-unavailable-icon">!</span><p>The map background could not load.<br />Your live results remain available in the list.</p><button className="secondary-button" type="button" onClick={() => setRetry((value) => value + 1)}>Retry map</button></div>;
  if (!places.length) return <div className="map-empty"><span className="map-unavailable-icon">⌖</span><p>Your live results will appear here after a search.</p></div>;
  return <div className="map-host"><div ref={container} className="map-canvas" aria-label="Map of nearby results" />{mapLoading && <div className="map-loading" role="status">Loading map…</div>}<div className="map-attribution">© Geoapify · © OpenStreetMap contributors</div></div>;
}
