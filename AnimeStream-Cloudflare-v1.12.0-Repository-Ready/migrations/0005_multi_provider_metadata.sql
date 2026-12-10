-- Add IDs for every supported metadata provider and keep a rolling provider reliability history.
ALTER TABLE anime ADD COLUMN kitsu_id TEXT NOT NULL DEFAULT '';
ALTER TABLE anime ADD COLUMN tmdb_id TEXT NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS metadata_provider_checks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  provider TEXT NOT NULL,
  checked_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status TEXT NOT NULL DEFAULT 'error',
  http_status INTEGER NOT NULL DEFAULT 0,
  latency_ms INTEGER NOT NULL DEFAULT 0,
  poster_found INTEGER NOT NULL DEFAULT 0,
  image_ok INTEGER NOT NULL DEFAULT 0,
  error TEXT NOT NULL DEFAULT '',
  sample_title TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_provider_checks_provider_id ON metadata_provider_checks(provider, id DESC);

-- Retry older catalogue items that still have no poster using the four-provider resolver.
UPDATE anime
SET metadata_status = 'pending', metadata_error = '', updated_at = CURRENT_TIMESTAMP
WHERE manual_metadata = 0 AND (poster_url = '' OR metadata_status IN ('not_found', 'partial'));
