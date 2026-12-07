"""Settings. Everything can be overridden with environment variables."""
import json
import os
from datetime import date
from zoneinfo import ZoneInfo

TZ = ZoneInfo(os.getenv("FT_TIMEZONE", "Asia/Singapore"))
DATABASE_URL = os.getenv("FT_DATABASE_URL", "sqlite:///./fid_tracker.db")
DASHBOARD_PASSWORD = os.getenv("FT_PASSWORD", "")  # empty = no login (local testing only)
WORKER_INTERVAL_SECONDS = int(os.getenv("FT_WORKER_INTERVAL", "30"))
ISMM_BASE_URL = os.getenv("FT_ISMM_BASE_URL", "https://ismm-midland.sg/app/fault/")

# SLA in hours, continuous (no pause for nights, weekends, holidays or shift changes).
SLA_HOURS = {"URGENT": 4, "NORMAL": 48}

# Reminders: minutes before the deadline.
REMINDER_OFFSETS = {
    "URGENT": [120, 60, 30, 15],
    "NORMAL": [1440, 720, 360, 120, 60],
    "EOT": [1440, 360, 120, 60],
}
# After the deadline: repeat the overdue alert every N minutes until closed.
OVERDUE_REPEAT_MINUTES = {"URGENT": 30, "NORMAL": 120, "EOT": 60}

# Shifts (local time). Day 08:00-20:00, night 20:00-08:00.
DAY_SHIFT_START_HOUR = 8
NIGHT_SHIFT_START_HOUR = 20

# Team rotation: 3 teams (A, B, C), two work each day, one rests.
# FT_ROSTER_CYCLE is a JSON list of [day_team, night_team] per day, starting on FT_ROSTER_ANCHOR.
# Example: [["A","B"],["C","A"],["B","C"]]  (unconfirmed: set the real pattern, or fill the roster by hand).
_cycle = os.getenv("FT_ROSTER_CYCLE", "")
ROSTER_CYCLE = json.loads(_cycle) if _cycle else []
ROSTER_ANCHOR = date.fromisoformat(os.getenv("FT_ROSTER_ANCHOR", "2026-12-01"))

# ISMM statuses that mean the fault is officially closed (stops all reminders).
# Unconfirmed: replace with the real ISMM status list.
ISMM_CLOSED_STATUSES = {
    s.strip().lower()
    for s in os.getenv("FT_ISMM_CLOSED_STATUSES", "Closed,Completed,Work Completed,Cancelled").split(",")
}

MEDIA_DIR = os.getenv("FT_MEDIA_DIR", "./media")
MAX_UPLOAD_MB = int(os.getenv("FT_MAX_UPLOAD_MB", "100"))
