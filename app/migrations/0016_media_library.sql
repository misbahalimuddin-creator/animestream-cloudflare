-- 0016: Media Library
--
-- Menyimpan salinan berkas gambar (poster anime, ikon situs) di R2 supaya tidak
-- hilang ketika sumber metadata menarik atau mengganti URL-nya. Berkas fisiknya
-- berada di R2 pada prefix "media/", tabel ini hanya mencatat keterangannya.

CREATE TABLE IF NOT EXISTS media (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  r2_key TEXT NOT NULL UNIQUE,
  filename TEXT NOT NULL DEFAULT '',
  title TEXT NOT NULL DEFAULT '',
  mime TEXT NOT NULL DEFAULT '',
  size INTEGER NOT NULL DEFAULT 0,
  kind TEXT NOT NULL DEFAULT 'image',
  source_url TEXT NOT NULL DEFAULT '',
  anime_slug TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_media_created ON media(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_media_anime ON media(anime_slug);
