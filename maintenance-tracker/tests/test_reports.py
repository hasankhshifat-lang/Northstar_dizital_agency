from sqlalchemy import select

from app import parsers, services
from app.models import Fault, InboundMessage, Media
from tests.conftest import SAMPLE

FORM = """FID Number: 14526
Location:Admin Blk L4 East wing male toilet near villard room 
Completion Date: 07/12/26
Trade: Plumbing 
Description: male toilet near villard room WC choked
Action Taken: we clear tha choke and back to normal WC 
Remark: {remark}"""

FID14526 = SAMPLE.split("\n\n")[1].replace("FID107685", "FID107683").replace("FID14527", "FID14526") \
    .replace("/107685", "/107683").replace("2026-12-07 22:25:39", "2026-12-07 21:40:00")

JPG = b"\xff\xd8\xff\xe0fakejpeg"


def test_form_parse_and_remark_choice():
    r = parsers.parse_tech_reports(FORM.format(remark="Job complete"))[0]
    assert r["ref"] == "14526" and r["status"] == "COMPLETED" and r["status_note"] is None
    assert r["action_taken"].startswith("we clear tha choke")
    assert parsers.parse_tech_reports(FORM.format(remark="pending"))[0]["status"] == "PENDING_MATERIAL"
    assert parsers.parse_tech_reports(FORM.format(remark="need eot"))[0]["status"] == "EOT_NEEDED"
    # remark left as the template: status guessed from Action Taken, flagged
    r = parsers.parse_tech_reports(FORM.format(remark="Job complete/pending/need eot"))[0]
    assert r["status"] == "COMPLETED" and "all options" in r["status_note"]


def test_two_reports_in_one_message():
    text = FORM.format(remark="Job complete") + "\n\n" + FORM.replace("14526", "14524").format(remark="pending")
    rs = parsers.parse_tech_reports(text)
    assert [(r["ref"], r["status"]) for r in rs] == [("14526", "COMPLETED"), ("14524", "PENDING_MATERIAL")]


def test_report_with_photos_ready_to_close(session, notifier, tmp_path, monkeypatch):
    monkeypatch.setattr("app.config.MEDIA_DIR", str(tmp_path))
    services.ingest_ismm_text(session, FID14526, notifier)
    m = services.ingest_message(session, FORM.format(remark="Job complete"), notifier, sender="Team B",
                                files=[("p1.jpg", "image/jpeg", JPG), ("v.mov", "video/quicktime", b"mov")])
    f = session.scalar(select(Fault).where(Fault.site_fault_number == "MHA-ICA1-FID14526"))
    assert not m.needs_review, m.review_reason
    assert f.work_status == "COMPLETED" and f.closure_status == "READY"
    kinds = sorted(x.kind for x in session.scalars(select(Media).where(Media.fault_id == f.id)))
    assert kinds == ["PHOTO", "VIDEO"]
    text = services.closing_text(f)
    assert "Action taken: we clear tha choke and back to normal WC." in text and "Completed on 07/12/26." in text


def test_report_before_fault_imported_links_later(session, notifier, tmp_path, monkeypatch):
    monkeypatch.setattr("app.config.MEDIA_DIR", str(tmp_path))
    m = services.ingest_message(session, FORM.format(remark="Job complete"), notifier,
                                files=[("p1.jpg", "image/jpeg", JPG)])
    assert m.needs_review and m.unmatched_refs == ["14526"]
    services.ingest_ismm_text(session, FID14526, notifier)
    session.refresh(m)
    f = session.scalar(select(Fault).where(Fault.site_fault_number == "MHA-ICA1-FID14526"))
    assert m.matched_fault_ids == [f.id] and not m.needs_review
    assert f.closure_status == "READY"
    assert session.scalar(select(Media).where(Media.fault_id == f.id)) is not None


def test_completion_date_before_raised_is_flagged(session, notifier):
    services.ingest_ismm_text(session, FID14526, notifier)
    m = services.ingest_message(session, FORM.replace("07/12/26", "05/12/26").format(remark="pending"), notifier)
    assert "before the fault was raised" in m.review_reason
