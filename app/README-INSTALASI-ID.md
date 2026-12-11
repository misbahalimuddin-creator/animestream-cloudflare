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
