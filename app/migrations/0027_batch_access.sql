-- 0027: Kontrol akses batch.
--
-- download_member_only pada batches: tautan/panel download batch hanya untuk
-- member. Batch tetap terlihat di daftar, tetapi tautan unduhannya dikunci.
-- Nilai bawaan 0 = publik seperti sebelumnya.

ALTER TABLE batches ADD COLUMN download_member_only INTEGER NOT NULL DEFAULT 0;
