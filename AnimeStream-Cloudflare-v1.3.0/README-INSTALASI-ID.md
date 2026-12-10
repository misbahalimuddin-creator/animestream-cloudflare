# AnimeStream AutoSite v1.3.0 - Panduan Update

## Pembaruan dari v1.2.0
1. Backup repository dan database D1 terlebih dahulu.
2. Ekstrak ZIP v1.3.0. Buka root repository GitHub, pilih Add file > Upload files, lalu unggah **isi** folder proyek (bukan folder pembungkusnya) langsung ke root repository. Pastikan `package.json`, `wrangler.toml`, `worker/`, `public/`, dan `migrations/` terlihat di root GitHub. Folder versi lama boleh dibiarkan, tetapi jangan dijadikan Root directory.
3. Pastikan `wrangler.toml` tetap memakai binding D1 lama (`DB`), nama database `animestream-db`, dan Database ID yang sudah digunakan. Jangan membuat D1 baru.
4. Pastikan Worker Secrets `R2_SYNC_API_KEY` dan `ADMIN_TOKEN` tetap tersedia. Jika membuat Worker baru, masukkan ulang kedua Secret.
5. Workers Builds: Root directory `/` (kosong), Build command `npm install`, Deploy command `npm run deploy`. Jika proyek sengaja disimpan dalam satu folder di repository, set Root directory ke folder yang berisi `package.json` dan `wrangler.toml`.
6. Deploy. Script `npm run deploy` menerapkan semua migration D1 yang belum berjalan, termasuk migration 0003, sebelum `wrangler deploy`. Database lama tidak dihapus.

## Fitur v1.3.0
- Satu anime menjadi satu Series; Season 1/2/3 dan seterusnya menjadi pengelompokan episode dalam series yang sama.
- MAL/Jikan dan AniList dicari bersamaan. Prioritas dapat diubah di Admin > Metadata & Media.
- Poster, banner, sinopsis, genre, rating, status, tahun dan trailer diambil dari metadata yang cocok. Metadata sumber kedua mengisi kolom kosong.
- Video episode dan link download tetap diambil dari R2 WordPress Sync API. Trailer dari MAL/AniList hanya tautan video promosi.
- Admin > Kelola Series dapat mengedit poster URL, cover URL, trailer URL, synopsis, genres, status, rating, dan year; tersedia tombol pencarian metadata ulang.
- Admin > Pengaturan dapat menonaktifkan/mengaktifkan sinkronisasi Cron. Cron memeriksa flag tiap 10 menit.

## Secrets
- `R2_SYNC_API_KEY`: Bearer key WordPress Sync dari R2 Cloud Drive.
- `ADMIN_TOKEN`: token rahasia dashboard admin.

Jangan menaruh kedua secret tersebut di GitHub atau `wrangler.toml`.

## Uji setelah deploy
- Buka `/api/health` untuk memeriksa binding database.
- Buka `/admin`, masukkan `ADMIN_TOKEN`.
- Jalankan sinkronisasi R2 satu kali.
- Periksa Kelola Series dan Metadata & Media.
- Buka sebuah detail series. Episode harus dikelompokkan menurut season di satu halaman.

## Catatan API eksternal
MAL diakses melalui Jikan REST API. AniList diakses melalui GraphQL. Kedua API dapat membatasi permintaan atau tidak menemukan judul yang cocok. Jika poster masih kosong, gunakan Kelola Series > Cari Ulang MAL + AniList atau isi URL poster secara manual.

Migration `0003_retry_missing_metadata.sql` mengantre ulang series lama yang belum memiliki poster atau sebelumnya gagal ditemukan. Setelah deployment, buka Admin → Metadata & Media → **Ulangi Metadata Gagal**. Gambar dari CDN MAL/AniList dilayani melalui proxy Worker yang hanya menerima host CDN penyedia tersebut.
