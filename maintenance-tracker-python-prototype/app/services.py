from datetime import datetime, timedelta

from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from . import config, parsers, sla
from .models import EotRequest, Fault, FaultEvent, InboundMessage, SlaEvent
from .notifier import Notifier
from .shifts import shift_label, team_on_duty
from .timeutil import as_utc, local, now_utc, parse_local

OPEN_WORK = {"NEW", "IN_PROGRESS", "PENDING_MATERIAL", "PENDING_ACCESS", "EOT_NEEDED"}


def _event(session, fault, source, kind, text=None, actor=None, data=None, at=None):
    session.add(FaultEvent(fault_id=fault.id, source=source, kind=kind, text=text, actor=actor, data=data,
                           at=at or now_utc()))


def find_fault(session: Session, ref: str) -> Fault | None:
    """Accepts 'FID107678', '107678', 'MHA-ICA1-FID14524' or '14524'."""
    r = ref.strip().upper().replace(" ", "")
    digits = "".join(c for c in r if c.isdigit())
    if "-" in r:
        return session.scalar(select(Fault).where(Fault.site_fault_number == r))
    q = select(Fault).where(or_(Fault.fault_number == f"FID{digits}", Fault.site_fault_number.like(f"%-FID{digits}")))
    return session.scalars(q).first()


# ---------- ISMM notifications ----------

def ingest_ismm_text(session: Session, text: str, notifier: Notifier, source: str = "ISMM",
                     now: datetime | None = None) -> dict:
    now = now or now_utc()
    created, updated = [], []
    for b in parsers.parse_ismm_blocks(text):
        fault = session.scalar(select(Fault).where(Fault.fault_number == b["fault_number"]))
        fields = {k: b.get(k) for k in ("site_fault_number", "trade", "category", "fault_type", "impact",
                                        "description", "reported_by", "location", "location_remarks",
                                        "end_user_name", "end_user_contact", "priority_raw", "ismm_id")}
        fields["ismm_url"] = b.get("ismm_url") or (f"{config.ISMM_BASE_URL}{b['ismm_id']}" if b.get("ismm_id") else None)
        if fault is None:
            created_at = parse_local(b["created_date"]) if b.get("created_date") else now
            priority, review = parsers.classify_priority(b.get("priority_raw"))
            deadline = sla.deadline_for(created_at, priority)
            fault = Fault(fault_number=b["fault_number"], created_at=created_at, priority=priority,
                          priority_needs_review=review, original_deadline=deadline, active_deadline=deadline,
                          shift_at_creation=shift_label(created_at), team_at_creation=team_on_duty(session, created_at),
                          **fields)
            session.add(fault)
            session.flush()
            _event(session, fault, source, "CREATED",
                   f"Fault raised in ISMM ({b.get('priority_raw') or 'priority unknown'}). "
                   f"Deadline {local(deadline):%d %b %H:%M}.", at=created_at)
            sla.schedule(session, fault, deadline, "SLA", now=now)
            label = fault.site_fault_number or fault.fault_number
            if review:
                notifier.send(session, f"{label}: priority '{b.get('priority_raw')}' not recognised, treated as "
                              "URGENT (4 h). Please confirm.", "WARN", fault.id)
            if priority == "URGENT":
                notifier.send(session, f"New URGENT fault {label} ({fault.trade or ''}, {fault.location_remarks or fault.location or ''}). "
                              f"Due {local(deadline):%d %b %H:%M}.", "ALERT", fault.id)
            else:
                notifier.send(session, f"New fault {label}, due {local(deadline):%d %b %H:%M}.", "INFO", fault.id)
            created.append(fault)
        else:
            changes = {k: v for k, v in fields.items() if v not in (None, "") and getattr(fault, k) != v}
            for k, v in changes.items():
                setattr(fault, k, v)
            if changes:
                _event(session, fault, source, "ISMM_DETAILS_UPDATED", ", ".join(sorted(changes)))
                updated.append(fault)
    session.commit()
    if created:
        relink_pending(session, notifier)
    return {"created": created, "updated": updated}


def set_ismm_status(session: Session, fault: Fault, status: str, notifier: Notifier, actor: str | None = None,
                    now: datetime | None = None):
    now = now or now_utc()
    if (fault.ismm_status or "") == status:
        return
    old = fault.ismm_status
    fault.ismm_status = status
    _event(session, fault, "ISMM", "ISMM_STATUS", f"ISMM status: {old or '-'} -> {status}", actor=actor)
    if status.strip().lower() in config.ISMM_CLOSED_STATUSES:
        fault.closure_status = "CLOSED"
        fault.closed_at = now
        fault.work_status = "COMPLETED" if fault.work_status in OPEN_WORK else fault.work_status
        sla.cancel_pending(session, fault)
        result = sla.sla_status(fault, now)
        notifier.send(session, f"{fault.site_fault_number or fault.fault_number} closed in ISMM ({result}).",
                      "INFO", fault.id)
    session.commit()


# ---------- technician updates ----------

def apply_update(session: Session, fault: Fault, text: str, status: str | None, notifier: Notifier,
                 source: str = "USER", actor: str | None = None, at: datetime | None = None):
    _event(session, fault, source, "TECH_UPDATE", text, actor=actor, data={"status": status}, at=at)
    if fault.closure_status == "CLOSED" or not status:
        session.commit()
        return
    if status == "EOT_NEEDED" and fault.eot_status == "NONE":
        notifier.send(session, f"{fault.site_fault_number or fault.fault_number}: technician says EOT is needed. "
                      f"Request it from SMM before {local(fault.active_deadline):%d %b %H:%M}.", "WARN", fault.id)
    if status != fault.work_status:
        fault.work_status = status
    if status == "COMPLETED" and fault.closure_status == "NOT_READY":
        fault.closure_status = "READY"
        notifier.send(session, f"{fault.site_fault_number or fault.fault_number} completed by technician. "
                      "Close it in ISMM with the update text and photos.", "WARN", fault.id)
    session.commit()


def _parse_form_date(text: str | None):
    if not text:
        return None
    for fmt in ("%d/%m/%y", "%d/%m/%Y", "%d-%m-%y", "%d-%m-%Y", "%d.%m.%y", "%d.%m.%Y"):
        try:
            return datetime.strptime(text.strip(), fmt).date()
        except ValueError:
            pass
    return None


def closing_text(fault: Fault) -> str:
    """Text to paste into ISMM when closing, built from the technician's report."""
    r = fault.last_report or {}
    parts = []
    if r.get("description"):
        parts.append(f"Fault: {r['description'].rstrip('.')}.")
    if r.get("action_taken"):
        parts.append(f"Action taken: {r['action_taken'].rstrip('.')}.")
    if r.get("location"):
        parts.append(f"Location: {r['location'].rstrip('.')}.")
    if r.get("completion_date"):
        parts.append(f"Completed on {r['completion_date']}.")
    return " ".join(parts) or (fault.description or "")


def _apply_message(session: Session, msg: InboundMessage, notifier: Notifier, skip: set[int] = frozenset()) -> None:
    """Match a stored message to faults, update them and attach its media. Safe to run again (re-link)."""
    from .models import Media

    text, sender, source = msg.text, msg.sender, msg.source
    reports = parsers.parse_tech_reports(text)
    reasons, unknown, faults = [], [], []
    if reports:
        msg.reports = reports
        for r in reports:
            if not r["ref"]:
                reasons.append(f"report without a valid FID number ('{r['fid_raw']}')")
                continue
            f = find_fault(session, r["ref"])
            if not f:
                unknown.append(r["ref"])
                continue
            faults.append(f)
            if f.id in skip:
                continue
            if r.get("status_note"):
                reasons.append(f"{f.site_fault_number or f.fault_number}: {r['status_note']}")
            done = _parse_form_date(r.get("completion_date"))
            if r.get("completion_date") and not done:
                reasons.append(f"{f.site_fault_number}: completion date '{r['completion_date']}' not understood")
            elif done and done < local(f.created_at).date():
                reasons.append(f"{f.site_fault_number}: completion date {r['completion_date']} is before the fault was raised")
            f.last_report = {k: r.get(k) for k in ("location", "completion_date", "trade", "description",
                                                   "action_taken", "remark")}
            summary = (f"Report: {r.get('description') or '-'} | Action: {r.get('action_taken') or '-'} | "
                       f"Remark: {r.get('remark') or '-'}")
            apply_update(session, f, summary, r["status"], notifier, source=source, actor=sender,
                         at=msg.sent_at)
        msg.detected_status = ",".join(sorted({r["status"] for r in reports if r["status"]})) or None
    else:
        refs = parsers.extract_fault_refs(text)
        status, confidence = parsers.detect_status(text)
        msg.detected_status = status
        for r in refs:
            f = find_fault(session, r.get("site") or r["fid_digits"])
            (faults.append(f) if f else unknown.append(r.get("site") or "FID" + r["fid_digits"]))
        if not refs:
            reasons.append("no fault number found")
        if len(faults) > 1 and status:
            reasons.append("several faults in one free-text message: status applied to all, please check")
        if faults and confidence == "none":
            reasons.append("status not clear")
        for f in faults:
            if f.id in skip:
                continue
            apply_update(session, f, text, status if confidence != "none" else None, notifier,
                         source=source, actor=sender, at=msg.sent_at)
    if unknown:
        reasons.append("fault not in the tracker yet: " + ", ".join(unknown) + " (will link when imported)")
    media = session.scalars(select(Media).where(Media.message_id == msg.id)).all() if msg.id else []
    if media:
        if len(faults) == 1 and faults[0].id not in skip:
            for m in media:
                m.fault_id = faults[0].id
            _event(session, faults[0], source, "MEDIA",
                   f"{len(media)} file(s) received: " + ", ".join(m.filename for m in media), actor=sender)
        elif len(faults) > 1:
            reasons.append("photos sent with several faults: assign them on the fault page")
    for f in faults:
        if f.work_status == "COMPLETED" and not session.scalars(select(Media).where(Media.fault_id == f.id)).first():
            reasons.append(f"{f.site_fault_number or f.fault_number}: completed but no photos received yet")
    msg.matched_fault_ids = sorted({f.id for f in faults})
    msg.unmatched_refs = unknown or None
    msg.needs_review = bool(reasons)
    msg.review_reason = "; ".join(reasons) or None


def ingest_message(session: Session, text: str, notifier: Notifier, sender: str | None = None,
                   source: str = "WHATSAPP", provider_id: str | None = None, sent_at: datetime | None = None,
                   files: list[tuple[str, str | None, bytes]] | None = None) -> InboundMessage:
    """A technician message (forwarded to the reporting number, or pasted), with optional photos/videos
    as (filename, content_type, bytes). One message can cover many faults."""
    if provider_id:
        dup = session.scalar(select(InboundMessage).where(InboundMessage.provider_id == provider_id))
        if dup:
            return dup
    if parsers.parse_ismm_blocks(text):  # an ISMM notification forwarded here: import it
        ingest_ismm_text(session, text, notifier, source="ISMM")
    msg = InboundMessage(provider_id=provider_id, source=source, sender=sender, text=text or "", sent_at=sent_at)
    session.add(msg)
    session.flush()
    for name, ctype, data in files or []:
        save_media(session, name, ctype, data, message_id=msg.id)
    session.flush()
    _apply_message(session, msg, notifier)
    session.commit()
    return msg


def save_media(session: Session, filename: str, content_type: str | None, data: bytes,
               message_id: int | None = None, fault_id: int | None = None):
    import os
    import uuid

    from .models import Media

    if len(data) > config.MAX_UPLOAD_MB * 1024 * 1024:
        raise ValueError(f"{filename} is larger than {config.MAX_UPLOAD_MB} MB")
    ext = os.path.splitext(filename or "")[1].lower()[:8]
    stored = f"{uuid.uuid4().hex}{ext}"
    os.makedirs(config.MEDIA_DIR, exist_ok=True)
    with open(os.path.join(config.MEDIA_DIR, stored), "wb") as fh:
        fh.write(data)
    ct = (content_type or "").lower()
    kind = "PHOTO" if ct.startswith("image/") or ext in (".jpg", ".jpeg", ".png", ".heic", ".webp") else \
        "VIDEO" if ct.startswith("video/") or ext in (".mov", ".mp4", ".3gp", ".m4v") else "FILE"
    m = Media(filename=filename or stored, stored_as=stored, content_type=content_type, size=len(data), kind=kind,
              message_id=message_id, fault_id=fault_id)
    session.add(m)
    return m


def relink_pending(session: Session, notifier: Notifier) -> int:
    """Reports that arrived before their fault was imported: try again."""
    n = 0
    for msg in session.scalars(select(InboundMessage).where(InboundMessage.unmatched_refs.is_not(None))).all():
        if any(find_fault(session, ref) for ref in msg.unmatched_refs or []):
            _apply_message(session, msg, notifier, skip=set(msg.matched_fault_ids or []))
            n += 1
    session.commit()
    return n


# ---------- EOT ----------

def request_eot(session: Session, fault: Fault, notifier: Notifier, requested_until: datetime | None,
                reason: str | None, actor: str | None = None) -> EotRequest:
    eot = EotRequest(fault_id=fault.id, requested_until=requested_until, reason=reason)
    session.add(eot)
    fault.eot_status = "REQUESTED"
    _event(session, fault, "USER", "EOT_REQUESTED",
           f"EOT requested from SMM until {local(requested_until):%d %b %H:%M}" if requested_until else "EOT requested",
           actor=actor, data={"reason": reason})
    # Original deadline stays active until SMM approves.
    session.commit()
    return eot


def decide_eot(session: Session, eot: EotRequest, approved: bool, notifier: Notifier,
               approved_until: datetime | None = None, actor: str | None = None, now: datetime | None = None):
    now = now or now_utc()
    fault = eot.fault
    eot.status = "APPROVED" if approved else "REJECTED"
    eot.decided_at, eot.decided_by = now, actor
    label = fault.site_fault_number or fault.fault_number
    if approved:
        until = approved_until or eot.requested_until
        if until is None:
            raise ValueError("approved_until is required")
        eot.approved_until = until
        fault.eot_status = "APPROVED"
        old = fault.active_deadline
        fault.active_deadline = until
        sla.cancel_pending(session, fault)
        session.flush()
        sla.schedule(session, fault, until, "EOT", now=now)
        _event(session, fault, "USER", "EOT_APPROVED",
               f"EOT approved by SMM. Deadline {local(old):%d %b %H:%M} -> {local(until):%d %b %H:%M}", actor=actor)
        notifier.send(session, f"{label}: EOT approved, new deadline {local(until):%d %b %H:%M}.", "INFO", fault.id)
    else:
        fault.eot_status = "REJECTED"
        _event(session, fault, "USER", "EOT_REJECTED", "EOT rejected by SMM; original deadline stays.", actor=actor)
        notifier.send(session, f"{label}: EOT REJECTED. Deadline stays {local(fault.active_deadline):%d %b %H:%M}.",
                      "ALERT", fault.id)
    session.commit()


# ---------- the reminder worker ----------

def process_due_events(session: Session, notifier: Notifier, now: datetime | None = None) -> int:
    now = now or now_utc()
    due = session.scalars(select(SlaEvent).where(SlaEvent.processed_at.is_(None), SlaEvent.cancelled.is_(False),
                                                 SlaEvent.scheduled_at <= now).order_by(SlaEvent.scheduled_at)).all()
    # After downtime several events of one fault can be due at once: send only the newest one.
    newest = {}
    for ev in due:
        newest[ev.fault_id] = ev
    for ev in due:
        fault = session.get(Fault, ev.fault_id)
        ev.processed_at = now
        if fault.closure_status == "CLOSED" or newest[ev.fault_id] is not ev:
            continue
        label = fault.site_fault_number or fault.fault_number
        what = "EOT deadline" if ev.deadline_kind == "EOT" else f"{fault.priority} deadline"
        due_at = local(fault.active_deadline)
        if ev.kind == "REMINDER":
            left = sla.fmt_left(as_utc(fault.active_deadline) - now)
            if fault.closure_status == "READY":
                msg = f"{label}: {left} left on {what} ({due_at:%d %b %H:%M}). Job done - CLOSE IT IN ISMM now."
            elif fault.work_status == "NEW":
                msg = (f"{label}: {left} left on {what} ({due_at:%d %b %H:%M}) and NO technician update yet. "
                       + ("Consider requesting EOT." if fault.eot_status == "NONE" else ""))
            else:
                msg = f"{label}: {left} left on {what} ({due_at:%d %b %H:%M}). Work status: {fault.work_status}."
            notifier.send(session, msg.strip(), "ALERT" if ev.minutes_before <= 60 else "WARN", fault.id)
        else:
            late = sla.fmt_left(now - as_utc(fault.active_deadline))
            notifier.send(session, f"OVERDUE {label}: {what} passed {due_at:%d %b %H:%M} ({late} ago). "
                          f"Work: {fault.work_status}, EOT: {fault.eot_status}.", "ALERT", fault.id)
            key = "EOT" if ev.deadline_kind == "EOT" else fault.priority
            session.add(SlaEvent(fault_id=fault.id, deadline_kind=ev.deadline_kind, kind="OVERDUE",
                                 scheduled_at=now + timedelta(minutes=config.OVERDUE_REPEAT_MINUTES[key])))
    session.commit()
    return len(due)
