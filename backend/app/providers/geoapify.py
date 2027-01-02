from datetime import datetime
from typing import Any

import httpx

from app.core.errors import NearCareError, provider_not_configured
from app.core.http import ProviderHttp
from app.providers.base import ProviderSearch
from app.schemas.api import Category, LocationCandidate, LocationInput, Place, Source
from app.services.hours import parse_simple_weekly_hours
from app.services.links import maps_links
from app.services.rank import haversine_m

CATEGORY_MAP = {
    Category.pharmacy: "healthcare.pharmacy",
    Category.clinic: "healthcare.clinic_or_praxis",
    Category.hospital: "healthcare.hospital",
    Category.wellness: "commercial.health_and_beauty",
    Category.healthy_food: "commercial.food_and_drink",
    Category.organic_store: "commercial.food_and_drink",
    Category.fresh_produce: "commercial.food_and_drink",
    Category.nutrition_store: "commercial.health_and_beauty",
    Category.diagnostic_center: "healthcare.clinic",
    Category.vegetarian_restaurant: "catering.restaurant",
}


def normalize_provider_categories(value: Any) -> list[str]:
    """Normalize only explicit provider categories; never infer from names."""
    if not isinstance(value, (list, tuple, set)):
        return []
    categories: list[str] = []
    seen: set[str] = set()
    for item in value:
        if not isinstance(item, str):
            continue
        category = item.strip().casefold()
        if category and category not in seen:
            categories.append(category)
            seen.add(category)
    return categories


class GeoapifyProvider:
    source = Source.geoapify
    base_url = "https://api.geoapify.com/v1"

    def __init__(self, api_key: str | None, timeout: float, client: httpx.AsyncClient | None = None, budget=None):
        self.api_key = api_key
        self.timeout = timeout
        self.http = ProviderHttp(client or httpx.AsyncClient(timeout=timeout, follow_redirects=False), budget=budget)

    def _require_key(self) -> str:
        if not self.api_key:
            raise provider_not_configured("Geoapify")
        return self.api_key

    async def resolve(self, text: str, request_id: str, retrieved_at: datetime) -> list[LocationCandidate]:
        key = self._require_key()
        response = await self.http.request(lambda: self.http.client.get(f"{self.base_url}/geocode/search", params={"text": text, "format": "geojson", "limit": 5, "apiKey": key}))
        if response.status_code == 429:
            raise NearCareError("PROVIDER_QUOTA", "Location search limit reached. Try again later.", 429)
        if response.is_error:
            raise NearCareError("PROVIDER_UNAVAILABLE", "The location provider is unavailable.", 503)
        payload = response.json()
        candidates: list[LocationCandidate] = []
        for index, feature in enumerate(payload.get("features", [])):
            coords = (feature.get("geometry") or {}).get("coordinates", [])
            props = feature.get("properties") or {}
            if len(coords) < 2:
                continue
            candidates.append(LocationCandidate(candidate_id=str(props.get("place_id", index)), label=str(props.get("formatted", text)), latitude=float(coords[1]), longitude=float(coords[0]), country_code=props.get("country_code"), confidence=props.get("rank", {}).get("confidence")))
        return candidates

    async def reverse(self, latitude: float, longitude: float, request_id: str, retrieved_at: datetime) -> dict[str, object]:
        key = self._require_key()
        response = await self.http.request(lambda: self.http.client.get(f"{self.base_url}/geocode/reverse", params={"lat": latitude, "lon": longitude, "format": "geojson", "limit": 1, "apiKey": key}))
        if response.status_code == 429:
            raise NearCareError("PROVIDER_QUOTA", "Address lookup limit reached. Try again later.", 429)
        if response.is_error:
            raise NearCareError("PROVIDER_UNAVAILABLE", "The address provider is unavailable.", 503)
        features = response.json().get("features", [])
        properties = (features[0] if features else {}).get("properties") or {}
        return {"formatted_address": properties.get("formatted"), "locality": properties.get("locality"), "city": properties.get("city") or properties.get("municipality"), "state": properties.get("state"), "postcode": properties.get("postcode"), "country": properties.get("country"), "latitude": latitude, "longitude": longitude}

    async def search(self, location: LocationInput, category: Category | None, qualifier: str | None, radius_m: int, limit: int, open_now: bool, request_id: str, retrieved_at: datetime) -> ProviderSearch:
        key = self._require_key()
        categories = CATEGORY_MAP.get(category, "healthcare,commercial,catering") if category else "healthcare,commercial,catering"
        text = qualifier or ""
        params = {"categories": categories, "filter": f"circle:{location.longitude},{location.latitude},{radius_m}", "bias": f"proximity:{location.longitude},{location.latitude}", "limit": limit, "apiKey": key}
        if text:
            params["name"] = text
        response = await self.http.request(lambda: self.http.client.get("https://api.geoapify.com/v2/places", params=params))
        if response.status_code == 429:
            raise NearCareError("PROVIDER_QUOTA", "Nearby search limit reached. Try again later.", 429)
        if response.is_error:
            raise NearCareError("PROVIDER_UNAVAILABLE", "The nearby places provider is unavailable.", 503)
        payload = response.json()
        places: list[Place] = []
        warnings: list[str] = []
        filtered_category_rows = 0
        unverified_category_rows = 0
        seen_provider_ids: set[str] = set()
        for feature in payload.get("features", []):
            props: dict[str, Any] = feature.get("properties") or {}
            coords = (feature.get("geometry") or {}).get("coordinates", [])
            if len(coords) < 2 or not props.get("name"):
                continue
            lat, lon = float(coords[1]), float(coords[0])
            distance = haversine_m(location.latitude, location.longitude, lat, lon)
            provider_categories = normalize_provider_categories(props.get("categories"))
            provider_id = str(props.get("place_id") or f"{lat}:{lon}:{props['name']}")
            # Category order is not authoritative. Use exact provider evidence.
            if category == Category.pharmacy and "healthcare.pharmacy" not in provider_categories:
                filtered_category_rows += 1
                continue
            if provider_id in seen_provider_ids:
                continue
            seen_provider_ids.add(provider_id)
            address = props.get("formatted") or props.get("address_line1")
            maps_url, directions_url, verified = maps_links(str(props["name"]), address, None, False)
            evidence = "healthcare.pharmacy" if "healthcare.pharmacy" in provider_categories else (provider_categories[0] if provider_categories else None)
            display_category = category if category in {Category.pharmacy, Category.clinic, Category.hospital, Category.diagnostic_center} else None
            if category not in {Category.pharmacy, Category.clinic, Category.hospital, Category.diagnostic_center}:
                unverified_category_rows += 1
            places.append(Place(id=f"geoapify:{provider_id}", provider_id=provider_id, source=Source.geoapify, name=str(props["name"]), category=display_category, qualifier=qualifier, category_evidence=evidence, address=address, latitude=lat, longitude=lon, distance_m=distance, distance_kind="straight_line", business_status="unknown", opening_status="unknown", phone=props.get("contact", {}).get("phone") or props.get("phone"), website=props.get("website"), maps_url=maps_url, directions_url=directions_url, maps_link_verified=verified, retrieved_at=retrieved_at, attribution="© Geoapify contributors"))
        if filtered_category_rows:
            warnings.append(f"{filtered_category_rows} provider result(s) were excluded because Geoapify did not verify the requested pharmacy category.")
        if unverified_category_rows:
            warnings.append(f"{unverified_category_rows} result(s) are shown without a verified {category.value if category else 'requested'} classification because provider metadata was broad or incomplete.")
        return ProviderSearch(places=places, source=Source.geoapify, attribution="© Geoapify contributors", map_mode="maplibre", warnings=warnings)

    async def details(self, provider_id: str) -> dict[str, Any]:
        key = self._require_key()
        response = await self.http.request(lambda: self.http.client.get("https://api.geoapify.com/v2/place-details", params={"id": provider_id, "features": "details", "apiKey": key}))
        if response.status_code == 429:
            raise NearCareError("PROVIDER_QUOTA", "Place details limit reached. Try again later.", 429)
        if response.is_error:
            raise NearCareError("PROVIDER_UNAVAILABLE", "Place details are unavailable.", 503)
        features = response.json().get("features", [])
        properties = (features[0] if features else {}).get("properties", {})
        opening_hours = properties.get("opening_hours")
        return {
            "provider_id": provider_id,
            "phone": properties.get("contact", {}).get("phone") or properties.get("phone"),
            "website": properties.get("website"),
            "weekly_hours": parse_simple_weekly_hours(opening_hours),
            "opening_hours_source": "Geoapify Place Details" if opening_hours else None,
            "rating": properties.get("rating"),
            "rating_count": properties.get("rating_count"),
        }
