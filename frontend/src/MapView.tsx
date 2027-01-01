import { useEffect, useRef } from 'react';
import { LngLatBounds, Map as MapLibreMap, Marker, NavigationControl, Popup } from 'maplibre-gl';
import type { Place } from './types';

type Props = { places: Place[]; selectedId: string | null; onSelect: (id: string) => void };

export default function MapView({ places, selectedId, onSelect }: Props) {
  const container = useRef<HTMLDivElement | null>(null);
  const map = useRef<MapLibreMap | null>(null);
  const styleUrl = import.meta.env.VITE_MAP_STYLE_URL as string | undefined;

  useEffect(() => {
    if (!container.current || !styleUrl || !places.length) return;
    const first = places[0];
    const mapInstance = new MapLibreMap({ container: container.current, style: styleUrl, center: [first.longitude, first.latitude], zoom: 13 });
    map.current = mapInstance;
    mapInstance.addControl(new NavigationControl(), 'top-right');
    const bounds = new LngLatBounds();
    places.forEach((place) => {
      bounds.extend([place.longitude, place.latitude]);
      const marker = new Marker({ color: place.id === selectedId ? '#9a5b13' : '#146549' })
        .setLngLat([place.longitude, place.latitude])
        .setPopup(new Popup({ offset: 24 }).setText(place.name))
        .addTo(mapInstance);
      marker.getElement().addEventListener('click', () => onSelect(place.id));
    });
    if (places.length > 1) mapInstance.fitBounds(bounds, { padding: 70, maxZoom: 15 });
    return () => { map.current?.remove(); map.current = null; };
  }, [places, selectedId, styleUrl, onSelect]);

  if (!styleUrl) return <div className="map-empty"><span className="map-unavailable-icon">⌖</span><p>Map unavailable until a permitted MapLibre style is configured.<br />The list remains the source of truth.</p></div>;
  if (!places.length) return <div className="map-empty"><span className="map-unavailable-icon">⌖</span><p>Your live results will appear here after a search.</p></div>;
  return <div className="map-host"><div ref={container} className="map-canvas" aria-label="Map of nearby results" /><div className="map-attribution">© Geoapify · © OpenStreetMap contributors</div></div>;
}
