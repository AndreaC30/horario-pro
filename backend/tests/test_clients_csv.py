import os

os.environ.setdefault("DATABASE_URL", "sqlite://")

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.deps import get_db
from app.db.base import Base
from app.main import app


@pytest.fixture()
def api():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine)

    def _db():
        db = Session()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = _db
    c = TestClient(app)
    r = c.post("/api/v1/auth/register", json={"email": "a@test.com", "password": "password-1", "accept_terms": True})
    c.headers["Authorization"] = f"Bearer {r.json()['access_token']}"
    yield c
    app.dependency_overrides.clear()


def _client(api, name="Bar"):
    r = api.post("/api/v1/clients", json={"name": name, "hourly_rate": "10"})
    assert r.status_code == 201, r.text
    return r.json()["id"]


def test_patch_null_name_or_color_is_422(api):
    cid = _client(api)
    assert api.patch(f"/api/v1/clients/{cid}", json={"name": None}).status_code == 422
    assert api.patch(f"/api/v1/clients/{cid}", json={"color": None}).status_code == 422


def test_blank_name_rejected_and_trimmed(api):
    assert api.post("/api/v1/clients", json={"name": "   "}).status_code == 422
    cid = _client(api)
    assert api.patch(f"/api/v1/clients/{cid}", json={"name": "   "}).status_code == 422
    r = api.patch(f"/api/v1/clients/{cid}", json={"name": "  Nuevo  "})
    assert r.json()["name"] == "Nuevo"


def test_csv_neutralizes_formulas_and_summary_limits_recent(api):
    cid = _client(api)
    for i in range(7):
        r = api.post(
            "/api/v1/shifts",
            json={
                "client_id": cid,
                "start_time": f"2026-01-0{i+1}T08:00:00+01:00",
                "end_time": f"2026-01-0{i+1}T10:00:00+01:00",
                "notes": "=HYPERLINK(1)" if i == 0 else "ok",
            },
        )
        assert r.status_code == 201, r.text
    csv = api.get("/api/v1/shifts/export")
    assert csv.status_code == 200, csv.text
    assert "'=HYPERLINK(1)" in csv.text
    summary = api.get("/api/v1/dashboard/summary").json()
    assert len(summary["recent_shifts"]) == 5
