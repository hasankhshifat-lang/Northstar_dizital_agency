from fastapi.testclient import TestClient

from app.db import Base, engine
from app.main import app
from tests.conftest import SAMPLE


def test_api_end_to_end():
    Base.metadata.drop_all(engine)
    with TestClient(app) as c:
        r = c.post("/api/ingest/ismm", json={"text": SAMPLE})
        assert r.status_code == 200 and r.json()["created"] == ["FID107678", "FID107685"]
        lst = c.get("/api/faults").json()
        assert len(lst) == 2
        fid = lst[0]["id"]
        r = c.post("/api/ingest/message", data={"text": lst[0]["site_fault_number"] + " completed, tested ok"},
                   files=[("files", ("after.jpg", b"\xff\xd8jpeg", "image/jpeg"))])
        assert r.json()["status"] == "COMPLETED" and r.json()["files"] == 1 and not r.json()["needs_review"]
        detail = c.get(f"/api/faults/{fid}").json()
        assert len(detail["media"]) == 1
        assert c.get(f"/api/media/{detail['media'][0]['id']}").content == b"\xff\xd8jpeg"
        d = c.get("/api/dashboard").json()
        assert d["open"] == 2 and d["ready_to_close"] == 1
        r = c.patch(f"/api/faults/{fid}", json={"ismm_status": "Closed"})
        assert r.json()["closure_status"] == "CLOSED"
        assert len(c.get("/api/faults").json()) == 1
        assert c.post("/api/ingest/ismm", json={"text": "hello"}).status_code == 422
        assert c.get("/").status_code == 200
