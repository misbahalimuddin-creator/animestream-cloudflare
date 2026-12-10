# Changelog AnimeStream AutoSite

## v1.12.0
- Menetapkan struktur repository permanen: seluruh source code berada langsung di root repository, tanpa folder pembungkus versi.
- Menetapkan nama Worker, database D1, branch production, serta perintah build/deploy sebagai konfigurasi tetap.
- Menambahkan panduan migrasi satu kali dari struktur folder versi lama ke root repository.
- Menambahkan panduan pembaruan berulang melalui repository GitHub yang sama.
- Tidak ada perubahan fitur website dan tidak ada migration D1 baru.

# Changelog AnimeStream AutoSite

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
