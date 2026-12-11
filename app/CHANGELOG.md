# Changelog AnimeStream AutoSite

## v1.29.0
- Menghapus menu navigasi dari footer publik; area footer hanya menampilkan identitas dan copyright website.
- Menambahkan Admin → Pengaturan → Pengaturan Menu Navigasi untuk mengubah nama menu, URL tujuan, urutan, status tampil, dan perilaku buka tab baru.
- Menambahkan tombol tambah dan hapus menu serta aksi khusus Surprise Me! yang tetap memilih anime secara acak.
- Menyimpan daftar menu di D1 melalui `app_settings.nav_menu_json`; tidak memerlukan migration baru.
- Halaman publik merender menu header dari konfigurasi D1, dengan cache API dipersingkat agar perubahan menu lebih cepat tampil.

## v1.28

- Memperkecil tombol navigasi episode Prev, Semua Episode, dan Next agar tidak terlalu besar.
- Mengurangi tinggi tombol menjadi 38px pada desktop dan 34px pada layar mobile.
- Memperkecil ukuran teks, ikon, padding, dan jarak antar tombol tanpa mengubah fungsi navigasinya.
- Memperbarui cache-busting stylesheet dan JavaScript ke `v=1.28`.
- Tidak ada perubahan database atau migration D1.

## v1.27

- Menambahkan tombol Prev, Semua Episode, dan Next di antara pemutar video dan panel download.
- Prev/Next mengikuti urutan kronologis episode dan dapat berpindah antar-season dalam series yang sama.
- Tombol Semua Episode kembali ke halaman detail series.
- Menghapus tautan Daftar Episode pada pojok kanan atas judul pemutar.
- Menghilangkan slot reader2 di bawah pemutar agar tidak menyisipkan teks/promosi di antara navigasi episode dan panel download.
- API episode mengirim daftar navigasi episode dari series yang sama.
- Cache-busting CSS dan JavaScript dinaikkan ke `v=1.27`.

## v1.26

- Memperlebar panel download episode dan batch hingga 100% lebar kontainer, agar sama panjang dengan pemutar video dan tidak dibatasi `max-width: 520px`.
- Memperkecil lagi tinggi panel dengan mengurangi padding, ukuran teks, dan tinggi tab All / Animeku Drive.
- Memperbarui cache-busting stylesheet dan JavaScript ke `v=1.26`.
- Tidak ada perubahan database, endpoint, maupun migration D1.

## v1.25

- Mengubah permalink series menjadi `/anime/{judul-anime}` dan mempertahankan pola tersebut sebagai URL kanonis halaman series.
- Mengubah permalink episode menjadi `/episode/{judul-anime}-season-{nomor-season}-episode-{nomor-episode}`, misalnya `/episode/sousou-no-frieren-season-1-episode-1`.
- Memperbarui tautan dari daftar episode dan Latest Release agar langsung menggunakan permalink episode baru.
- Menambahkan endpoint pembacaan episode berdasarkan permalink baru.
- Memperbarui sitemap XML agar mendaftarkan URL episode baru, bukan `/watch/{r2-id}`.
- URL lama `/watch/{r2-id}` tetap berfungsi sebagai fallback dan setelah data episode ditemukan browser mengganti alamat ke permalink baru.
- Tidak ada migration D1 baru.

## v1.24

- Memperkecil tampilan panel download episode dan batch: menghapus tinggi minimum 300px, merapatkan jarak, dan mengurangi padding header, judul biru, serta tab All / Animeku Drive.
- Menghapus elemen Info dari sidebar secara permanen, termasuk fungsi JavaScript yang sebelumnya dapat menampilkan Info Series.
- Mengubah versi cache-busting stylesheet dan JavaScript menjadi `v=1.24` agar browser tidak memakai aset frontend versi sebelumnya.
- Tidak ada migration D1 baru dan tidak ada perubahan pada konfigurasi Worker atau binding database.

## v1.23

- Menghapus panel Info generik yang sebelumnya tampil di sidebar halaman utama dan hanya berisi keterangan sinkronisasi Library R2 Cloud Drive.
- Panel Info Series tetap tersedia secara dinamis pada halaman detail anime, lalu disembunyikan kembali pada halaman selain detail series.
- Tidak ada migration D1 baru dan tidak ada perubahan pada konfigurasi Worker, binding, atau database.

## v1.22

- Menyederhanakan bagian Download Batch pada halaman series. Hanya tautan Season 1, Season 2, dan seterusnya yang ditampilkan; tabel judul dan status batch dihilangkan.
- Setiap tautan season menggunakan URL download yang tersimpan pada item terkait di Library Batch R2 Cloud Drive. Jika URL tersebut kosong, website memakai halaman item berdasarkan ID batch.
- Menyatukan desain halaman download episode dan batch: judul Download, panel judul biru, serta tab All dan Animeku Drive.
- Halaman episode tetap mempertahankan pemutar video; panel download ditampilkan setelah pemutar dengan desain yang sama seperti halaman batch.
- Tidak ada perubahan skema D1 atau migration baru.

## v1.21

- Memperbaiki bagian Download Batch yang sebelumnya tidak dirender ke halaman series.
- Menampilkan batch per season dalam struktur yang konsisten dengan daftar episode; klik Season 1, Season 2, dan seterusnya membuka halaman batch yang cocok di R2 Cloud Drive berdasarkan ID batch.
- Memperbaiki pencocokan judul batch terhadap series dan penentuan nomor season.
- Menambahkan pengaturan Urutan Episode pada Admin → Pengaturan: Episode 0 sampai terakhir atau terakhir sampai Episode 0.
- Mengurutkan episode memakai nomor episode, dengan natural sorting sebagai fallback saat nomor tidak tersedia.
- Panel Info sidebar menampilkan status, tipe, tahun, rating, jumlah season, jumlah episode, genre, dan sinopsis series yang sedang dibuka.
- Trailer YouTube diputar langsung di preview modal pada halaman series. Tombol × dan tombol Escape menutup preview serta menghentikan pemutaran.
- Menyesuaikan halaman detail batch dengan tampilan referensi download yang diberikan.
- Menambahkan migration `0015_episode_sort_order.sql`; tidak membuat database baru dan tidak mengubah binding D1.

## v1.20

- Public read APIs now send short-lived cache headers so browsers can reuse catalogue responses instead of always requesting fresh copies.
- Frontend API requests no longer force `cache: no-store`; admin and write endpoints remain protected by the existing no-store response headers.
- Anime detail pages request the batch catalogue only when the D1 record indicates a possible batch match, and reuse the batch response for 60 seconds during SPA navigation.
- Added D1 indexes for case-insensitive anime title sorting and latest-episode queries.
- `/api/anime` reads the sorting preference once per request instead of issuing the same D1 setting query twice.
- No metadata provider is called by the public catalogue endpoints; public pages read anime and episode records from D1.

# Changelog AnimeStream AutoSite

## v1.19
- Menata ulang urutan menu publik secara konsisten: Home, Anime Lists, Movies, Batch, Bookmark, dan Surprise Me. Footer menggunakan urutan yang sama tanpa tombol Surprise Me.
- Menghapus menu Schedule/Jadwal Rilis Anime dari header, footer, router frontend, dan sitemap XML.
- Memperbarui penanda menu aktif segera saat klik navigasi, sebelum permintaan data atau konfigurasi selesai. Penanda aktif tetap tertahan pada menu yang sesuai dengan halaman saat ini.
- Menambahkan `aria-current="page"` dan indikator aktif dengan kontras lebih jelas pada desktop dan mobile.
- Memperbaiki sidebar admin agar menu aktif langsung terlihat selama pemeriksaan sesi berlangsung; konten utama tetap ditahan sampai sesi terverifikasi.
- Tidak ada migration D1 baru. Semua konfigurasi Worker, D1, Secret, R2, terjemahan, metadata, SEO, slider, iklan, dan background sync dipertahankan.


## v1.17
- Menambahkan Google Cloud Translation Basic v2 sebagai provider terjemahan sinopsis opsional.
- Mempertahankan Cloudflare Workers AI (GLM-4.7-Flash) sebagai provider utama bawaan yang lebih hemat; Google menjadi fallback bawaan.
- Menambahkan pilihan provider utama dan fallback aktif/nonaktif pada Admin → Pengaturan. Urutan dapat dibalik menjadi Google utama dan Workers AI cadangan.
- Menambahkan tombol Uji Kedua Provider beserta status konfigurasi, waktu respons, dan hasil terjemahan. Pengujian provider dapat memakai kuota/biaya provider.
- Menyimpan nama provider yang menghasilkan terjemahan pada D1, tanpa menyimpan API Key.
- Menambahkan Secret opsional GOOGLE_TRANSLATE_API_KEY; API Key dikirim melalui header x-goog-api-key dan tidak dimasukkan ke wrangler.toml atau frontend.
- Mempertahankan seluruh konfigurasi sebelumnya: Worker animestream-cloudflare, D1 database D1 yang sudah digunakan dan Database ID yang sudah ada, R2 WordPress Sync URL, Cron Trigger, binding Workers AI, semua provider metadata, SEO/GSC, theme, slider, footer, Ads Management, background sync, serta Secret lama.
- Format rilis disingkat menjadi 1.17 (package.json tetap menggunakan format semver 1.17.0).
- Menambahkan migration D1 0013_translation_provider_settings.sql; tidak menghapus tabel maupun data sebelumnya.

## v1.16.0
- Memperbaiki tombol tutup Float Center yang sebelumnya dapat hilang karena konten iklan mengganti innerHTML container.
- Memisahkan wrapper iklan dan kontrol tutup sehingga snippet iklan tidak menghapus tombol tutup.
- Menampilkan tombol tutup kontras tinggi di pojok kanan atas kartu iklan, termasuk Float Center dan posisi floating lainnya.
- Menyesuaikan ukuran kartu Float Center untuk layar desktop dan mobile.

v1.15.0

- Footer publik disusun mengikuti footer-1 tema AnimeStream: logo di sisi kiri, nama website dan deskripsi pada baris yang sama dipisahkan tanda hubung, dan copyright berada di bawahnya.
- Tahun copyright diperbarui otomatis mengikuti tahun berjalan.
- Menambahkan canonical URL yang dapat diatur dari dashboard.
- Menambahkan verifikasi Google Search Console melalui meta HTML tag (URL-prefix property).
- Menyediakan sitemap XML dinamis untuk halaman utama, daftar anime, series, episode, dan batch.
- Menyediakan robots.txt dinamis dengan referensi sitemap serta pembatasan area admin.
- Menambahkan meta robots, canonical, Open Graph, Twitter Card, dan JSON-LD WebSite pada halaman publik.
- Menambahkan SEO title, description, canonical, Open Graph, dan JSON-LD per jenis halaman melalui frontend.

# Changelog AnimeStream AutoSite

## v1.14.0
- Menambahkan antrean sinkronisasi background persisten berbasis Cloudflare D1; pekerjaan tetap diproses setelah halaman admin ditutup.
- Menambahkan halaman Admin → Pekerjaan Background dengan status antrean, progres, tahap, jumlah item, log aktivitas, pembatalan, dan pengulangan pekerjaan gagal.
- Mengubah sinkronisasi manual menjadi enqueue job; Cron Trigger mengambil satu pekerjaan setiap menit.
- Mempertahankan sinkronisasi otomatis setiap 10 menit (UTC) melalui pemeriksaan slot di scheduled handler.
- Menyimpan event progress dan heartbeat ke D1 serta menandai pekerjaan yang berhenti tanpa heartbeat lebih dari 20 menit sebagai gagal.
- Mengubah tindakan Ulangi Metadata Gagal menjadi pekerjaan background agar tidak menahan request admin.
- Menambahkan migration D1 `0011_background_sync_jobs.sql`; database lama tetap digunakan.

## v1.13.0
- Sinopsis metadata diterjemahkan otomatis ke Bahasa Indonesia menggunakan Cloudflare Workers AI model `@cf/zai-org/glm-4.7-flash`, yang mendukung lebih dari 100 bahasa termasuk Bahasa Indonesia.
- Mempertahankan sinopsis asli pada kolom `synopsis_original`; terjemahan gagal tidak mengganti teks asli.
- Menambahkan kontrol aktif/nonaktif terjemahan otomatis dan tindakan batch untuk sinopsis lama.
- Memperbaiki tindakan ulang agar mencakup status gagal, AI belum tersedia, hasil tidak berubah, dan terjemahan yang sebelumnya dinonaktifkan.
- Menampilkan satu tombol unduhan **Download Original** pada halaman episode dan batch; tautan kualitas tetap disimpan di data R2.
- Menyesuaikan footer publik dengan struktur tema AnimeStream: menu footer, logo, copyright, nama situs, deskripsi, dan variasi layout 2.
- Menambahkan binding Workers AI (`[ai] binding = "AI"`) dan migration D1 `0010_synopsis_translation.sql`.

## v1.12.0
- Menetapkan struktur repository permanen: seluruh source code berada langsung di root repository, tanpa folder pembungkus versi.
- Menetapkan nama Worker, database D1, branch production, serta perintah build/deploy sebagai konfigurasi tetap.
- Menambahkan panduan migrasi satu kali dari struktur folder versi lama ke root repository.
- Menambahkan panduan pembaruan berulang melalui repository GitHub yang sama.
- Tidak ada perubahan fitur website dan tidak ada migration D1 baru.

## v1.11.0
- Menghapus tautan “Admin / Sync Dashboard” dari sidebar publik di bawah Genres.
- Menghapus tombol “Buka Admin” dari pesan error publik; pesan hanya mengarahkan pengunjung menghubungi administrator.
- Route admin dan autentikasi tetap tersedia secara langsung di `/admin` dan `/admin/login`; tidak ada perubahan database atau secret.
- Menghapus CSS khusus tautan admin publik yang sudah tidak digunakan.


## v1.10.0
- Menambahkan pengaturan Style Theme berdasarkan opsi yang dapat dibaca dari tema AnimeStream asli: dua layout, default dark/light, warna tema, warna Hot Series, jumlah Hot Series, dan sembilan template Latest Release.
- Menambahkan deskripsi website yang dapat diatur dari Pengaturan dan digunakan sebagai meta description.
- Menyederhanakan footer sesuai permintaan: hanya logo dan nama website.
- Menambahkan Ads Management yang mengikuti formulir slot di `animestream/inc/ads.php` dan mempertahankan baris baru pada kode HTML/JavaScript iklan: Header, Top Hot Series, Top Latest, Single Post Top/Bottom, Overlay Player, Float Center/Top/Left/Right/Bottom, dan kontrol floating ads di mobile.
- Menambahkan halaman admin terpisah `/admin/ads` dan API terlindungi untuk mengelola snippet iklan.
- Menambahkan slot iklan pada halaman beranda dan player episode.
- Menambahkan penyesuaian responsif tambahan untuk desktop, tablet, dan perangkat mobile, termasuk layar sempit 320–380 px.
- Memperbaiki pemutakhiran footer agar tetap menampilkan logo dan nama website secara terpisah.
- Memperbaiki tombol tutup overlay player setelah snippet iklan disisipkan.
- Nilai Hot Series 0 sekarang menyembunyikan section dan slot iklannya.
- Mempertahankan D1 dan Secret yang sudah ada; menambah migration 0009.

## v1.9.0
- Memisahkan halaman dashboard admin.

## v1.19
- Tambah pengaturan urutan Anime Lists A-Z atau Z-A.
- Tambah pilihan Latest Release: Episode atau Series.
- Kartu Series menampilkan rating, label Complete/Ongoing, dan jumlah episode.
- Hilangkan menu Batch dari navigasi publik; tautan batch tersedia per season pada halaman series bila ditemukan di Library Batch.


## v1.30
- Memindahkan nama dan UUID D1 ke Cloudflare Workers Builds Build variables and secrets (`D1_DATABASE_NAME`, `D1_DATABASE_ID`).
- Menghasilkan `wrangler.toml` sementara saat deploy; file tersebut diabaikan Git dan tidak ikut ZIP.
- Mempertahankan binding runtime `DB` dan penggunaan database D1 yang sudah ada.
- Tidak ada migration D1 baru.
