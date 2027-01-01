from datetime import datetime

from app.core.errors import provider_not_configured
from app.providers.base import ProviderSearch
from app.schemas.api import Category, LocationCandidate, LocationInput, Source


class GoogleProvider:
    source = Source.google

    def __init__(self, api_key: str | None, timeout: float):
        self.api_key = api_key
        self.timeout = timeout

    def _require_key(self) -> str:
        if not self.api_key:
            raise provider_not_configured("Google Places")
        return self.api_key

    async def resolve(self, text: str, request_id: str, retrieved_at: datetime) -> list[LocationCandidate]:
        raise provider_not_configured("Google geocoding")

    async def reverse(self, latitude: float, longitude: float, request_id: str, retrieved_at: datetime) -> dict[str, object]:
        raise provider_not_configured("Google reverse geocoding")

    async def search(self, location: LocationInput, category: Category | None, qualifier: str | None, radius_m: int, limit: int, open_now: bool, request_id: str, retrieved_at: datetime) -> ProviderSearch:
        self._require_key()
        raise NotImplementedError("Google Places adapter is gated until its current field mask and authorized key are probed.")
