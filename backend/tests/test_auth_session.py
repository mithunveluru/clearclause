"""Session lifecycle over HTTP: logout must actually end a session.

JWTs are self-validating, so before revocation existed, logout only deleted the
client's cookie — a stolen refresh token stayed usable for its full 7 days.
"""
import asyncio
import uuid
from contextlib import asynccontextmanager

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy import text

from app.core import lockout
from app.core.config import settings
from app.core.redis import redis_client
from app.core.security import create_reset_token, hash_password
from app.db.session import SessionLocal
from app.main import app
from app.repositories.user_repo import UserRepository

_last_email = ""


async def _reachable() -> bool:
    try:
        async with SessionLocal() as db:
            await db.execute(text("SELECT 1"))
        await redis_client.ping()
        return True
    except Exception:
        return False


async def _clear_rate_limit_keys() -> None:
    keys = [k async for k in redis_client.scan_iter("rl:*")]
    if keys:
        await redis_client.delete(*keys)


@pytest_asyncio.fixture(autouse=True)
async def _clear_rate_limits():
    if await _reachable():
        await _clear_rate_limit_keys()


@asynccontextmanager
async def _login():
    """A client carrying a fresh user's auth cookies."""
    global _last_email
    client = AsyncClient(transport=ASGITransport(app=app), base_url="http://test")
    email = _last_email = f"session-{uuid.uuid4().hex}@example.com"
    password = "correct horse battery"
    r = await client.post("/api/v1/auth/register", json={"email": email, "password": password})
    assert r.status_code == 201, r.text
    r = await client.post("/api/v1/auth/login", json={"email": email, "password": password})
    assert r.status_code == 200, r.text
    try:
        yield client
    finally:
        await client.aclose()


async def test_logout_revokes_the_refresh_token():
    if not await _reachable():
        pytest.skip("database/redis not reachable")

    async with _login() as client:
        stolen = client.cookies["cc_refresh"]

        assert (await client.post("/api/v1/auth/refresh")).status_code == 200
        assert (await client.post("/api/v1/auth/logout")).status_code == 200

        # A token captured before logout must be refused
        client.cookies.set("cc_refresh", stolen, path="/api/v1/auth")
        r = await client.post("/api/v1/auth/refresh")
        assert r.status_code == 401, "logout did not actually end the session"


async def test_refresh_rotates_and_the_old_token_cannot_be_replayed():
    if not await _reachable():
        pytest.skip("database/redis not reachable")

    async with _login() as client:
        first = client.cookies["cc_refresh"]

        r = await client.post("/api/v1/auth/refresh")
        assert r.status_code == 200
        assert client.cookies["cc_refresh"] != first, "refresh did not rotate the token"

        client.cookies.set("cc_refresh", first, path="/api/v1/auth")
        r = await client.post("/api/v1/auth/refresh")
        assert r.status_code == 401, "a spent refresh token was accepted again"


async def test_logout_is_reachable_by_the_refresh_cookie():
    # Path-scoped: if it misses /logout, revocation is dead code
    if not await _reachable():
        pytest.skip("database/redis not reachable")

    async with _login() as client:
        r = await client.post("/api/v1/auth/logout")
        assert "cc_refresh" in r.request.headers.get("cookie", "")


async def test_duplicate_registration_is_rejected():
    if not await _reachable():
        pytest.skip("database/redis not reachable")

    async with _login() as client:
        # A duplicate registration must not silently succeed
        r = await client.post("/api/v1/auth/register", json={"email": _last_email, "password": "x" * 12})
        assert r.status_code == 409
        assert "already registered" in r.json()["detail"].lower()


async def test_account_locks_after_repeated_failures():
    if not await _reachable():
        pytest.skip("database/redis not reachable")

    async with _login() as client:
        email = _last_email
        for _ in range(lockout.MAX_FAILURES):
            # Clearing the IP window each round simulates many IPs
            await _clear_rate_limit_keys()
            r = await client.post("/api/v1/auth/login", json={"email": email, "password": "wrong"})
            assert r.status_code == 401

        # Per-account: the correct password is refused too
        await _clear_rate_limit_keys()
        r = await client.post(
            "/api/v1/auth/login", json={"email": email, "password": "correct horse battery"}
        )
        assert r.status_code == 429

        await lockout.clear(email)
        r = await client.post(
            "/api/v1/auth/login", json={"email": email, "password": "correct horse battery"}
        )
        assert r.status_code == 200, "clearing the lock should let the real user back in"


async def test_login_authenticates_by_cookie_alone():
    """The contract scripts/seed.py depends on.

    Login returns no token in its body, and no Authorization header is accepted —
    the seed script silently broke when auth moved to cookies because it read
    login.json()["access_token"].
    """
    if not await _reachable():
        pytest.skip("database/redis not reachable")

    async with _login() as client:
        body = (await client.post(
            "/api/v1/auth/login",
            json={"email": _last_email, "password": "correct horse battery"},
        )).json()
        assert "access_token" not in body, "callers must not read a token from the body"

        assert (await client.get("/api/v1/documents")).status_code == 200

        bare = AsyncClient(transport=ASGITransport(app=app), base_url="http://test")
        try:
            r = await bare.get(
                "/api/v1/documents", headers={"Authorization": "Bearer anything"}
            )
            assert r.status_code == 401, "bearer tokens must not authenticate"
        finally:
            await bare.aclose()


async def test_password_reset_signs_out_every_existing_session():
    if not await _reachable():
        pytest.skip("database/redis not reachable")

    async with _login() as client:
        async with SessionLocal() as db:
            user = await UserRepository(db).get_by_email(_last_email)
            token = create_reset_token(user.id, user.password_hash)
        assert (await client.get("/api/v1/documents")).status_code == 200

        new = "a different battery"
        r = await client.post("/api/v1/auth/reset-password", json={"token": token, "password": new})
        assert r.status_code == 200, r.text

        assert (await client.get("/api/v1/documents")).status_code == 401, "access token survived"
        assert (await client.post("/api/v1/auth/refresh")).status_code == 401, "refresh survived"

        r = await client.post("/api/v1/auth/login", json={"email": _last_email, "password": new})
        assert r.status_code == 200
        assert (await client.get("/api/v1/documents")).status_code == 200


async def test_simultaneous_refreshes_cannot_both_spend_one_token():
    if not await _reachable():
        pytest.skip("database/redis not reachable")

    async with _login() as client:
        spent = {"cc_refresh": client.cookies["cc_refresh"]}

        async def attempt() -> int:
            async with AsyncClient(
                transport=ASGITransport(app=app), base_url="http://test", cookies=spent
            ) as c:
                return (await c.post("/api/v1/auth/refresh")).status_code

        codes = await asyncio.gather(*(attempt() for _ in range(4)))
        assert sorted(codes) == [200, 401, 401, 401]


async def test_logout_clears_cookies_with_the_attributes_they_were_set_with(monkeypatch):
    # Browsers ignore a cross-site Set-Cookie that lacks SameSite=None; Secure
    if not await _reachable():
        pytest.skip("database/redis not reachable")

    monkeypatch.setattr(settings, "COOKIE_SAMESITE", "none")
    monkeypatch.setattr(settings, "COOKIE_SECURE", True)
    async with AsyncClient(
        transport=ASGITransport(app=app), base_url="https://test", cookies={"cc_csrf": "t"}
    ) as client:
        r = await client.post("/api/v1/auth/logout", headers={"X-CSRF-Token": "t"})
    assert r.status_code == 200, r.text
    cleared = [c.lower() for c in r.headers.get_list("set-cookie")]
    assert len(cleared) == 3
    assert all("samesite=none" in c and "secure" in c for c in cleared), cleared


async def test_email_case_does_not_matter():
    if not await _reachable():
        pytest.skip("database/redis not reachable")

    async with _login() as client:
        shouted = _last_email.replace("session", "SESSION")
        password = "correct horse battery"
        r = await client.post("/api/v1/auth/login", json={"email": shouted, "password": password})
        assert r.status_code == 200
        r = await client.post("/api/v1/auth/register", json={"email": shouted, "password": password})
        assert r.status_code == 409


async def test_existing_accounts_differing_only_by_case_both_stay_reachable():
    # Possible before addresses were matched case-insensitively
    if not await _reachable():
        pytest.skip("database/redis not reachable")

    lower = f"twin-{uuid.uuid4().hex}@example.com"
    upper = lower.replace("twin", "Twin")
    async with SessionLocal() as db:
        await db.execute(
            text("INSERT INTO users (email, password_hash, role) VALUES (:a, :h, 'user'), (:b, :h, 'user')"),
            {"a": lower, "b": upper, "h": hash_password("correct horse battery")},
        )
        await db.commit()
        repo = UserRepository(db)
        assert (await repo.get_by_email(lower)).email == lower
        assert (await repo.get_by_email(upper)).email == upper
        assert (await repo.get_by_email(lower.replace("twin", "TWIN"))) is not None
