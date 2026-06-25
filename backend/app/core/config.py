from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


PROJECT_ROOT = Path(__file__).resolve().parents[3]


class Settings(BaseSettings):
    app_name: str = "Biomedical Resource Discovery API"
    api_prefix: str = "/api"
    backend_host: str = "0.0.0.0"
    backend_port: int = 8000
    database_url: str | None = None
    local_database_url: str = "sqlite:///backend/data/app.db"
    seed_csv_path: str = "data/resources.csv"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def resolved_database_url(self) -> str:
        database_url = self.database_url or self.local_database_url
        if database_url.startswith("postgresql://"):
            database_url = database_url.replace("postgresql://", "postgresql+psycopg://", 1)
        elif database_url.startswith("postgres://"):
            database_url = database_url.replace("postgres://", "postgresql+psycopg://", 1)
        if database_url == "sqlite:///:memory:":
            return database_url
        sqlite_prefix = "sqlite:///"
        if database_url.startswith(sqlite_prefix):
            raw_path = database_url[len(sqlite_prefix):]
            path = Path(raw_path)
            resolved = path if path.is_absolute() else PROJECT_ROOT / path
            return f"{sqlite_prefix}{resolved.as_posix()}"
        return database_url

    @property
    def resolved_seed_csv_path(self) -> Path:
        path = Path(self.seed_csv_path)
        return path if path.is_absolute() else PROJECT_ROOT / path


@lru_cache
def get_settings() -> Settings:
    return Settings()
