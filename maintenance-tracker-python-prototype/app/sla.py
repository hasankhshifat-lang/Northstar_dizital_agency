from datetime import datetime, timedelta

from sqlalchemy import update
from sqlalchemy.orm import Session

from . import config
from .models import Fault, SlaEvent
from .timeutil import as_utc, now_utc


def deadline_for(created_at: datetime, priority: str) -> datetime:
    return as_utc(created_at) + timedelta(hours=config.SLA_HOURS[priority])


def schedule(session: Session, fault: Fault, deadline: datetime, deadline_kind: str, now: datetime | None = None):
    """Create reminder rows before the deadline and the first overdue row at it.
    Reminders already in the past are skipped; a deadline already passed gives an overdue event now."""
    now = now or now_utc()
    deadline = as_utc(deadline)
    key = "EOT" if deadline_kind == "EOT" else fault.priority
    for minutes in config.REMINDER_OFFSETS[key]:
        at = deadline - timedelta(minutes=minutes)
        if at > now:
            session.add(SlaEvent(fault_id=fault.id, deadline_kind=deadline_kind, kind="REMINDER",
                                 minutes_before=minutes, scheduled_at=at))
    session.add(SlaEvent(fault_id=fault.id, deadline_kind=deadline_kind, kind="OVERDUE",
                         minutes_before=0, scheduled_at=max(deadline, now)))


def cancel_pending(session: Session, fault: Fault):
    session.execute(
        update(SlaEvent)
        .where(SlaEvent.fault_id == fault.id, SlaEvent.processed_at.is_(None), SlaEvent.cancelled.is_(False))
        .values(cancelled=True)
    )


def sla_status(fault: Fault, now: datetime | None = None) -> str:
    now = now or now_utc()
    deadline = as_utc(fault.active_deadline)
    if fault.closure_status == "CLOSED":
        closed = as_utc(fault.closed_at) or now
        return "MET" if closed <= deadline else "MISSED"
    left = deadline - now
    if left.total_seconds() <= 0:
        return "OVERDUE"
    total = deadline - as_utc(fault.created_at)
    if left <= timedelta(hours=1) or left <= total * 0.25:
        return "DUE_SOON"
    return "ON_TRACK"


def fmt_left(delta: timedelta) -> str:
    secs = int(delta.total_seconds())
    sign = "-" if secs < 0 else ""
    secs = abs(secs)
    h, m = divmod(secs // 60, 60)
    return f"{sign}{h}h {m:02d}m"
