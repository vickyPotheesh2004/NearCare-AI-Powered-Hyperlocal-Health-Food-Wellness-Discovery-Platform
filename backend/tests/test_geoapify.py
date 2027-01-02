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
            {"geometry": {"coordinates": [77.6, 12.9]}, "properties": {"name": "Diagnostic Laboratory", "place_id": "lab", "categories": ["commercial.health_and_beauty", "healthcare.clinic"]}},
            {"geometry": {"coordinates": [77.61, 12.91]}, "properties": {"name": "Verified Pharmacy", "place_id": "pharmacy", "categories": ["healthcare.pharmacy", "commercial.health_and_beauty"]}},
        ]})

    client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
    provider = GeoapifyProvider("test-key", 2, client)
    result = await provider.search(LocationInput(latitude=12.9, longitude=77.6), Category.pharmacy, None, 2000, 20, False, "test", datetime.now(timezone.utc))
    assert [place.name for place in result.places] == ["Verified Pharmacy"]
    await client.aclose()


@pytest.mark.asyncio
@pytest.mark.parametrize("categories", [
    ["healthcare.pharmacy"],
    ["commercial.health_and_beauty", "healthcare.pharmacy"],
    ["healthcare.clinic", "healthcare.pharmacy", "commercial.health_and_beauty"],
])
async def test_pharmacy_membership_is_order_independent(categories):
    async def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(200, json={"features": [{
            "geometry": {"coordinates": [77.6, 12.9]},
            "properties": {"name": "Verified Pharmacy", "place_id": "pharmacy", "categories": categories},
        }]})

    client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
    provider = GeoapifyProvider("test-key", 2, client)
    result = await provider.search(LocationInput(latitude=12.9, longitude=77.6), Category.pharmacy, None, 2000, 20, False, "test", datetime.now(timezone.utc))
    assert [place.name for place in result.places] == ["Verified Pharmacy"]
    assert result.places[0].category_evidence == "healthcare.pharmacy"
    await client.aclose()


@pytest.mark.asyncio
@pytest.mark.parametrize("categories", [[], None, [None, 4], "healthcare.pharmacy"])
async def test_pharmacy_malformed_or_missing_categories_are_excluded(categories):
    async def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(200, json={"features": [{
            "geometry": {"coordinates": [77.6, 12.9]},
            "properties": {"name": "Unknown Business", "place_id": "unknown", "categories": categories},
        }]})

    client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
    provider = GeoapifyProvider("test-key", 2, client)
    result = await provider.search(LocationInput(latitude=12.9, longitude=77.6), Category.pharmacy, None, 2000, 20, False, "test", datetime.now(timezone.utc))
    assert result.places == []
    await client.aclose()


@pytest.mark.asyncio
async def test_duplicate_provider_results_are_deduplicated():
    async def handler(request: httpx.Request) -> httpx.Response:
        feature = {"geometry": {"coordinates": [77.6, 12.9]}, "properties": {"name": "Verified Pharmacy", "place_id": "same", "categories": ["healthcare.pharmacy"]}}
        return httpx.Response(200, json={"features": [feature, feature]})

    client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
    provider = GeoapifyProvider("test-key", 2, client)
    result = await provider.search(LocationInput(latitude=12.9, longitude=77.6), Category.pharmacy, None, 2000, 20, False, "test", datetime.now(timezone.utc))
    assert len(result.places) == 1
    await client.aclose()
