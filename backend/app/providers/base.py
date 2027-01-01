from dataclasses import dataclass
from datetime import datetime
from typing import Protocol

from app.schemas.api import Category, LocationCandidate, LocationInput, Place, Source


@dataclass(frozen=True)
class ProviderSearch:
    places: list[Place]
    source: Source
    attribution: str
    map_mode: str
    warnings: list[str]


class PlacesProvider(Protocol):
    source: Source

    async def resolve(self, text: str, request_id: str, retrieved_at: datetime) -> list[LocationCandidate]: ...

    async def reverse(self, latitude: float, longitude: float, request_id: str, retrieved_at: datetime) -> dict[str, object]: ...

    async def search(
        self,
        location: LocationInput,
        category: Category | None,
        qualifier: str | None,
        radius_m: int,
        limit: int,
        open_now: bool,
        request_id: str,
        retrieved_at: datetime,
    ) -> ProviderSearch: ...
