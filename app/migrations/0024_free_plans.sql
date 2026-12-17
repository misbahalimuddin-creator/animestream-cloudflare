-- 0024: Paket gratis & keanggotaan permanen.
--
-- Dua paket bawaan (harga 0) ditambahkan di sisi Worker lewat /api/legal:
--   * 'Gratis 7 Hari'  -> otomatis untuk pendaftaran biasa. Berlaku 7 hari,
--                         sekali saja, dan TIDAK bisa diperpanjang (setelah habis
--                         pengguna harus naik ke paket berbayar minimal 1 bulan).
--   * 'Gratis Permanen' -> otomatis untuk pendaftaran/masuk lewat Google.
--
-- member_days mencatat masa paket dalam hari (dipakai paket 7 hari; 0 untuk
-- paket bulanan maupun permanen). member_permanent menandai akun bebas iklan
-- selamanya, sehingga statusnya tidak bergantung pada tanggal member_until.
-- Keduanya diberi nilai bawaan 0 supaya baris lama tidak berubah arti.

ALTER TABLE users ADD COLUMN member_days INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN member_permanent INTEGER NOT NULL DEFAULT 0;
