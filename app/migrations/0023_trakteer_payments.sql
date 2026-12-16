-- 0023: Pembayaran keanggotaan lewat Trakteer (webhook).
-- Webhook Trakteer mengirimkan POST dengan token statis di header X-Webhook-Token.
-- Payload berisi detail pendukung, nominal, dan pesan. Nominal dicocokkan ke
-- paket keanggotaan, pesan dicari username-nya, lalu status anggota aktif sendiri.
-- order_key adalah kunci anti-duplikat: webhook yang sama tidak menambah masa dua kali.

CREATE TABLE IF NOT EXISTS trakteer_payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_key TEXT UNIQUE,
  user_id INTEGER,
  username TEXT NOT NULL DEFAULT '',
  plan_nama TEXT NOT NULL DEFAULT '',
  bulan INTEGER NOT NULL DEFAULT 0,
  jumlah_rupiah INTEGER NOT NULL DEFAULT 0,
  quantity INTEGER NOT NULL DEFAULT 1,
  unit TEXT NOT NULL DEFAULT '',
  supporter_name TEXT NOT NULL DEFAULT '',
  supporter_email TEXT NOT NULL DEFAULT '',
  supporter_message TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending',
  sampai TEXT,
  dibuat TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  dibayar TEXT
);

CREATE INDEX IF NOT EXISTS idx_trakteer_payments_pengguna ON trakteer_payments (user_id);
CREATE INDEX IF NOT EXISTS idx_trakteer_payments_status ON trakteer_payments (status);
