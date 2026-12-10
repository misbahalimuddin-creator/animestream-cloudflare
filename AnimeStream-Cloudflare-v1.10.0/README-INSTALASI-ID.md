# AnimeStream AutoSite v1.10.0

## Pembaruan v1.10.0

Pembaruan ini membawa pengaturan style yang ditemukan pada file tema AnimeStream yang diunggah, footer ringkas, dan Ads Management sesuai modul `inc/ads.php` pada tema.

### Style yang tersedia
- Layout header/beranda Style 1 atau Style 2 (`genstyle` pada tema asli).
- Default Dark Mode / Light Mode (`defaulttheme`).
- Warna tema utama (`themecolor`).
- Warna heading Hot Series (`hotupdatecolor`).
- Jumlah Hot Series (`thotupdate`).
- Sembilan opsi template Latest Release (`stylelatest`, template `style-1.php` sampai `style-9.php`).
- Jumlah Episode Latest Release (`tlatestepisode` pada tema asli), dapat diatur 1–60 dari Admin → Pengaturan.
- Deskripsi website tersimpan dan diterapkan pada meta description.
- Layout 2 mengikuti perilaku tema asli yang memulai tampilan dalam mode gelap.
- Jumlah Hot Series dapat diatur dari 0 sampai 20; nilai 0 menyembunyikan bagian Hot Series beserta slot iklannya.

Panel pengaturan tema asli `inc/core/panel.php` diproteksi ionCube sehingga isi panel yang tidak terbuka tidak dapat diperiksa. Pemetaan di atas hanya mencakup opsi yang tampak pada file template dan hook yang dapat dibaca.

### Footer
Footer publik kini hanya menampilkan logo dan nama website. Deskripsi website dapat diedit melalui Admin → Pengaturan dan digunakan untuk SEO/meta description, bukan ditampilkan sebagai teks footer.

### Ads Management
Buka `/admin/ads` atau klik Ads Management di sidebar admin. Slot yang disediakan mengikuti nama dan lokasi modul tema asli:

| Slot | Lokasi |
|---|---|
| Header (`toprec`) | Di bawah navigasi utama |
| Top Hot Series (`topf`) | Sebelum bagian Hot Series |
| Top Latest (`tople`) | Sebelum bagian Latest Release |
| Single Post Top (`reader1`) | Di atas player episode |
| Single Post Bottom (`reader2`) | Di bawah player episode |
| Overlay Player (`overplay`) | Overlay pada player episode |
| Float Center (`floatcenter`) | Overlay tengah layar |
| Float Top (`floattop`) | Bagian atas viewport |
| Float Left (`floatleft`) | Sisi kiri desktop |
| Float Right (`floatright`) | Sisi kanan desktop |
| Float Bottom (`floatbottom`) | Bagian bawah viewport |

Tersedia kontrol global iklan dan opsi untuk menampilkan floating ads di perangkat mobile. Kode iklan HTML/JavaScript hanya boleh dimasukkan dari penyedia yang dipercaya karena snippet akan dieksekusi pada halaman publik. Overlay player dan floating ads menyediakan tombol tutup. Floating kiri/kanan disembunyikan di layar kecil; floating mobile tetap mengikuti opsi `floatmobile`.

### Deploy melalui GitHub + Cloudflare Workers Builds

Unggah semua isi ZIP langsung ke root repository GitHub. Jangan membuat folder pembungkus tambahan.

Cloudflare Workers Builds:
- Root directory: kosong jika `package.json` ada langsung di root repository.
- Build command: `npm install`
- Deploy command: `npm run deploy`
- Production branch: `main`

Migration `0009_theme_style_footer_ads.sql` menambahkan pengaturan gaya dan Ads Management, termasuk jumlah Latest Release; migration dijalankan melalui script deploy. Gunakan D1 database yang sudah dipakai sebelumnya. Jangan membuat D1 baru.

Semua Worker Secrets lama tetap diperlukan dan tidak disimpan ke GitHub. Tidak ada secret baru pada v1.10.0.

### Pengujian
Sintaks Worker/frontend/admin JS dan ZIP diperiksa secara lokal. Koneksi Cloudflare, penampilan pada perangkat fisik, dan snippet iklan pihak ketiga tetap harus diuji setelah deployment.
