-- v1.15.0: Google Search Console verification and canonical SEO settings.
INSERT OR IGNORE INTO app_settings (setting_key, setting_value, updated_at) VALUES ('site_canonical_url', '', CURRENT_TIMESTAMP);
INSERT OR IGNORE INTO app_settings (setting_key, setting_value, updated_at) VALUES ('google_site_verification', '', CURRENT_TIMESTAMP);
INSERT OR IGNORE INTO app_settings (setting_key, setting_value, updated_at) VALUES ('seo_index_enabled', '1', CURRENT_TIMESTAMP);
