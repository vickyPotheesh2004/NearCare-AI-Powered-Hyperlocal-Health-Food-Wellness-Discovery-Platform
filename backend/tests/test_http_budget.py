import httpx
import pytest

from app.core.errors import NearCareError
from app.core.http import ProviderAttemptBudget, ProviderHttp


@pytest.mark.asyncio
async def test_provider_budget_counts_retry_attempts():
    budget = ProviderAttemptBudget(1)
    calls = 0

    async def operation():
        nonlocal calls
        calls += 1
        return httpx.Response(500)

    provider_http = ProviderHttp(httpx.AsyncClient(), budget=budget)
    with pytest.raises(NearCareError) as error:
        await provider_http.request(operation)
    assert error.value.code == "PROVIDER_BUDGET"
    assert calls == 1


@pytest.mark.asyncio
async def test_provider_budget_exhaustion_prevents_dispatch():
    budget = ProviderAttemptBudget(0)
    calls = 0

    async def operation():
        nonlocal calls
        calls += 1
        return httpx.Response(200)

    provider_http = ProviderHttp(httpx.AsyncClient(), budget=budget)
    with pytest.raises(NearCareError) as error:
        await provider_http.request(operation)
    assert error.value.code == "PROVIDER_BUDGET"
    assert calls == 0
