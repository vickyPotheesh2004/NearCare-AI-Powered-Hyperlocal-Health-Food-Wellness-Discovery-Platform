from datetime import datetime, timezone
from uuid import uuid4

from app.core.config import Settings
from app.core.errors import NearCareError
from app.providers.base import PlacesProvider
from app.schemas.api import EffectiveQuery, SearchRequest, SearchResponse
from app.services.intent import parse_intent


def request_id() -> str:
    return f"nc_{uuid4().hex[:12]}"


async def run_search(request: SearchRequest, provider: PlacesProvider, settings: Settings) -> SearchResponse:
    rid = request_id()
    retrieved_at = datetime.now(timezone.utc)
    intent = parse_intent(request.query, request.category, request.radius_m, request.open_now)
    if intent.unsupported_reason:
        raise NearCareError("UNSUPPORTED_QUERY", intent.unsupported_reason, 422)
    if request.location is None:
        raise NearCareError("LOCATION_REQUIRED", "Choose a location or allow GPS before searching.", 422)
    if intent.location_text and request.location.label:
        requested = intent.location_text.casefold()
        selected = request.location.label.casefold()
        if requested not in selected and selected not in requested:
            raise NearCareError("LOCATION_CONFIRMATION_REQUIRED", "Resolve and select the named search location before searching.", 422)
    radius = intent.radius_m or 2000
    result = await provider.search(request.location, intent.category, intent.qualifier, radius, request.limit, intent.open_now, rid, retrieved_at)
    places = result.places
    if request.sort == "rating":
        places = sorted(places, key=lambda place: (place.rating is None, -(place.rating or 0), place.id))
    elif request.sort == "relevance":
        places = sorted(places, key=lambda place: place.id)
    else:
        places = sorted(places, key=lambda place: (place.distance_m is None, place.distance_m if place.distance_m is not None else float("inf"), place.id))
    warnings = list(result.warnings)
    if intent.open_now:
        known = [place for place in places if place.opening_status in {"open", "closed"}]
        unknown_count = len(places) - len(known)
        if known:
            places = [place for place in known if place.opening_status == "open"]
        elif unknown_count:
            warnings.append("Open-now status is unavailable from this provider; results were not filtered.")
        if unknown_count and known:
            warnings.append(f"{unknown_count} result(s) were not evaluated because opening hours were unavailable.")
    return SearchResponse(request_id=rid, status="ok" if places else "empty", source=result.source, map_mode=result.map_mode, effective_query=EffectiveQuery(category=intent.category, radius_m=radius, open_now=intent.open_now, qualifier=intent.qualifier), location=request.location, retrieved_at=retrieved_at, places=places, warnings=warnings, attribution=result.attribution)
