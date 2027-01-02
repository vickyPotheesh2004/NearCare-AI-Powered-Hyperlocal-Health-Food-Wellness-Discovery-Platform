from datetime import datetime, timezone

import httpx
import pytest

from app.providers.geoapify import GeoapifyProvider
from app.schemas.api import Category, LocationInput


@pytest.mark.asyncio
async def test_pharmacy_search_excludes_rows_without_verified_pharmacy_category():
    async def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(200, json={"features": [
            {"geometry": {"coordinates": [77.6, 12.9]}, "properties": {"name": "Diagnostic Laboratory", "place_id": "lab", "categories": ["commercial.health_and_beauty"]}},
            {"geometry": {"coordinates": [77.61, 12.91]}, "properties": {"name": "Verified Pharmacy", "place_id": "pharmacy", "categories": ["healthcare.pharmacy"]}},
        ]})

    client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
    provider = GeoapifyProvider("test-key", 2, client)
    result = await provider.search(LocationInput(latitude=12.9, longitude=77.6), Category.pharmacy, None, 2000, 20, False, "test", datetime.now(timezone.utc))
    assert [place.name for place in result.places] == ["Verified Pharmacy"]
    assert result.warnings
    await client.aclose()


@pytest.mark.asyncio
async def test_pharmacy_search_excludes_broad_primary_category_even_if_query_matches():
    async def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(200, json={"features": [
            {"geometry": {"coordinates": [77.6, 12.9]}, "properties": {"name": "Diagnostic Laboratory", "place_id": "lab", "categories": ["commercial.health_and_beauty", "healthcare.pharmacy"]}},
            {"geometry": {"coordinates": [77.61, 12.91]}, "properties": {"name": "Verified Pharmacy", "place_id": "pharmacy", "categories": ["healthcare.pharmacy", "commercial.health_and_beauty"]}},
        ]})

    client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
    provider = GeoapifyProvider("test-key", 2, client)
    result = await provider.search(LocationInput(latitude=12.9, longitude=77.6), Category.pharmacy, None, 2000, 20, False, "test", datetime.now(timezone.utc))
    assert [place.name for place in result.places] == ["Verified Pharmacy"]
    await client.aclose()
