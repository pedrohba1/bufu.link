-- Comments table (originally auto-created at runtime, now managed by migrations)
CREATE TABLE IF NOT EXISTS comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  article_slug TEXT NOT NULL,
  author_name TEXT NOT NULL,
  email TEXT,
  body TEXT NOT NULL,
  ip_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_comments_article_created
  ON comments(article_slug, created_at);

CREATE INDEX IF NOT EXISTS idx_comments_ip_created
  ON comments(ip_hash, created_at);