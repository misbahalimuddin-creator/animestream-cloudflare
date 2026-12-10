-- Admin branding and observable sync progress.
ALTER TABLE sync_runs ADD COLUMN progress_percent INTEGER NOT NULL DEFAULT 0;
ALTER TABLE sync_runs ADD COLUMN progress_stage TEXT NOT NULL DEFAULT '';
ALTER TABLE sync_runs ADD COLUMN progress_message TEXT NOT NULL DEFAULT '';
ALTER TABLE sync_runs ADD COLUMN progress_done INTEGER NOT NULL DEFAULT 0;
ALTER TABLE sync_runs ADD COLUMN progress_total INTEGER NOT NULL DEFAULT 0;

INSERT OR IGNORE INTO app_settings (setting_key, setting_value) VALUES ('site_logo_text', 'AnimeStream');
INSERT OR IGNORE INTO app_settings (setting_key, setting_value) VALUES ('site_logo_url', '');

-- Re-queue existing series that still have no artwork so the upgraded metadata
-- resolver can retry both MAL/Jikan and AniList.
UPDATE anime
SET metadata_status = 'pending', metadata_error = '', updated_at = CURRENT_TIMESTAMP
WHERE manual_metadata = 0 AND (poster_url = '' OR metadata_status IN ('not_found', 'partial'));
