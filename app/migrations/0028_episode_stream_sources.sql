-- Simpan daftar path objek R2 per kualitas untuk streaming langsung via Worker
ALTER TABLE episodes ADD COLUMN stream_sources_json TEXT NOT NULL DEFAULT '[]';
