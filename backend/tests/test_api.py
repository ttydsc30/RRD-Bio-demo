from fastapi.testclient import TestClient

from app.core.config import get_settings
from app.db.session import SessionLocal
from app.main import app
from app.services.importer import init_db, seed_from_path


def setup_module():
    db = SessionLocal()
    try:
        init_db(db)
        seed_from_path(db, get_settings().resolved_seed_csv_path)
    finally:
        db.close()


client = TestClient(app)


def test_health():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_resources_filters_and_sort():
    response = client.get("/api/resources", params={"category": "tool", "sort_by": "mention_count"})
    assert response.status_code == 200
    assert response.json()["items"]


def test_search_matches_entity():
    response = client.get("/api/search", params={"q": "BRCA1", "page_size": 5})
    assert response.status_code == 200
    assert response.json()["total"] >= 1


def test_detail_and_similar():
    resource_id = client.get("/api/resources", params={"page_size": 1}).json()["items"][0]["id"]
    detail = client.get(f"/api/resources/{resource_id}")
    similar = client.get(f"/api/resources/{resource_id}/similar")
    assert detail.status_code == 200
    assert "similar_resources" in detail.json()
    assert similar.status_code == 200
