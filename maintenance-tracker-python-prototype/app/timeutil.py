from datetime import datetime, timezone

from . import config


def now_utc() -> datetime:
    return datetime.now(timezone.utc)


def as_utc(dt: datetime | None) -> datetime | None:
    """SQLite drops tzinfo: treat naive values from the DB as UTC."""
    if dt is None:
        return None
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def local(dt: datetime | None) -> datetime | None:
    dt = as_utc(dt)
    return dt.astimezone(config.TZ) if dt else None


def parse_local(text: str) -> datetime:
    """'2026-12-07 20:31:35' in Singapore time -> aware UTC."""
    dt = datetime.fromisoformat(text.strip())
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=config.TZ)
    return dt.astimezone(timezone.utc)
