-- Separate the old public Jikan tests from the newly integrated official MAL API.
-- Prior provider='mal' checks in v1.5.0 were actually made against the retired public Jikan endpoint.
UPDATE metadata_provider_checks SET provider = 'jikan_legacy' WHERE provider = 'mal';

-- In v1.5 the use_mal setting controlled the old public Jikan source.
-- It must be disabled until an official MAL Client ID is configured in Worker Secrets.
UPDATE app_settings SET setting_value = '0', updated_at = CURRENT_TIMESTAMP WHERE setting_key = 'use_mal';

-- Enable Tenrai as the public Jikan-compatible alternative by default, and keep private Jikan disabled until configured.
INSERT INTO app_settings (setting_key, setting_value, updated_at)
VALUES ('use_tenrai', '1', CURRENT_TIMESTAMP)
ON CONFLICT(setting_key) DO NOTHING;
INSERT INTO app_settings (setting_key, setting_value, updated_at)
VALUES ('use_jikan', '0', CURRENT_TIMESTAMP)
ON CONFLICT(setting_key) DO NOTHING;
