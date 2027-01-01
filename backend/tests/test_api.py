import httpx
import pytest

from app.main import app


@pytest.fixture
async def client():
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test") as test_client:
        yield test_client


@pytest.mark.asyncio
async def test_health_does_not_call_provider(client):
    response = await client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


@pytest.mark.asyncio
async def test_capabilities_redact_key_values(client):
    response = await client.get("/api/v1/capabilities")
    assert response.status_code == 200
    assert response.json()["configured_sources"] == {"google": False, "geoapify": False}


@pytest.mark.asyncio
async def test_search_without_location_is_rejected_before_provider_call(client):
    response = await client.post("/api/v1/search", json={"query": "pharmacies within 2 km", "location": None, "limit": 20})
    assert response.status_code == 422
    assert response.json()["detail"]["code"] == "LOCATION_REQUIRED"


@pytest.mark.asyncio
async def test_search_with_location_without_key_is_explicitly_unavailable(client):
    response = await client.post("/api/v1/search", json={"query": "pharmacies within 2 km", "location": {"latitude": 12.9, "longitude": 77.6, "label": "Test location"}, "limit": 20})
    assert response.status_code == 503
    assert response.json()["detail"]["code"] == "PROVIDER_NOT_CONFIGURED"


@pytest.mark.asyncio
async def test_reverse_geocode_rejects_invalid_coordinates(client):
    response = await client.post("/api/v1/geocode/reverse", json={"latitude": 91, "longitude": 77.6})
    assert response.status_code == 422


@pytest.mark.asyncio
async def test_reverse_geocode_without_key_is_explicitly_unavailable(client):
    response = await client.post("/api/v1/geocode/reverse", json={"latitude": 12.9, "longitude": 77.6})
    assert response.status_code == 503
    assert response.json()["detail"]["code"] == "PROVIDER_NOT_CONFIGURED"
