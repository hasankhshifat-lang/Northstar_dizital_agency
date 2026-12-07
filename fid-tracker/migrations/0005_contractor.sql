-- Contractor handling the fault (DS / CBM / TC / Horti ...) and the latest shift-handover note.
ALTER TABLE faults ADD COLUMN contractor TEXT;
ALTER TABLE faults ADD COLUMN handover_note TEXT;
ALTER TABLE faults ADD COLUMN handover_at TEXT;
