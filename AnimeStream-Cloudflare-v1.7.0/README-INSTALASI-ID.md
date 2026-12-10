# AnimeStream AutoSite v1.7.0

## Ringkasan

Versi 1.7.0 menambahkan tujuh pilihan sumber metadata agar kamu dapat membandingkan hasil dan kestabilannya: **Kitsu, Anime News Network (ANN), Tenrai, TMDB, MyAnimeList Official, AniList, dan Jikan self-hosted**. Semua sumber dapat diuji bersamaan dari dashboard. Setiap hasil uji mencatat HTTP status, latensi, apakah metadata ditemukan, URL poster, dan apakah CDN gambar dapat diakses. ANN memakai XML dan hasil pencariannya disimpan dalam cache D1. Riwayat menyimpan 20 tes terakhir per provider.

**Penting tentang ANN:** API Encyclopedia ANN menggunakan respons XML. ANN meminta atribusi sumber dan tautan ke entri ensiklopedia pada halaman anime yang menampilkan datanya. Versi ini menampilkan kredit ANN di footer dan tautan balik pada detail series ketika ID ANN tersedia. Hasil pencarian dicache di D1 untuk mengurangi permintaan berulang.

**Penting tentang Jikan:** Jikan Public API dihentikan pada 1 Oktober 2026. Versi ini tidak lagi memanggil `api.jikan.moe` secara default. Provider Jikan hanya akan aktif bila kamu mempunyai instance Jikan sendiri dan mengatur `JIKAN_API_BASE_URL`. Sebagai pilihan publik pengganti dengan skema serupa Jikan v4, versi ini menambahkan Tenrai.

Video episode, URL embed, URL download, dan kualitas tetap berasal dari R2 Cloud Drive WordPress Sync. Metadata provider hanya menyediakan detail katalog, poster, cover/backdrop, skor, genre, status, dan trailer jika tersedia.

## 1. Upload GitHub dan deployment

1. Backup repository dan database D1.
2. Ekstrak ZIP v1.7.0. Unggah **seluruh isi ZIP langsung ke root repository GitHub**. Jangan unggah folder pembungkus versi.
3. Pastikan `package.json`, `wrangler.toml`, `worker/`, `public/`, dan `migrations/` berada di direktori utama repository.
4. Pertahankan seluruh migration lama. Paket ini menambahkan migration `0006_provider_sources_update.sql` dan `0007_ann_metadata_provider.sql`.
5. Gunakan database D1 lama; jangan membuat database baru. Binding tetap `DB`, database `animestream-db`, dengan Database ID yang telah digunakan sebelumnya.
6. Workers Builds: Root directory kosong bila file proyek berada langsung di root, Build command `npm install`, Deploy command `npm run deploy`, Production branch `main`.
7. Tunggu deployment Production berstatus Success. Script deploy menjalankan migration D1 sebelum menerbitkan Worker.

Nama Worker tetap `animestream-cloudflare`. Konfigurasi Cron tetap setiap 10 menit.

## 2. Cloudflare Secrets dan Variables

Buka Worker → Settings → Variables and Secrets → Production.

Secret wajib yang telah digunakan sebelumnya:
- `R2_SYNC_API_KEY`: Bearer API Key WordPress Sync R2 Cloud Drive.
- `ADMIN_USERNAME`: username admin.
- `ADMIN_PASSWORD`: password admin unik.
- `ADMIN_SESSION_SECRET`: string acak untuk tanda tangan cookie sesi.

Secret provider opsional:
- `TMDB_ACCESS_TOKEN`: TMDB API Read Access Token (Bearer) untuk pencarian TV/movie dan poster.
- `MAL_CLIENT_ID`: Client ID aplikasi yang dibuat melalui MyAnimeList API settings. Digunakan di header `X-MAL-CLIENT-ID` untuk pencarian katalog resmi.
- `TENRAI_SERVER_KEY`: opsional. Tanpa key, Tenrai menggunakan kuota publik. Dengan key, Tenrai memakai batas server-key sesuai dokumentasinya.

Variable opsional (bukan Secret):
- `JIKAN_API_BASE_URL`: URL dasar instance Jikan milik sendiri, misalnya `https://jikan-api.domainkamu.com` atau `https://jikan-api.domainkamu.com/v4`. Biarkan kosong jika tidak menjalankan Jikan sendiri. Jangan arahkan ke public `api.jikan.moe` karena layanan tersebut sudah dihentikan.

Jangan menaruh nilai rahasia di GitHub, `wrangler.toml`, atau chat.

## 3. Provider yang bisa diuji

### Kitsu
- API JSON:API publik, tidak memerlukan API key untuk pembacaan katalog.
- Endpoint pencarian menggunakan `filter[text]` dan `page[limit]`.
- Mengambil canonical title, sinopsis, rating, poster, cover.

### Anime News Network (ANN)
- Encyclopedia API menggunakan XML dan tidak memerlukan API Key.
- Mencari judul melalui `?anime=~<judul>`; nama utama dapat dibaca dari atribut `name` atau `info type="Main title"`.
- Mengambil poster dari `info type="Picture"`, sinopsis dari `Plot Summary`, genre, rating, tahun, dan ID ANN bila tersedia. URL gambar relatif dinormalisasi ke CDN ANN.
- Hasil positif dicache 30 hari dan pencarian tanpa hasil dicache 12 jam.
- Halaman detail menampilkan tautan balik ke entri ANN saat ann_id tersedia.
- ANN meminta atribusi serta tautan sumber.

### Tenrai (pengganti publik bergaya Jikan)
- API publik tanpa kredensial; mendukung format respons kompatibel Jikan v4.
- Mengambil judul, sinonim, poster WebP/JPG, sinopsis, rating, trailer, genre, tahun dan status.
- Dokumentasi Tenrai menyebut layanan ini masih beta. Kuota dapat berubah; dashboard mengukur hasil aktual dari pengujian.
- `TENRAI_SERVER_KEY` opsional untuk menaikkan throughput sesuai tier dokumentasi Tenrai.

### TMDB
- Memerlukan Secret `TMDB_ACCESS_TOKEN`.
- Mencari serial TV terlebih dahulu lalu film bila tidak ditemukan.
- Mengambil poster dan backdrop dari `poster_path` dan `backdrop_path`.
- TMDB menyatakan API developer gratis untuk penggunaan non-komersial dengan atribusi. Penggunaan komersial membutuhkan pengaturan lisensi. Aplikasi menampilkan atribusi TMDB pada bagian credits/footer.

### MyAnimeList Official
- Menggunakan endpoint official API v2 `https://api.myanimelist.net/v2/anime`.
- Memerlukan Secret `MAL_CLIENT_ID` dari menu API pada akun/developer MyAnimeList.
- Public catalogue search mengirim `X-MAL-CLIENT-ID` dari Worker, bukan dari browser.

### AniList
- Menggunakan GraphQL POST ke `https://graphql.anilist.co`.
- Tidak membutuhkan API key untuk query katalog publik.
- Sistem membaca status rate limit dan `Retry-After`; rate limit AniList bisa berubah sementara sesuai status layanan.

### Jikan self-hosted
- Hanya memanggil instance pribadi yang ditentukan di `JIKAN_API_BASE_URL`.
- Jika variable tidak tersedia, pengujian akan menandai provider sebagai `Belum dikonfigurasi`.
- Jikan Public API sudah dihentikan pada 1 Oktober 2026.

## 4. Menguji tujuh sumber

1. Buka `/admin` dan login dengan username/password.
2. Buka menu **Metadata & Media**.
3. Masukkan judul contoh seperti `Sousou no Frieren` atau `Tensei Shitara Slime Datta Ken`.
4. Klik **Uji Semua Sumber**. Pengujian mencoba ketujuh provider walaupun toggle sinkronisasi dinonaktifkan.
5. Bandingkan status API, HTTP status, latensi, poster, dan validasi CDN.
6. Jalankan tes pada beberapa judul berbeda; satu judul saja belum cukup untuk menyimpulkan stabilitas provider.
7. Riwayat menyimpan maksimal 20 hasil terakhir per provider. Rasio stabil dihitung dari tes yang menemukan poster dan berhasil memvalidasi CDN gambar. Ini indikator sampel uji, bukan jaminan SLA/uptime.
8. Setelah memilih sumber, aktifkan toggle yang diinginkan, atur urutan prioritas, lalu klik **Simpan Pengaturan Metadata**.

## 5. Image Proxy dan CDN

Worker `/api/image` hanya mem-proxy CDN yang diizinkan: `cdn.myanimelist.net`, `s1.anilist.co` sampai `s4.anilist.co`, `media.kitsu.io`, dan `image.tmdb.org`, dan `cdn.animenewsnetwork.com`. Tenrai menggunakan CDN gambar MAL sehingga URL tersebut juga diizinkan. Proxy menolak redirect ke host di luar allowlist.

## 6. Database dan migration

Migration `0007_ann_metadata_provider.sql` menambahkan ID ANN dan cache respons XML. Migration `0006_provider_sources_update.sql` memisahkan riwayat pengujian Jikan public lama dari label MyAnimeList Official yang baru. Tidak ada tabel katalog yang dihapus. Jangan mengganti Database ID, menjalankan DROP TABLE, atau membuat D1 baru.

## 7. Batas dan ketentuan provider

- Ketersediaan dan kuota API dapat berubah. Bandingkan tes beberapa kali dan beberapa judul.
- Tenrai menyebut dirinya API tidak resmi untuk katalog MAL dan masih beta; Tenrai tidak berafiliasi dengan MyAnimeList.
- TMDB memerlukan atribusi dan izin komersial bila penggunaan termasuk komersial/berorientasi pendapatan.
- Jikan publik dihentikan; gunakan Tenrai untuk pengganti publik atau instance Jikan pribadi.

## 8. Endpoint pemeriksaan

- `/api/health`: status koneksi database dan jumlah katalog.
- `/admin`: dashboard administrator.
- Admin → Metadata & Media → Uji Semua Sumber: tujuh provider.
- Tabel riwayat provider: rekam 20 uji terbaru untuk setiap provider. Jalankan tes pada beberapa judul agar metrik stabilitas lebih representatif.
