import logging
from contextlib import asynccontextmanager
from time import perf_counter
from uuid import uuid4

import httpx
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.routes import router
from app.core.config import get_settings
from app.core.http import ProviderAttemptBudget

settings = get_settings()
logger = logging.getLogger("nearcare.api")


@asynccontextmanager
async def lifespan(application: FastAPI):
    application.state.http_client = httpx.AsyncClient(timeout=httpx.Timeout(settings.request_timeout_seconds, connect=2.0), limits=httpx.Limits(max_connections=12, max_keepalive_connections=6), follow_redirects=False)
    application.state.provider_budget = ProviderAttemptBudget(settings.provider_daily_budget)
    yield
    await application.state.http_client.aclose()


app = FastAPI(title="NearCare API", version="0.1.0", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origin_list, allow_credentials=False, allow_methods=["GET", "POST"], allow_headers=["Content-Type", "X-Request-ID"])
app.include_router(router)


@app.middleware("http")
async def request_observability(request: Request, call_next):
    request_id = request.headers.get("X-Request-ID") or f"nc_{uuid4().hex[:12]}"
    request.state.request_id = request_id
    started = perf_counter()
    try:
        response = await call_next(request)
    except Exception:
        logger.exception("request_failed method=%s path=%s request_id=%s", request.method, request.url.path, request_id)
        raise
    duration_ms = (perf_counter() - started) * 1000
    response.headers["X-Request-ID"] = request_id
    logger.info("request_complete method=%s path=%s status=%s duration_ms=%.1f request_id=%s", request.method, request.url.path, response.status_code, duration_ms, request_id)
    return response


@app.exception_handler(Exception)
async def safe_exception_handler(request: Request, exc: Exception):
    return JSONResponse(status_code=500, content={"error": {"code": "INTERNAL_ERROR", "message": "NearCare could not complete this request.", "request_id": getattr(request.state, "request_id", "unknown")}})
