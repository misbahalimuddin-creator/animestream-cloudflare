-- v1.13.0: Preserve source-language synopsis and track Indonesian translation.
ALTER TABLE anime ADD COLUMN synopsis_original TEXT NOT NULL DEFAULT '';
ALTER TABLE anime ADD COLUMN synopsis_translation_status TEXT NOT NULL DEFAULT 'pending';
ALTER TABLE anime ADD COLUMN synopsis_translation_language TEXT NOT NULL DEFAULT '';

-- Keep existing synopsis text as the source text so previously imported series
-- can be translated from the admin dashboard without losing the original.
UPDATE anime
SET synopsis_original = synopsis,
    synopsis_translation_status = CASE WHEN synopsis = '' THEN 'empty' ELSE 'pending' END
WHERE synopsis_original = '';

INSERT OR IGNORE INTO app_settings (setting_key, setting_value)
VALUES ('translate_synopsis_enabled', '1');

CREATE INDEX IF NOT EXISTS idx_anime_synopsis_translation
ON anime(synopsis_translation_status, updated_at DESC);
