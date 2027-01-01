from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_env: str = "development"
    cors_origins: str = "http://localhost:5173"
    places_provider: str = "auto"
    google_maps_rest_api_key: str | None = None
    geoapify_api_key: str | None = None
    enable_llm: bool = False
    openrouter_api_key: str | None = None
    openrouter_model: str | None = None
    request_timeout_seconds: float = 8.0
    provider_daily_budget: int = 70
    enable_provider_cache: bool = False

    model_config = SettingsConfigDict(env_file=".env", extra="ignore", case_sensitive=False)

    @property
    def cors_origin_list(self) -> list[str]:
        return [item.strip() for item in self.cors_origins.split(",") if item.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
