-- 0017: Kode akses member (bebas iklan)
--
-- Kode dibuat di panel admin, dikirim ke pendukung setelah pembayaran (cara
-- pembayarannya bebas), lalu dimasukkan pendukung di halaman /member.
-- Yang disimpan hanya sidik jari kode, bukan kodenya, agar daftar ini tidak
-- bisa dipakai untuk masuk bila database bocor.

CREATE TABLE IF NOT EXISTS membership_codes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code_hash TEXT NOT NULL UNIQUE,
  code_hint TEXT NOT NULL DEFAULT '',
  label TEXT NOT NULL DEFAULT '',
  months INTEGER NOT NULL DEFAULT 1,
  active INTEGER NOT NULL DEFAULT 1,
  used_at TEXT,
  expires_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_membership_hash ON membership_codes(code_hash);
CREATE INDEX IF NOT EXISTS idx_membership_created ON membership_codes(created_at DESC);
