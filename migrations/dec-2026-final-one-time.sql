-- Execute ONCE on your existing D1 human-override-supporters database.
-- Already added consent_at and consent_version? Keep those as-is; do NOT run older migration again.
ALTER TABLE subscribers ADD COLUMN unsubscribed_at TEXT;
CREATE TABLE IF NOT EXISTS privacy_requests (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 email TEXT NOT NULL,
 request_type TEXT NOT NULL CHECK(request_type IN ('unsubscribe','delete','access')),
 status TEXT NOT NULL DEFAULT 'pending',
 created_at TEXT NOT NULL DEFAULT(datetime('now')),
 resolved_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_privacy_requests_email_date ON privacy_requests(email,created_at);
