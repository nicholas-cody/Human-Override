-- Historical migration reference only. Existing production has already been migrated.
-- Do not execute ALTER if unsubscribed_at already exists.
ALTER TABLE subscribers ADD COLUMN unsubscribed_at TEXT;
CREATE TABLE IF NOT EXISTS privacy_requests (id INTEGER PRIMARY KEY AUTOINCREMENT,email TEXT NOT NULL,request_type TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'pending',created_at TEXT NOT NULL DEFAULT (datetime('now')),resolved_at TEXT);
