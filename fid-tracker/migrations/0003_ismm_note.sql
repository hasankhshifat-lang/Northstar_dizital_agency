-- ISMM sync: last non-stage ISMM status (Pending Quotation, IPA ...) shown on the fault
ALTER TABLE faults ADD COLUMN ismm_note TEXT;
