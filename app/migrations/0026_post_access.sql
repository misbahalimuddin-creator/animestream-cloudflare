-- 0026: Kontrol akses postingan & tombol download.
--
-- post_member_only pada anime: seluruh halaman/daftar episode hanya untuk member.
-- download_member_only pada episodes: tombol/panel download episode itu hanya
-- untuk member; episode tetap bisa ditonton oleh pengunjung biasa.
-- Nilai bawaan 0 = tetap seperti sebelumnya (publik).

ALTER TABLE anime ADD COLUMN post_member_only INTEGER NOT NULL DEFAULT 0;
ALTER TABLE episodes ADD COLUMN download_member_only INTEGER NOT NULL DEFAULT 0;
