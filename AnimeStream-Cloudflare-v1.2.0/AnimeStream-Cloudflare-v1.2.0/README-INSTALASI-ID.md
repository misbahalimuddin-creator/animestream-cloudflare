# AnimeStream AutoSite v1.2.0 - Panduan pembaruan

## Apa yang diperbaiki

v1.2.0 memperbaiki sinkronisasi yang gagal dengan pesan `D1_ERROR: too many SQL variables`. D1 membatasi maksimal 100 parameter terikat per pernyataan SQL. Kode baru membatasi setiap pernyataan hingga 90 parameter dan mengelompokkan pernyataan menggunakan `DB.batch()`.

Pembaruan ini **tidak menghapus database D1** dan tidak memerlukan pembuatan database baru.

## Struktur proyek

Seluruh isi direktori ini adalah root proyek:

- `package.json`
- `wrangler.toml`
- `worker/index.js`
- `public/`
- `migrations/`

## Nilai deployment yang sudah disiapkan

- D1 database: `animestream-db`
- D1 Database ID: `8ca4a391-c3c4-4e2e-b731-d715a10b9876`
- R2 WordPress Sync URL: `https://drive.animekuid.com/?action=wp_sync_api`
- Cron: setiap 10 menit

Secret tetap disimpan di Cloudflare, bukan di GitHub:

- `R2_SYNC_API_KEY`
- `ADMIN_TOKEN`

## Cara menerapkan melalui GitHub tanpa instalasi di laptop

1. Ekstrak ZIP ini.
2. Buka repository GitHub `animestream-cloudflare` pada halaman root repository.
3. Pilih **Add file → Upload files**.
4. Unggah **isi** folder `AnimeStream-Cloudflare-v1.2.0` ke root repository, termasuk folder `worker`, `public`, `migrations`, serta file di root. Jangan unggah ZIP dan jangan mengunggah folder luarnya sebagai satu folder bertingkat.
5. Commit perubahan.
6. Pada Cloudflare Workers Builds, kosongkan **Root directory** (root repository), karena `package.json` dan `wrangler.toml` versi ini ada di root repository.
7. Atur Build command `npm install` dan Deploy command `npm run deploy`.
8. Pastikan Worker masih memiliki Secrets `R2_SYNC_API_KEY` dan `ADMIN_TOKEN` untuk environment Production.
9. Simpan konfigurasi. GitHub commit akan memicu build/deploy baru.

Script `npm run deploy` menjalankan migration D1 yang belum diterapkan lalu melakukan deploy Worker. Migration menggunakan `CREATE TABLE IF NOT EXISTS`; jangan menghapus database.

## Setelah deployment sukses

1. Buka `https://animestream-cloudflare.misbahalimuddin100.workers.dev/admin`.
2. Login menggunakan nilai Secret `ADMIN_TOKEN`.
3. Klik **Sinkronkan Sekarang**.
4. Periksa hasil sinkronisasi. Jika gagal, buka detail status terakhir dan catat pesan error.

## Catatan

Jika repository root sudah berisi file proyek lain, unggah file dan folder proyek ini di root dengan struktur yang sama. Jangan menghapus folder versi lama sebelum deployment v1.2.0 dinyatakan berhasil.
