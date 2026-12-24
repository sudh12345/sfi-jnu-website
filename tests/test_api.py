import os
import tempfile
from pathlib import Path

from fastapi.testclient import TestClient


def make_client(tmpdir: str) -> TestClient:
    os.environ["APP_ENV"] = "test"
    os.environ["SFI_DATA_DIR"] = tmpdir
    os.environ["SFI_DB_PATH"] = str(Path(tmpdir) / "test.db")
    os.environ["SFI_UPLOAD_DIR"] = str(Path(tmpdir) / "uploads")
    os.environ["ADMIN_PASSWORD"] = "Test-Admin-Password-2026"
    os.environ["ENABLE_API_DOCS"] = "false"

    from backend.main import app
    return TestClient(app)


def test_health_and_bootstrap():
    with tempfile.TemporaryDirectory() as tmpdir:
        with make_client(tmpdir) as client:
            health = client.get("/api/health")
            assert health.status_code == 200
            assert health.json()["status"] == "ok"

            bootstrap = client.get("/api/bootstrap")
            assert bootstrap.status_code == 200
            payload = bootstrap.json()
            assert payload["settings"]["presidentName"] == "Utsa"
            assert payload["meta"]["campaignCount"] >= 1


def test_admin_settings_requires_auth():
    with tempfile.TemporaryDirectory() as tmpdir:
        with make_client(tmpdir) as client:
            response = client.get("/api/admin/settings")
            assert response.status_code == 401


def test_admin_can_update_public_settings():
    with tempfile.TemporaryDirectory() as tmpdir:
        with make_client(tmpdir) as client:
            login = client.post(
                "/api/admin/login",
                json={"username": "admin", "password": "Test-Admin-Password-2026"},
            )
            assert login.status_code == 200
            headers = {"Authorization": f"Bearer {login.json()['token']}"}

            settings = client.get("/api/admin/settings", headers=headers).json()
            settings["presidentName"] = "Updated Name"
            updated = client.put("/api/admin/settings", json=settings, headers=headers)
            assert updated.status_code == 200
            assert client.get("/api/bootstrap").json()["settings"]["presidentName"] == "Updated Name"

            settings["emblemSrc"] = "javascript:alert(1)"
            invalid = client.put("/api/admin/settings", json=settings, headers=headers)
            assert invalid.status_code == 422
