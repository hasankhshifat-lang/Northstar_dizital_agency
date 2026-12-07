import asyncio
import contextlib
import logging
import secrets
from datetime import date, datetime
from pathlib import Path

from fastapi import Depends, FastAPI, File, Form, HTTPException, UploadFile, status
from fastapi.responses import FileResponse
from fastapi.security import HTTPBasic, HTTPBasicCredentials
from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from . import config, services, sla
from .db import Base, SessionLocal, engine
from .models import EotRequest, Fault, InboundMessage, Media, Notification, RosterEntry
from .notifier import Notifier
from .shifts import shift_for, shift_window, team_on_duty
from .timeutil import as_utc, local, now_utc

log = logging.getLogger("fid_tracker")
notifier = Notifier()
security = HTTPBasic(auto_error=False)


def get_session():
    s = SessionLocal()
    try:
        yield s
    finally:
        s.close()


def auth(creds: HTTPBasicCredentials | None = Depends(security)):
    if not config.DASHBOARD_PASSWORD:
        return "local"
    if creds and secrets.compare_digest(creds.password, config.DASHBOARD_PASSWORD):
        return creds.username or "user"
    raise HTTPException(status.HTTP_401_UNAUTHORIZED, headers={"WWW-Authenticate": "Basic"})


async def worker():
    while True:
        try:
            with SessionLocal() as s:
                services.process_due_events(s, notifier)
        except Exception:  # keep the loop alive; the error is logged
            log.exception("reminder worker failed")
        await asyncio.sleep(config.WORKER_INTERVAL_SECONDS)


@contextlib.asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(engine)
    task = asyncio.create_task(worker()) if config.WORKER_INTERVAL_SECONDS > 0 else None
    yield
    if task:
        task.cancel()


app = FastAPI(title="FID Tracker", lifespan=lifespan)


# ---------- serialisation ----------

def fault_out(f: Fault, now: datetime | None = None, full: bool = False, session: Session | None = None) -> dict:
    now = now or now_utc()
    d = {
        "id": f.id, "fault_number": f.fault_number, "site_fault_number": f.site_fault_number,
        "ismm_url": f.ismm_url, "trade": f.trade, "category": f.category, "fault_type": f.fault_type,
        "location": f.location, "location_remarks": f.location_remarks, "description": f.description,
        "priority": f.priority, "priority_raw": f.priority_raw, "priority_needs_review": f.priority_needs_review,
        "created_at": local(f.created_at).isoformat(), "original_deadline": local(f.original_deadline).isoformat(),
        "active_deadline": local(f.active_deadline).isoformat(),
        "seconds_left": int((as_utc(f.active_deadline) - now).total_seconds()),
        "sla_status": sla.sla_status(f, now), "work_status": f.work_status, "ismm_status": f.ismm_status,
        "eot_status": f.eot_status, "closure_status": f.closure_status,
        "closed_at": local(f.closed_at).isoformat() if f.closed_at else None,
        "shift_at_creation": f.shift_at_creation, "team_at_creation": f.team_at_creation,
        "assigned_team": f.assigned_team,
    }
    if full:
        d.update({
            "impact": f.impact, "reported_by": f.reported_by, "end_user_name": f.end_user_name,
            "end_user_contact": f.end_user_contact,
            "timeline": [{"at": local(e.at).isoformat(), "source": e.source, "kind": e.kind, "text": e.text,
                          "actor": e.actor} for e in f.events],
            "eots": [{"id": e.id, "status": e.status, "reason": e.reason,
                      "requested_at": local(e.requested_at).isoformat(),
                      "requested_until": local(e.requested_until).isoformat() if e.requested_until else None,
                      "approved_until": local(e.approved_until).isoformat() if e.approved_until else None}
                     for e in f.eots],
            "last_report": f.last_report,
            "closing_text": services.closing_text(f),
            "media": [{"id": m.id, "kind": m.kind, "filename": m.filename, "size": m.size,
                       "uploaded_at": local(m.uploaded_at).isoformat()}
                      for m in (session.scalars(select(Media).where(Media.fault_id == f.id).order_by(Media.id))
                                if session else [])],
        })
    return d


def get_fault_or_404(session: Session, fault_id: int) -> Fault:
    f = session.get(Fault, fault_id)
    if not f:
        raise HTTPException(404, "fault not found")
    return f


def parse_dt(v: str | None) -> datetime | None:
    if not v:
        return None
    dt = datetime.fromisoformat(v)
    return as_utc(dt.replace(tzinfo=config.TZ) if dt.tzinfo is None else dt)


# ---------- API ----------

class TextIn(BaseModel):
    text: str
    sender: str | None = None


class StatusIn(BaseModel):
    ismm_status: str | None = None
    work_status: str | None = None
    assigned_team: str | None = None
    note: str | None = None


class EotIn(BaseModel):
    requested_until: str | None = None  # local time "2026-12-10 18:00"
    reason: str | None = None


class EotDecisionIn(BaseModel):
    approved: bool
    approved_until: str | None = None


class RosterIn(BaseModel):
    shift_date: date
    shift: str
    team: str


@app.post("/api/ingest/ismm")
def ingest_ismm(body: TextIn, s: Session = Depends(get_session), user=Depends(auth)):
    r = services.ingest_ismm_text(s, body.text, notifier)
    if not r["created"] and not r["updated"] and not services.parsers.parse_ismm_blocks(body.text):
        raise HTTPException(422, "No ISMM fault found in the text (needs a 'Fault Number - FID...' line).")
    return {"created": [f.fault_number for f in r["created"]], "updated": [f.fault_number for f in r["updated"]]}


@app.post("/api/ingest/message")
async def ingest_message(text: str = Form(""), sender: str | None = Form(None),
                         files: list[UploadFile] = File(default=[]),
                         s: Session = Depends(get_session), user=Depends(auth)):
    """Technician report text (the FID form or free text) plus photos/videos, as multipart form data."""
    if not text.strip() and not files:
        raise HTTPException(422, "Send the report text and/or photos.")
    data = [(f.filename, f.content_type, await f.read()) for f in files if f.filename]
    try:
        m = services.ingest_message(s, text, notifier, sender=sender or user, source="PASTE", files=data)
    except ValueError as exc:
        raise HTTPException(413, str(exc))
    return {"id": m.id, "matched_fault_ids": m.matched_fault_ids, "status": m.detected_status,
            "reports": len(m.reports or []), "files": len(data),
            "needs_review": m.needs_review, "review_reason": m.review_reason}


@app.post("/api/faults/{fault_id}/media")
async def upload_media(fault_id: int, files: list[UploadFile] = File(...), s: Session = Depends(get_session),
                       user=Depends(auth)):
    f = get_fault_or_404(s, fault_id)
    try:
        for up in files:
            services.save_media(s, up.filename, up.content_type, await up.read(), fault_id=f.id)
    except ValueError as exc:
        raise HTTPException(413, str(exc))
    services._event(s, f, "USER", "MEDIA", f"{len(files)} file(s) uploaded", actor=user)
    s.commit()
    return fault_out(f, full=True, session=s)


@app.post("/api/media/{media_id}/assign")
def assign_media(media_id: int, fault_id: int, s: Session = Depends(get_session), user=Depends(auth)):
    m = s.get(Media, media_id)
    if not m:
        raise HTTPException(404)
    m.fault_id = get_fault_or_404(s, fault_id).id
    s.commit()
    return {"ok": True}


@app.get("/api/media/{media_id}")
def get_media(media_id: int, s: Session = Depends(get_session), user=Depends(auth)):
    m = s.get(Media, media_id)
    if not m:
        raise HTTPException(404)
    return FileResponse(Path(config.MEDIA_DIR) / m.stored_as, media_type=m.content_type, filename=m.filename)


@app.get("/api/faults")
def list_faults(open_only: bool = True, s: Session = Depends(get_session), user=Depends(auth)):
    q = select(Fault)
    if open_only:
        q = q.where(Fault.closure_status != "CLOSED")
    now = now_utc()
    return sorted((fault_out(f, now) for f in s.scalars(q)), key=lambda d: d["seconds_left"])


@app.get("/api/faults/{fault_id}")
def get_fault(fault_id: int, s: Session = Depends(get_session), user=Depends(auth)):
    return fault_out(get_fault_or_404(s, fault_id), full=True, session=s)


@app.patch("/api/faults/{fault_id}")
def patch_fault(fault_id: int, body: StatusIn, s: Session = Depends(get_session), user=Depends(auth)):
    f = get_fault_or_404(s, fault_id)
    if body.assigned_team is not None:
        f.assigned_team = body.assigned_team or None
        services._event(s, f, "USER", "ASSIGNED", f"Assigned to team {f.assigned_team}", actor=user)
        s.commit()
    if body.work_status:
        services.apply_update(s, f, body.note or f"Work status set to {body.work_status}", body.work_status,
                              notifier, source="USER", actor=user)
    elif body.note:
        services.apply_update(s, f, body.note, None, notifier, source="USER", actor=user)
    if body.ismm_status:
        services.set_ismm_status(s, f, body.ismm_status, notifier, actor=user)
    return fault_out(f, full=True, session=s)


@app.post("/api/faults/{fault_id}/eot")
def create_eot(fault_id: int, body: EotIn, s: Session = Depends(get_session), user=Depends(auth)):
    f = get_fault_or_404(s, fault_id)
    e = services.request_eot(s, f, notifier, parse_dt(body.requested_until), body.reason, actor=user)
    return {"id": e.id}


@app.post("/api/eot/{eot_id}/decision")
def eot_decision(eot_id: int, body: EotDecisionIn, s: Session = Depends(get_session), user=Depends(auth)):
    e = s.get(EotRequest, eot_id)
    if not e:
        raise HTTPException(404, "EOT not found")
    try:
        services.decide_eot(s, e, body.approved, notifier, parse_dt(body.approved_until), actor=user)
    except ValueError as exc:
        raise HTTPException(422, str(exc))
    return fault_out(e.fault, full=True, session=s)


@app.get("/api/dashboard")
def dashboard(s: Session = Depends(get_session), user=Depends(auth)):
    now = now_utc()
    open_faults = [fault_out(f, now) for f in s.scalars(select(Fault).where(Fault.closure_status != "CLOSED"))]
    d, shift = shift_for(now)
    start, end = shift_window(d, shift)
    today_start = local(now).replace(hour=0, minute=0, second=0, microsecond=0)
    count = lambda pred: sum(1 for f in open_faults if pred(f))  # noqa: E731
    return {
        "now": local(now).isoformat(),
        "shift": {"date": d.isoformat(), "shift": shift, "team": team_on_duty(s, now),
                  "ends": end.isoformat()},
        "open": len(open_faults),
        "urgent": count(lambda f: f["priority"] == "URGENT"),
        "normal": count(lambda f: f["priority"] == "NORMAL"),
        "overdue": count(lambda f: f["sla_status"] == "OVERDUE"),
        "due_soon": count(lambda f: f["sla_status"] == "DUE_SOON"),
        "ready_to_close": count(lambda f: f["closure_status"] == "READY"),
        "eot_requested": count(lambda f: f["eot_status"] == "REQUESTED"),
        "eot_approved": count(lambda f: f["eot_status"] == "APPROVED"),
        "new_today": s.scalar(select(func.count()).select_from(Fault).where(Fault.created_at >= today_start)),
        "needs_review": s.scalar(select(func.count()).select_from(InboundMessage).where(InboundMessage.needs_review)),
    }


@app.get("/api/notifications")
def notifications(limit: int = 50, s: Session = Depends(get_session), user=Depends(auth)):
    rows = s.scalars(select(Notification).order_by(Notification.id.desc()).limit(limit))
    return [{"id": n.id, "at": local(n.at).isoformat(), "level": n.level, "message": n.message,
             "fault_id": n.fault_id, "acknowledged": n.acknowledged} for n in rows]


@app.get("/api/review")
def review(s: Session = Depends(get_session), user=Depends(auth)):
    rows = s.scalars(select(InboundMessage).where(InboundMessage.needs_review).order_by(InboundMessage.id.desc()))
    out = []
    for m in rows:
        media = s.scalars(select(Media).where(Media.message_id == m.id, Media.fault_id.is_(None))).all()
        out.append({"id": m.id, "at": local(m.received_at).isoformat(), "sender": m.sender, "text": m.text,
                    "reason": m.review_reason, "matched_fault_ids": m.matched_fault_ids,
                    "unassigned_media": [{"id": x.id, "kind": x.kind, "filename": x.filename} for x in media]})
    return out


@app.post("/api/review/{msg_id}/resolve")
def resolve_review(msg_id: int, s: Session = Depends(get_session), user=Depends(auth)):
    m = s.get(InboundMessage, msg_id)
    if not m:
        raise HTTPException(404)
    m.needs_review = False
    s.commit()
    return {"ok": True}


@app.put("/api/roster")
def set_roster(body: RosterIn, s: Session = Depends(get_session), user=Depends(auth)):
    if body.shift not in ("DAY", "NIGHT") or body.team not in ("A", "B", "C"):
        raise HTTPException(422, "shift must be DAY/NIGHT and team A/B/C")
    row = s.scalar(select(RosterEntry).where(RosterEntry.shift_date == body.shift_date, RosterEntry.shift == body.shift))
    if row:
        row.team = body.team
    else:
        s.add(RosterEntry(shift_date=body.shift_date, shift=body.shift, team=body.team))
    s.commit()
    return {"ok": True}


@app.get("/api/health")
def health():
    return {"ok": True, "time": local(now_utc()).isoformat()}


@app.get("/")
def index(user=Depends(auth)):
    return FileResponse(Path(__file__).parent / "static" / "index.html")
