import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Crosshair, ExternalLink, LoaderCircle, MapPin, Navigation, Phone, Search, ShieldCheck } from 'lucide-react';
import { getPlaceDetails, locationFromCandidate, resolveLocation, reverseGeocode, searchBusinesses } from './api';
import { accuracyLabel, startLocationAcquisition, type LocationReading } from './location';
import { queryForCategory, resolveSearchIntent } from './searchIntent';
import type { Candidate, Category, LocationInput, MapLocation, Place, SearchResponse } from './types';

const MapView = lazy(() => import('./MapView'));

const categories: Array<{ value: Category; label: string }> = [
  { value: 'pharmacy', label: 'Pharmacies' }, { value: 'clinic', label: 'Clinics' }, { value: 'hospital', label: 'Hospitals' },
  { value: 'healthy_food', label: 'Healthy food' }, { value: 'organic_store', label: 'Organic stores' }, { value: 'wellness', label: 'Wellness' },
];

function formatDistance(distance?: number | null) { return distance == null ? 'Distance unavailable' : `${(distance / 1000).toFixed(1)} km away`; }
function formatTime(value: string) { return new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }); }
function safeExternalUrl(value?: string | null) { if (!value) return null; try { const url = new URL(value); return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : null; } catch { return null; } }

export default function App() {
  const [locationText, setLocationText] = useState('');
  const [location, setLocation] = useState<LocationInput | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [query, setQuery] = useState('pharmacies within 2 km');
  const [category, setCategory] = useState<Category | null>(null);
  const [radius, setRadius] = useState<number | null>(null);
  const [openNow, setOpenNow] = useState(false);
  const [sort, setSort] = useState<'nearest' | 'relevance' | 'rating'>('nearest');
  const [result, setResult] = useState<SearchResponse | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'locating' | 'resolving' | 'loading' | 'error'>('idle');
  const [message, setMessage] = useState('Choose a location to discover nearby places.');
  const [activeView, setActiveView] = useState<'list' | 'map'>('list');
  const [mapLocation, setMapLocation] = useState<MapLocation | null>(null);
  const [pendingPin, setPendingPin] = useState<MapLocation | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const sequence = useRef(0);
  const controller = useRef<AbortController | null>(null);
  const resolveController = useRef<AbortController | null>(null);
  const reverseController = useRef<AbortController | null>(null);
  const locationSequence = useRef(0);
  const acquisitionCleanup = useRef<(() => void) | null>(null);
  const reverseTimer = useRef<number | null>(null);
  const skippedAutoSearchKey = useRef<string | null>(null);

  const invalidateSearch = () => { controller.current?.abort(); sequence.current += 1; setResult(null); setSelectedId(null); };
  const chooseCandidate = (candidate: Candidate) => { stopAcquisition(); resolveController.current?.abort(); reverseController.current?.abort(); invalidateSearch(); setPendingPin(null); setAccuracy(null); setMapLocation({ latitude: candidate.latitude, longitude: candidate.longitude, accuracy: null, source: 'manual' }); setLocation(locationFromCandidate(candidate)); setLocationText(candidate.label); setCandidates([]); setMessage('Location selected. Search when you are ready.'); };

  const resolve = async () => {
    if (locationText.trim().length < 2) { setMessage('Enter a city, neighbourhood, or address first.'); setStatus('error'); return; }
    resolveController.current?.abort(); resolveController.current = new AbortController();
    setStatus('resolving'); setMessage('Finding matching locations…');
    try { const response = await resolveLocation(locationText.trim(), resolveController.current.signal); setCandidates(response.candidates); setStatus('idle'); setMessage(response.candidates.length ? 'Select a location to continue.' : 'No matching location found. Try a broader place name.'); }
    catch (error) { if (error instanceof DOMException && error.name === 'AbortError') return; setStatus('error'); setMessage(error instanceof Error ? error.message : 'Location lookup failed.'); }
  };

  const stopAcquisition = () => { acquisitionCleanup.current?.(); acquisitionCleanup.current = null; };

  const reverseCurrentLocation = (reading: Pick<LocationReading, 'latitude' | 'longitude'>, source: 'gps' | 'manual') => {
    const current = ++locationSequence.current;
    reverseController.current?.abort();
    if (reverseTimer.current != null) window.clearTimeout(reverseTimer.current);
    setLocation({ latitude: reading.latitude, longitude: reading.longitude, label: source === 'gps' ? 'Current location (address resolving)' : 'Selected location (address resolving)' });
    setLocationText(source === 'gps' ? 'Resolving current location…' : 'Resolving selected location…');
    setStatus('resolving'); setMessage('Resolving your location…');
    reverseTimer.current = window.setTimeout(() => {
      reverseController.current = new AbortController();
      void reverseGeocode(reading.latitude, reading.longitude, reverseController.current.signal).then((address) => {
        if (current !== locationSequence.current) return;
        const label = address.formatted_address || [address.locality, address.city, address.state].filter(Boolean).join(', ') || (source === 'gps' ? 'Current location (address unavailable)' : 'Selected location (address unavailable)');
        setLocation((value) => value ? { ...value, label } : value); setLocationText(label); setStatus('idle');
        setMessage(address.formatted_address ? 'Location ready. Search when you are ready.' : 'Location ready; the provider did not return a full address.');
      }).catch((error) => {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        if (current !== locationSequence.current) return;
        const label = source === 'gps' ? 'Current location (address unavailable)' : 'Selected location (address unavailable)';
        setLocationText(label); setLocation((value) => value ? { ...value, label } : value); setStatus('idle'); setMessage('Location ready; address lookup was unavailable. Search can continue.');
      });
    }, 450);
  };

  const useGps = () => {
    if (!navigator.geolocation) { setMessage('GPS is unavailable in this browser. Use manual location instead.'); setStatus('error'); return; }
    stopAcquisition(); setPendingPin(null); setStatus('locating'); setMessage('Waiting for your location permission…');
    acquisitionCleanup.current = startLocationAcquisition({
      onReading: (reading) => { invalidateSearch(); setAccuracy(reading.accuracy); setMapLocation({ latitude: reading.latitude, longitude: reading.longitude, accuracy: reading.accuracy, source: 'gps' }); reverseCurrentLocation(reading, 'gps'); },
      onComplete: (reading) => { if (reading) { setStatus('idle'); setMessage(`Location ready · ${accuracyLabel(reading.accuracy)} · ${Math.round(reading.accuracy)} m accuracy.`); } },
      onError: (error) => { setStatus('error'); setMessage(error); },
    });
  };

  const confirmPin = () => { if (!pendingPin) return; stopAcquisition(); const reading = { latitude: pendingPin.latitude, longitude: pendingPin.longitude }; setMapLocation({ ...pendingPin, source: 'manual', accuracy: null }); setPendingPin(null); setAccuracy(null); reverseCurrentLocation(reading, 'manual'); };

  const onLocationDrag = (latitude: number, longitude: number) => { setPendingPin({ latitude, longitude, accuracy: null, source: 'manual' }); setMessage('Location pin moved. Confirm it to use this search origin.'); };

  useEffect(() => () => { stopAcquisition(); resolveController.current?.abort(); reverseController.current?.abort(); controller.current?.abort(); if (reverseTimer.current != null) window.clearTimeout(reverseTimer.current); }, []);

  const search = async () => {
    if (!location) { setStatus('error'); setMessage('Choose a location or use GPS before searching.'); return; }
    const resolved = resolveSearchIntent(query, category, radius);
    if (resolved.error || !resolved.category) { setStatus('error'); setMessage(resolved.error ?? 'Choose a business category first.'); return; }
    const effectiveCategory = resolved.category;
    const effectiveRadius = resolved.radius_m;
    setCategory(effectiveCategory); setRadius(effectiveRadius);
    skippedAutoSearchKey.current = `${query}|${effectiveCategory}|${effectiveRadius}|${openNow}|${sort}`;
    controller.current?.abort(); const current = ++sequence.current; controller.current = new AbortController(); setStatus('loading'); setMessage('Searching live providers…');
    try {
      const response = await searchBusinesses({ query, location, category: effectiveCategory, radius_m: effectiveRadius, open_now: openNow, sort, limit: 20 }, controller.current.signal);
      if (current !== sequence.current) return; setResult(response); setSelectedId(response.places[0]?.id ?? null); setCategory(response.effective_query.category); setStatus('idle'); setMessage(response.places.length ? `${response.places.length} live places found.` : 'No places matched. Try a wider radius or another category.');
    } catch (error) { if (error instanceof DOMException && error.name === 'AbortError') return; setStatus('error'); setMessage(error instanceof Error ? error.message : 'Search failed.'); }
  };

  useEffect(() => {
    const key = `${query}|${category}|${radius}|${openNow}|${sort}`;
    if (skippedAutoSearchKey.current === key) { skippedAutoSearchKey.current = null; return; }
    if (location && (category || radius || openNow || sort !== 'nearest')) void search();
  }, [category, radius, openNow, sort]);

  return <div className="app-shell">
    <header className="topbar"><div className="brand"><div className="brand-mark"><MapPin size={20} /></div><span>NearCare</span></div><span className="topbar-note">Nearby care, food & wellness</span><a href="#about">About & privacy</a></header>
    <main className="main-content">
      <section className="hero"><div><p className="eyebrow">LIVE LOCAL DISCOVERY</p><h1>Find places that fit your day.</h1><p className="hero-copy">Search nearby healthcare, pharmacies, food and wellness businesses using real provider data.</p></div><div className="privacy-note"><ShieldCheck size={18} /><span>Location is used only for your search.</span></div></section>
      <section className="search-panel" aria-label="NearCare search">
        <div className="location-row"><label className="input-group" htmlFor="location-input"><span>Where are you?</span><input id="location-input" name="location" value={locationText} onChange={(event) => { const value = event.target.value; setLocationText(value); setCandidates([]); if (location && value !== location.label) { locationSequence.current += 1; stopAcquisition(); resolveController.current?.abort(); reverseController.current?.abort(); invalidateSearch(); setLocation(null); setMapLocation(null); setAccuracy(null); } }} onKeyDown={(event) => { if (event.key === 'Enter') void resolve(); }} placeholder="Neighbourhood or city" aria-label="Location" /><button className="text-button" onClick={useGps} type="button"><Crosshair size={16} /> Use my location</button></label><button className="secondary-button" onClick={() => void resolve()} disabled={status === 'resolving'} type="button">{status === 'resolving' ? <LoaderCircle className="spin" size={16} /> : <Search size={16} />} Find location</button></div>
        {candidates.length > 0 && <div className="candidate-list" role="listbox" aria-label="Location candidates">{candidates.map((candidate) => <button key={candidate.candidate_id} className="candidate" onClick={() => chooseCandidate(candidate)} type="button"><MapPin size={16} /><span>{candidate.label}</span></button>)}</div>}
        <div className="query-row"><label className="query-input" htmlFor="business-query"><Search size={18} /><input id="business-query" name="query" value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') void search(); }} placeholder="Try ‘clinics near me’" aria-label="Business search" /><button className="primary-button" onClick={() => void search()} type="button">Search</button></label></div>
        <div className="control-row"><div className="chips" aria-label="Categories">{categories.map((item) => <button key={item.value} type="button" className={`chip ${category === item.value ? 'active' : ''}`} onClick={() => { const next = category === item.value ? null : item.value; if (next) setQuery(queryForCategory(next, radius)); setCategory(next); }}>{item.label}</button>)}</div><label className="compact-control" htmlFor="radius-select">Radius<select id="radius-select" name="radius" value={radius ?? ''} onChange={(event) => setRadius(event.target.value ? Number(event.target.value) : null)}><option value="">From query</option><option value="1000">1 km</option><option value="2000">2 km</option><option value="5000">5 km</option><option value="10000">10 km</option></select></label><label className="compact-control" htmlFor="sort-select">Sort<select id="sort-select" name="sort" value={sort} onChange={(event) => setSort(event.target.value as typeof sort)}><option value="nearest">Nearest</option><option value="relevance">Relevance</option><option value="rating">Rating</option></select></label><label className="check-control" htmlFor="open-now"><input id="open-now" name="openNow" type="checkbox" checked={openNow} onChange={(event) => setOpenNow(event.target.checked)} /> Open now</label></div>
      </section>
      <div className="status-line" role="status" aria-live="polite"><span className={status === 'error' ? 'status-error' : ''}>{status === 'loading' || status === 'resolving' || status === 'locating' ? <LoaderCircle className="spin" size={16} /> : <span className="status-dot" />}{message}</span>{accuracy != null && <span>{accuracyLabel(accuracy)} · {Math.round(accuracy)} m accuracy</span>}{result && <span>Last fetched {formatTime(result.retrieved_at)}</span>}</div>
      <div className="view-toggle"><button className={activeView === 'list' ? 'active' : ''} onClick={() => setActiveView('list')} type="button">List</button><button className={activeView === 'map' ? 'active' : ''} onClick={() => setActiveView('map')} type="button">Map</button></div>
      <section className="results-layout">
        <div className={`results-pane ${activeView === 'map' ? 'mobile-hidden' : ''}`}><div className="results-header"><div><p className="eyebrow">NEARBY RESULTS</p><h2>{result?.places.length ?? 0} places</h2></div>{result && <span className="source-badge">Source: {result.source}</span>}</div>{result?.warnings.map((warning) => <div className="warning" key={warning}>{warning}</div>)}{!result && status === 'idle' && <div className="empty-state"><MapPin size={28} /><h3>Your next place is nearby.</h3><p>Choose a location, then search for a pharmacy, clinic, healthy food, or wellness business.</p></div>}{result?.places.map((place) => <PlaceCard key={place.id} place={place} selected={selectedId === place.id} onSelect={() => setSelectedId(place.id)} />)}{result && result.places.length === 0 && <div className="empty-state"><Search size={28} /><h3>No matching places</h3><p>Try a wider radius, another category, or a nearby neighbourhood.</p></div>}</div>
        <div className={`map-pane ${activeView === 'list' ? 'mobile-hidden' : ''}`}><Suspense fallback={<div className="map-empty">Loading map module…</div>}><MapView places={result?.places ?? []} selectedId={selectedId} userLocation={mapLocation} pendingLocation={pendingPin} onLocationDrag={onLocationDrag} onSelect={(id) => { setSelectedId(id); setActiveView('list'); }} /></Suspense>{pendingPin && <div className="pin-confirm"><span>Search origin moved</span><button className="primary-button" type="button" onClick={confirmPin}>Use this location</button></div>}</div>
      </section>
    </main>
    <footer id="about"><span>NearCare uses provider-supported information only. Missing details stay unknown.</span><span>Built for responsible local discovery.</span></footer>
  </div>;
}

function PlaceCard({ place, selected, onSelect }: { place: Place; selected: boolean; onSelect: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const [details, setDetails] = useState<Pick<Place, 'weekly_hours' | 'phone' | 'website' | 'rating' | 'rating_count'> | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const loadDetails = async () => {
    if (details) { setExpanded((value) => !value); return; }
    setDetailsLoading(true);
    try { setDetails(await getPlaceDetails(place.source, place.provider_id)); setExpanded(true); }
    catch { setDetails({ weekly_hours: null, phone: null, website: null, rating: null, rating_count: null }); setExpanded(true); }
    finally { setDetailsLoading(false); }
  };
  const shownDetails = details ?? place;
  const website = safeExternalUrl(shownDetails.website);
  return <article className={`place-card ${selected ? 'selected' : ''}`} onClick={onSelect}><div className="card-top"><div><p className="category-label">{place.category?.replaceAll('_', ' ') ?? 'Nearby business'}</p><h3>{place.name}</h3></div><span className="distance">{formatDistance(place.distance_m)}</span></div><p className="address">{place.address ?? 'Address unavailable'}</p><div className="metadata"><span className={`open-status ${place.opening_status}`}>{place.opening_status === 'unknown' ? 'Hours unavailable' : place.opening_status}</span><span>{place.rating == null ? 'Rating unavailable' : `★ ${place.rating.toFixed(1)}${place.rating_count ? ` (${place.rating_count})` : ''}`}</span></div>{expanded && <div className="details-panel"><p><strong>Provider details</strong></p>{shownDetails.weekly_hours?.length ? shownDetails.weekly_hours.map((day) => <div key={day.day} className="hours-row"><span>{['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][day.day]}</span><span>{day.intervals.length ? day.intervals.map((interval) => `${interval.open}–${interval.close}`).join(', ') : 'Unknown'}</span></div>) : <p className="muted">Hours unavailable from this source.</p>}{website && <a href={website} target="_blank" rel="noreferrer">Official website</a>}</div>}<div className="card-actions"><button className="details-button" type="button" onClick={(event) => { event.stopPropagation(); void loadDetails(); }}>{detailsLoading ? 'Loading…' : expanded ? 'Hide details' : 'View details'}</button>{place.directions_url && <a href={place.directions_url} target="_blank" rel="noreferrer" onClick={(event) => event.stopPropagation()}><Navigation size={15} /> Directions</a>}{place.maps_url && <a href={place.maps_url} target="_blank" rel="noreferrer" onClick={(event) => event.stopPropagation()}><ExternalLink size={15} /> View on Google Maps</a>}{place.phone && <a href={`tel:${place.phone}`} onClick={(event) => event.stopPropagation()}><Phone size={15} /> Call</a>}</div></article>;
}
