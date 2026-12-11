-- v1.20: indexes for public catalogue and latest-release queries.
CREATE INDEX IF NOT EXISTS idx_anime_title_nocase
ON anime(title COLLATE NOCASE);

CREATE INDEX IF NOT EXISTS idx_episode_updated_created
ON episodes(updated_at DESC, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_episode_anime_updated_created
ON episodes(anime_slug, updated_at DESC, created_at DESC);
