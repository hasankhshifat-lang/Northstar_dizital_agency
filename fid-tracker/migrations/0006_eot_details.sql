-- Free-text details for each EOT action (SMM reference, who approved, why changed/cancelled).
ALTER TABLE eot_requests ADD COLUMN details TEXT;
