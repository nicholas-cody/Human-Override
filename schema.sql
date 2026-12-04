-- For a NEW database only. Existing DB owners: use migrations/dec-2026-final-one-time.sql instead.
CREATE TABLE IF NOT EXISTS subscribers (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 email TEXT NOT NULL UNIQUE,
 created_at TEXT NOT NULL DEFAULT(datetime('now')),
 status TEXT NOT NULL DEFAULT 'active',
 consent_at TEXT,
 consent_version TEXT,
 unsubscribed_at TEXT
);
CREATE TABLE IF NOT EXISTS privacy_requests (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 email TEXT NOT NULL,
 request_type TEXT NOT NULL CHECK(request_type IN ('unsubscribe','delete','access')),
 status TEXT NOT NULL DEFAULT 'pending',
 created_at TEXT NOT NULL DEFAULT(datetime('now')),
 resolved_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_privacy_requests_email_date ON privacy_requests(email,created_at);
