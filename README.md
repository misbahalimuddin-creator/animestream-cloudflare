# AnimeStream AutoSite

## R2 Cloud Drive (Backend VPS — Paket Instalasi Awal)

Repository ini menyertakan paket instalasi awal **R2 Cloud Drive v3.24** (`r2-cloud-drive-v3.24-fresh-install.zip`) tanpa data pribadi, kredensial, atau file konfigurasi runtime.

> **Persyaratan Server (Wajib):**
> - **VPS:** aaPanel
> - **OS:** Ubuntu 24.04 LTS
> - **PHP:** 8.3
> - **Database:** MySQL versi terbaru (MySQL 8.x)

### Ringkasan Instalasi Awal R2 Cloud Drive
1. Buat website dan database MySQL di aaPanel (Ubuntu 24.04 + PHP 8.3).
2. Unggah dan ekstrak `r2-cloud-drive-v3.24-fresh-install.zip` ke direktori root website.
3. Buka domain R2 Cloud Drive kamu melalui browser untuk menjalankan installer awal (pengisian kredensial database, akun admin, dan Cloudflare R2/S3).
4. Setelah terpasang, buat API Key sinkronisasi di menu **WordPress Sync** pada R2 Cloud Drive, lalu pasang sebagai `R2_SYNC_API_URL` dan secret `R2_SYNC_API_KEY` di Cloudflare Workers.

---

## Pembaruan v1.29: navigasi episode

- Tombol Prev dan Next berpindah ke episode sebelumnya atau berikutnya dalam satu series, termasuk saat berpindah season. Navigasi memakai urutan kronologis.
- Tombol Semua Episode kembali ke halaman series `/anime/<slug-series>`.
- Tautan Daftar Episode pada kanan atas judul pemutar dihapus.
- Slot `reader2` tidak lagi ditampilkan di bawah pemutar, sehingga teks tambahan tidak muncul di antara navigasi dan panel download.
- API episode menyediakan daftar navigasi episode dari series yang sama.
- Tidak ada migration D1 baru.

## Pembaruan v1.26: panel download lebih ringkas dan melebar

- Series menggunakan URL `/anime/judul-anime`.
- Episode menggunakan URL `/episode/judul-anime-season-1-episode-1`.
- Sitemap XML dan tautan internal menggunakan permalink episode baru.
- URL lama `/watch/{r2-id}` tetap dapat dibuka dan dialihkan ke URL episode baru setelah data ditemukan.
- Tidak ada migration D1 baru.

## Catatan versi sebelumnya: v1.24: memperkecil panel download dan menghapus panel Info sidebar

- Menghapus elemen panel Info sidebar dari HTML dan seluruh fungsi JavaScript yang dapat menampilkannya.
- Memperkecil tinggi halaman download episode dan batch agar lebih ringkas.
- Memperbarui cache-busting CSS dan JavaScript ke v1.24 agar browser mengambil aset terbaru.
- Seluruh panel Info pada sidebar dihapus, termasuk Info Series; sidebar sekarang hanya menampilkan Filter Search, Popular Series, dan Genres.
- Tidak ada migration D1 baru dan tidak ada perubahan pada Worker, binding, atau database.

## Pembaruan v1.22: tampilan tautan download episode dan batch

- Bagian Download Batch pada halaman series hanya menampilkan tautan Season 1, Season 2, dan seterusnya. Baris tabel judul batch dan status tidak lagi ditampilkan.
- Setiap Season membuka tautan download yang tersimpan pada item terkait di Library Batch. Jika item tidak memiliki URL download langsung, website menggunakan halaman item R2 Cloud Drive berdasarkan ID.
- Halaman download episode dan batch memakai desain yang sama: judul Download, panel judul biru, dan tab All serta Animeku Drive.
- Halaman episode tetap menampilkan pemutar video. Panel download dengan desain referensi ditempatkan setelah pemutar.
- Versi 1.22 tidak menambahkan migration D1 baru.

## Pembaruan v1.17: Google Translate + Cloudflare AI fallback

Versi rilis ditampilkan dengan nomor pendek seperti `1.29`. `package.json` tetap memakai format semver lengkap (`1.29.0`) agar kompatibel dengan tooling npm.

### Fitur terjemahan
- Provider utama bawaan: Cloudflare Workers AI, model `@cf/zai-org/glm-4.7-flash`.
- Provider fallback bawaan: Google Cloud Translation Basic v2.
- Urutan provider bisa dibalik pada Admin → Pengaturan.
- Fallback dapat diaktifkan atau dimatikan.
- Jika provider utama gagal, Worker mencoba provider kedua. Jika keduanya gagal, sinopsis asli tetap dipertahankan.
- Bahasa sumber dideteksi otomatis oleh Google jika provider Google digunakan; target selalu Bahasa Indonesia (`id`).
- D1 menyimpan sinopsis asli, status, bahasa sumber, dan provider yang berhasil. Cache mencegah terjemahan ulang sinopsis yang sudah selesai.
- Tombol Uji Kedua Provider tersedia pada halaman Pengaturan. Pengujian memakai satu teks contoh dan dapat memakai kuota/menimbulkan biaya provider.

### Menambahkan Google Cloud Translation
1. Buat project di Google Cloud Console.
2. Aktifkan Cloud Translation API (Basic v2).
3. Pastikan Billing dan kuota API diaktifkan sesuai kebutuhan.
4. Buat API Key dan batasi key hanya untuk Cloud Translation API.
5. Pada Cloudflare Dashboard → Workers & Pages → `<nama-worker>` → Settings → Variables and Secrets, tambahkan Secret pada environment Production:
   - Key: `GOOGLE_TRANSLATE_API_KEY`
   - Value: API Key Google Cloud Translation.
6. Jangan menaruh API Key pada GitHub, `wrangler.toml`, HTML, atau JavaScript frontend. Worker mengirimkannya ke Google melalui header `x-goog-api-key`.
7. Buka Admin → Pengaturan. Pilih provider utama dan aktifkan fallback. Gunakan tombol **Uji Kedua Provider** untuk memeriksa koneksi.

Jika Secret Google belum ditambahkan, Cloudflare AI tetap dapat bekerja sebagai primary. Bila AI gagal dan Google belum dikonfigurasi, sinopsis asli dipertahankan serta status kegagalan dicatat.

## Konfigurasi Cloudflare dan koneksi database D1

Repository tidak lagi menyimpan nama database maupun UUID D1. Nilai tersebut dimasukkan secara manual pada Cloudflare Workers Builds dan dipakai untuk membuat `wrangler.toml` sementara saat deployment. File hasil generate diabaikan Git dan tidak disertakan dalam ZIP.

Pengaturan Workers Builds yang tetap digunakan:

| Pengaturan | Nilai |
|---|---|
| Repository | `<username>/<repo>` |
| Production branch | `main` |
| Root directory | `app` |
| Build command | `npm install` |
| Deploy command | `npm run deploy` |
| Worker name | `<nama-worker>` |
| D1 binding di Worker | `DB` |
| R2 Sync API | `https://<domain-r2-anda>/?action=wp_sync_api` |
| Cron Trigger | `* * * * *` |
| Workers AI binding | `AI` |

### Menghubungkan D1 secara manual melalui Cloudflare

Sebelum deployment pertama versi ini, buka **Cloudflare Dashboard → Workers & Pages → `<nama-worker>` → Settings → Build → Build variables and secrets**. Tambahkan dua nilai berikut dari database D1 milikmu:

| Variable name | Value | Tandai sebagai secret? |
|---|---|---|
| `D1_DATABASE_NAME` | Nama database D1 milikmu | Ya, untuk menyembunyikannya di log |
| `D1_DATABASE_ID` | UUID database D1 milikmu | Ya |

Gunakan nama dan UUID dari database yang sama. Jangan membuat database baru untuk update ini. Nilai tersebut hanya dibaca saat build/deploy. Skrip akan membentuk konfigurasi D1 dengan binding `DB`, menerapkan migration ke database itu, lalu deploy Worker.

**Penting:** gunakan menu **Settings → Build → Build variables and secrets**, bukan hanya **Settings → Variables and Secrets**. Build-time secrets tersedia untuk perintah deploy di CI, sedangkan runtime secrets ditujukan untuk kode Worker saat menerima request. Cloudflare membedakan dua jenis konfigurasi ini. (Dokumentasi: https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)

Jika nama database atau UUID berubah, cukup ubah kedua Build variables tersebut di Cloudflare. Jangan menaruhnya di GitHub, `wrangler.base.toml`, HTML, JavaScript, atau file manifest.

`wrangler.base.toml` hanya menyimpan konfigurasi umum Worker. `wrangler.toml` dibuat otomatis pada saat deploy dan sudah masuk `.gitignore`, sehingga tidak ikut dibagikan.

## Secret yang digunakan

Pertahankan Secret yang sudah ada. Tambahkan Google key baru sebagai Secret Production jika ingin menggunakan provider Google.

| Secret | Keterangan |
|---|---|
| `ADMIN_USERNAME` | Username admin |
| `ADMIN_PASSWORD` | Password admin |
| `ADMIN_SESSION_SECRET` | Kunci sesi admin |
| `R2_SYNC_API_KEY` | API Key WordPress Sync R2 Cloud Drive |
| `TMDB_ACCESS_TOKEN` | Opsional, TMDB metadata |
| `MAL_CLIENT_ID` | Opsional, MAL Official |
| `TENRAI_SERVER_KEY` | Opsional, Tenrai |
| `GOOGLE_TRANSLATE_API_KEY` | Opsional, Google Cloud Translation Basic v2 (baru) |

`GOOGLE_TRANSLATE_API_KEY` tidak perlu ditambahkan ke `wrangler.toml`; simpan melalui menu Variables and Secrets sebagai Secret. `AI` bukan Secret, melainkan binding Workers AI yang sudah ada di konfigurasi.

## Cara update di repository permanen
1. Ekstrak ZIP.
2. Buka repository GitHub yang sama.
3. Masuk ke folder `app`.
4. Unggah seluruh isi ZIP ini ke dalam `app` dan timpa file yang sama. Jangan membuat folder `v1.17` atau folder versi baru.
5. Jangan menghapus file migration lama. Pertahankan seluruh folder `migrations`, termasuk migration `0015_episode_sort_order.sql` dari versi sebelumnya. Versi 1.23 tidak menambahkan migration baru.
6. Commit ke branch `main`. Cloudflare Workers Builds otomatis menjalankan `npm install` dan `npm run deploy`.
7. Pastikan deployment Production berhasil. `npm run deploy` menjalankan migration remote sebelum Worker diterbitkan.

Root directory tetap `app`; tidak perlu diubah pada pembaruan berikutnya. Seluruh setting dashboard, SEO/GSC, metadata providers, logo/favicon, style, slider, Ads Management, background jobs, footer, dan API R2 lama dipertahankan.

## Uji setelah deployment
1. Buka `/admin/settings`.
2. Pastikan status Workers AI tampil sesuai binding dan status Google menunjukkan Secret tersedia setelah ditambahkan.
3. Pilih Cloudflare AI sebagai utama dan aktifkan fallback Google (default), atau balik urutannya.
4. Klik **Uji Kedua Provider**. Google tidak akan berhasil sampai API Key dipasang dan Cloud Translation API aktif.
5. Buka `/admin/metadata` dan jalankan terjemahan sinopsis lama jika ada data berstatus pending/failed.

## Catatan biaya dan penggunaan
- Google Cloud Translation Basic v2 ditagih berdasarkan karakter sesuai harga dan kuota Google Cloud yang berlaku untuk project.
- Workers AI menggunakan neuron sesuai model dan tarif Cloudflare yang berlaku.
- Fitur fallback hanya memanggil provider kedua saat provider utama gagal; bila fallback dimatikan, hanya provider utama yang digunakan.
- Hasil terjemahan disimpan agar sinopsis yang sudah diterjemahkan tidak diproses berulang kali.

## Pembaruan v1.19: navigasi publik dan penanda menu aktif
- Urutan menu header: Home, Anime Lists, Movies, Batch, Bookmark, Surprise Me.
- Urutan menu footer: Home, Anime Lists, Movies, Batch, Bookmark.
- Menu Schedule/Jadwal Rilis Anime dihapus dari header, footer, routing frontend, dan sitemap.
- Menu aktif langsung diberi latar saat pengguna mengklik, lalu tetap disorot sesuai URL/halaman yang sedang dibuka. Penyorotan tidak menunggu pemuatan API.
- Sidebar admin tetap terlihat selama validasi sesi berlangsung agar menu aktif tidak muncul terlambat; konten utama admin tetap tersembunyi sampai autentikasi sesi selesai.
- Tidak ada migration D1 baru.

## Pembaruan permanen berikutnya
Gunakan repository dan folder `app` yang sama. Unggah isi ZIP ini ke `app/`, timpa file yang berubah, dan pertahankan migration lama. Root directory Cloudflare tetap `app`; tidak perlu diganti.


## Pembaruan v1.20: percepatan pemuatan katalog

- Halaman publik membaca data katalog dari Cloudflare D1. Metadata eksternal digunakan saat sinkronisasi, bukan saat pengunjung membuka halaman.
- Endpoint baca publik memakai cache HTTP singkat. Browser dapat memakai ulang respons yang baru diterima.
- Permintaan API frontend tidak lagi memaksa `no-store`. Endpoint admin dan perubahan data tetap memakai header `no-store`.
- Endpoint batch dibaca dari D1 dan daftar hasilnya digunakan kembali selama 60 detik saat berpindah halaman tanpa reload.
- Migration `0014_public_catalog_performance.sql` menambahkan indeks D1 untuk pengurutan judul dan pencarian episode terbaru.

Migration baru akan dijalankan otomatis oleh `npm run deploy` sebelum Worker diterbitkan. Pertahankan database D1 dan binding `DB` yang sudah ada. Jangan membuat database baru.


## Pembaruan v1.26: ukuran panel download

- Panel Download episode dan batch kini memakai lebar penuh kontainer, sama dengan lebar pemutar video.
- Batas `max-width: 520px` dihapus agar panel tidak tampil pendek/sempit.
- Tinggi header, judul biru, dan tab All / Animeku Drive diperkecil lagi dengan padding dan ukuran huruf lebih rapat.
- Cache-busting CSS dan JavaScript dinaikkan ke `v=1.26`.
- Tidak ada perubahan endpoint, struktur D1, atau migration.


## Fitur v1.29: Pengaturan Menu Navigasi
- Menu footer dihapus dari website publik.
- Menu header dapat dikelola melalui Admin → Pengaturan → Pengaturan Menu Navigasi.
- Administrator dapat mengubah label dan URL, menambah/menghapus item, mengubah urutan, menyembunyikan menu, dan mengatur pembukaan tab baru.
- Menu disimpan pada D1 `app_settings.nav_menu_json`; tidak ada migration baru.


## Pembaruan v1.30: konfigurasi D1 privat

- Nama database dan UUID D1 tidak lagi disimpan dalam repository atau ZIP.
- Cloudflare Workers Builds menerima `D1_DATABASE_NAME` dan `D1_DATABASE_ID` melalui Build variables and secrets.
- Skrip deploy menghasilkan `wrangler.toml` sementara dengan binding `DB`, menjalankan migration, lalu menerbitkan Worker.
- `wrangler.toml` hasil generate masuk `.gitignore` dan tidak boleh di-commit.
- Tidak ada migration D1 baru. Tetap gunakan database lama agar data anime tidak hilang.
