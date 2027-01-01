import asyncio
import random
from collections.abc import Awaitable, Callable

import httpx


class ProviderHttp:
    """Bounded provider IO shared by adapters inside one API process."""

    def __init__(self, client: httpx.AsyncClient, max_concurrency: int = 4):
        self.client = client
        self.semaphore = asyncio.Semaphore(max_concurrency)

    async def request(self, operation: Callable[[], Awaitable[httpx.Response]]) -> httpx.Response:
        async with self.semaphore:
            for attempt in range(2):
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
