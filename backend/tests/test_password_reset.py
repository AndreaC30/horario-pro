"""Recuperación de contraseña con enlace de un solo uso."""

import os
import re
from datetime import UTC, datetime, timedelta

os.environ.setdefault("DATABASE_URL", "sqlite://")
os.environ["SMTP_HOST"] = "smtp.test"
os.environ["APP_BASE_URL"] = "https://app.test"

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, select
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core import rate_limit
from app.core.deps import get_db
from app.db.base import Base
from app.main import app
from app.models import PasswordResetToken, User

OLD, NEW = "old-password-1", "new-password-2"
sent: list[tuple[str, str]] = []


@pytest.fixture()
def client(monkeypatch):
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine)

    def _db():
        db = Session()
        try:
            yield db
        finally:
            db.close()

    sent.clear()
    monkeypatch.setattr(
        "app.services.auth_service.send_password_reset_email",
        lambda to, link, minutes: sent.append((to, link)),
    )
    rate_limit.forgot_password_requests._events.clear()
    app.dependency_overrides[get_db] = _db
    c = TestClient(app)
    c.session_factory = Session
    yield c
    app.dependency_overrides.clear()


def _register(c, email="a@test.com"):
    r = c.post(
        "/api/v1/auth/register",
        json={"email": email, "password": OLD, "accept_terms": True},
    )
    assert r.status_code == 201
    return r.json()["access_token"]


def _login(c, password, email="a@test.com"):
    return c.post("/api/v1/auth/login", json={"email": email, "password": password})


def _token_from_mail():
    return re.search(r"#token=(\S+)", sent[-1][1]).group(1)


def test_forgot_does_not_change_password_and_sends_link(client):
    _register(client)
    r = client.post("/api/v1/auth/forgot-password", json={"email": "a@test.com"})
    assert r.status_code == 200
    assert _login(client, OLD).status_code == 200
    assert sent[0][1].startswith("https://app.test/restablecer#token=")


def test_forgot_response_is_identical_for_unknown_email(client):
    _register(client)
    known = client.post("/api/v1/auth/forgot-password", json={"email": "a@test.com"})
    unknown = client.post("/api/v1/auth/forgot-password", json={"email": "x@test.com"})
    assert known.status_code == unknown.status_code == 200
    assert known.json() == unknown.json()
    assert len(sent) == 1


def test_reset_is_single_use_and_changes_password(client):
    _register(client)
    client.post("/api/v1/auth/forgot-password", json={"email": "a@test.com"})
    token = _token_from_mail()
    r = client.post("/api/v1/auth/reset-password", json={"token": token, "new_password": NEW})
    assert r.status_code == 204
    assert _login(client, NEW).status_code == 200
    assert _login(client, OLD).status_code == 401
    again = client.post("/api/v1/auth/reset-password", json={"token": token, "new_password": "other-pass-3"})
    assert again.status_code == 400


def test_reset_invalidates_previous_sessions(client):
    old_jwt = _register(client)
    headers = {"Authorization": f"Bearer {old_jwt}"}
    assert client.get("/api/v1/auth/me", headers=headers).status_code == 200
    client.post("/api/v1/auth/forgot-password", json={"email": "a@test.com"})
    assert client.get("/api/v1/auth/me", headers=headers).status_code == 200  # aún vale
    client.post(
        "/api/v1/auth/reset-password",
        json={"token": _token_from_mail(), "new_password": NEW},
    )
    assert client.get("/api/v1/auth/me", headers=headers).status_code == 401


def test_expired_token_is_rejected(client):
    _register(client)
    client.post("/api/v1/auth/forgot-password", json={"email": "a@test.com"})
    with client.session_factory() as db:
        row = db.scalar(select(PasswordResetToken))
        row.expires_at = datetime.now(UTC) - timedelta(seconds=1)
        db.commit()
    r = client.post(
        "/api/v1/auth/reset-password",
        json={"token": _token_from_mail(), "new_password": NEW},
    )
    assert r.status_code == 400
    assert _login(client, OLD).status_code == 200


def test_token_is_stored_hashed_and_only_latest_link_works(client):
    _register(client)
    client.post("/api/v1/auth/forgot-password", json={"email": "a@test.com"})
    first = _token_from_mail()
    client.post("/api/v1/auth/forgot-password", json={"email": "a@test.com"})
    second = _token_from_mail()
    with client.session_factory() as db:
        assert first not in {t.token_hash for t in db.scalars(select(PasswordResetToken))}
    r1 = client.post("/api/v1/auth/reset-password", json={"token": first, "new_password": NEW})
    r2 = client.post("/api/v1/auth/reset-password", json={"token": second, "new_password": NEW})
    assert (r1.status_code, r2.status_code) == (400, 204)


def test_short_password_and_garbage_token(client):
    assert client.post(
        "/api/v1/auth/reset-password", json={"token": "x", "new_password": "short"}
    ).status_code == 422
    assert client.post(
        "/api/v1/auth/reset-password", json={"token": "nope", "new_password": NEW}
    ).status_code == 400
