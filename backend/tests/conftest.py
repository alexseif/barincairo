import os
from pathlib import Path
from urllib.parse import urlparse

import asyncpg
import pytest
from dotenv import dotenv_values
from sqlalchemy import select, text


def _configure_test_database_env() -> tuple[str, str, str, int, str]:
    """Force DATABASE_URL to an isolated PostGIS test database before importing app modules."""
    backend_dir = Path(__file__).resolve().parent.parent
    env_path = backend_dir / ".env" if (backend_dir / ".env").exists() else backend_dir.parent / ".env"
    file_env = dotenv_values(env_path) if env_path.exists() else {}

    explicit_test_url = os.environ.get("TEST_DATABASE_URL")
    if explicit_test_url:
        parsed = urlparse(explicit_test_url.replace("postgresql+asyncpg://", "postgresql://"))
        user = parsed.username or "barincairo_user"
        password = parsed.password or ""
        host = parsed.hostname or "127.0.0.1"
        port = parsed.port or 5432
        test_db = parsed.path.lstrip("/") or "barincairo_test"
        test_url = explicit_test_url
    else:
        user = os.environ.get("POSTGRES_USER") or file_env.get("POSTGRES_USER") or "barincairo_user"
        password = os.environ.get("POSTGRES_PASSWORD") or file_env.get("POSTGRES_PASSWORD") or "change_me_in_env"
        host = os.environ.get("POSTGRES_HOST") or file_env.get("POSTGRES_HOST") or "127.0.0.1"
        if host == "db" and not os.path.exists("/.dockerenv"):
            host = "127.0.0.1"
        port = int(os.environ.get("POSTGRES_PORT") or file_env.get("POSTGRES_PORT") or 5432)
        prod_db = os.environ.get("POSTGRES_DB") or file_env.get("POSTGRES_DB") or "barincairo_db"
        test_db = os.environ.get("TEST_POSTGRES_DB", "barincairo_test")
        if test_db == prod_db:
            raise RuntimeError(f"Refusing to run pytest against production database '{prod_db}'")
        test_url = f"postgresql+asyncpg://{user}:{password}@{host}:{port}/{test_db}"

    if "test" not in test_db.lower():
        raise RuntimeError(f"Test database name must contain 'test', got '{test_db}'")

    os.environ["POSTGRES_DB"] = test_db
    os.environ["DATABASE_URL"] = test_url
    return user, password, host, port, test_db


_DB_USER, _DB_PASSWORD, _DB_HOST, _DB_PORT, _TEST_DB_NAME = _configure_test_database_env()

# Import app modules strictly after DATABASE_URL is pinned to the isolated test DB
from app.core.config import settings  # noqa: E402
from app.core.database import AsyncSessionLocal, engine  # noqa: E402
from app.models import Base, Category  # noqa: E402


@pytest.fixture(scope="session", autouse=True)
async def setup_test_database():
    """Ensure the isolated PostGIS test database, schema, and baseline fixtures exist."""
    assert "test" in settings.DATABASE_URL.lower(), "Pytest must never run against a non-test database"

    conn = await asyncpg.connect(
        user=_DB_USER,
        password=_DB_PASSWORD,
        host=_DB_HOST,
        port=_DB_PORT,
        database="postgres",
    )
    try:
        exists = await conn.fetchval("SELECT 1 FROM pg_database WHERE datname = $1", _TEST_DB_NAME)
        if not exists:
            await conn.execute(f'CREATE DATABASE "{_TEST_DB_NAME}"')
    finally:
        await conn.close()

    async with engine.begin() as db_conn:
        await db_conn.execute(text("CREATE EXTENSION IF NOT EXISTS postgis"))
        await db_conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as session:
        existing_cat = (await session.execute(select(Category).limit(1))).scalar_one_or_none()
        if not existing_cat:
            session.add(Category(slug="historic-pub", name="Historic Pub"))
            await session.commit()

    yield
    await engine.dispose()


@pytest.fixture(autouse=True)
async def reset_engine_connections():
    await engine.dispose()
    yield
    await engine.dispose()
