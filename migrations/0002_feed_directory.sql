-- Feed directory: member sites and their RSS/Atom feeds
CREATE TABLE feed_members (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  site_url TEXT NOT NULL UNIQUE,
  feed_url TEXT,
  title TEXT,
  description TEXT,

  added_at TEXT NOT NULL,
  last_checked_at TEXT,
  last_success_at TEXT,
  next_check_at TEXT,

  status TEXT NOT NULL DEFAULT 'pending',
  http_status INTEGER,
  failure_count INTEGER NOT NULL DEFAULT 0,
  last_error TEXT,

  has_source_namespace INTEGER NOT NULL DEFAULT 0,
  has_rsscloud INTEGER NOT NULL DEFAULT 0,
  rsscloud_domain TEXT,
  rsscloud_port INTEGER,
  rsscloud_path TEXT,
  rsscloud_protocol TEXT,

  badge_present INTEGER NOT NULL DEFAULT 1,
  badge_missing_since TEXT,
  removed_at TEXT
);

-- Individual feed health check records
CREATE TABLE feed_checks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  member_id INTEGER NOT NULL,
  checked_at TEXT NOT NULL,
  result TEXT NOT NULL,
  http_status INTEGER,
  duration_ms INTEGER,
  error TEXT,
  FOREIGN KEY (member_id) REFERENCES feed_members(id)
);

-- Active directory listing, newest first
CREATE INDEX idx_members_directory
  ON feed_members(removed_at, added_at DESC);

-- Due-for-check lookup
CREATE INDEX idx_members_due
  ON feed_members(next_check_at, removed_at);

-- Per-member check history
CREATE INDEX idx_checks_member
  ON feed_checks(member_id, checked_at DESC);