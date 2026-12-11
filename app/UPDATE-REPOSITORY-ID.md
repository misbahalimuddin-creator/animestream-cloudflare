# Update AnimeStream Cloudflare v1.30

Unggah seluruh isi ZIP ke folder `app` pada repository GitHub yang sama, timpa file yang berubah, lalu commit ke branch `main`. Root Directory tetap `app`.

## WAJIB sebelum deployment

Di Cloudflare Dashboard → Workers & Pages → `animestream-cloudflare` → Settings → Build → Build variables and secrets, pastikan dua variabel berikut sudah diisi dari database D1 yang sekarang digunakan:

- `D1_DATABASE_NAME`: nama database D1.
- `D1_DATABASE_ID`: UUID database D1.

Tandai keduanya sebagai Secret agar tidak terlihat di log build. Jangan membuat database baru. Jika variabel tersebut belum ditambahkan, proses deploy akan berhenti dengan pesan konfigurasi D1 belum lengkap.

`npm run deploy` membuat file `wrangler.toml` sementara dari `wrangler.base.toml` dan dua Build secrets tersebut, menjalankan migration pada binding `DB`, lalu deploy Worker. File `wrangler.toml` tidak ada di ZIP dan sudah diabaikan Git.

Tidak ada migration D1 baru pada v1.30. Pertahankan semua file lama di folder `migrations`.
