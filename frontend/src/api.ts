import type { Candidate, LocationInput, SearchRequest, SearchResponse } from './types';

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000';

async function request<T>(path: string, init: RequestInit): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, { ...init, headers: { 'Content-Type': 'application/json', ...(init.headers ?? {}) } });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.detail?.message ?? body?.error?.message ?? 'NearCare could not complete the request.');
  return body as T;
}

export function resolveLocation(text: string, signal?: AbortSignal): Promise<{ status: string; candidates: Candidate[] }> {
  return request('/api/v1/locations/resolve', { method: 'POST', body: JSON.stringify({ text }), signal });
}

export function reverseGeocode(latitude: number, longitude: number, signal?: AbortSignal) {
  return request<{ formatted_address?: string | null; locality?: string | null; city?: string | null; state?: string | null }>('/api/v1/geocode/reverse', { method: 'POST', body: JSON.stringify({ latitude, longitude }), signal });
}

export function searchBusinesses(body: SearchRequest, signal?: AbortSignal): Promise<SearchResponse> {
  return request('/api/v1/search', { method: 'POST', body: JSON.stringify(body), signal });
}

export function getPlaceDetails(source: string, providerId: string) {
  return request<{ weekly_hours?: SearchResponse['places'][number]['weekly_hours']; phone?: string | null; website?: string | null; rating?: number | null; rating_count?: number | null }>('/api/v1/places/details', { method: 'POST', body: JSON.stringify({ source, provider_id: providerId }) });
}

export function locationFromCandidate(candidate: Candidate): LocationInput {
  return { latitude: candidate.latitude, longitude: candidate.longitude, label: candidate.label, country_code: candidate.country_code, timezone: candidate.timezone };
}
