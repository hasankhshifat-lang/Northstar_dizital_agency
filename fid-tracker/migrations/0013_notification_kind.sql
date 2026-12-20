-- Owner 2026-12-20: mark reminder alerts so the home tab can pop them up and pushes get their own title.
-- kind: REMINDER (before a deadline), OVERDUE (deadline passed), DIGEST (12-hour deadline summary); NULL for other alerts.
-- (2026-12-20 later: LOW_STOCK = a store item reached its reorder level or ran out; no migration needed, same column.)
ALTER TABLE notifications ADD COLUMN kind TEXT;
