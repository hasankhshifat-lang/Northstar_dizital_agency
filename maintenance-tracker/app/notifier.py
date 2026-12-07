"""Delivers alerts. Phase 1: dashboard + log. WhatsApp templates and email plug in here later."""
import logging

from sqlalchemy.orm import Session

from .models import Notification

log = logging.getLogger("fid_tracker.notify")


class Notifier:
    channels = ["dashboard"]

    def send(self, session: Session, message: str, level: str = "INFO", fault_id: int | None = None):
        n = Notification(fault_id=fault_id, level=level, message=message, channels=list(self.channels))
        session.add(n)
        log.warning("[%s] %s", level, message)
        return n
