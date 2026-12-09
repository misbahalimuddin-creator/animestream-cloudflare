# AnimeStream AutoSite v1.1.0 (Cloudflare Workers)

Website anime standalone dengan tampilan yang mengikuti referensi tema AnimeStream. Backend memakai Cloudflare Workers, database memakai Cloudflare D1, dan sinkronisasi membaca Library Embed serta Library Batch dari R2 Cloud Drive v3.16 melalui endpoint WordPress Sync yang memang tersedia di aplikasi tersebut.

## Arsitektur

- **Frontend:** HTML, CSS, JavaScript statis di folder `public/`.
- **Backend/API:** Cloudflare Worker di `worker/index.js`.
- **Database:** Cloudflare D1 dengan skema di `migrations/0001_initial_schema.sql`.
- **Sinkronisasi:** Cron Trigger setiap 10 menit dan tombol sinkronisasi manual di `/admin`.
- **Sumber video:** R2 Cloud Drive WordPress Sync API, metode POST dan header `Authorization: Bearer`.
- **Metadata:** Jikan (data katalog berbasis MyAnimeList) sebagai sumber utama; AniList GraphQL menjadi fallback.

Tidak menggunakan PHP, MySQL, PHP-FPM, atau `install.php`.

## Isi paket

```text
AnimeStream-Cloudflare-v1.1.0/
├── migrations/
│   └── 0001_initial_schema.sql
├── public/
│   ├── index.html
│   ├── admin.html
│   └── assets/
│       ├── css/
│       ├── images/
│       └── js/
├── worker/
│   └── index.js
├── wrangler.toml
├── package.json
└── README-INSTALASI-ID.md
```

## Persiapan dari R2 Cloud Drive v3.16

1. Login ke R2 Cloud Drive sebagai administrator.
2. Buka menu **WordPress Sync**.
3. Tekan **Buat API Key WordPress**. Salin API Key yang tampil. Key hanya ditampilkan satu kali.
4. Catat URL endpoint yang ditampilkan pada halaman itu. Formatnya seperti:

   `https://drive.domainkamu.com/?action=wp_sync_api`

5. Pastikan endpoint menggunakan HTTPS dan API Key masih aktif.

Worker mengirim permintaan `POST` ke endpoint tersebut dengan header `Authorization: Bearer <API Key>`. Ini mengikuti implementasi `wp_sync_api` pada R2 Cloud Drive v3.16. API tersebut bersifat read-only dan mengirim ID, judul, URL embed, link download serta daftar kualitas. API tidak memberikan kredensial bucket, secret R2, token player internal, atau akses tulis ke My Drive.

## Instalasi Cloudflare

### 1. Siapkan Node.js dan Wrangler

Gunakan Node.js versi LTS. Ekstrak ZIP ke komputer, buka terminal pada folder `AnimeStream-Cloudflare-v1.1.0`, lalu jalankan:

```bash
npm install
```

### 2. Buat database D1 satu kali

Jalankan:

```bash
npm run db:create
```

Cloudflare akan mengembalikan `database_id`. Salin ID tersebut ke bagian `[[d1_databases]]` pada `wrangler.toml`, menggantikan:

```toml
database_id = "REPLACE_WITH_D1_DATABASE_ID"
```

**Catatan:** Cloudflare mewajibkan resource D1 dibuat satu kali dari akun pemilik. Setelah database terhubung, tabel dan indeks dibuat otomatis lewat migration pada langkah deploy. Worker tidak dapat membuat resource Cloudflare baru dari runtime request.

### 3. Atur URL endpoint R2

Buka `wrangler.toml`, kemudian ganti nilai:

```toml
R2_SYNC_API_URL = "https://GANTI-DENGAN-DOMAIN-R2-DRIVE/?action=wp_sync_api"
```

Gunakan URL endpoint persis seperti yang ditampilkan di halaman WordPress Sync R2 Cloud Drive.

### 4. Simpan API Key sebagai Worker Secret

Jalankan dua perintah berikut. Masukkan API Key WordPress Sync R2 ketika diminta pada perintah pertama. Buat Admin Token yang panjang dan acak pada perintah kedua.

```bash
npx wrangler secret put R2_SYNC_API_KEY
npx wrangler secret put ADMIN_TOKEN
```

Kedua secret ini memiliki fungsi berbeda:

- `R2_SYNC_API_KEY`: mengizinkan Worker membaca API WordPress Sync pada R2 Cloud Drive.
- `ADMIN_TOKEN`: mengamankan dashboard admin AnimeStream di `/admin`.

Jangan masukkan API Key R2 ke HTML, JavaScript, atau variabel frontend. Jangan menyimpan secret asli ke Git.

### 5. Deploy

Jalankan:

```bash
npm run deploy
```

Script ini menerapkan migration D1 ke database remote terlebih dahulu, lalu mengunggah Worker beserta file HTML/CSS/JavaScript.

Setelah deploy, Cloudflare memberikan alamat `workers.dev`. Kamu juga bisa menghubungkan domain atau subdomain melalui **Workers & Pages → animeStream-autosite → Settings → Domains & Routes**. Pastikan route domain mengarah ke Worker ini.

### 6. Jalankan sinkronisasi awal

1. Buka `https://domain-animestreamkamu.com/admin`.
2. Masukkan `ADMIN_TOKEN` yang tadi disimpan di Worker Secrets.
3. Tekan **Hubungkan**.
4. Tekan **Sinkronkan Sekarang**.
5. Setelah selesai, buka halaman utama website.

Sinkronisasi selanjutnya berjalan otomatis setiap 10 menit melalui Cron Trigger. Trigger dapat dilihat di konfigurasi Worker.

## Mekanisme sinkronisasi dan database

- Setiap video dikenali berdasarkan ID R2 9 karakter. ID menjadi primary key episode.
- Perubahan judul, URL embed, link download, dan kualitas memperbarui baris ID yang sama. Sistem tidak membuat episode duplikat untuk ID yang sama.
- Data Library Batch disimpan terpisah berdasarkan ID Batch.
- Judul yang memuat `Ep`, `Eps`, `Episode`, atau `Episodes` dipisahkan menjadi judul seri dan nomor episode.
- Variasi penulisan `S2`, `S 2`, dan `2nd Season` dinormalisasi ke tampilan `Season 2`.
- Judul tanpa penanda episode tetap disimpan sebagai video tunggal agar tidak hilang. Judul yang mengandung kata `Movie` atau `Film` ditandai sebagai movie.
- Sistem tidak menghapus data lama secara otomatis ketika suatu item tidak muncul pada respons API. Ini mencegah penghapusan data akibat pemindaian sumber yang belum lengkap.

API R2 v3.16 saat ini mengirim hingga 10.000 video dan 10.000 batch pada satu respons. Paket ini mengikuti batas dan bentuk data dari API tersebut.

## Metadata anime

Worker memproses maksimal 3 judul metadata baru pada setiap siklus sinkronisasi secara default. Angka ini dapat diubah pada `METADATA_PER_SYNC` di `wrangler.toml`.

Pencarian utama menggunakan Jikan, API pihak ketiga yang mengambil data katalog MyAnimeList, bukan API resmi MyAnimeList. Bila pencarian utama gagal atau tidak menemukan kecocokan yang memadai, Worker mencoba AniList GraphQL. Pencocokan judul memakai pembandingan nama, bukan ID MAL dari sumber video. Karena itu, judul yang sangat berbeda dari nama katalog dapat tetap memerlukan koreksi manual pada pengembangan lanjutan.

Judul yang metadata-nya tidak ditemukan ditandai `not_found` supaya Worker tidak mengulang request eksternal setiap 10 menit. Tombol **Ulangi Metadata Gagal** di dashboard akan memasukkannya kembali ke antrean.

## Endpoint publik

- `GET /api/home`
- `GET /api/anime`
- `GET /api/anime/:slug`
- `GET /api/watch/:r2_id`
- `GET /api/batches`
- `GET /api/batch/:r2_id`
- `GET /api/health`

Endpoint admin membutuhkan `Authorization: Bearer <ADMIN_TOKEN>`:

- `GET /api/admin/status`
- `POST /api/admin/sync`
- `POST /api/admin/retry-metadata`

## Pemeriksaan jika sinkronisasi gagal

1. Pastikan `R2_SYNC_API_URL` benar dan memakai HTTPS.
2. Pastikan API Key yang dimasukkan ke secret `R2_SYNC_API_KEY` masih aktif. Jika API Key R2 dirotasi, perbarui Worker Secret.
3. Pastikan menu WordPress Sync pada R2 Cloud Drive sudah membuat API Key.
4. Buka `/admin`, lihat pesan error sinkronisasi, lalu periksa log melalui `npx wrangler tail`.
5. Untuk error database, pastikan `database_id` benar dan migration sudah dijalankan.

## Batas pengujian paket

Paket ini sudah disusun untuk Cloudflare Workers + D1. Integrasi langsung ke akun Cloudflare dan endpoint R2 kamu belum dapat diuji tanpa `database_id`, domain endpoint, dan API Key milikmu. Jalankan deploy dan sinkronisasi awal untuk melakukan uji koneksi pada akun sebenarnya.
