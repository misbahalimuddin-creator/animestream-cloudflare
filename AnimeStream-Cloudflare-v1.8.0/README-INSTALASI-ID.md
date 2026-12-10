# AnimeStream AutoSite v1.8.0 - Panduan Pembaruan

## Fitur baru

1. Slider utama tampil tepat di atas bagian **Hot Series Update**.
2. Admin dapat menambah hingga 8 slide, mengubah urutan, mengaktifkan/menonaktifkan slide, dan mengatur gambar, poster, judul, label, deskripsi, tombol, serta URL tujuan.
3. Admin dapat mengaktifkan/nonaktifkan autoplay dan mengatur interval 3–20 detik.
4. Jika belum ada slide manual, website memakai Hot Series/Movie sebagai fallback selama data katalog memiliki gambar.
5. Admin dapat mengubah favicon/ikon tab browser melalui Pengaturan Website menggunakan URL HTTPS.
6. Pengaturan slide dan favicon disimpan di Cloudflare D1 pada `app_settings`.

## Cara update melalui GitHub tanpa Node.js di laptop

1. Backup repository GitHub dan database D1 terlebih dahulu.
2. Ekstrak ZIP v1.8.0.
3. Unggah seluruh isi ZIP langsung ke root repository `animestream-cloudflare`, bukan ke folder pembungkus versi.
4. Pastikan `package.json`, `wrangler.toml`, `worker/`, `public/`, dan `migrations/` berada langsung di root repository.
5. Commit changes ke branch `main`.

## Cloudflare Workers Builds

- Root directory: kosong jika file proyek ada di root repository.
- Build command: `npm install`
- Deploy command: `npm run deploy`
- Production branch: `main`

Jangan mengubah nama Worker atau Database ID jika tetap memakai deployment dan database AnimeStream yang lama.

## Database

Paket menambahkan `migrations/0008_home_slider_favicon.sql`. Script `npm run deploy` menjalankan migration remote sebelum `wrangler deploy`. Gunakan database D1 yang sama. Migration hanya menambahkan nilai pengaturan default ke `app_settings`; tidak menghapus tabel atau baris anime/episode/batch.

## Pengaturan slider

1. Login ke `/admin` menggunakan username dan password admin yang sudah tersimpan sebagai Cloudflare Secrets.
2. Buka menu **Slider Beranda**.
3. Klik **Tambah Slide**.
4. Isi judul, URL gambar utama/backdrop (HTTPS), deskripsi, label, teks tombol, dan URL tujuan.
5. URL tujuan dapat berupa path internal, misalnya `/anime/sousou-no-frieren`, atau URL HTTPS.
6. Atur aktif/nonaktif dan urutan slide memakai tombol naik/turun.
7. Atur autoplay dan interval (3 sampai 20 detik), lalu klik **Simpan Pengaturan Slider**.
8. Maksimal 8 slide disimpan. Slide tanpa judul atau URL gambar HTTPS tidak disimpan.

Jika daftar slide manual kosong, slider memakai data Hot Series dan Movies secara otomatis. Slide fallback memerlukan katalog anime dengan `cover_url` atau `poster_url`.

## Pengaturan favicon / ikon tab browser

1. Buka Admin → Pengaturan.
2. Masukkan URL HTTPS ikon persegi PNG, SVG, atau ICO pada **URL Ikon Website / Favicon**.
3. Periksa pratinjau dan klik **Simpan Pengaturan Website**.
4. Kosongkan field untuk memakai favicon bawaan AnimeStream.

Browser dapat menyimpan favicon dalam cache. Setelah mengganti ikon, lakukan hard refresh atau uji di tab privat bila perubahan belum terlihat.

## Kompatibilitas pengaturan sebelumnya

- Database D1 lama tetap digunakan.
- Secret `R2_SYNC_API_KEY`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, dan `ADMIN_SESSION_SECRET` tetap dipakai sebagaimana sebelumnya.
- Variable `R2_SYNC_API_URL`, `SITE_NAME`, dan `METADATA_PER_SYNC` tetap dipertahankan.
- Pengaturan metadata provider dan riwayat pengujian tidak dihapus.

## Pemeriksaan setelah deploy

1. Pastikan deployment Production berstatus Success.
2. Buka `/api/health` dan pastikan `database` bernilai `connected`.
3. Login ke `/admin`.
4. Tambahkan satu slide percobaan dengan URL gambar HTTPS yang dapat diakses publik.
5. Simpan, buka homepage dan pastikan slider tampil di atas Hot Series Update.
6. Atur favicon, simpan, lalu periksa ikon tab browser.

## Batasan

- URL gambar dan favicon harus dapat diakses publik melalui HTTPS. URL yang membutuhkan login atau signed URL yang cepat kedaluwarsa tidak cocok.
- Gambar slider tidak diunggah ke D1; D1 hanya menyimpan URL. Hosting gambar tetap dikelola di sumber gambar yang kamu pilih.
- Jika gambar eksternal memblokir hotlink, browser mungkin tidak dapat menampilkannya. Gunakan URL CDN publik yang mengizinkan akses langsung.
