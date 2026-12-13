-- 0019: Profil akun + masuk lewat Google
--
-- display_name/avatar_url: nama tampilan dan foto (diisi sendiri atau dari Google).
-- google_sub: ID unik akun Google. Bila terisi, akun ini masuk lewat Google dan
-- TIDAK punya kata sandi (pass_hash disetel penanda 'google'), sehingga login
-- dengan kata sandi tertolak.

ALTER TABLE users ADD COLUMN display_name TEXT NOT NULL DEFAULT '';
ALTER TABLE users ADD COLUMN avatar_url TEXT NOT NULL DEFAULT '';
ALTER TABLE users ADD COLUMN google_sub TEXT;

CREATE INDEX IF NOT EXISTS idx_users_google ON users(google_sub);
