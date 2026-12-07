"""Day 08:00-20:00, night 20:00-08:00 (Singapore). Teams A/B/C: two work, one rests."""
from datetime import date, datetime, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from . import config
from .models import RosterEntry
from .timeutil import local


def shift_for(dt: datetime) -> tuple[date, str]:
    """Which shift a moment belongs to. 01:00 on the 8th = NIGHT shift of the 7th."""
    t = local(dt)
    if config.DAY_SHIFT_START_HOUR <= t.hour < config.NIGHT_SHIFT_START_HOUR:
        return t.date(), "DAY"
    if t.hour >= config.NIGHT_SHIFT_START_HOUR:
        return t.date(), "NIGHT"
    return t.date() - timedelta(days=1), "NIGHT"


def shift_window(shift_date: date, shift: str) -> tuple[datetime, datetime]:
    h = config.DAY_SHIFT_START_HOUR if shift == "DAY" else config.NIGHT_SHIFT_START_HOUR
    start = datetime(shift_date.year, shift_date.month, shift_date.day, h, tzinfo=config.TZ)
    return start, start + timedelta(hours=12)


def team_on_duty(session: Session, dt: datetime) -> str | None:
    d, shift = shift_for(dt)
    row = session.scalar(select(RosterEntry).where(RosterEntry.shift_date == d, RosterEntry.shift == shift))
    if row:
        return row.team
    if config.ROSTER_CYCLE:
        day_team, night_team = config.ROSTER_CYCLE[(d - config.ROSTER_ANCHOR).days % len(config.ROSTER_CYCLE)]
        return day_team if shift == "DAY" else night_team
    return None


def shift_label(dt: datetime) -> str:
    d, s = shift_for(dt)
    return f"{d.isoformat()} {s}"
