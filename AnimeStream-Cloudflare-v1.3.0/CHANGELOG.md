# Changelog AnimeStream AutoSite

## v1.3.0
- Menggabungkan anime lintas season menjadi satu halaman series. Episode disimpan dengan label season di dalam series yang sama.
- Mengonsolidasikan record lama yang terpisah karena judul `Season 2`, `S2`, atau `2nd Season` jika ada seri kanonis yang cocok dalam sinkronisasi.
- Metadata MAL/Jikan dan AniList sekarang dicari keduanya dan digabungkan per bidang; sumber kedua dapat mengisi poster/banner/sinopsis/trailer yang kosong dari sumber pertama.
- Menyimpan MAL ID, AniList ID, trailer URL, status metadata, dan penanda metadata manual.
- Menambahkan trailer dari metadata jika tersedia. URL video episode tetap berasal dari R2 Cloud Drive.
- Admin dashboard baru dengan menu Dashboard, Sinkronisasi, Kelola Series, Metadata & Media, Pengaturan, dan Riwayat Aktivitas.
- Admin dapat mengedit URL poster, banner, trailer, sinopsis, genre, rating, dan tahun; serta meminta pencarian ulang dari MAL + AniList.
- Pengaturan prioritas metadata, sumber aktif, jumlah metadata per sync, nama website, dan toggle sinkronisasi otomatis.
- Menambahkan retry metadata untuk item gagal atau belum memiliki poster.
- Menambahkan migrasi D1 0002 dan 0003. Database dan data lama dipertahankan; data metadata yang belum memiliki poster masuk antrean pencarian ulang.
- Menambahkan proxy gambar Worker untuk CDN MAL/Jikan dan AniList, dengan allowlist host agar tidak menjadi open proxy.

## v1.2.0
- Perbaikan batas SQL parameters dan batch D1.

## v1.1.0
- Versi awal Cloudflare Workers + D1 + R2 WordPress Sync.

- Menambahkan proxy gambar aman untuk CDN MAL/Jikan dan AniList agar gambar tidak gagal karena hotlink/referrer browser.
- Menambahkan migration yang mengantre ulang metadata lama tanpa poster agar dicari kembali oleh MAL + AniList.
