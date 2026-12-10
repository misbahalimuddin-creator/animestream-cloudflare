-- v1.10.0: AnimeStream theme settings, compact footer branding, and Ads Management.
INSERT OR IGNORE INTO app_settings (setting_key, setting_value) VALUES ('site_description', 'Tempat menonton anime dengan pembaruan episode otomatis.');
INSERT OR IGNORE INTO app_settings (setting_key, setting_value) VALUES ('theme_layout', '1');
INSERT OR IGNORE INTO app_settings (setting_key, setting_value) VALUES ('default_theme', 'darkmode');
INSERT OR IGNORE INTO app_settings (setting_key, setting_value) VALUES ('theme_color', '#0c70de');
INSERT OR IGNORE INTO app_settings (setting_key, setting_value) VALUES ('hot_series_count', '10');
INSERT OR IGNORE INTO app_settings (setting_key, setting_value) VALUES ('latest_release_count', '20');
INSERT OR IGNORE INTO app_settings (setting_key, setting_value) VALUES ('hot_series_color', '');
INSERT OR IGNORE INTO app_settings (setting_key, setting_value) VALUES ('latest_card_style', '1');
INSERT OR IGNORE INTO app_settings (setting_key, setting_value) VALUES ('ads_settings_json', '{"enabled":true,"show_float_mobile":false,"slots":{}}');
