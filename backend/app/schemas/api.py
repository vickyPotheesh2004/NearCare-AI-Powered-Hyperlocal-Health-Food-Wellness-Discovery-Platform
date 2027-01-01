from datetime import datetime
from enum import StrEnum

from pydantic import BaseModel, ConfigDict, Field, field_validator


class Source(StrEnum):
    google = "google"
    geoapify = "geoapify"


class MapMode(StrEnum):
    google = "google"
    maplibre = "maplibre"
    list_only = "list_only"


class Category(StrEnum):
    pharmacy = "pharmacy"
    clinic = "clinic"
    hospital = "hospital"
    healthy_food = "healthy_food"
    organic_store = "organic_store"
    wellness = "wellness"
    diagnostic_center = "diagnostic_center"
    fresh_produce = "fresh_produce"
    nutrition_store = "nutrition_store"
    vegetarian_restaurant = "vegetarian_restaurant"


class LocationInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    label: str | None = Field(default=None, max_length=160)
    country_code: str | None = Field(default=None, min_length=2, max_length=2)
    timezone: str | None = Field(default=None, max_length=64)


class ResolveLocationRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    text: str = Field(min_length=2, max_length=120)

    @field_validator("text")
    @classmethod
    def clean_text(cls, value: str) -> str:
        return " ".join(value.split())


class LocationCandidate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    candidate_id: str
    label: str
    latitude: float
    longitude: float
    country_code: str | None = None
    confidence: float | None = None
    timezone: str | None = None


class ResolveLocationResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    request_id: str
    status: str
    candidates: list[LocationCandidate] = Field(default_factory=list)
    warnings: list[str] = Field(default_factory=list)
    source: Source
    retrieved_at: datetime


class ReverseGeocodeRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)


class ReverseGeocodeResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    request_id: str
    formatted_address: str | None = None
    locality: str | None = None
    city: str | None = None
    state: str | None = None
    postcode: str | None = None
    country: str | None = None
    latitude: float
    longitude: float
    source: Source
    retrieved_at: datetime


class SearchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    query: str = Field(min_length=2, max_length=160)
    location: LocationInput | None = None
    category: Category | None = None
    radius_m: int | None = Field(default=None, ge=1000, le=10000)
    open_now: bool = False
    sort: str = Field(default="nearest", pattern="^(nearest|relevance|rating)$")
    limit: int = Field(default=20, ge=1, le=20)

    @field_validator("query")
    @classmethod
    def clean_query(cls, value: str) -> str:
        return " ".join(value.split())


class WeeklyInterval(BaseModel):
    model_config = ConfigDict(extra="forbid")

    open: str
    close: str
    spans_next_day: bool = False


class WeeklyHours(BaseModel):
    model_config = ConfigDict(extra="forbid")

    day: int = Field(ge=0, le=6)
    intervals: list[WeeklyInterval] = Field(default_factory=list)
    state: str = "unknown"


class Place(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: str
    provider_id: str
    source: Source
    name: str
    category: Category | None = None
    qualifier: str | None = None
    category_evidence: str | None = None
    address: str | None = None
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    distance_m: float | None = Field(default=None, ge=0)
    distance_kind: str | None = None
    business_status: str = "unknown"
    opening_status: str = "unknown"
    opening_status_basis: str = "unavailable"
    timezone: str | None = None
    weekly_hours: list[WeeklyHours] | None = None
    next_change_at: datetime | None = None
    phone: str | None = None
    website: str | None = None
    maps_url: str | None = None
    directions_url: str | None = None
    rating: float | None = Field(default=None, ge=0, le=5)
    rating_count: int | None = Field(default=None, ge=0)
    reviews_url: str | None = None
    maps_link_verified: bool = False
    retrieved_at: datetime
    attribution: str


class EffectiveQuery(BaseModel):
    model_config = ConfigDict(extra="forbid")

    category: Category | None = None
    radius_m: int
    open_now: bool
    qualifier: str | None = None


class SearchResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    request_id: str
    status: str
    source: Source
    map_mode: MapMode
    effective_query: EffectiveQuery
    location: LocationInput
    retrieved_at: datetime
    freshness: str = "fresh"
    places: list[Place] = Field(default_factory=list)
    warnings: list[str] = Field(default_factory=list)
    attribution: str


class PlaceDetailsRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    source: Source
    provider_id: str = Field(min_length=3, max_length=300)


class CapabilitiesResponse(BaseModel):
    status: str
    provider_modes: list[str]
    configured_sources: dict[str, bool]
    categories: list[Category]
    optional_ai_enabled: bool


class HealthResponse(BaseModel):
    status: str
    version: str
