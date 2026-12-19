# AnimeStream AutoSite (Cloudflare Workers + D1 + R2)

Website streaming & katalog anime otomatis berbasis **Cloudflare Workers**, **Cloudflare D1**, dan **Cloudflare R2** yang terhubung dengan **R2 Cloud Drive** sebagai backend pustaka video.

---

## Fitur Utama

- **Katalog & Streaming Otomatis:** Sinkronisasi series, season, episode, dan batch secara berkala dari R2 Cloud Drive melalui cron Worker (`* * * * *`) dan antrean latar belakang di D1.
- **Pemutar Video Modern:** Pemutar langsung (direct stream) dengan pemilih kualitas otomatis (turun bertahap saat buffering), riwayat tontonan + popup lanjut, serta panel download episode & batch.
- **Dua Bahasa (Inggris Bawaan + Indonesia):**
  - Bahasa bawaan situs publik dan sinopsis adalah **Bahasa Inggris**, dengan menu **Translate** bagi pengunjung yang ingin beralih ke **Bahasa Indonesia**.
  - Seluruh terjemahan tersimpan di database **Cloudflare D1** (`anime.synopsis` EN, `anime.synopsis_id` ID, dan tabel `site_translations` untuk teks antarmuka website).
  - **Dashboard Admin (`/admin`)** selalu menggunakan **Bahasa Indonesia**.
  - Terjemahan sinopsis anime baru dilakukan otomatis oleh **Cloudflare Workers AI** (`[ai] binding = "AI"`, tanpa Google Translate) dan disimpan permanen di D1 agar anime lama tidak diterjemahkan ulang; jika Cloudflare AI gagal (`ai_failed`), fallback otomatis menanganinya.
- **Media Library (R2):** Poster series dan ikon situs disalin otomatis ke bucket R2 agar tidak bergantung pada tautan gambar eksternal.
- **Akun Pengguna & Membership Bebas Iklan:** Mendukung pendaftaran/login akun, verifikasi email OTP, login Google, penukaran kode akses membership, manajemen iklan (Ads Management), serta halaman informasi & legal (`/cara-jadi-member`, `/faq`, `/syarat-ketentuan`, `/kebijakan-refund`, `/kebijakan-privasi`).
- **SEO SSR & Sitemap XML:** Rendering metadata SEO & JSON-LD per halaman (`/anime/*`, `/episode/*`, `/batch/*`), status 404 asli, `robots.txt`, serta sitemap XML bertingkat (`/sitemap.xml`).

---

## Struktur Repository

```text
.
├── README.md                              # Dokumentasi utama repository
├── r2-cloud-drive-v3.24-fresh-install.zip # Paket instalasi awal R2 Cloud Drive (tanpa data pribadi)
├── .github/workflows/                     # Alur kerja GitHub Actions (deploy & utilitas D1/R2)
└── app/                                   # Kode aplikasi Cloudflare Workers (Root directory build)
    ├── migrations/                        # Migrasi skema database Cloudflare D1 (0001 s.d. 0030+)
    ├── public/                            # Aset statis publik (SPA, halaman info EN/ID, panel admin)
    ├── scripts/                           # Generator konfigurasi wrangler.toml dari secrets
    ├── worker/                            # Source utama Cloudflare Worker (index.js)
    ├── package.json
    └── wrangler.base.toml                 # Template konfigurasi Worker
```

---

## R2 Cloud Drive (Backend VPS — Paket Instalasi Awal)

Repository ini menyertakan paket instalasi awal **R2 Cloud Drive v3.24** (`r2-cloud-drive-v3.24-fresh-install.zip`) tanpa data pribadi, kredensial, atau file konfigurasi runtime.

> **Persyaratan Server (Wajib):**
> - **VPS:** aaPanel
> - **OS:** Ubuntu 24.04 LTS
> - **PHP:** 8.3
> - **Database:** MySQL versi terbaru (MySQL 8.x)

### Ringkasan Instalasi Awal R2 Cloud Drive
1. Buat website dan database MySQL di aaPanel (Ubuntu 24.04 LTS + PHP 8.3).
2. Unggah dan ekstrak `r2-cloud-drive-v3.24-fresh-install.zip` ke direktori root website.
3. Buka domain R2 Cloud Drive melalui browser untuk menjalankan installer awal (pengisian kredensial database, akun admin, dan kredensial Cloudflare R2/S3).
4. Setelah terpasang, buat API Key sinkronisasi pada menu **WordPress Sync** di R2 Cloud Drive, lalu pasang sebagai `R2_SYNC_API_URL` dan secret `R2_SYNC_API_KEY` di Cloudflare Workers.

---

## Instalasi & Deploy (Cloudflare Workers)

### 1. Siapkan Database D1 & Bucket R2
1. Buat database **Cloudflare D1** baru (misalnya `animestream-db`) dan catat **Database Name** serta **Database ID (UUID)**.
2. Pastikan bucket **Cloudflare R2** untuk pustaka video dan Media Library sudah tersedia dan namanya sesuai di `app/wrangler.base.toml`.

### 2. Konfigurasi Build & Secrets
Repository mendukung deploy otomatis lewat **GitHub Actions** maupun **Cloudflare Workers Builds** dengan pengaturan yang sama:
- **Root directory / Path:** `/app`
- **Build command:** `npm install`
- **Deploy command:** `npm run deploy`

Skrip `npm run deploy` otomatis membuat `wrangler.toml` dari environment secrets, menjalankan seluruh migrasi D1 (`wrangler d1 migrations apply DB --remote`), lalu men-deploy Worker.

#### Repository Secrets (GitHub Actions)
| Secret | Fungsi |
| :--- | :--- |
| `CLOUDFLARE_ACCOUNT_ID` | Account ID Cloudflare |
| `CLOUDFLARE_API_TOKEN` | API Token Cloudflare (izin Workers, D1, R2, Account Settings) |
| `D1_DATABASE_NAME` | Nama database Cloudflare D1 |
| `D1_DATABASE_ID` | UUID database Cloudflare D1 |
| `ADMIN_USERNAME` | Username login panel admin |
| `ADMIN_PASSWORD` | Password login panel admin |
| `ADMIN_SESSION_SECRET` | Kunci penandatangan cookie sesi (minimal 16 karakter) |
| `R2_SYNC_API_KEY` | Kunci sinkronisasi dari menu WordPress Sync pada R2 Cloud Drive |
| `MAIL_RELAY_SECRET` | *(Opsional)* Kunci rahasia relay email SMTP |

> **Penting:** Jangan pernah menyimpan API Key, token, password, atau `D1_DATABASE_ID` asli di dalam file repository.

### 3. Variabel Lingkungan Worker (`app/wrangler.base.toml`)
Sesuaikan variabel non-rahasia pada bagian `[vars]`:
- `SITE_NAME` — Nama situs bawaan
- `R2_SYNC_API_URL` — Endpoint `wp_sync_api` milik R2 Cloud Drive
- `MEDIA_BASE_URL` — Domain publik untuk menyajikan berkas `/media/`
- `METADATA_PER_SYNC` — Jumlah maksimum pengambilan metadata per siklus sinkronisasi

---

## Verifikasi Setelah Deploy

1. Buka halaman utama `/` — tampil dalam **Bahasa Inggris** (default) dengan menu **Translate** untuk beralih ke **Bahasa Indonesia**.
2. Buka `/api/health` — pastikan status database `connected`.
3. Buka `/admin` — login menggunakan kredensial admin (tampilan panel dalam **Bahasa Indonesia**).
4. Buka `/api/translations` — pastikan kamus terjemahan situs terbaca dari tabel D1 `site_translations`.
5. Pastikan sinkronisasi R2 berjalan normal melalui **Admin → Sinkronisasi** atau **Admin → Log**.

---

## Catatan Pembaruan & Migrasi Database

- **Jangan menghapus file migrasi lama** di dalam `app/migrations/`.
- **Jangan membuat atau mengubah kolom D1 secara manual** di luar migrasi resmi agar tidak bentrok (`duplicate column name`) saat `npm run deploy` dijalankan.
- Setiap perubahan pada berkas aset statis (`app.js`, `admin.js`, `style.css`, `topbar.js`) wajib menaikkan parameter versi (`?v=...`) pada berkas HTML terkait agar peramban memuat versi terbaru.
