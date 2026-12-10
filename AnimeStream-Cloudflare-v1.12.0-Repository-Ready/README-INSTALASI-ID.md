# AnimeStream AutoSite v1.12.0

## Tujuan v1.12.0
Versi ini menstandarkan repository supaya pembaruan berikutnya selalu menggunakan satu repository GitHub dan satu Worker Cloudflare yang sama. Semua file proyek berada langsung di root repository. Tidak ada folder pembungkus bernama versi.

## Migrasi repository satu kali
1. Buat cadangan repository GitHub saat ini (misalnya melalui Code → Download ZIP).
2. Ekstrak ZIP v1.12.0 ini di komputer.
3. Buka repository yang sama: `misbahalimuddin-creator/animestream-cloudflare`.
4. Pilih Add file → Upload files.
5. Unggah **isi** folder hasil ekstraksi langsung ke halaman utama repository. Jangan mengunggah folder pembungkus.
6. Pastikan `package.json`, `wrangler.toml`, `worker/`, `public/`, dan `migrations/` terlihat langsung di halaman utama repository.
7. Commit changes ke branch `main`.
8. Di Cloudflare Workers Builds, atur Root directory menjadi kosong (blank).
9. Pastikan Build command `npm install` dan Deploy command `npm run deploy`.
10. Tunggu deployment production berstatus Success.

Folder versi lama yang sebelumnya berada di repository boleh dibiarkan selama proses migrasi. Setelah deployment root berhasil, folder-folder lama boleh dihapus satu per satu dari GitHub agar repository rapi. Jangan menghapus file root yang baru.

## Konfigurasi Cloudflare yang dipertahankan
- Worker name: `animestream-cloudflare`
- Production branch: `main`
- Root directory: kosong
- Build command: `npm install`
- Deploy command: `npm run deploy`
- D1 database: `animestream-db`
- D1 binding: `DB`
- D1 database ID: `8ca4a391-c3c4-4e2e-b731-d715a10b9876`
- R2 Sync API URL: `https://drive.animekuid.com/?action=wp_sync_api`
- Cron: setiap 10 menit

## Secret yang tidak boleh dimasukkan ke GitHub
Pertahankan Secret yang sudah ada di Cloudflare Worker Production. Jangan menghapus atau mengganti nilainya saat pembaruan source code.
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`
- `ADMIN_SESSION_SECRET`
- `R2_SYNC_API_KEY`
- `TMDB_ACCESS_TOKEN` (opsional)
- `MAL_CLIENT_ID` (opsional)
- `TENRAI_SERVER_KEY` (opsional)

Jangan mengisi `.dev.vars` asli ke repository. File `.dev.vars.example` hanya contoh untuk development lokal.

## Cara pembaruan berikutnya
1. Unduh ZIP pembaruan terbaru yang disediakan.
2. Ekstrak ZIP. Setiap rilis akan memiliki struktur root yang sama.
3. Buka repository GitHub yang sama.
4. Pilih Add file → Upload files.
5. Unggah seluruh isi ZIP langsung ke root repository. GitHub akan menawarkan penggantian file yang memiliki path sama.
6. Commit changes ke `main`.
7. Cloudflare Workers Builds akan otomatis membangun dan deploy dari repository tersebut.
8. Periksa status deployment. Jika Success, uji halaman utama dan `/admin`.

Jangan membuat repository baru, jangan membuat Worker baru, jangan mengubah Root directory, dan jangan membuat database D1 baru untuk pembaruan rutin.

## Kebijakan migration D1
- Rilis yang tidak membutuhkan perubahan database tidak menambah file migration.
- Jika ada perubahan database, rilis berikutnya menambahkan nomor migration baru yang belum pernah dipakai (misalnya `0010_...sql`).
- Jangan menghapus atau mengganti migration lama yang sudah pernah diterapkan.
- `npm run deploy` menjalankan migration remote sebelum `wrangler deploy`.
- Jangan menjalankan `db:create` untuk pembaruan rutin.

## Pengaturan Workers Builds
| Pengaturan | Nilai |
|---|---|
| Repository | `misbahalimuddin-creator/animestream-cloudflare` |
| Branch | `main` |
| Root directory | kosong |
| Build command | `npm install` |
| Deploy command | `npm run deploy` |

## Catatan v1.12.0
Versi ini menata ulang standar distribusi dan dokumentasi repository. Fitur website v1.11.0 dipertahankan. Tidak ada migration D1 baru, tidak perlu mengganti Secret, dan tidak perlu membuat ulang Worker.
