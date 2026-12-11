-- v1.21: default episode display order (episode 1 to latest).
INSERT OR IGNORE INTO app_settings (setting_key, setting_value, updated_at)
VALUES ('episode_sort_order', 'asc', CURRENT_TIMESTAMP);
