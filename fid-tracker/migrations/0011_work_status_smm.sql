-- Owner 2026-12-17: "Pending access" becomes "Pending approval by SMM"; new work status DONE_NOT_CLOSED ("Done, not closed").
UPDATE faults SET work_status = 'PENDING_SMM_APPROVAL' WHERE work_status = 'PENDING_ACCESS';
