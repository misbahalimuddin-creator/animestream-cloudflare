-- 0020: Rincian paket anggota pada akun.
--
-- Profil pengguna menampilkan paket, masa aktif, sisa masa aktif, dan harganya.
-- Ketiganya tidak bisa diturunkan dari member_until saja, jadi dicatat begitu
-- kode ditukar. member_reminder_at mencegah email pengingat terkirim berulang
-- kali untuk masa aktif yang sama, dan dikosongkan lagi saat diperpanjang.

ALTER TABLE users ADD COLUMN member_plan TEXT NOT NULL DEFAULT '';
ALTER TABLE users ADD COLUMN member_harga INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN member_months INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN member_reminder_at TEXT;
