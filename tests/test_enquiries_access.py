"""The enquiry listing holds visitors' personal data and must never be readable anonymously."""
import asyncio
import os
import sys
from pathlib import Path

os.environ.setdefault("MONGO_URL", "mongodb://localhost")
os.environ.setdefault("DB_NAME", "creston_test")
os.environ.setdefault("JWT_SECRET", "x" * 32)
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))

import mongomock_motor  # noqa: E402
import motor.motor_asyncio  # noqa: E402

motor.motor_asyncio.AsyncIOMotorClient = mongomock_motor.AsyncMongoMockClient

import server  # noqa: E402
from httpx import ASGITransport, AsyncClient  # noqa: E402

ENQUIRY = {"name": "Test", "email": "test@example.com", "interest": "visit", "lang": "en"}


def run(coro):
    return asyncio.run(coro)


async def _request(method, path, **kwargs):
    async with AsyncClient(transport=ASGITransport(app=server.app), base_url="http://test") as client:
        return await client.request(method, path, **kwargs)


def test_visitors_can_still_send_enquiries():
    assert run(_request("POST", "/api/enquiries", json=ENQUIRY)).status_code == 200


def test_listing_is_off_without_admin_token(monkeypatch):
    monkeypatch.delenv("ADMIN_TOKEN", raising=False)
    assert run(_request("GET", "/api/enquiries")).status_code == 404


def test_listing_rejects_missing_or_wrong_token(monkeypatch):
    monkeypatch.setenv("ADMIN_TOKEN", "correct-token")
    assert run(_request("GET", "/api/enquiries")).status_code == 401
    assert run(_request("GET", "/api/enquiries", headers={"X-Admin-Token": "wrong"})).status_code == 401


def test_listing_works_with_admin_token(monkeypatch):
    monkeypatch.setenv("ADMIN_TOKEN", "correct-token")
    run(_request("POST", "/api/enquiries", json=ENQUIRY))
    response = run(_request("GET", "/api/enquiries", headers={"X-Admin-Token": "correct-token"}))
    assert response.status_code == 200
    assert response.json() and response.json()[0]["email"] == ENQUIRY["email"]


def test_startup_creates_indexes():
    async def start_and_stop():
        async with server.app.router.lifespan_context(server.app):
            return await server.db.users.index_information()

    indexes = run(start_and_stop())
    assert any(info.get("key") == [("email", 1)] and info.get("unique") for info in indexes.values())
