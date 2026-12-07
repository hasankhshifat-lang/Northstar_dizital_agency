from datetime import datetime

from sqlalchemy import JSON, Boolean, Date, DateTime, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .db import Base
from .timeutil import now_utc

TS = DateTime(timezone=True)


class Fault(Base):
    __tablename__ = "faults"

    id: Mapped[int] = mapped_column(primary_key=True)
    fault_number: Mapped[str] = mapped_column(String(32), unique=True, index=True)  # FID107678
    ismm_id: Mapped[int | None] = mapped_column(Integer, index=True)  # 107678 (URL id)
    site_fault_number: Mapped[str | None] = mapped_column(String(64), unique=True, index=True)  # MHA-ICA1-FID14524
    ismm_url: Mapped[str | None] = mapped_column(String(255))

    trade: Mapped[str | None] = mapped_column(String(120))
    category: Mapped[str | None] = mapped_column(String(160))
    fault_type: Mapped[str | None] = mapped_column(String(255))
    impact: Mapped[str | None] = mapped_column(String(160))
    description: Mapped[str | None] = mapped_column(Text)
    reported_by: Mapped[str | None] = mapped_column(String(160))
    location: Mapped[str | None] = mapped_column(String(255))
    location_remarks: Mapped[str | None] = mapped_column(String(255))
    end_user_name: Mapped[str | None] = mapped_column(String(160))
    end_user_contact: Mapped[str | None] = mapped_column(String(40))

    created_at: Mapped[datetime] = mapped_column(TS)  # ISMM created date: SLA starts here
    priority_raw: Mapped[str | None] = mapped_column(String(80))
    priority: Mapped[str] = mapped_column(String(10))  # URGENT / NORMAL
    priority_needs_review: Mapped[bool] = mapped_column(Boolean, default=False)

    original_deadline: Mapped[datetime] = mapped_column(TS)
    active_deadline: Mapped[datetime] = mapped_column(TS)

    # Separate status fields (never one mixed status).
    ismm_status: Mapped[str | None] = mapped_column(String(80))  # e.g. "Responded on Site", "RA Conducted"
    work_status: Mapped[str] = mapped_column(String(30), default="NEW")
    eot_status: Mapped[str] = mapped_column(String(20), default="NONE")  # NONE/REQUESTED/APPROVED/REJECTED
    closure_status: Mapped[str] = mapped_column(String(20), default="NOT_READY")  # NOT_READY/READY/CLOSED
    closed_at: Mapped[datetime | None] = mapped_column(TS)
    last_report: Mapped[dict | None] = mapped_column(JSON)  # latest technician report form, for the closing text

    shift_at_creation: Mapped[str | None] = mapped_column(String(30))  # "2026-12-07 NIGHT"
    team_at_creation: Mapped[str | None] = mapped_column(String(5))
    assigned_team: Mapped[str | None] = mapped_column(String(5))
    updated_at: Mapped[datetime] = mapped_column(TS, default=now_utc, onupdate=now_utc)

    events: Mapped[list["FaultEvent"]] = relationship(back_populates="fault", order_by="FaultEvent.at")
    eots: Mapped[list["EotRequest"]] = relationship(back_populates="fault", order_by="EotRequest.requested_at")


class FaultEvent(Base):
    """Timeline: every ISMM change, technician update and system action."""

    __tablename__ = "fault_events"

    id: Mapped[int] = mapped_column(primary_key=True)
    fault_id: Mapped[int] = mapped_column(ForeignKey("faults.id"), index=True)
    at: Mapped[datetime] = mapped_column(TS, default=now_utc)
    source: Mapped[str] = mapped_column(String(20))  # ISMM / WHATSAPP / USER / SYSTEM
    kind: Mapped[str] = mapped_column(String(40))
    text: Mapped[str | None] = mapped_column(Text)
    actor: Mapped[str | None] = mapped_column(String(120))
    data: Mapped[dict | None] = mapped_column(JSON)

    fault: Mapped[Fault] = relationship(back_populates="events")


class InboundMessage(Base):
    """Every message received (WhatsApp/pasted), kept even if it can't be matched."""

    __tablename__ = "inbound_messages"

    id: Mapped[int] = mapped_column(primary_key=True)
    provider_id: Mapped[str | None] = mapped_column(String(128), unique=True)  # dedupe
    received_at: Mapped[datetime] = mapped_column(TS, default=now_utc)
    sent_at: Mapped[datetime | None] = mapped_column(TS)
    source: Mapped[str] = mapped_column(String(20))
    sender: Mapped[str | None] = mapped_column(String(120))
    text: Mapped[str] = mapped_column(Text)
    matched_fault_ids: Mapped[list | None] = mapped_column(JSON)
    detected_status: Mapped[str | None] = mapped_column(String(30))
    needs_review: Mapped[bool] = mapped_column(Boolean, default=False)
    review_reason: Mapped[str | None] = mapped_column(Text)
    unmatched_refs: Mapped[list | None] = mapped_column(JSON)  # re-linked when the fault is imported later
    reports: Mapped[list | None] = mapped_column(JSON)  # parsed report forms


class Media(Base):
    """Photos/videos sent with technician reports (kept on disk / object storage, metadata here)."""

    __tablename__ = "media"

    id: Mapped[int] = mapped_column(primary_key=True)
    fault_id: Mapped[int | None] = mapped_column(ForeignKey("faults.id"), index=True)
    message_id: Mapped[int | None] = mapped_column(ForeignKey("inbound_messages.id"), index=True)
    filename: Mapped[str] = mapped_column(String(255))
    stored_as: Mapped[str] = mapped_column(String(255))
    content_type: Mapped[str | None] = mapped_column(String(80))
    size: Mapped[int] = mapped_column(Integer, default=0)
    kind: Mapped[str] = mapped_column(String(10))  # PHOTO / VIDEO / FILE
    uploaded_at: Mapped[datetime] = mapped_column(TS, default=now_utc)


class SlaEvent(Base):
    """A scheduled reminder/overdue moment, stored so a restart loses nothing."""

    __tablename__ = "sla_events"

    id: Mapped[int] = mapped_column(primary_key=True)
    fault_id: Mapped[int] = mapped_column(ForeignKey("faults.id"), index=True)
    deadline_kind: Mapped[str] = mapped_column(String(10))  # SLA / EOT
    kind: Mapped[str] = mapped_column(String(20))  # REMINDER / OVERDUE
    minutes_before: Mapped[int] = mapped_column(Integer, default=0)
    scheduled_at: Mapped[datetime] = mapped_column(TS, index=True)
    processed_at: Mapped[datetime | None] = mapped_column(TS)
    cancelled: Mapped[bool] = mapped_column(Boolean, default=False)


class EotRequest(Base):
    __tablename__ = "eot_requests"

    id: Mapped[int] = mapped_column(primary_key=True)
    fault_id: Mapped[int] = mapped_column(ForeignKey("faults.id"), index=True)
    requested_at: Mapped[datetime] = mapped_column(TS, default=now_utc)
    requested_until: Mapped[datetime | None] = mapped_column(TS)
    reason: Mapped[str | None] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(20), default="REQUESTED")
    decided_at: Mapped[datetime | None] = mapped_column(TS)
    approved_until: Mapped[datetime | None] = mapped_column(TS)
    decided_by: Mapped[str | None] = mapped_column(String(120))

    fault: Mapped[Fault] = relationship(back_populates="eots")


class Notification(Base):
    __tablename__ = "notifications"

    id: Mapped[int] = mapped_column(primary_key=True)
    fault_id: Mapped[int | None] = mapped_column(ForeignKey("faults.id"), index=True)
    at: Mapped[datetime] = mapped_column(TS, default=now_utc)
    level: Mapped[str] = mapped_column(String(10))  # INFO / WARN / ALERT
    message: Mapped[str] = mapped_column(Text)
    channels: Mapped[list | None] = mapped_column(JSON)
    acknowledged: Mapped[bool] = mapped_column(Boolean, default=False)


class RosterEntry(Base):
    __tablename__ = "roster"
    __table_args__ = (UniqueConstraint("shift_date", "shift"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    shift_date: Mapped[datetime] = mapped_column(Date)
    shift: Mapped[str] = mapped_column(String(5))  # DAY / NIGHT
    team: Mapped[str] = mapped_column(String(5))  # A / B / C
