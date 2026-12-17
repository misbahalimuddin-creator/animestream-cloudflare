-- 0025: Durasi kode akses dalam hari + kode permanen.
--
-- Sebelumnya kode hanya menyimpan jumlah bulan. Panel sekarang mengizinkan
-- durasi 7 hari sampai permanen, jadi hari dicatat terpisah:
--   * months > 0, days = 0  -> kode bulanan
--   * months = 0, days = 7  -> kode 7 hari
--   * months = 0, days = 0  -> kode permanen
-- Nilai bawaan 0 membuat kode lama tetap dianggap kode bulanan.

ALTER TABLE membership_codes ADD COLUMN days INTEGER NOT NULL DEFAULT 0;
