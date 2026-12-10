CREATE TABLE IF NOT EXISTS anime (
  slug TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  media_type TEXT NOT NULL DEFAULT 'tv',
  synopsis TEXT NOT NULL DEFAULT '',
  poster_url TEXT NOT NULL DEFAULT '',
  cover_url TEXT NOT NULL DEFAULT '',
  score REAL,
  status TEXT NOT NULL DEFAULT '',
  year INTEGER,
  season TEXT NOT NULL DEFAULT '',
  genres_json TEXT NOT NULL DEFAULT '[]',
  metadata_source TEXT NOT NULL DEFAULT '',
  metadata_id TEXT NOT NULL DEFAULT '',
  metadata_status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS episodes (
  r2_id TEXT PRIMARY KEY,
  anime_slug TEXT NOT NULL,
  title TEXT NOT NULL,
  episode_number REAL NOT NULL DEFAULT 0,
  episode_label TEXT NOT NULL DEFAULT 'Episode',
  embed_url TEXT NOT NULL,
  download_url TEXT NOT NULL DEFAULT '',
  qualities_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (anime_slug) REFERENCES anime(slug) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS batches (
  r2_id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  download_url TEXT NOT NULL DEFAULT '',
  qualities_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sync_runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  started_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  finished_at TEXT,
  status TEXT NOT NULL DEFAULT 'running',
  videos_total INTEGER NOT NULL DEFAULT 0,
  batches_total INTEGER NOT NULL DEFAULT 0,
  anime_created INTEGER NOT NULL DEFAULT 0,
  episodes_created INTEGER NOT NULL DEFAULT 0,
  episodes_updated INTEGER NOT NULL DEFAULT 0,
  batches_created INTEGER NOT NULL DEFAULT 0,
  batches_updated INTEGER NOT NULL DEFAULT 0,
  metadata_updated INTEGER NOT NULL DEFAULT 0,
  error_message TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS app_settings (
  setting_key TEXT PRIMARY KEY,
  setting_value TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_anime_updated ON anime(updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_anime_type ON anime(media_type);
CREATE INDEX IF NOT EXISTS idx_episode_anime_number ON episodes(anime_slug, episode_number DESC);
CREATE INDEX IF NOT EXISTS idx_episode_created ON episodes(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_batch_created ON batches(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_metadata_queue ON anime(metadata_status, created_at);
