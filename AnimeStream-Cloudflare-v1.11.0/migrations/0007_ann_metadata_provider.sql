-- Add Anime News Network as a separately testable metadata provider.
ALTER TABLE anime ADD COLUMN ann_id TEXT NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS metadata_response_cache (
  provider TEXT NOT NULL,
  cache_key TEXT NOT NULL,
  payload_json TEXT NOT NULL DEFAULT 'null',
  expires_at INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (provider, cache_key)
);

CREATE INDEX IF NOT EXISTS idx_metadata_response_cache_expiry ON metadata_response_cache(expires_at);

-- Retry series with missing posters so ANN can be tested as an additional source.
UPDATE anime SET metadata_status = 'pending', metadata_error = '', updated_at = CURRENT_TIMESTAMP
WHERE manual_metadata = 0 AND poster_url = '';
