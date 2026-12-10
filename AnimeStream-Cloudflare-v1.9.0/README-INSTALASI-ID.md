# AnimeStream AutoSite v1.9.0

## Perubahan v1.9.0: dashboard admin multi-halaman

Dashboard admin sekarang dipisahkan menjadi halaman HTML tersendiri. Menu sidebar berpindah halaman melalui URL, bukan menyembunyikan panel lain dalam satu dokumen.

| Menu | URL | File |
|---|---|---|
| Login | `/admin/login` | `public/admin/login.html` |
| Dashboard | `/admin/dashboard` | `public/admin/dashboard.html` |
| Sinkronisasi | `/admin/sync` | `public/admin/sync.html` |
| Kelola Series | `/admin/series` | `public/admin/series.html` |
| Metadata & Media | `/admin/metadata` | `public/admin/metadata.html` |
| Slider Beranda | `/admin/slider` | `public/admin/slider.html` |
| Pengaturan | `/admin/settings` | `public/admin/settings.html` |
| Riwayat Aktivitas | `/admin/logs` | `public/admin/logs.html` |

Route di atas dipetakan oleh Worker ke file HTML pada `public/admin/`. Route lama `/admin` dan `/admin.html` tetap diarahkan ke dashboard. Setiap halaman memeriksa sesi login yang sama menggunakan cookie HttpOnly.

## Pembaruan dari v1.8.0

1. Ekstrak ZIP v1.9.0. File `package.json` dan `wrangler.toml` ada di root ZIP.
2. Unggah isi ZIP ke root repository GitHub yang menjadi sumber Worker. Jangan mengunggah folder pembungkus ZIP.
3. Pastikan `package.json`, `wrangler.toml`, `worker/`, `public/`, dan `migrations/` berada pada direktori yang dipilih sebagai Root directory.
4. Pada Cloudflare Workers Builds, gunakan Build command `npm install` dan Deploy command `npm run deploy`.
5. Jika file proyek diunggah langsung ke root repository, kosongkan Root directory. Jika kamu menaruhnya dalam subfolder, isi Root directory dengan path subfolder yang benar.
6. Commit perubahan dan tunggu deployment Production berstatus Success.

## Database dan Secrets

Versi 1.9.0 tidak menambahkan migration database. Gunakan D1 database dan binding `DB` yang sudah ada. Jangan membuat database baru dan jangan menghapus data.

Pertahankan Worker Secrets yang sudah dipakai: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, dan `R2_SYNC_API_KEY`. Variabel metadata dan URL R2 tetap mengikuti `wrangler.toml` serta pengaturan Cloudflare yang sudah berjalan.

## Pemeriksaan setelah deployment

1. Buka `/admin/login` jika belum login.
2. Login dan pastikan diarahkan ke `/admin/dashboard`.
3. Klik setiap menu sidebar; alamat browser harus berubah mengikuti URL masing-masing.
4. Uji `/admin/sync`, `/admin/series`, `/admin/metadata`, `/admin/slider`, `/admin/settings`, dan `/admin/logs`.
5. Pastikan keluar dari satu halaman mengakhiri sesi dan mengarahkan ke `/admin/login`.

Versi ini hanya memisahkan antarmuka admin. Endpoint API, sesi autentikasi, database D1, data katalog, dan konfigurasi R2 tetap dipertahankan.
