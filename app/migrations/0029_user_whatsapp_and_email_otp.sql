-- Kolom nomor WhatsApp pada profil pengguna dan tabel OTP email untuk pendaftaran baru.
ALTER TABLE users ADD COLUMN whatsapp TEXT NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS email_otps (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  used INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_email_otps_email ON email_otps (email, used, created_at);
