-- Owner 2026-12-20: mark reminder alerts so the home tab can pop them up and pushes get their own title.
-- kind: REMINDER (before a deadline), OVERDUE (deadline passed), DIGEST (12-hour deadline summary); NULL for other alerts.
ALTER TABLE notifications ADD COLUMN kind TEXT;
