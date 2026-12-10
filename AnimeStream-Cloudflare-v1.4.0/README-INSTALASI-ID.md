# AnimeStream AutoSite v1.4.0 - Panduan Update

Versi ini menambahkan login admin username/password, pengaturan logo, diagnosa poster MAL/AniList, fallback gambar melalui proxy Worker, dan progres sinkronisasi realtime.

## 1. Cara memperbarui repository
1. Backup repository GitHub dan database D1 yang sudah dipakai.
2. Ekstrak ZIP v1.4.0. Unggah **seluruh isi ZIP** langsung ke root repository GitHub yang terhubung ke Workers Builds. Pastikan `package.json`, `wrangler.toml`, `worker/`, `public/`, dan `migrations/` berada di level root. Jangan upload folder pembungkus versi.
3. Jangan menghapus folder `migrations` lama. Paket ini menyertakan migration 0004 untuk menambah kolom progres sync dan pengaturan logo serta mengantre ulang series yang belum memiliki poster.
4. Pertahankan binding D1 lama: nama `animestream-db`, binding `DB`, dan Database ID yang sudah dibuat. Jangan membuat database baru.
5. Workers Builds: Root directory kosong jika `package.json` ada di root repository; Build command `npm install`; Deploy command `npm run deploy`; production branch `main`.
6. `npm run deploy` menerapkan migration D1 yang belum jalan sebelum `wrangler deploy`. Tunggu deployment Production berstatus Success.

## 2. Cloudflare Worker Secrets
Atur pada Worker > Settings > Variables and Secrets > Production. Buat sebagai **Secret**, bukan Plaintext variable:

- `R2_SYNC_API_KEY`: Bearer API Key dari menu WordPress Sync R2 Cloud Drive.
- `ADMIN_USERNAME`: username untuk login dashboard.
- `ADMIN_PASSWORD`: password admin yang unik, disarankan minimal 16 karakter.
- `ADMIN_SESSION_SECRET`: secret acak minimal 32 karakter untuk menandatangani cookie sesi.

`R2_SYNC_API_URL` bukan secret. Nilai endpoint disediakan di `wrangler.toml` sebagai `https://drive.animekuid.com/?action=wp_sync_api`. Jika domain R2 berubah, edit URL itu lalu commit.

Jika masih memiliki `ADMIN_TOKEN` lama, kode tetap mendukung Bearer token untuk kompatibilitas API, tetapi form login dashboard v1.4.0 menggunakan `ADMIN_USERNAME` dan `ADMIN_PASSWORD`.

## 3. Login dan pengaturan logo
1. Buka `/admin`.
2. Masukkan username dan password yang sudah diatur di Worker Secrets. Sesi menggunakan cookie HttpOnly, Secure, SameSite=Strict dan berlaku 12 jam.
3. Buka Admin > Pengaturan. Ubah Nama Website, Teks Logo Header/Footer, atau isi URL Logo Gambar HTTPS. Kosongkan URL gambar untuk memakai logo teks.
4. Klik Simpan Pengaturan Website. Muat ulang halaman utama untuk melihat logo baru.

## 4. Poster, metadata, dan diagnosa gambar
- Sistem mencari judul melalui MAL/Jikan dan AniList; kolom dari provider kedua melengkapi data yang kosong.
- Jika URL gambar berasal dari CDN MAL/AniList, frontend mencoba memuat melalui proxy Worker terlebih dahulu, lalu mencoba URL CDN langsung bila proxy gagal.
- Admin > Metadata & Media menyediakan prioritas sumber, toggle provider, jumlah series per sync, tombol Ulangi Metadata Gagal, tes judul, dan diagnosa provider/CDN.
- Setelah update, migration mengubah metadata series yang belum memiliki poster menjadi `pending` agar dicari ulang.
- AniList saat ini dapat membatasi request sementara; sistem mengikuti header `Retry-After` dan memberi jeda antarpencarian. Proses metadata mungkin berlanjut pada Cron berikutnya.
- Bila tes metadata menemukan URL tetapi CDN tidak dapat diakses, admin akan menampilkan status pemeriksaan CDN. Kamu masih dapat memasukkan URL poster HTTPS manual pada menu Kelola Series.

## 5. Progres sinkronisasi realtime
1. Buka Admin > Sinkronisasi.
2. Klik Sinkronkan Sekarang dan biarkan tab tetap terbuka.
3. Worker mengirim event streaming ke browser untuk tahap ambil data R2, normalisasi, penyimpanan series/episode/batch, pencarian metadata, dan selesai/gagal.
4. Halaman Riwayat Aktivitas menyimpan progres akhir tiap proses. Cron otomatis tetap berjalan setiap 10 menit selama pengaturan otomatis aktif.

Sinkronisasi manual memakai response streaming; jika browser ditutup atau koneksi diputus, tampilan realtime terhenti. Periksa Riwayat Aktivitas untuk melihat status proses yang tersimpan.

## 6. D1 dan versi sebelumnya
Database tetap menggunakan ID D1 yang sudah ada pada `wrangler.toml`. Jangan jalankan `DROP TABLE`, jangan hapus database, dan jangan mengganti Database ID. Migration 0004 menambah kolom `progress_percent`, `progress_stage`, `progress_message`, `progress_done`, `progress_total` pada `sync_runs`, menambahkan pengaturan logo, dan mengantre ulang metadata poster yang kosong.

## 7. Endpoint pemeriksaan
- `/api/health`: status koneksi D1 dan jumlah series/episode/batch.
- `/admin`: dashboard admin.
- Admin > Metadata & Media > Tes pencarian poster: uji judul pada MAL/Jikan dan AniList serta pemeriksaan CDN.

## Catatan
Poster dan sinopsis berasal dari metadata MAL/Jikan serta AniList. URL video episode, Embed, download, dan kualitas tetap berasal dari Library Embed/Batch R2 Cloud Drive. API metadata pihak ketiga dapat mengalami rate limit atau tidak menemukan kecocokan judul.
