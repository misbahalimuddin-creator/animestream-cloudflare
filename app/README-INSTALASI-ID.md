# AnimeStream AutoSite v1.13.0

## Perubahan v1.13.0
- Sinopsis metadata diterjemahkan otomatis ke Bahasa Indonesia memakai Cloudflare Workers AI model `@cf/zai-org/glm-4.7-flash`.
- Teks sinopsis asli tetap disimpan di D1 pada kolom `synopsis_original`.
- Sinopsis yang sudah ada dapat diproses dari Admin → Metadata & Media.
- Jika Workers AI gagal/tidak tersedia, website tetap memakai sinopsis asli dan mencatat status terjemahan.
- Halaman episode dan batch hanya menampilkan satu tombol unduhan: **Download Original**.
- Footer publik mengikuti pola tema AnimeStream: menu footer biru, logo, copyright, nama situs, dan deskripsi situs. Layout 2 menggunakan footer terpusat tanpa logo, sesuai template footer-2.php pada tema asli.

## Pembaruan pada repository permanen
ZIP ini berisi isi folder aplikasi. Untuk repository yang menggunakan Root directory permanen `app`, unggah semua isi ZIP ke dalam folder `app/` pada repository yang sama. Jangan membuat folder versi baru. Root directory Cloudflare tetap `app`.

Jika repository kamu masih menggunakan folder permanen lain, unggah isi ZIP ke folder itu dan pertahankan nilai Root directory yang sedang berhasil dipakai. Jangan mengubah Root directory hanya karena nomor versi berubah.

## Workers Builds
| Pengaturan | Nilai |
|---|---|
| Branch | `main` |
| Root directory | `app` (atau folder permanen yang saat ini sudah dipakai) |
| Build command | `npm install` |
| Deploy command | `npm run deploy` |

## Workers AI
File `wrangler.toml` menambahkan binding berikut:

```toml
[ai]
binding = "AI"
```

Binding ini menghubungkan Worker ke Cloudflare Workers AI. Model yang digunakan adalah `@cf/zai-org/glm-4.7-flash`, model generasi teks multibahasa yang mendukung lebih dari 100 bahasa dan dapat diminta menerjemahkan sinopsis ke Bahasa Indonesia. Harga dokumentasi saat paket dibuat adalah US$0,0605 per satu juta token input dan US$0,40 per satu juta token output. Tarif dapat berubah; periksa halaman model Cloudflare sebelum menerjemahkan katalog dalam jumlah besar.

## Database
Migration baru: `0010_synopsis_translation.sql`.
- Menambah `synopsis_original`, `synopsis_translation_status`, dan `synopsis_translation_language`.
- Memindahkan sinopsis lama ke `synopsis_original` untuk antrean terjemahan.
- Menambahkan pengaturan `translate_synopsis_enabled`.

Tidak perlu membuat database baru. `npm run deploy` menjalankan migration remote sebelum `wrangler deploy`.

## Pengaturan admin
- Admin → Pengaturan: aktif/nonaktifkan terjemahan sinopsis otomatis.
- Admin → Metadata & Media: terjemahkan sinopsis lama, lihat antrean, dan ulangi yang gagal.
- Translation batch memproses maksimal tiga sinopsis per request agar progres bisa dipantau dan tidak menahan satu request terlalu lama.

## Keamanan dan data
- Jangan unggah `.dev.vars` atau rahasia ke GitHub.
- Pertahankan Secret Production yang sudah ada.
- File arsip database lama/migration lama jangan dihapus.
- `Download Original` menggunakan `download_url` utama dari R2; link kualitas lain tetap tersimpan dalam data tetapi tidak ditampilkan sebagai tombol tambahan.
