from functools import lru_cache

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "open-skills"
    app_env: str = "local"
    database_url: str = "postgresql+psycopg://postgres:postgres@localhost:5432/open_skills"
    cors_origins: list[str] = Field(
        default_factory=lambda: ["http://localhost:5173", "http://127.0.0.1:5173"]
    )

    git_clone_timeout_seconds: int = 30
    git_clone_max_concurrency: int = 2
    git_clone_queue_timeout_seconds: int = 5
    git_max_scan_files: int = 5000
    git_max_skill_md_bytes: int = 524288
    git_max_readme_bytes: int = 262144

    api_default_limit: int = 50
    api_max_limit: int = 100

    admin_auth_enabled: bool = True
    admin_group_key: str = "open-skills-admins"

    default_branch: str = "main"
    default_agent: str = "codex"

    @field_validator("cors_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: str | list[str]) -> list[str]:
        if isinstance(value, str):
            return [origin.strip() for origin in value.split(",") if origin.strip()]
        return value


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
