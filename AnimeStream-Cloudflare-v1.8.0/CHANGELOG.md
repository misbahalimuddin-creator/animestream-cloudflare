# Changelog AnimeStream AutoSite

## v1.8.0
- Menambahkan slider hero/featured yang tampil di atas bagian Hot Series Update.
- Slider dapat dikelola dari Admin Dashboard: tambah/hapus slide, aktif/nonaktif, urutan, eyebrow, judul, deskripsi, gambar backdrop, poster opsional, teks tombol, dan URL tujuan.
- Menambahkan kontrol autoplay dan interval pergantian slide (3–20 detik).
- Jika tidak ada slide manual, slider dapat memakai Hot Series/Movie yang tersedia sebagai fallback otomatis.
- Menambahkan pengaturan favicon/ikon tab browser melalui URL HTTPS pada Pengaturan Website.
- Menambahkan preview favicon di dashboard admin.
- Menyimpan slide dan branding ke app_settings D1 tanpa menghapus data katalog yang ada.
- Menambahkan migration 0008_home_slider_favicon.sql.

## v1.7.0
- Menambahkan tujuh sumber metadata yang dapat diuji secara terpisah.
- Menambahkan riwayat kestabilan provider, validasi poster/CDN, login username/password, dan progres sinkronisasi.
