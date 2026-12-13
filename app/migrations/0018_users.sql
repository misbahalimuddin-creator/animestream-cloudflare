-- 0018: Akun pengguna
--
-- Pengunjung bisa mendaftar sendiri, masuk, dan keluar. Status anggota
-- (bebas iklan) menempel pada akun: kode akses yang ditukarkan saat sudah
-- masuk akan menaikkan akun ini, bukan sekadar perangkat.
--
-- Kata sandi tidak pernah disimpan: yang tersimpan hanya hasil PBKDF2
-- (garam$tiris), sehingga daftar ini tidak bisa dipakai untuk masuk
-- walau database bocor.

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL COLLATE NOCASE,
  email TEXT NOT NULL DEFAULT '',
  pass_hash TEXT NOT NULL,
  member_until TEXT,
  member_note TEXT NOT NULL DEFAULT '',
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_login_at TEXT
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_username ON users(username COLLATE NOCASE);
CREATE INDEX IF NOT EXISTS idx_users_member ON users(member_until);
CREATE INDEX IF NOT EXISTS idx_users_created ON users(created_at DESC);
