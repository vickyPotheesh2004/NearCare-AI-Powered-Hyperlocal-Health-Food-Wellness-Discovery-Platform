import asyncio
import random
from collections.abc import Awaitable, Callable
from datetime import date, datetime, timezone

import httpx

from app.core.errors import NearCareError


class ProviderAttemptBudget:
    """Process-local UTC daily attempt budget shared by all provider adapters."""

    def __init__(self, daily_limit: int, max_concurrency: int = 4):
        self.daily_limit = max(0, daily_limit)
        self._day: date = datetime.now(timezone.utc).date()
        self._attempts = 0
        self._lock = asyncio.Lock()
        self.semaphore = asyncio.Semaphore(max_concurrency)

    async def reserve(self) -> None:
        async with self._lock:
            today = datetime.now(timezone.utc).date()
            if today != self._day:
                self._day = today
                self._attempts = 0
            if self._attempts >= self.daily_limit:
                raise NearCareError("PROVIDER_BUDGET", "Provider request budget exhausted. Try again after the UTC reset.", 429)
            self._attempts += 1


class ProviderHttp:
    """Bounded provider IO shared by adapters inside one API process."""

    def __init__(self, client: httpx.AsyncClient, max_concurrency: int = 4, budget: ProviderAttemptBudget | None = None):
        self.client = client
        self.budget = budget or ProviderAttemptBudget(70, max_concurrency)

    async def request(self, operation: Callable[[], Awaitable[httpx.Response]]) -> httpx.Response:
        async with self.budget.semaphore:
            for attempt in range(2):
                await self.budget.reserve()
                try:
                    response = await operation()
                except (httpx.ConnectError, httpx.ReadTimeout, httpx.WriteTimeout):
                    if attempt == 1:
                        raise
                    await asyncio.sleep(0.05 + random.random() * 0.1)
                    continue
                if response.status_code >= 500 and attempt == 0:
                    await asyncio.sleep(0.05 + random.random() * 0.1)
                    continue
                return response
        raise RuntimeError("Provider request exhausted retry budget")
