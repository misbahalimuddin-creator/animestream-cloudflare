-- 0021: Pembayaran keanggotaan lewat PayPal.
--
-- Setiap pembayaran dicatat dengan order_id dan capture_id dari PayPal. capture_id
-- dibuat UNIQUE: notifikasi (webhook) PayPal bisa datang lebih dari sekali untuk
-- pembayaran yang sama, dan kolom ini yang mencegah masa aktif ditambah dua kali.
-- Kolom jumlah dinyatakan dalam mata uang PayPal (biasanya USD), terpisah dari
-- member_harga pada tabel users yang memakai rupiah.

CREATE TABLE IF NOT EXISTS paypal_payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id TEXT UNIQUE,
  capture_id TEXT UNIQUE,
  user_id INTEGER,
  username TEXT NOT NULL DEFAULT '',
  plan_nama TEXT NOT NULL DEFAULT '',
  bulan INTEGER NOT NULL DEFAULT 0,
  jumlah REAL NOT NULL DEFAULT 0,
  mata_uang TEXT NOT NULL DEFAULT 'USD',
  status TEXT NOT NULL DEFAULT 'dibuat',
  pembeli_email TEXT NOT NULL DEFAULT '',
  sampai TEXT,
  dibuat TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  dibayar TEXT
);

CREATE INDEX IF NOT EXISTS idx_paypal_payments_pengguna ON paypal_payments (user_id);
CREATE INDEX IF NOT EXISTS idx_paypal_payments_status ON paypal_payments (status);
