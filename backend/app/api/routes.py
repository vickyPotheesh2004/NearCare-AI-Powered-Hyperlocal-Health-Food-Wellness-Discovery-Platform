from datetime import datetime, timezone
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Request

from app.core.config import Settings, get_settings
from app.core.errors import NearCareError, as_http_exception
from app.providers.geoapify import GeoapifyProvider
from app.providers.google import GoogleProvider
from app.schemas.api import (
    CapabilitiesResponse,
    Category,
    HealthResponse,
    PlaceDetailsRequest,
    ResolveLocationRequest,
    ResolveLocationResponse,
    ReverseGeocodeRequest,
    ReverseGeocodeResponse,
    SearchRequest,
)
from app.services.search import run_search

router = APIRouter(prefix="/api/v1")


def request_id_for(request: Request) -> str:
    return getattr(request.state, "request_id", "nc_request")


def provider(settings: Settings, client=None, budget=None):
    if settings.places_provider == "google" or (settings.places_provider == "auto" and settings.google_maps_rest_api_key):
        return GoogleProvider(settings.google_maps_rest_api_key, settings.request_timeout_seconds)
    return GeoapifyProvider(settings.geoapify_api_key, settings.request_timeout_seconds, client, budget)


@router.get("/health", response_model=HealthResponse)
async def health() -> HealthResponse:
    return HealthResponse(status="ok", version="0.1.0")


@router.get("/capabilities", response_model=CapabilitiesResponse)
async def capabilities(settings: Settings = Depends(get_settings)) -> CapabilitiesResponse:
    return CapabilitiesResponse(status="ok", provider_modes=["google", "geoapify"], configured_sources={"google": bool(settings.google_maps_rest_api_key), "geoapify": bool(settings.geoapify_api_key)}, categories=list(Category), optional_ai_enabled=bool(settings.enable_llm and settings.openrouter_api_key and settings.openrouter_model))


@router.post("/locations/resolve", response_model=ResolveLocationResponse)
async def resolve_location(request: Request, body: ResolveLocationRequest, settings: Settings = Depends(get_settings)) -> ResolveLocationResponse:
    rid = f"nc_{uuid4().hex[:12]}"
    timestamp = datetime.now(timezone.utc)
    try:
        candidates = await provider(settings, getattr(request.app.state, "http_client", None), getattr(request.app.state, "provider_budget", None)).resolve(body.text, rid, timestamp)
    except NearCareError as error:
        raise as_http_exception(error, rid) from error
    return ResolveLocationResponse(request_id=rid, status="choose" if len(candidates) > 1 else "resolved" if candidates else "empty", candidates=candidates, source=provider(settings).source, retrieved_at=timestamp)


@router.post("/geocode/reverse", response_model=ReverseGeocodeResponse)
async def reverse_geocode(request: Request, body: ReverseGeocodeRequest, settings: Settings = Depends(get_settings)) -> ReverseGeocodeResponse:
    rid = f"nc_{uuid4().hex[:12]}"
    timestamp = datetime.now(timezone.utc)
    try:
        result = await provider(settings, getattr(request.app.state, "http_client", None), getattr(request.app.state, "provider_budget", None)).reverse(body.latitude, body.longitude, rid, timestamp)
    except NearCareError as error:
        raise as_http_exception(error, rid) from error
    except NotImplementedError as error:
        raise HTTPException(status_code=503, detail={"code": "PROVIDER_BLOCKED", "message": str(error), "request_id": rid}) from error
    return ReverseGeocodeResponse(request_id=rid, source=provider(settings).source, retrieved_at=timestamp, **result)


@router.post("/search")
async def search(request: Request, body: SearchRequest, settings: Settings = Depends(get_settings)):
    try:
        return await run_search(body, provider(settings, getattr(request.app.state, "http_client", None), getattr(request.app.state, "provider_budget", None)), settings)
    except NearCareError as error:
        raise as_http_exception(error, request_id_for(request)) from error
    except NotImplementedError as error:
        raise HTTPException(status_code=503, detail={"code": "PROVIDER_BLOCKED", "message": str(error), "request_id": request_id_for(request)}) from error


@router.post("/places/details")
async def place_details(request: Request, body: PlaceDetailsRequest, settings: Settings = Depends(get_settings)):
    if body.source.value != "geoapify":
        raise HTTPException(status_code=503, detail={"code": "PROVIDER_BLOCKED", "message": "Details are not enabled for this provider mode.", "request_id": request_id_for(request)})
    try:
        return await provider(settings, getattr(request.app.state, "http_client", None), getattr(request.app.state, "provider_budget", None)).details(body.provider_id)
    except NearCareError as error:
        raise as_http_exception(error, request_id_for(request)) from error
