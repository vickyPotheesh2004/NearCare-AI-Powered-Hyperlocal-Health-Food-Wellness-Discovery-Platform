export type Category = 'pharmacy' | 'clinic' | 'hospital' | 'healthy_food' | 'organic_store' | 'wellness';
export type MapMode = 'google' | 'maplibre' | 'list_only';

export interface LocationInput { latitude: number; longitude: number; label?: string | null; country_code?: string | null; timezone?: string | null }
export interface MapLocation { latitude: number; longitude: number; accuracy?: number | null; source: 'gps' | 'manual' }
export interface Candidate { candidate_id: string; label: string; latitude: number; longitude: number; country_code?: string | null; confidence?: number | null; timezone?: string | null }
export interface Interval { open: string; close: string; spans_next_day: boolean }
export interface WeeklyHours { day: number; intervals: Interval[]; state: string }
export interface Place {
  id: string; provider_id: string; source: 'google' | 'geoapify'; name: string; category?: Category | null; qualifier?: string | null;
  category_evidence?: string | null; address?: string | null; latitude: number; longitude: number; distance_m?: number | null;
  distance_kind?: string | null; business_status: string; opening_status: 'open' | 'closed' | 'unknown'; opening_status_basis: string;
  timezone?: string | null; weekly_hours?: WeeklyHours[] | null; phone?: string | null; website?: string | null;
  maps_url?: string | null; directions_url?: string | null; rating?: number | null; rating_count?: number | null;
  reviews_url?: string | null; maps_link_verified: boolean; retrieved_at: string; attribution: string;
}
export interface SearchResponse { request_id: string; status: string; source: 'google' | 'geoapify'; map_mode: MapMode; effective_query: { category?: Category | null; radius_m: number; open_now: boolean; qualifier?: string | null }; location: LocationInput; retrieved_at: string; freshness: string; places: Place[]; warnings: string[]; attribution: string }
export interface SearchRequest { query: string; location: LocationInput | null; category: Category | null; radius_m: number | null; open_now: boolean; sort: 'nearest' | 'relevance' | 'rating'; limit: number }
