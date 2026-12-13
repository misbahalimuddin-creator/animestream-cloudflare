-- 0019: Catat siapa pemakai kode akses.
--
-- Sebelumnya tabel kode hanya menyimpan used_at tanpa penanda siapa yang
-- memakainya. Akibatnya menonaktifkan kode tidak bisa mencabut status anggota
-- dari akun yang sudah memakainya — padahal pesan di panel menjanjikan itu.
-- Dua kolom ini menutup celah tersebut.
--
-- Kolom boleh kosong: kode yang dipakai tanpa akun (statusnya menempel di
-- perangkat, bukan di akun) memang tidak punya pemakai yang bisa dicatat.

ALTER TABLE membership_codes ADD COLUMN used_by INTEGER;
ALTER TABLE membership_codes ADD COLUMN used_by_username TEXT NOT NULL DEFAULT '';
