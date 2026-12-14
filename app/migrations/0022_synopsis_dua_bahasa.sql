-- v1.68.0: Simpan sinopsis dalam dua bahasa di database agar penerjemah AI
-- (Cloudflare Workers AI / Google) hanya dipanggil sekali per judul.
-- Kolom `synopsis` = versi Inggris (bawaan situs), `synopsis_id` = versi Indonesia.
ALTER TABLE anime ADD COLUMN synopsis_id TEXT NOT NULL DEFAULT '';
CREATE INDEX IF NOT EXISTS idx_anime_synopsis_id ON anime(synopsis_translation_status, synopsis_id);
