# AnimeStream AutoSite v1.15.0

## Pembaruan v1.15.0
- Footer mengikuti footer-1 tema AnimeStream: logo kiri; nama website dan deskripsi dipisahkan tanda hubung pada sisi kanan; copyright di bawahnya.
- SEO teknis: sitemap.xml, robots.txt, canonical URL, meta robots, Open Graph, Twitter Card, dan JSON-LD WebSite.
- Verifikasi Google Search Console untuk properti URL-prefix melalui meta HTML tag.

## Deploy melalui repository permanen
Pertahankan direktori repository yang sudah dihubungkan ke Cloudflare. Jika proyek berada di folder `app`, unggah isi ZIP ini ke dalam `app` (bukan membuat folder versi baru).

Build command: `npm install`  
Deploy command: `npm run deploy`  
Root directory: `app` (jika folder permanen proyek bernama app).

Database D1 dan Worker Secrets yang ada tetap digunakan. Migration `0012_seo_google_search_console.sql` menambahkan pengaturan SEO.

## Google Search Console
1. Tambahkan properti URL-prefix pada Google Search Console.
2. Pilih verifikasi HTML tag.
3. Salin nilai `content` dari meta tag dan simpan pada Admin → Pengaturan → SEO & Google Search Console.
4. Setelah Worker selesai deploy, buka homepage dan periksa source HTML apakah `google-site-verification` muncul.
5. Selesaikan verifikasi pada Search Console.
6. Submit `https://domain-utama/sitemap.xml` pada menu Sitemaps.

Untuk properti Domain, verifikasi DNS TXT tetap dilakukan pada DNS provider. Field meta tag tidak menggantikan verifikasi DNS.

## SEO URL yang dibuat
- `/sitemap.xml` - sitemap dinamis dari series, episode, batch, dan halaman utama.
- `/robots.txt` - robots rules dan lokasi sitemap.
- Canonical URL menggunakan domain aktif bila field canonical dikosongkan.

Google Search Console tidak menjamin semua URL terindeks. Google menentukan pengindeksan berdasarkan kualitas, aksesibilitas, kebijakan, dan keputusan crawling-nya sendiri.


## Pembaruan v1.16.0

Perbaikan tombol tutup untuk iklan Float Center dan posisi floating lainnya. Konten iklan sekarang berada di dalam wrapper tersendiri sehingga skrip iklan tidak menghapus tombol tutup. Tombol tutup ditampilkan di pojok kanan atas kartu iklan, dapat digunakan dengan mouse maupun keyboard, dan tersedia di perangkat mobile.

Untuk memperbarui, timpa isi folder `app` di repository GitHub dengan isi ZIP v1.16.0, lalu commit ke branch `main`. Root directory Cloudflare tetap `app`; Build command tetap `npm install`; Deploy command tetap `npm run deploy`. Tidak ada migration D1 baru dan tidak perlu mengganti Secret.

## Pembaruan v1.16.0: Tombol tutup Float Center

Versi ini memperbaiki tombol tutup untuk iklan mengambang. Konten iklan sekarang dimasukkan ke elemen konten terpisah, sedangkan tombol tutup menjadi elemen saudara di dalam kartu iklan. Dengan demikian, `innerHTML` dari snippet iklan tidak menghapus tombol tutup. Tombol tutup memiliki kontras tinggi, berada di pojok kanan atas kartu iklan, dan digunakan untuk Float Center, Float Top, Float Left, Float Right, serta Float Bottom.

Untuk memperbarui, timpa file proyek yang berada di folder `app` pada repository GitHub yang sama dengan isi ZIP v1.16.0. Root directory Cloudflare tetap `app`, Build command `npm install`, dan Deploy command `npm run deploy`. Tidak ada migration D1 baru dan tidak perlu mengganti Secret.
