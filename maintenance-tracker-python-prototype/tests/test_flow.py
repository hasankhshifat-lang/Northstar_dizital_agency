from datetime import datetime, timedelta, timezone

from sqlalchemy import select

from app import services
from app.models import Fault, Notification, SlaEvent
from app.shifts import shift_for
from app.timeutil import local, parse_local
from tests.conftest import SAMPLE, URGENT_SAMPLE

T0 = parse_local("2026-12-07 23:00:00")


def faults(session):
    return {f.site_fault_number: f for f in session.scalars(select(Fault))}


def test_import_creates_48h_deadline_and_reminders(session, notifier):
    r = services.ingest_ismm_text(session, SAMPLE, notifier, now=T0)
    assert len(r["created"]) == 2
    f = faults(session)["MHA-ICA1-FID14527"]
    assert f.priority == "NORMAL"
    assert local(f.active_deadline).strftime("%Y-%m-%d %H:%M:%S") == "2026-12-09 22:25:39"
    assert f.shift_at_creation == "2026-12-07 NIGHT"
    kinds = session.scalars(select(SlaEvent.minutes_before).where(SlaEvent.fault_id == f.id)).all()
    assert sorted(kinds) == [0, 60, 120, 360, 720, 1440]


def test_duplicate_import_is_ignored(session, notifier):
    services.ingest_ismm_text(session, SAMPLE, notifier, now=T0)
    r = services.ingest_ismm_text(session, SAMPLE, notifier, now=T0)
    assert r["created"] == [] and len(faults(session)) == 2


def test_urgent_4h_and_overdue_repeats(session, notifier):
    services.ingest_ismm_text(session, URGENT_SAMPLE, notifier, now=T0 - timedelta(hours=3))
    f = faults(session)["MHA-ICA1-FID14530"]
    assert f.priority == "URGENT"
    assert f.active_deadline.replace(tzinfo=timezone.utc) - f.created_at.replace(tzinfo=timezone.utc) == timedelta(hours=4)
    deadline = f.active_deadline.replace(tzinfo=timezone.utc)
    n = services.process_due_events(session, notifier, now=deadline - timedelta(minutes=59))
    assert n == 2  # 2 h and 1 h reminders both due: only the latest is sent
    assert sum("left on URGENT" in x.message for x in session.scalars(select(Notification))) == 1
    services.process_due_events(session, notifier, now=deadline + timedelta(seconds=5))
    msgs = [x.message for x in session.scalars(select(Notification))]
    assert any(m.startswith("OVERDUE MHA-ICA1-FID14530") for m in msgs)
    # next overdue repeat 30 min later
    pending = session.scalars(select(SlaEvent).where(SlaEvent.processed_at.is_(None))).all()
    assert len(pending) == 1 and pending[0].kind == "OVERDUE"


def test_tech_update_marks_ready_and_ismm_close_stops_reminders(session, notifier):
    services.ingest_ismm_text(session, SAMPLE, notifier, now=T0)
    m = services.ingest_message(session, "MHA-ICA1-FID14527 WC sensor replaced, tested ok", notifier, sender="Team B")
    assert m.needs_review and "no photos" in m.review_reason
    f = faults(session)["MHA-ICA1-FID14527"]
    assert f.work_status == "COMPLETED" and f.closure_status == "READY"
    services.set_ismm_status(session, f, "Closed", notifier, now=T0 + timedelta(hours=2))
    assert f.closure_status == "CLOSED"
    open_events = session.scalars(select(SlaEvent).where(SlaEvent.fault_id == f.id, SlaEvent.processed_at.is_(None),
                                                         SlaEvent.cancelled.is_(False))).all()
    assert open_events == []


def test_unknown_fault_goes_to_review(session, notifier):
    m = services.ingest_message(session, "FID99999 done", notifier)
    assert m.needs_review and "not in the tracker yet" in m.review_reason
    m2 = services.ingest_message(session, "photo of the work", notifier)
    assert m2.needs_review and "no fault number" in m2.review_reason


def test_short_site_number_matches(session, notifier):
    services.ingest_ismm_text(session, SAMPLE, notifier, now=T0)
    m = services.ingest_message(session, "FID14524 attended, fan moved", notifier)
    assert m.matched_fault_ids == [faults(session)["MHA-ICA1-FID14524"].id]


def test_eot_flow(session, notifier):
    services.ingest_ismm_text(session, SAMPLE, notifier, now=T0)
    f = faults(session)["MHA-ICA1-FID14524"]
    original = f.active_deadline
    until = parse_local("2026-12-12 18:00:00")
    eot = services.request_eot(session, f, notifier, until, "pending material")
    assert f.active_deadline == original and f.eot_status == "REQUESTED"
    services.decide_eot(session, eot, True, notifier, now=T0)
    assert f.eot_status == "APPROVED" and f.active_deadline == until and f.original_deadline == original
    ev = session.scalars(select(SlaEvent).where(SlaEvent.fault_id == f.id, SlaEvent.cancelled.is_(False))).all()
    assert {e.deadline_kind for e in ev} == {"EOT"}


def test_eot_rejected_keeps_deadline(session, notifier):
    services.ingest_ismm_text(session, SAMPLE, notifier, now=T0)
    f = faults(session)["MHA-ICA1-FID14524"]
    original = f.active_deadline
    eot = services.request_eot(session, f, notifier, parse_local("2026-12-12 18:00:00"), None)
    services.decide_eot(session, eot, False, notifier, now=T0)
    assert f.eot_status == "REJECTED" and f.active_deadline == original


def test_restart_recovery_uses_db_events(session, notifier):
    services.ingest_ismm_text(session, URGENT_SAMPLE, notifier, now=T0 - timedelta(hours=10))
    # server was down for hours: one run catches up all due events
    f = faults(session)["MHA-ICA1-FID14530"]
    back = f.active_deadline.replace(tzinfo=timezone.utc) + timedelta(hours=2)
    before = session.query(Notification).count()
    services.process_due_events(session, notifier, now=back)
    new = [x.message for x in session.scalars(select(Notification).where(Notification.id > before))]
    # stale reminders are not replayed; only the overdue alert goes out
    assert len(new) == 1 and new[0].startswith("OVERDUE")


def test_shift_boundaries():
    assert shift_for(parse_local("2026-12-07 07:59:00"))[1] == "NIGHT"
    assert str(shift_for(parse_local("2026-12-08 01:00:00"))[0]) == "2026-12-07"
    assert shift_for(parse_local("2026-12-07 08:00:00"))[1] == "DAY"
    assert shift_for(parse_local("2026-12-07 20:00:00"))[1] == "NIGHT"
