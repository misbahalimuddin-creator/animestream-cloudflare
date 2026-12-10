# AnimeStream AutoSite v1.11.0

## Pembaruan v1.11.0
- Menghapus tautan Admin / Sync Dashboard dari sidebar publik di bawah Genres.
- Menghapus tombol Buka Admin pada pesan error publik.
- Dashboard tetap dapat diakses secara langsung melalui `/admin` dan dilindungi login.
- Tidak ada migration D1 baru. Database dan seluruh Secret yang sudah ada tetap digunakan.

## Deploy melalui GitHub + Cloudflare Workers Builds
Unggah seluruh isi ZIP langsung ke root repository GitHub. Jangan membuat folder pembungkus tambahan.

Pengaturan Cloudflare Workers Builds:
- Root directory: kosong jika `package.json` ada langsung di root repository.
- Build command: `npm install`
- Deploy command: `npm run deploy`
- Production branch: `main`

Pembaruan ini hanya menyentuh frontend publik. Tidak ada perubahan pada Worker API, D1, migration, login admin, Secret, sinkronisasi R2, atau konfigurasi Cron.

## Catatan pengujian
Pemeriksaan dilakukan pada referensi tautan admin di frontend publik, sintaks JavaScript, struktur proyek, dan integritas ZIP. Deployment pada akun Cloudflare perlu diuji setelah commit.
