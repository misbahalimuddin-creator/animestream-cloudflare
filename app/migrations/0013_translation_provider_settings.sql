-- v1.17: Google Cloud Translation with Cloudflare Workers AI fallback.
ALTER TABLE anime ADD COLUMN synopsis_translation_provider TEXT NOT NULL DEFAULT '';

INSERT OR IGNORE INTO app_settings (setting_key, setting_value, updated_at)
VALUES ('translation_primary_provider', 'cloudflare_ai', CURRENT_TIMESTAMP);
INSERT OR IGNORE INTO app_settings (setting_key, setting_value, updated_at)
VALUES ('translation_fallback_enabled', '1', CURRENT_TIMESTAMP);

CREATE INDEX IF NOT EXISTS idx_anime_translation_provider
ON anime(synopsis_translation_provider, synopsis_translation_status);
