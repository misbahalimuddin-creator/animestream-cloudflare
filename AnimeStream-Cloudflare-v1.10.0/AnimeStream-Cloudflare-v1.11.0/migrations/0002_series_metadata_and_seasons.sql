-- Add fields for combined MAL/AniList artwork and trailer metadata.
ALTER TABLE anime ADD COLUMN trailer_url TEXT NOT NULL DEFAULT '';
ALTER TABLE anime ADD COLUMN mal_id TEXT NOT NULL DEFAULT '';
ALTER TABLE anime ADD COLUMN anilist_id TEXT NOT NULL DEFAULT '';
ALTER TABLE anime ADD COLUMN manual_metadata INTEGER NOT NULL DEFAULT 0;
ALTER TABLE anime ADD COLUMN metadata_error TEXT NOT NULL DEFAULT '';

-- Group episodes from different seasons under one canonical series record.
ALTER TABLE episodes ADD COLUMN season_label TEXT NOT NULL DEFAULT 'Season 1';
CREATE INDEX IF NOT EXISTS idx_episode_series_season_number ON episodes(anime_slug, season_label, episode_number DESC);
