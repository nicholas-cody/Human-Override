-- ONLY IF you already created subscribers with the OLD schema.
-- Run each statement ONCE. Running twice causes duplicate-column errors.
ALTER TABLE subscribers ADD COLUMN consent_at TEXT;
ALTER TABLE subscribers ADD COLUMN consent_version TEXT;
