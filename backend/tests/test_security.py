import uuid

import pytest
from fastapi_users.db import SQLAlchemyUserDatabase
from fastapi_users.exceptions import UserAlreadyExists
from httpx import ASGITransport, AsyncClient
from sqlalchemy import delete

from app.core.database import AsyncSessionLocal
from app.core.users import UserManager
from app.main import app, rate_limiter
from app.models.user import User
from app.schemas.user import UserCreate


@pytest.mark.asyncio
async def test_public_registration_disabled() -> None:
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        res = await client.post(
            "/api/v1/auth/register",
            json={"email": "attacker@example.com", "password": "strongpassword123"},
        )
        assert res.status_code == 404


@pytest.mark.asyncio
async def test_admin_scrape_requires_authentication() -> None:
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        res = await client.post("/api/v1/admin/scrape", json={"location": "downtown", "qty": 1})
        assert res.status_code == 401


@pytest.mark.asyncio
async def test_admin_scrape_forbids_non_superuser() -> None:
    email = f"regular-{uuid.uuid4().hex[:6]}@barincairo.com"
    password = "regularuserpass123"
    async with AsyncSessionLocal() as session:
        user_db: SQLAlchemyUserDatabase[User, uuid.UUID] = SQLAlchemyUserDatabase(session, User)
        manager = UserManager(user_db)
        try:
            await manager.create(
                UserCreate(email=email, password=password, is_active=True, is_superuser=False, is_verified=True)
            )
        except UserAlreadyExists:
            pass

    try:
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="https://testserver") as client:
            login_res = await client.post(
                "/api/v1/auth/cookie/login",
                data={"username": email, "password": password},
            )
            assert login_res.status_code in (200, 204)

            scrape_res = await client.post("/api/v1/admin/scrape", json={"location": "downtown", "qty": 1})
            assert scrape_res.status_code == 403
    finally:
        async with AsyncSessionLocal() as session:
            await session.execute(delete(User).where(User.email == email))  # type: ignore[arg-type]
            await session.commit()


@pytest.mark.asyncio
async def test_api_token_bucket_rate_limit() -> None:
    original_capacity = rate_limiter.capacity
    original_refill = rate_limiter.refill_rate
    rate_limiter.capacity = 3.0
    rate_limiter.refill_rate = 0.0
    rate_limiter.reset()

    try:
        transport = ASGITransport(app=app)
        headers = {"X-Forwarded-For": "203.0.113.42"}
        async with AsyncClient(transport=transport, base_url="http://testserver") as client:
            for _ in range(3):
                ok_res = await client.get("/api/v1/categories", headers=headers)
                assert ok_res.status_code == 200
                assert "x-ratelimit-remaining" in ok_res.headers

            limited_res = await client.get("/api/v1/categories", headers=headers)
            assert limited_res.status_code == 429
            assert "retry-after" in limited_res.headers

            # Health route is excluded from API rate limiting
            health_res = await client.get("/health", headers=headers)
            assert health_res.status_code == 200
    finally:
        rate_limiter.capacity = original_capacity
        rate_limiter.refill_rate = original_refill
        rate_limiter.reset()
