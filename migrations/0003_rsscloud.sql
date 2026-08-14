-- rssCloud subscription registrations
CREATE TABLE rsscloud_subscriptions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  notify_procedure TEXT NOT NULL,
  protocol TEXT NOT NULL,
  url TEXT NOT NULL,
  domain TEXT,
  port INTEGER,
  path TEXT,
  registered_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);

CREATE INDEX idx_rsscloud_expires ON rsscloud_subscriptions(expires_at);
CREATE INDEX idx_rsscloud_url ON rsscloud_subscriptions(url);